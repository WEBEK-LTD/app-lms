<?php
/**
 * Courses list: status tabs, search, category filter, actions.
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Admin\Yalla_Admin;
use YallaLMS\Courses\Course;
use YallaLMS\Courses\Curriculum;
use YallaLMS\Courses\Post_Types;
use YallaLMS\Courses\Builder_Rest;

defined( 'ABSPATH' ) || exit;

// phpcs:disable WordPress.Security.NonceVerification -- read-only filters.
$tab    = isset( $_GET['status'] ) ? sanitize_key( $_GET['status'] ) : 'all';
$search = isset( $_GET['s'] ) ? sanitize_text_field( wp_unslash( $_GET['s'] ) ) : '';
$cat    = isset( $_GET['cat'] ) ? absint( $_GET['cat'] ) : 0;
$paged  = isset( $_GET['p'] ) ? max( 1, absint( $_GET['p'] ) ) : 1;
// phpcs:enable

$tabs  = array(
	'all'     => array( __( 'All', 'yalla-lms' ), array( 'publish', 'draft', 'pending', 'future', 'private' ) ),
	'publish' => array( __( 'Published', 'yalla-lms' ), array( 'publish' ) ),
	'draft'   => array( __( 'Drafts', 'yalla-lms' ), array( 'draft' ) ),
	'pending' => array( __( 'Waiting for review', 'yalla-lms' ), array( 'pending' ) ),
	'future'  => array( __( 'Scheduled', 'yalla-lms' ), array( 'future' ) ),
	'private' => array( __( 'Private', 'yalla-lms' ), array( 'private' ) ),
	'trash'   => array( __( 'Trash', 'yalla-lms' ), array( 'trash' ) ),
);
$tab   = isset( $tabs[ $tab ] ) ? $tab : 'all';
$scope = Course::ids_for( get_current_user_id(), $tabs['all'][1] + array( 99 => 'trash' ) );

$counts = array();
foreach ( $tabs as $k => $t ) {
	$q            = new WP_Query(
		array(
			'post_type'      => Post_Types::COURSE,
			'post_status'    => $t[1],
			'posts_per_page' => 1,
			'fields'         => 'ids',
			'post__in'       => null === $scope ? array() : ( $scope ? $scope : array( 0 ) ),
		)
	);
	$counts[ $k ] = (int) $q->found_posts;
}

$args = array(
	'post_type'      => Post_Types::COURSE,
	'post_status'    => $tabs[ $tab ][1],
	'posts_per_page' => Yalla_Admin::per_page(),
	'paged'          => $paged,
	'orderby'        => 'modified',
	'order'          => 'DESC',
	's'              => $search,
	'post__in'       => null === $scope ? array() : ( $scope ? $scope : array( 0 ) ),
);
if ( $cat ) {
	$args['tax_query'] = array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query -- the admin's course list by category.
		array(
			'taxonomy' => Post_Types::CATEGORY,
			'terms'    => $cat,
		),
	); // phpcs:ignore WordPress.DB.SlowDBQuery
}
$q    = new WP_Query( $args );
$cats = get_terms(
	array(
		'taxonomy'   => Post_Types::CATEGORY,
		'hide_empty' => false,
	)
);

$status_tag = array(
	'publish' => array( 'ok', __( 'Published', 'yalla-lms' ) ),
	'draft'   => array( '', __( 'Draft', 'yalla-lms' ) ),
	'pending' => array( 'w', __( 'In review', 'yalla-lms' ) ),
	'future'  => array( 'brand', __( 'Scheduled', 'yalla-lms' ) ),
	'private' => array( '', __( 'Private', 'yalla-lms' ) ),
	'trash'   => array( 'b', __( 'Trash', 'yalla-lms' ) ),
);
$currency   = function_exists( 'get_woocommerce_currency_symbol' ) ? html_entity_decode( get_woocommerce_currency_symbol() ) : (string) apply_filters( 'yalla_lms_currency_symbol', '$' );
$can_write  = yalla_lms()->gate()->can_write();
?>
<div class="yl-hd">
<div><div class="yl-mut" style="font-size:14px"><?php echo esc_html( sprintf( /* translators: %s: number */ _n( '%s course', '%s courses', $counts['all'], 'yalla-lms' ), number_format_i18n( $counts['all'] ) ) ); ?></div><h1 class="yl-h1"><?php esc_html_e( 'Courses', 'yalla-lms' ); ?></h1></div>
<div style="display:flex;gap:8px;flex-wrap:wrap">
	<?php
	if ( $can_write ) :
		?>
		<button class="yl-btn pri" type="button" data-yl-new-course><?php UI::e_icon( 'plus', 16 ); ?><?php esc_html_e( 'New course', 'yalla-lms' ); ?></button><?php endif; ?>
</div>
</div>

<div class="yl-tabsbar">
<nav class="yl-ptabs" aria-label="<?php esc_attr_e( 'Course status', 'yalla-lms' ); ?>">
	<?php
	foreach ( $tabs as $k => $t ) :
		if ( 'all' !== $k && ! $counts[ $k ] && $k !== $tab ) {
			continue; }
		?>
	<a class="<?php echo $k === $tab ? 'on' : ''; ?>" href="
		<?php
		echo esc_url(
			Yalla_Admin::url(
				'courses',
				array(
					'status' => $k,
					's'      => $search,
					'cat'    => $cat ? $cat : null,
				)
			)
		);
		?>
				"><?php echo esc_html( $t[0] ); ?><span><?php echo esc_html( number_format_i18n( $counts[ $k ] ) ); ?></span></a>
	<?php endforeach; ?>
</nav>
<form class="yl-inline" method="get" action="<?php echo esc_url( admin_url( 'admin.php' ) ); ?>">
	<input type="hidden" name="page" value="yalla"><input type="hidden" name="view" value="courses"><input type="hidden" name="status" value="<?php echo esc_attr( $tab ); ?>">
	<?php if ( ! is_wp_error( $cats ) && $cats ) : ?>
	<select class="yl-field" name="cat" aria-label="<?php esc_attr_e( 'Category', 'yalla-lms' ); ?>" onchange="this.form.submit()">
	<option value=""><?php esc_html_e( 'All categories', 'yalla-lms' ); ?></option>
		<?php
		foreach ( $cats as $c ) :
			?>
			<option value="<?php echo (int) $c->term_id; ?>" <?php selected( $cat, $c->term_id ); ?>><?php echo esc_html( $c->name ); ?></option><?php endforeach; ?>
	</select>
	<?php endif; ?>
	<input class="yl-field" type="search" name="s" value="<?php echo esc_attr( $search ); ?>" placeholder="<?php esc_attr_e( 'Search courses', 'yalla-lms' ); ?>" aria-label="<?php esc_attr_e( 'Search courses', 'yalla-lms' ); ?>">
</form>
</div>

<div class="yl-tile yl-card">
<?php if ( ! $q->have_posts() ) : ?>
	<div class="yl-empty yl-empty-lg">
	<span class="yl-empty-ic"><?php UI::e_icon( 'book-open', 26 ); ?></span>
	<b><?php echo '' !== $search || $cat ? esc_html__( 'No courses match', 'yalla-lms' ) : ( 'all' === $tab ? esc_html__( 'Create your first course', 'yalla-lms' ) : esc_html__( 'Nothing here', 'yalla-lms' ) ); ?></b>
		<?php echo '' !== $search || $cat ? esc_html__( 'Try another word or category.', 'yalla-lms' ) : ( 'all' === $tab ? esc_html__( 'Add the details, build the curriculum with lessons, exams and assignments, then publish.', 'yalla-lms' ) : '' ); ?>
		<?php
		if ( 'all' === $tab && '' === $search && ! $cat && $can_write ) :
			?>
			<div style="margin-top:14px"><button class="yl-btn pri" type="button" data-yl-new-course><?php UI::e_icon( 'plus', 16 ); ?><?php esc_html_e( 'New course', 'yalla-lms' ); ?></button></div><?php endif; ?>
	</div>
<?php else : ?>
<div class="yl-tbl-wrap">
<table class="yl-tbl yl-courses">
	<thead><tr><th><?php esc_html_e( 'Course', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Price', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Students', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Instructor', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Status', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Updated', 'yalla-lms' ); ?></th><th></th></tr></thead>
	<tbody>
	<?php
	while ( $q->have_posts() ) :
		$q->the_post();
		$cid   = get_the_ID();
		$stats = Curriculum::stats( $cid );
		$s     = Course::settings( $cid );
		$st    = get_post_status( $cid );
		$auth  = get_userdata( (int) get_post_field( 'post_author', $cid ) );
		$thumb = get_the_post_thumbnail_url( $cid, 'thumbnail' );
		$terms = wp_get_object_terms( $cid, Post_Types::CATEGORY, array( 'fields' => 'names' ) );
		$edit  = Yalla_Admin::url( 'course', array( 'id' => $cid ) );
		?>
	<tr>
	<td>
	<a class="yl-course-cell" href="<?php echo esc_url( $edit ); ?>">
		<span class="yl-cthumb"<?php echo $thumb ? ' style="background-image:url(' . esc_url( $thumb ) . ')"' : ''; ?>><?php echo $thumb ? '' : UI::icon( 'book-open', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput ?></span>
		<span class="t"><b><?php echo esc_html( get_the_title() ); ?></b>
		<span>
			<?php
			$bits = array();
			/* translators: %d: count */
			$bits[] = sprintf( _n( '%d lesson', '%d lessons', $stats['lessons'], 'yalla-lms' ), $stats['lessons'] );
			if ( $stats['exams'] ) {
				/* translators: %d: count */
				$bits[] = sprintf( _n( '%d exam', '%d exams', $stats['exams'], 'yalla-lms' ), $stats['exams'] );
			}
			if ( $stats['assignments'] ) {
				/* translators: %d: count */
				$bits[] = sprintf( _n( '%d assignment', '%d assignments', $stats['assignments'], 'yalla-lms' ), $stats['assignments'] );
			}
			if ( ! is_wp_error( $terms ) && $terms ) {
				$bits[] = implode( ', ', $terms );
			}
			echo esc_html( implode( ' · ', $bits ) );
			?>
		</span>
		</span>
	</a>
	</td>
	<td class="num">
			<?php
			if ( 'paid' !== $s['price_type'] ) {
				echo '<span class="yl-tag">' . esc_html__( 'Free', 'yalla-lms' ) . '</span>';
			} elseif ( '' !== $s['sale_price'] ) {
				echo '<b>' . esc_html( $currency . number_format_i18n( (float) $s['sale_price'], 2 ) ) . '</b> <s class="yl-mut">' . esc_html( $currency . number_format_i18n( (float) $s['price'], 2 ) ) . '</s>';
			} else {
				echo '<b>' . esc_html( $currency . number_format_i18n( (float) $s['price'], 2 ) ) . '</b>';
			}
			?>
	</td>
	<td class="num"><?php echo esc_html( number_format_i18n( Course::student_count( $cid ) ) . ( $s['max_students'] ? ' / ' . $s['max_students'] : '' ) ); ?></td>
	<td><?php echo esc_html( $auth ? Builder_Rest::user_name( $auth ) : '—' ); ?><?php echo $s['instructors'] ? ' <span class="yl-mut">+' . count( $s['instructors'] ) . '</span>' : ''; // phpcs:ignore WordPress.Security.EscapeOutput ?></td>
	<td><span class="yl-tag <?php echo esc_attr( $status_tag[ $st ][0] ); ?>"><?php echo esc_html( $status_tag[ $st ][1] ); ?></span><?php echo 'future' === $st ? '<div class="yl-mut" style="font-size:12px;margin-top:4px">' . esc_html( get_the_date( 'j M · H:i' ) ) . '</div>' : ''; // phpcs:ignore WordPress.Security.EscapeOutput ?></td>
	<td><?php /* translators: %s: time */ echo esc_html( sprintf( __( '%s ago', 'yalla-lms' ), human_time_diff( Course::modified_ts( $cid ) ) ) ); ?></td>
	<td class="yl-actions">
			<?php if ( 'trash' === $st ) : ?>
		<button class="yl-btn ghost" type="button" data-yl-course-action="restore" data-id="<?php echo (int) $cid; ?>"><?php esc_html_e( 'Restore', 'yalla-lms' ); ?></button>
	<?php else : ?>
		<a class="yl-btn ghost" href="<?php echo esc_url( $edit ); ?>"><?php esc_html_e( 'Edit', 'yalla-lms' ); ?></a>
		<div class="yl-menu">
		<button class="yl-btn ghost yl-icon-btn" type="button" aria-label="<?php esc_attr_e( 'More actions', 'yalla-lms' ); ?>" aria-haspopup="true"><?php UI::e_icon( 'ellipsis', 18 ); ?></button>
		<div class="yl-menu-list" role="menu">
		<a role="menuitem" href="<?php echo esc_url( 'publish' === $st ? get_permalink( $cid ) : get_preview_post_link( $cid ) ); ?>" target="_blank" rel="noopener"><?php UI::e_icon( 'eye', 15 ); ?><?php echo 'publish' === $st ? esc_html__( 'View course', 'yalla-lms' ) : esc_html__( 'Preview', 'yalla-lms' ); ?></a>
		<?php if ( $can_write ) : ?>
		<button role="menuitem" type="button" data-yl-course-action="duplicate" data-id="<?php echo (int) $cid; ?>"><?php UI::e_icon( 'copy', 15 ); ?><?php esc_html_e( 'Duplicate', 'yalla-lms' ); ?></button>
				<?php
				if ( current_user_can( 'delete_post', $cid ) ) :
					?>
					<button role="menuitem" class="danger" type="button" data-yl-course-action="trash" data-id="<?php echo (int) $cid; ?>" data-yl-ask="<?php esc_attr_e( 'Move this course to the trash? Enrolled students keep their records.', 'yalla-lms' ); ?>"><?php UI::e_icon( 'trash-2', 15 ); ?><?php esc_html_e( 'Move to trash', 'yalla-lms' ); ?></button><?php endif; ?>
		<?php endif; ?>
		</div>
		</div>
	<?php endif; ?>
	</td>
	</tr>
		<?php
		endwhile;
		wp_reset_postdata();
	?>
	</tbody>
</table>
</div>
	<?php if ( $q->max_num_pages > 1 ) : ?>
<div class="yl-pager">
			<?php
			if ( $paged > 1 ) :
				?>
				<a class="yl-btn" href="
				<?php
				echo esc_url(
					Yalla_Admin::url(
						'courses',
						array(
							'status' => $tab,
							's'      => $search,
							'cat'    => $cat ? $cat : null,
							'p'      => $paged - 1,
						)
					)
				);
				?>
				"><?php esc_html_e( 'Previous', 'yalla-lms' ); ?></a><?php endif; ?>
	<span class="yl-mut"><?php echo esc_html( sprintf( /* translators: 1: page 2: pages */ __( 'Page %1$d of %2$d', 'yalla-lms' ), $paged, $q->max_num_pages ) ); ?></span>
			<?php
			if ( $paged < $q->max_num_pages ) :
				?>
				<a class="yl-btn" href="
				<?php
				echo esc_url(
					Yalla_Admin::url(
						'courses',
						array(
							'status' => $tab,
							's'      => $search,
							'cat'    => $cat ? $cat : null,
							'p'      => $paged + 1,
						)
					)
				);
				?>
				"><?php esc_html_e( 'Next', 'yalla-lms' ); ?></a><?php endif; ?>
</div>
<?php endif; ?>
<?php endif; ?>
</div>
