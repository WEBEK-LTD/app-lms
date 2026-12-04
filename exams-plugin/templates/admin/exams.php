<?php
/**
 * Exams list: status tabs (with the trash), search, course and category
 * filters, numbers, row and bulk actions, the quick exam and the question
 * generator (assets/js/builder/library.js).
 *
 * @package YallaExams
 */

use YallaExams\Admin\Builder;
use YallaExams\Core\Access;
use YallaExams\Core\Admin;
use YallaExams\Models\Category;
use YallaExams\Models\Exam;
use YallaExams\Core\Lms;
use YallaExams\Results\Results;
use YallaExams\Core\UI;

defined( 'ABSPATH' ) || exit;

// phpcs:disable WordPress.Security.NonceVerification -- read-only filters.
$tab    = isset( $_GET['status'] ) ? sanitize_key( $_GET['status'] ) : 'all';
$search = isset( $_GET['s'] ) ? sanitize_text_field( wp_unslash( $_GET['s'] ) ) : '';
$course = isset( $_GET['course'] ) ? absint( $_GET['course'] ) : 0;
$paged  = isset( $_GET['p'] ) ? max( 1, absint( $_GET['p'] ) ) : 1;
$ecat   = isset( $_GET['ecat'] ) ? absint( $_GET['ecat'] ) : 0;
// phpcs:enable

$tabs  = array(
	'all'     => array( __( 'All', 'yalla-exams' ), array( 'publish', 'draft' ) ),
	'publish' => array( __( 'Published', 'yalla-exams' ), array( 'publish' ) ),
	'draft'   => array( __( 'Drafts', 'yalla-exams' ), array( 'draft' ) ),
	'trash'   => array( __( 'Trash', 'yalla-exams' ), array( 'trash' ) ),
);
$tab   = isset( $tabs[ $tab ] ) ? $tab : 'all';
$scope = Access::exam_ids_for( get_current_user_id() );
$in    = null === $scope ? array() : ( $scope ? $scope : array( 0 ) );

$counts = array();
foreach ( $tabs as $k => $t ) {
	$cq           = new WP_Query(
		array(
			'post_type'      => Exam::TYPE,
			'post_status'    => $t[1],
			'posts_per_page' => 1,
			'fields'         => 'ids',
			'post__in'       => $in,
		)
	);
	$counts[ $k ] = (int) $cq->found_posts;
}

$ids_in_course = array();
if ( $course ) {
	foreach ( Lms::curriculum_tree( $course ) as $topic ) {
		foreach ( $topic['items'] as $it ) {
			if ( 'exam' === $it['type'] ) {
				$ids_in_course[] = (int) $it['id'];
			}
		}
	}
	$ids_in_course = array_merge(
		$ids_in_course,
		get_posts(
			array(
				'post_type'      => Exam::TYPE,
				'post_status'    => array( 'publish', 'draft' ),
				'fields'         => 'ids',
				'posts_per_page' => -1,
				'meta_key'       => '_yl_course_id', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- exams made for one course.
				'meta_value'     => $course, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value
			)
		)
	);
	$in            = $in ? array_values( array_intersect( $in, $ids_in_course ) ) : $ids_in_course;
	$in            = $in ? $in : array( 0 );
}

$q        = new WP_Query(
	array(
		'post_type'      => Exam::TYPE,
		'post_status'    => $tabs[ $tab ][1],
		'posts_per_page' => Admin::per_page(), // Settings › General › Pagination.
		'paged'          => $paged,
		'orderby'        => 'modified',
		'order'          => 'DESC',
		's'              => $search,
		'post__in'       => $in,
		'tax_query'      => $ecat ? array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query -- one exam category, chosen in the filter.
			array(
				'taxonomy' => Category::TAXONOMY,
				'terms'    => array( $ecat ),
			),
		) : array(),
	)
);
$summary  = Results::summary( wp_list_pluck( $q->posts, 'ID' ) );
$courses  = ! Lms::active() ? array() : get_posts(
	array(
		'post_type'      => Lms::course_type(),
		'post_status'    => array( 'publish', 'draft', 'pending', 'future', 'private' ),
		'posts_per_page' => 100,
		'orderby'        => 'title',
		'order'          => 'ASC',
		'post__in'       => ( function () {
			$c = Lms::course_ids_for( get_current_user_id(), array( 'publish', 'draft', 'pending', 'future', 'private' ) );
			return null === $c ? array() : ( $c ? $c : array( 0 ) );
		} )(),
	)
);
$can_new  = yalla_exams()->gate()->can_write() && Access::can_create();
$can_edit = yalla_exams()->gate()->can_write();
$in_trash = 'trash' === $tab;
$ecats    = Builder::exam_cats();
$ecat_of  = array();
foreach ( $ecats as $ec ) {
	$ecat_of[ $ec['id'] ] = $ec['name'];
}
$pending  = Results::count(
	array(
		'exams' => Access::result_scope( get_current_user_id() ),
		'group' => 'pending',
	)
);
$page_url = function ( array $args ) use ( $tab, $search, $course, $ecat ) {
	return Admin::url(
		'exams',
		array_merge(
			array(
				'status' => $tab,
				's'      => $search,
				'course' => $course ? $course : null,
				'ecat'   => $ecat ? $ecat : null,
			),
			$args
		)
	);
};
?>
<div class="ye-exlist-root" data-ye-list>
<div class="yl-hd">
<div><div class="yl-mut" style="font-size:14px"><?php echo esc_html( sprintf( /* translators: %s: number */ _n( '%s exam', '%s exams', $counts['all'], 'yalla-exams' ), number_format_i18n( $counts['all'] ) ) ); ?></div><h1 class="yl-h1"><?php esc_html_e( 'Exams', 'yalla-exams' ); ?></h1></div>
<div style="display:flex;gap:8px;flex-wrap:wrap">
	<a class="yl-btn" href="<?php echo esc_url( Admin::url( 'results' ) ); ?>"><?php UI::e_icon( 'bar-chart', 16 ); ?><?php esc_html_e( 'Results', 'yalla-exams' ); ?>
	<?php
	if ( $pending ) :
		?>
		<span class="yl-tag w"><?php echo esc_html( sprintf( /* translators: %d: count */ __( '%d to grade', 'yalla-exams' ), $pending ) ); ?></span><?php endif; ?></a>
	<a class="yl-btn" href="<?php echo esc_url( Admin::url( 'bank' ) ); ?>"><?php UI::e_icon( 'layers', 16 ); ?><?php esc_html_e( 'Question bank', 'yalla-exams' ); ?></a>
	<?php if ( Admin::can_open( 'exams-transfer' ) ) : ?>
	<a class="yl-btn ye-hide-sm" href="<?php echo esc_url( Admin::url( 'exams-transfer' ) ); ?>"><?php UI::e_icon( 'import', 16 ); ?><?php esc_html_e( 'Import and export', 'yalla-exams' ); ?></a>
	<?php endif; ?>
	<?php if ( $can_new ) : ?>
	<button class="yl-btn" type="button" data-ye-quick><?php UI::e_icon( 'sparkles', 16 ); ?><?php esc_html_e( 'Quick exam', 'yalla-exams' ); ?></button>
	<button class="yl-btn pri" type="button" data-ye-new><?php UI::e_icon( 'plus', 16 ); ?><?php esc_html_e( 'New exam', 'yalla-exams' ); ?></button>
	<?php endif; ?>
</div>
</div>

<div class="yl-tabsbar">
<nav class="yl-ptabs" aria-label="<?php esc_attr_e( 'Exam status', 'yalla-exams' ); ?>">
	<?php
	foreach ( $tabs as $k => $t ) :
		?>
	<a class="<?php echo $k === $tab ? 'on' : ''; ?>" href="<?php echo esc_url( $page_url( array( 'status' => $k ) ) ); ?>"<?php echo $k === $tab ? ' aria-current="page"' : ''; ?>><?php echo esc_html( $t[0] ); ?><span><?php echo esc_html( number_format_i18n( $counts[ $k ] ) ); ?></span></a>
	<?php endforeach; ?>
</nav>
<form class="yl-inline" method="get" action="<?php echo esc_url( admin_url( 'admin.php' ) ); ?>">
	<input type="hidden" name="page" value="<?php echo esc_attr( Admin::in_lms() ? \YallaExams\Core\Lms::admin_slug() : Admin::SLUG ); ?>"><input type="hidden" name="view" value="exams"><input type="hidden" name="status" value="<?php echo esc_attr( $tab ); ?>">
	<?php if ( $ecats ) : ?>
	<select class="yl-field" name="ecat" aria-label="<?php esc_attr_e( 'Exam category', 'yalla-exams' ); ?>" onchange="this.form.submit()">
	<option value=""><?php esc_html_e( 'All categories', 'yalla-exams' ); ?></option>
		<?php foreach ( $ecats as $ec ) : ?>
		<option value="<?php echo (int) $ec['id']; ?>" <?php selected( $ecat, $ec['id'] ); ?>><?php echo esc_html( $ec['name'] ); ?></option>
		<?php endforeach; ?>
	</select>
	<?php endif; ?>
	<?php if ( $courses ) : ?>
	<select class="yl-field" name="course" aria-label="<?php esc_attr_e( 'Course', 'yalla-exams' ); ?>" onchange="this.form.submit()">
	<option value=""><?php esc_html_e( 'All courses', 'yalla-exams' ); ?></option>
		<?php
		foreach ( $courses as $c ) :
			?>
			<option value="<?php echo (int) $c->ID; ?>" <?php selected( $course, $c->ID ); ?>><?php echo esc_html( $c->post_title ); ?></option><?php endforeach; ?>
	</select>
	<?php endif; ?>
	<input class="yl-field" type="search" name="s" value="<?php echo esc_attr( $search ); ?>" placeholder="<?php esc_attr_e( 'Search exams', 'yalla-exams' ); ?>" aria-label="<?php esc_attr_e( 'Search exams', 'yalla-exams' ); ?>">
</form>
</div>

<div class="yl-tile yl-card">
<?php if ( ! $q->have_posts() ) : ?>
	<div class="yl-empty yl-empty-lg">
	<span class="yl-empty-ic"><?php UI::e_icon( 'clipboard-check', 26 ); ?></span>
	<?php if ( $in_trash && '' === $search && ! $course && ! $ecat ) : ?>
	<b><?php esc_html_e( 'The trash is empty', 'yalla-exams' ); ?></b>
		<?php esc_html_e( 'Exams moved to the trash wait here until you restore them or delete them for good.', 'yalla-exams' ); ?>
	<?php else : ?>
	<b><?php echo '' !== $search || $course || $ecat ? esc_html__( 'No exams match', 'yalla-exams' ) : esc_html__( 'Create your first exam', 'yalla-exams' ); ?></b>
		<?php echo '' !== $search || $course || $ecat ? esc_html__( 'Try another word, course or category.', 'yalla-exams' ) : esc_html__( 'Add questions of any of 16 types, or draw them at random from the question bank. Add the exam to a course from its curriculum.', 'yalla-exams' ); ?>
		<?php if ( '' === $search && ! $course && ! $ecat && $can_new ) : ?>
		<div class="ye-empty-act"><button class="yl-btn" type="button" data-ye-quick><?php UI::e_icon( 'sparkles', 16 ); ?><?php esc_html_e( 'Quick exam', 'yalla-exams' ); ?></button><button class="yl-btn pri" type="button" data-ye-new><?php UI::e_icon( 'plus', 16 ); ?><?php esc_html_e( 'New exam', 'yalla-exams' ); ?></button></div>
		<?php endif; ?>
	<?php endif; ?>
	</div>
<?php else : ?>
	<?php if ( $can_edit ) : ?>
<div class="ye-bulk" data-ye-bulk hidden role="region" aria-label="<?php esc_attr_e( 'Ticked exams', 'yalla-exams' ); ?>">
	<b data-ye-bulk-n></b>
		<?php if ( $in_trash ) : ?>
	<button type="button" class="yb-btn sm" data-ye-do="restore"><?php esc_html_e( 'Restore', 'yalla-exams' ); ?></button>
	<span class="ye-grow"></span>
	<button type="button" class="yb-btn sm danger" data-ye-do="delete"><?php UI::e_icon( 'trash-2', 15 ); ?><?php esc_html_e( 'Delete for good', 'yalla-exams' ); ?></button>
		<?php else : ?>
	<button type="button" class="yb-btn sm" data-ye-do="publish"><?php esc_html_e( 'Publish', 'yalla-exams' ); ?></button>
	<button type="button" class="yb-btn sm" data-ye-do="draft"><?php esc_html_e( 'Make draft', 'yalla-exams' ); ?></button>
			<?php if ( $ecats ) : ?>
	<span class="ye-inline"><select class="yb-in" data-ye-bulk-cat aria-label="<?php esc_attr_e( 'Exam category', 'yalla-exams' ); ?>"><option value="0"><?php esc_html_e( 'No category', 'yalla-exams' ); ?></option>
				<?php foreach ( $ecats as $ec ) : ?>
		<option value="<?php echo (int) $ec['id']; ?>"><?php echo esc_html( $ec['name'] ); ?></option>
				<?php endforeach; ?>
	</select><button type="button" class="yb-btn sm" data-ye-do="category"><?php esc_html_e( 'Set category', 'yalla-exams' ); ?></button></span>
			<?php endif; ?>
	<span class="ye-grow"></span>
	<button type="button" class="yb-btn sm danger" data-ye-do="trash"><?php UI::e_icon( 'trash-2', 15 ); ?><?php esc_html_e( 'Move to trash', 'yalla-exams' ); ?></button>
		<?php endif; ?>
</div>
	<?php endif; ?>
<div class="yl-tbl-wrap">
<table class="yl-tbl ye-exams">
	<thead><tr>
	<?php
	if ( $can_edit ) :
		?>
		<th class="ye-ck"><input type="checkbox" data-ye-all aria-label="<?php esc_attr_e( 'Tick every exam on this page', 'yalla-exams' ); ?>"></th><?php endif; ?><th><?php esc_html_e( 'Exam', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Questions', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Attempts', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Average', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Pass rate', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Status', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Updated', 'yalla-exams' ); ?></th><th></th></tr></thead>
	<tbody>
	<?php
	foreach ( $q->posts as $p ) :
		$eid    = (int) $p->ID;
		$tot    = Exam::totals( $eid );
		$set    = Exam::settings( $eid );
		$sum    = $summary[ $eid ] ?? array(
			'finished' => 0,
			'graded'   => 0,
			'average'  => null,
			'passed'   => 0,
			'pending'  => 0,
		);
		$cid    = Access::course_of( $eid );
		$edit   = Admin::url( 'exam', array( 'id' => $eid ) );
		$meta   = array();
		$meta[] = $cid ? get_the_title( $cid ) : __( 'Not in a course', 'yalla-exams' );
		if ( $set['time_limit'] ) {
			/* translators: %d: minutes */
			$meta[] = sprintf( __( '%d min', 'yalla-exams' ), $set['time_limit'] );
		}
		/* translators: %d: percent */
		$meta[] = sprintf( __( 'pass %d%%', 'yalla-exams' ), $set['pass_mark'] );
		foreach ( Category::of_exam( $eid ) as $tid ) {
			if ( isset( $ecat_of[ $tid ] ) ) {
				$meta[] = $ecat_of[ $tid ];
			}
		}
		?>
	<tr>
		<?php if ( $can_edit ) : ?>
	<td class="ye-ck"><input type="checkbox" data-ye-pick value="<?php echo (int) $eid; ?>" aria-label="<?php echo esc_attr( sprintf( /* translators: %s: exam */ __( 'Tick “%s”', 'yalla-exams' ), $p->post_title ) ); ?>"></td>
		<?php endif; ?>
	<td><a class="yl-course-cell" href="<?php echo esc_url( $edit ); ?>"><span class="yl-cthumb ye-ethumb"><?php UI::e_icon( 'clipboard-check', 18 ); ?></span><span class="t"><b><?php echo esc_html( $p->post_title ); ?></b><span><?php echo esc_html( implode( ' · ', $meta ) ); ?></span></span></a></td>
	<td class="num"><?php echo esc_html( $tot['questions'] ); ?> <span class="yl-mut">· <?php echo esc_html( sprintf( /* translators: %s: points */ __( '%s pts', 'yalla-exams' ), $tot['points'] + 0 ) ); ?></span></td>
	<td class="num"><a href="<?php echo esc_url( Admin::url( 'results', array( 'exam' => $eid ) ) ); ?>"><?php echo esc_html( number_format_i18n( $sum['finished'] ) ); ?></a>
		<?php
		if ( $sum['pending'] ) :
			?>
		<a class="yl-tag w" href="
			<?php
			echo esc_url(
				Admin::url(
					'results',
					array(
						'exam' => $eid,
						'tab'  => 'pending',
					)
				)
			);
			?>
									"><?php echo esc_html( sprintf( /* translators: %d: count */ __( '%d to grade', 'yalla-exams' ), $sum['pending'] ) ); ?></a><?php endif; ?></td>
	<td class="num"><?php echo null !== $sum['average'] ? esc_html( ( $sum['average'] + 0 ) . '%' ) : '<span class="yl-faint">—</span>'; ?></td>
	<td class="num"><?php echo $sum['graded'] ? esc_html( round( $sum['passed'] * 100 / $sum['graded'] ) . '%' ) : '<span class="yl-faint">—</span>'; ?></td>
	<td><span class="yl-tag <?php echo 'publish' === $p->post_status ? 'ok' : ''; ?>"><?php echo 'publish' === $p->post_status ? esc_html__( 'Published', 'yalla-exams' ) : ( 'trash' === $p->post_status ? esc_html__( 'In the trash', 'yalla-exams' ) : esc_html__( 'Draft', 'yalla-exams' ) ); ?></span></td>
		<?php
		// A draft never published keeps a zero GMT time; its local time is right.
		$ye_mod = '0000-00-00 00:00:00' === $p->post_modified_gmt ? (int) strtotime( get_gmt_from_date( $p->post_modified ) . ' UTC' ) : (int) get_post_modified_time( 'U', true, $p );
		?>
	<td><?php /* translators: %s: time */ echo esc_html( sprintf( __( '%s ago', 'yalla-exams' ), human_time_diff( $ye_mod ) ) ); ?></td>
	<td class="yl-actions">
		<?php if ( $in_trash ) : ?>
			<?php if ( $can_edit ) : ?>
		<button class="yl-btn ghost" type="button" data-ye-act="restore" data-id="<?php echo (int) $eid; ?>"><?php esc_html_e( 'Restore', 'yalla-exams' ); ?></button>
				<?php if ( current_user_can( 'delete_post', $eid ) ) : ?>
		<button class="yl-btn ghost yl-icon-btn danger" type="button" data-ye-act="delete" data-id="<?php echo (int) $eid; ?>" data-ask="<?php esc_attr_e( 'Delete this exam for good? Its results are kept, but the exam can’t be brought back.', 'yalla-exams' ); ?>" aria-label="<?php esc_attr_e( 'Delete for good', 'yalla-exams' ); ?>"><?php UI::e_icon( 'trash-2', 16 ); ?></button>
				<?php endif; ?>
			<?php endif; ?>
		<?php else : ?>
		<a class="yl-btn ghost" href="<?php echo esc_url( $edit ); ?>"><?php esc_html_e( 'Edit', 'yalla-exams' ); ?></a>
		<div class="yl-menu">
		<button class="yl-btn ghost yl-icon-btn" type="button" aria-label="<?php esc_attr_e( 'More actions', 'yalla-exams' ); ?>" aria-haspopup="true"><?php UI::e_icon( 'ellipsis', 18 ); ?></button>
		<div class="yl-menu-list" role="menu">
		<a role="menuitem" href="<?php echo esc_url( Admin::url( 'results', array( 'exam' => $eid ) ) ); ?>"><?php UI::e_icon( 'bar-chart', 15 ); ?><?php esc_html_e( 'Results', 'yalla-exams' ); ?></a>
		<a role="menuitem" href="<?php echo esc_url( 'publish' === $p->post_status ? get_permalink( $p ) : get_preview_post_link( $p ) ); ?>" target="_blank" rel="noopener"><?php UI::e_icon( 'eye', 15 ); ?><?php esc_html_e( 'Preview', 'yalla-exams' ); ?></a>
			<?php if ( $can_new ) : ?>
		<button role="menuitem" type="button" data-ye-act="duplicate" data-id="<?php echo (int) $eid; ?>"><?php UI::e_icon( 'copy', 15 ); ?><?php esc_html_e( 'Duplicate', 'yalla-exams' ); ?></button>
				<?php
				if ( current_user_can( 'delete_post', $eid ) ) :
					?>
		<button role="menuitem" class="danger" type="button" data-ye-act="trash" data-id="<?php echo (int) $eid; ?>" data-ask="<?php esc_attr_e( 'Move this exam to the trash? Its results are kept.', 'yalla-exams' ); ?>"><?php UI::e_icon( 'trash-2', 15 ); ?><?php esc_html_e( 'Move to trash', 'yalla-exams' ); ?></button><?php endif; ?>
		<?php endif; ?>
		</div>
		</div>
		<?php endif; ?>
	</td>
	</tr>
	<?php endforeach; ?>
	</tbody>
</table>
</div>
	<?php if ( $q->max_num_pages > 1 ) : ?>
<div class="yl-pager">
		<?php if ( $paged > 1 ) : ?>
	<a class="yl-btn" href="<?php echo esc_url( $page_url( array( 'p' => $paged - 1 ) ) ); ?>"><?php esc_html_e( 'Previous', 'yalla-exams' ); ?></a>
	<?php endif; ?>
	<span class="yl-mut"><?php echo esc_html( sprintf( /* translators: 1: page 2: pages */ __( 'Page %1$d of %2$d', 'yalla-exams' ), $paged, $q->max_num_pages ) ); ?></span>
		<?php if ( $paged < $q->max_num_pages ) : ?>
	<a class="yl-btn" href="<?php echo esc_url( $page_url( array( 'p' => $paged + 1 ) ) ); ?>"><?php esc_html_e( 'Next', 'yalla-exams' ); ?></a>
	<?php endif; ?>
</div>
	<?php endif; ?>
<?php endif; ?>
</div>
</div>
<?php
Builder::print_boot(
	Builder::boot(
		array(
			'mode'   => 'exams',
			'course' => $course,
		)
	)
);
