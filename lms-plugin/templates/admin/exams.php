<?php
/**
 * Exams list: status tabs, search, course filter, numbers and actions.
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Admin\Yalla_Admin;
use YallaLMS\Exams\Exam;
use YallaLMS\Exams\Exam_Admin;
use YallaLMS\Courses\Course;

defined( 'ABSPATH' ) || exit;

// phpcs:disable WordPress.Security.NonceVerification -- read-only filters.
$tab    = isset( $_GET['status'] ) ? sanitize_key( $_GET['status'] ) : 'all';
$search = isset( $_GET['s'] ) ? sanitize_text_field( wp_unslash( $_GET['s'] ) ) : '';
$course = isset( $_GET['course'] ) ? absint( $_GET['course'] ) : 0;
$paged  = isset( $_GET['p'] ) ? max( 1, absint( $_GET['p'] ) ) : 1;
// phpcs:enable

$tabs  = array(
	'all'     => array( __( 'All', 'yalla-lms' ), array( 'publish', 'draft' ) ),
	'publish' => array( __( 'Published', 'yalla-lms' ), array( 'publish' ) ),
	'draft'   => array( __( 'Drafts', 'yalla-lms' ), array( 'draft' ) ),
);
$tab   = isset( $tabs[ $tab ] ) ? $tab : 'all';
$scope = Exam_Admin::exam_ids_for( get_current_user_id() );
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
	foreach ( \YallaLMS\Courses\Curriculum::tree( $course ) as $topic ) {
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
		'posts_per_page' => Yalla_Admin::per_page(), // Settings › General › Pagination.
		'paged'          => $paged,
		'orderby'        => 'modified',
		'order'          => 'DESC',
		's'              => $search,
		'post__in'       => $in,
	)
);
$summary  = Exam_Admin::summary( wp_list_pluck( $q->posts, 'ID' ) );
$courses  = get_posts(
	array(
		'post_type'      => \YallaLMS\Courses\Post_Types::COURSE,
		'post_status'    => array( 'publish', 'draft', 'pending', 'future', 'private' ),
		'posts_per_page' => 100,
		'orderby'        => 'title',
		'order'          => 'ASC',
		'post__in'       => ( function () {
			$c = Course::ids_for( get_current_user_id(), array( 'publish', 'draft', 'pending', 'future', 'private' ) );
			return null === $c ? array() : ( $c ? $c : array( 0 ) );
		} )(),
	)
);
$can_new  = yalla_lms()->gate()->can_write() && Exam_Admin::can_create();
$pending  = Exam_Admin::count(
	array(
		'exams' => Exam_Admin::result_scope( get_current_user_id() ),
		'group' => 'pending',
	)
);
$page_url = function ( array $args ) use ( $tab, $search, $course ) {
	return Yalla_Admin::url(
		'exams',
		array_merge(
			array(
				'status' => $tab,
				's'      => $search,
				'course' => $course ? $course : null,
			),
			$args
		)
	);
};
?>
<div class="yl-hd">
<div><div class="yl-mut" style="font-size:14px"><?php echo esc_html( sprintf( /* translators: %s: number */ _n( '%s exam', '%s exams', $counts['all'], 'yalla-lms' ), number_format_i18n( $counts['all'] ) ) ); ?></div><h1 class="yl-h1"><?php esc_html_e( 'Exams', 'yalla-lms' ); ?></h1></div>
<div style="display:flex;gap:8px;flex-wrap:wrap">
	<a class="yl-btn" href="<?php echo esc_url( Yalla_Admin::url( 'results' ) ); ?>"><?php UI::e_icon( 'bar-chart', 16 ); ?><?php esc_html_e( 'Results', 'yalla-lms' ); ?>
	<?php
	if ( $pending ) :
		?>
		<span class="yl-tag w"><?php echo esc_html( sprintf( /* translators: %d: count */ __( '%d to grade', 'yalla-lms' ), $pending ) ); ?></span><?php endif; ?></a>
	<a class="yl-btn" href="<?php echo esc_url( Yalla_Admin::url( 'bank' ) ); ?>"><?php UI::e_icon( 'layers', 16 ); ?><?php esc_html_e( 'Question bank', 'yalla-lms' ); ?></a>
	<?php
	if ( $can_new ) :
		?>
		<button class="yl-btn pri" type="button" data-ye-new><?php UI::e_icon( 'plus', 16 ); ?><?php esc_html_e( 'New exam', 'yalla-lms' ); ?></button><?php endif; ?>
</div>
</div>

<div class="yl-tabsbar">
<nav class="yl-ptabs" aria-label="<?php esc_attr_e( 'Exam status', 'yalla-lms' ); ?>">
	<?php
	foreach ( $tabs as $k => $t ) :
		?>
	<a class="<?php echo $k === $tab ? 'on' : ''; ?>" href="<?php echo esc_url( $page_url( array( 'status' => $k ) ) ); ?>"<?php echo $k === $tab ? ' aria-current="page"' : ''; ?>><?php echo esc_html( $t[0] ); ?><span><?php echo esc_html( number_format_i18n( $counts[ $k ] ) ); ?></span></a>
	<?php endforeach; ?>
</nav>
<form class="yl-inline" method="get" action="<?php echo esc_url( admin_url( 'admin.php' ) ); ?>">
	<input type="hidden" name="page" value="yalla"><input type="hidden" name="view" value="exams"><input type="hidden" name="status" value="<?php echo esc_attr( $tab ); ?>">
	<?php if ( $courses ) : ?>
	<select class="yl-field" name="course" aria-label="<?php esc_attr_e( 'Course', 'yalla-lms' ); ?>" onchange="this.form.submit()">
	<option value=""><?php esc_html_e( 'All courses', 'yalla-lms' ); ?></option>
		<?php
		foreach ( $courses as $c ) :
			?>
			<option value="<?php echo (int) $c->ID; ?>" <?php selected( $course, $c->ID ); ?>><?php echo esc_html( $c->post_title ); ?></option><?php endforeach; ?>
	</select>
	<?php endif; ?>
	<input class="yl-field" type="search" name="s" value="<?php echo esc_attr( $search ); ?>" placeholder="<?php esc_attr_e( 'Search exams', 'yalla-lms' ); ?>" aria-label="<?php esc_attr_e( 'Search exams', 'yalla-lms' ); ?>">
</form>
</div>

<div class="yl-tile yl-card">
<?php if ( ! $q->have_posts() ) : ?>
	<div class="yl-empty yl-empty-lg">
	<span class="yl-empty-ic"><?php UI::e_icon( 'clipboard-check', 26 ); ?></span>
	<b><?php echo '' !== $search || $course ? esc_html__( 'No exams match', 'yalla-lms' ) : esc_html__( 'Create your first exam', 'yalla-lms' ); ?></b>
	<?php echo '' !== $search || $course ? esc_html__( 'Try another word or course.', 'yalla-lms' ) : esc_html__( 'Add questions of any of 16 types, or draw them at random from the question bank. Add the exam to a course from its curriculum.', 'yalla-lms' ); ?>
	<?php
	if ( '' === $search && ! $course && $can_new ) :
		?>
		<div style="margin-top:14px"><button class="yl-btn pri" type="button" data-ye-new><?php UI::e_icon( 'plus', 16 ); ?><?php esc_html_e( 'New exam', 'yalla-lms' ); ?></button></div><?php endif; ?>
	</div>
<?php else : ?>
<div class="yl-tbl-wrap">
<table class="yl-tbl ye-exams">
	<thead><tr><th><?php esc_html_e( 'Exam', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Questions', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Attempts', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Average', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Pass rate', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Status', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Updated', 'yalla-lms' ); ?></th><th></th></tr></thead>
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
		$cid    = Exam_Admin::course_of( $eid );
		$edit   = Yalla_Admin::url( 'exam', array( 'id' => $eid ) );
		$meta   = array();
		$meta[] = $cid ? get_the_title( $cid ) : __( 'Not in a course', 'yalla-lms' );
		if ( $set['time_limit'] ) {
			/* translators: %d: minutes */
			$meta[] = sprintf( __( '%d min', 'yalla-lms' ), $set['time_limit'] );
		}
		/* translators: %d: percent */
		$meta[] = sprintf( __( 'pass %d%%', 'yalla-lms' ), $set['pass_mark'] );
		?>
	<tr>
	<td><a class="yl-course-cell" href="<?php echo esc_url( $edit ); ?>"><span class="yl-cthumb ye-ethumb"><?php UI::e_icon( 'clipboard-check', 18 ); ?></span><span class="t"><b><?php echo esc_html( $p->post_title ); ?></b><span><?php echo esc_html( implode( ' · ', $meta ) ); ?></span></span></a></td>
	<td class="num"><?php echo esc_html( $tot['questions'] ); ?> <span class="yl-mut">· <?php echo esc_html( sprintf( /* translators: %s: points */ __( '%s pts', 'yalla-lms' ), $tot['points'] + 0 ) ); ?></span></td>
	<td class="num"><a href="<?php echo esc_url( Yalla_Admin::url( 'results', array( 'exam' => $eid ) ) ); ?>"><?php echo esc_html( number_format_i18n( $sum['finished'] ) ); ?></a>
		<?php
		if ( $sum['pending'] ) :
			?>
		<a class="yl-tag w" href="
			<?php
			echo esc_url(
				Yalla_Admin::url(
					'results',
					array(
						'exam' => $eid,
						'tab'  => 'pending',
					)
				)
			);
			?>
									"><?php echo esc_html( sprintf( /* translators: %d: count */ __( '%d to grade', 'yalla-lms' ), $sum['pending'] ) ); ?></a><?php endif; ?></td>
	<td class="num"><?php echo null !== $sum['average'] ? esc_html( ( $sum['average'] + 0 ) . '%' ) : '<span class="yl-faint">—</span>'; ?></td>
	<td class="num"><?php echo $sum['graded'] ? esc_html( round( $sum['passed'] * 100 / $sum['graded'] ) . '%' ) : '<span class="yl-faint">—</span>'; ?></td>
	<td><span class="yl-tag <?php echo 'publish' === $p->post_status ? 'ok' : ''; ?>"><?php echo 'publish' === $p->post_status ? esc_html__( 'Published', 'yalla-lms' ) : esc_html__( 'Draft', 'yalla-lms' ); ?></span></td>
	<td><?php /* translators: %s: time */ echo esc_html( sprintf( __( '%s ago', 'yalla-lms' ), human_time_diff( (int) get_post_modified_time( 'U', true, $p ) ) ) ); ?></td>
	<td class="yl-actions">
		<a class="yl-btn ghost" href="<?php echo esc_url( $edit ); ?>"><?php esc_html_e( 'Edit', 'yalla-lms' ); ?></a>
		<div class="yl-menu">
		<button class="yl-btn ghost yl-icon-btn" type="button" aria-label="<?php esc_attr_e( 'More actions', 'yalla-lms' ); ?>" aria-haspopup="true"><?php UI::e_icon( 'ellipsis', 18 ); ?></button>
		<div class="yl-menu-list" role="menu">
		<a role="menuitem" href="<?php echo esc_url( Yalla_Admin::url( 'results', array( 'exam' => $eid ) ) ); ?>"><?php UI::e_icon( 'bar-chart', 15 ); ?><?php esc_html_e( 'Results', 'yalla-lms' ); ?></a>
		<a role="menuitem" href="<?php echo esc_url( 'publish' === $p->post_status ? get_permalink( $p ) : get_preview_post_link( $p ) ); ?>" target="_blank" rel="noopener"><?php UI::e_icon( 'eye', 15 ); ?><?php esc_html_e( 'Preview', 'yalla-lms' ); ?></a>
		<?php if ( $can_new ) : ?>
		<button role="menuitem" type="button" data-ye-act="duplicate" data-id="<?php echo (int) $eid; ?>"><?php UI::e_icon( 'copy', 15 ); ?><?php esc_html_e( 'Duplicate', 'yalla-lms' ); ?></button>
			<?php
			if ( current_user_can( 'delete_post', $eid ) ) :
				?>
		<button role="menuitem" class="danger" type="button" data-ye-act="trash" data-id="<?php echo (int) $eid; ?>" data-ask="<?php esc_attr_e( 'Move this exam to the trash? Its results are kept.', 'yalla-lms' ); ?>"><?php UI::e_icon( 'trash-2', 15 ); ?><?php esc_html_e( 'Move to trash', 'yalla-lms' ); ?></button><?php endif; ?>
		<?php endif; ?>
		</div>
		</div>
	</td>
	</tr>
	<?php endforeach; ?>
	</tbody>
</table>
</div>
	<?php if ( $q->max_num_pages > 1 ) : ?>
<div class="yl-pager">
		<?php if ( $paged > 1 ) : ?>
	<a class="yl-btn" href="<?php echo esc_url( $page_url( array( 'p' => $paged - 1 ) ) ); ?>"><?php esc_html_e( 'Previous', 'yalla-lms' ); ?></a>
	<?php endif; ?>
	<span class="yl-mut"><?php echo esc_html( sprintf( /* translators: 1: page 2: pages */ __( 'Page %1$d of %2$d', 'yalla-lms' ), $paged, $q->max_num_pages ) ); ?></span>
		<?php if ( $paged < $q->max_num_pages ) : ?>
	<a class="yl-btn" href="<?php echo esc_url( $page_url( array( 'p' => $paged + 1 ) ) ); ?>"><?php esc_html_e( 'Next', 'yalla-lms' ); ?></a>
	<?php endif; ?>
</div>
	<?php endif; ?>
<?php endif; ?>
</div>
<?php
$ye_list = array(
	'rest'    => esc_url_raw( rest_url( 'yalla-lms/v1/builder/' ) ),
	'nonce'   => wp_create_nonce( 'wp_rest' ),
	'builder' => Yalla_Admin::url( 'exam' ),
	'course'  => $course,
	'failed'  => __( 'That didn’t work. Try again.', 'yalla-lms' ),
);
wp_add_inline_script(
	'yalla-admin',
	'window.yallaExamList = ' . wp_json_encode( $ye_list, JSON_HEX_TAG | JSON_HEX_AMP ) . ';' .
	'(function(){var L=window.yallaExamList,root=document.querySelector(".yl-root");if(!root||!L)return;' .
	'function go(id){var u=new URL(L.builder,window.location.href);if(u.origin!==window.location.origin)return;u.searchParams.set("id",String(parseInt(id,10)));window.location.href=u.href;}' .
	'function api(m,p,b){return fetch(L.rest+p,{method:m,credentials:"same-origin",headers:{"Content-Type":"application/json","X-WP-Nonce":L.nonce},body:b?JSON.stringify(b):undefined}).then(function(r){return r.json().then(function(d){if(!r.ok)throw d;return d;});});}' .
	'root.addEventListener("click",function(e){var n=e.target.closest("[data-ye-new]");if(n){n.disabled=true;api("POST","exams",L.course?{course:L.course}:{}).then(function(d){go(d.id);}).catch(function(d){n.disabled=false;window.alert((d&&d.message)||L.failed);});return;}' .
	'var a=e.target.closest("[data-ye-act]");if(!a)return;var act=a.getAttribute("data-ye-act"),id=parseInt(a.getAttribute("data-id"),10);if(a.getAttribute("data-ask")&&!window.confirm(a.getAttribute("data-ask")))return;a.disabled=true;' .
	'(act==="duplicate"?api("POST","exams/"+id+"/duplicate"):api("DELETE","exams/"+id)).then(function(d){if(act==="duplicate")go(d.id);else window.location.reload();}).catch(function(d){a.disabled=false;window.alert((d&&d.message)||L.failed);});});})();'
);
