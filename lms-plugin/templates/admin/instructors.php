<?php
/**
 * Instructors: everyone who teaches (with courses, students and ratings),
 * applications waiting for approval, adding an instructor, and one
 * instructor's page with suspend / restore / remove.
 *
 * @var \YallaLMS\Core\Settings $settings
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Admin\Yalla_Admin;
use YallaLMS\Courses\Instructors;
use YallaLMS\Courses\Builder_Rest;
use YallaLMS\Courses\Course;
use YallaLMS\Courses\Community;

defined( 'ABSPATH' ) || exit;

// phpcs:disable WordPress.Security.NonceVerification -- read-only filters.
$user_id = isset( $_GET['user'] ) ? absint( $_GET['user'] ) : 0;
$ins_tab = isset( $_GET['tab'] ) ? sanitize_key( $_GET['tab'] ) : 'all';
$search  = isset( $_GET['s'] ) ? sanitize_text_field( wp_unslash( $_GET['s'] ) ) : '';
$adding  = ! empty( $_GET['add'] );
// phpcs:enable
$initials   = function ( WP_User $u ) {
	$w = preg_split( '/\s+/u', Builder_Rest::user_name( $u ) );
	return mb_strtoupper( mb_substr( $w[0], 0, 1 ) . ( isset( $w[1] ) ? "\u{200C}" . mb_substr( $w[1], 0, 1 ) : '' ) );
};
$status_tag = array(
	'approved'  => array( 'ok', __( 'Active', 'yalla-lms' ) ),
	'pending'   => array( 'w', __( 'Applied', 'yalla-lms' ) ),
	'suspended' => array( 'b', __( 'Suspended', 'yalla-lms' ) ),
	''          => array( '', __( 'Course author', 'yalla-lms' ) ),
);
$action_btn = function ( $uid, $to, $label, $css = '', $ask = '', $back = '' ) {
	?>
	<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
	<input type="hidden" name="action" value="yalla_instructor_status"><input type="hidden" name="user" value="<?php echo (int) $uid; ?>"><input type="hidden" name="to" value="<?php echo esc_attr( $to ); ?>">
	<?php
	if ( $back ) :
		?>
		<input type="hidden" name="back" value="user"><?php endif; ?>
	<?php wp_nonce_field( 'yalla_instructor_status' ); ?>
	<button class="yl-btn <?php echo esc_attr( $css ); ?>" type="submit"<?php echo $ask ? ' data-yl-confirm="' . esc_attr( $ask ) . '"' : ''; ?>><?php echo esc_html( $label ); ?></button>
	</form>
	<?php
};

/* ---------------------------------------------------------- one instructor */
$u = $user_id ? get_userdata( $user_id ) : false;
if ( $u ) :
	$st      = Instructors::status( $u->ID );
	$stats   = Instructors::stats( $u->ID );
	$courses = Instructors::courses_of( $u->ID );
	$is_adm  = user_can( $u, 'manage_options' );
	$note    = (string) get_user_meta( $u->ID, Instructors::NOTE, true );
	$applied = (int) get_user_meta( $u->ID, Instructors::APPLIED, true );
	?>
<div class="yl-hd">
<div>
	<a class="yl-mut" style="font-size:14px" href="<?php echo esc_url( Yalla_Admin::url( 'instructors' ) ); ?>">← <?php esc_html_e( 'Instructors', 'yalla-lms' ); ?></a>
	<h1 class="yl-h1"><?php echo esc_html( Builder_Rest::user_name( $u ) ); ?></h1>
</div>
<div style="display:flex;gap:8px;flex-wrap:wrap">
	<?php if ( current_user_can( 'edit_user', $u->ID ) ) : ?>
	<a class="yl-btn" href="<?php echo esc_url( get_edit_user_link( $u->ID ) ); ?>"><?php UI::e_icon( 'user-pen', 15 ); ?><?php esc_html_e( 'Edit profile', 'yalla-lms' ); ?></a>
	<?php endif; ?>
	<?php
	if ( ! $is_adm && get_current_user_id() !== $u->ID && Yalla_Admin::may_act_on( $u->ID ) ) {
		if ( 'pending' === $st ) {
			$action_btn( $u->ID, 'reject', __( 'Decline', 'yalla-lms' ), '', __( 'Decline this application?', 'yalla-lms' ) );
			$action_btn( $u->ID, 'approve', __( 'Approve', 'yalla-lms' ), 'pri', '', 'user' );
		} elseif ( 'suspended' === $st ) {
			$action_btn( $u->ID, 'remove', __( 'Remove instructor role', 'yalla-lms' ), 'danger', __( 'Remove the Instructor role? Their courses stay as they are.', 'yalla-lms' ) );
			$action_btn( $u->ID, 'restore', __( 'Restore', 'yalla-lms' ), 'pri', '', 'user' );
		} elseif ( 'approved' === $st ) {
			$action_btn( $u->ID, 'remove', __( 'Remove instructor role', 'yalla-lms' ), 'danger', __( 'Remove the Instructor role? Their courses stay as they are.', 'yalla-lms' ) );
			$action_btn( $u->ID, 'suspend', __( 'Suspend', 'yalla-lms' ), '', __( 'Suspend this instructor? Their courses stay online but they can’t edit or teach.', 'yalla-lms' ), 'user' );
		} else {
			$action_btn( $u->ID, 'restore', __( 'Make instructor', 'yalla-lms' ), 'pri', '', 'user' );
		}
	}
	?>
</div>
</div>

<div class="yl-grid2 yl-student">
<div class="yl-tile yl-card">
	<div class="yl-person">
	<span class="yl-av lg"><?php echo esc_html( $initials( $u ) ); ?></span>
	<div class="t"><b><?php echo esc_html( Builder_Rest::user_name( $u ) ); ?></b><span><?php echo esc_html( $u->user_email ); ?></span></div>
	<span class="yl-tag <?php echo esc_attr( $is_adm ? 'brand' : $status_tag[ $st ][0] ); ?>"><?php echo esc_html( $is_adm ? __( 'Administrator', 'yalla-lms' ) : $status_tag[ $st ][1] ); ?></span>
	</div>
	<dl class="yl-dl">
	<dt><?php esc_html_e( 'Courses', 'yalla-lms' ); ?></dt><dd><?php echo esc_html( sprintf( /* translators: 1: published 2: all */ __( '%1$d published · %2$d in all', 'yalla-lms' ), $stats['published'], $stats['courses'] ) ); ?></dd>
	<dt><?php esc_html_e( 'Students', 'yalla-lms' ); ?></dt><dd><?php echo esc_html( number_format( $stats['students'] ) ); ?></dd>
	<dt><?php esc_html_e( 'Rating', 'yalla-lms' ); ?></dt><dd><?php echo $stats['reviews'] ? esc_html( sprintf( /* translators: 1: rating 2: reviews */ _n( '%1$s from %2$d review', '%1$s from %2$d reviews', $stats['reviews'], 'yalla-lms' ), number_format( $stats['rating'], 1 ), $stats['reviews'] ) ) : '—'; ?></dd>
	<dt><?php esc_html_e( 'Joined', 'yalla-lms' ); ?></dt><dd><?php echo esc_html( wp_date( 'j M Y', strtotime( $u->user_registered . ' UTC' ) ) ); ?></dd>
	<?php if ( $applied ) : ?>
	<dt><?php esc_html_e( 'Applied', 'yalla-lms' ); ?></dt><dd><?php echo esc_html( wp_date( 'j M Y', $applied ) ); ?></dd>
	<?php endif; ?>
	</dl>
	<?php if ( '' !== $note ) : ?>
	<div class="yl-answer" style="margin-top:16px;font-size:14px"><?php echo esc_html( $note ); ?></div>
	<?php endif; ?>
</div>
<div class="yl-tile yl-card">
	<div class="yl-h2"><?php esc_html_e( 'Courses', 'yalla-lms' ); ?></div>
	<?php if ( ! $courses ) : ?>
	<div class="yl-empty"><b><?php esc_html_e( 'No courses yet', 'yalla-lms' ); ?></b><?php esc_html_e( 'Courses they create or co-teach show here.', 'yalla-lms' ); ?></div>
		<?php
	else :
		foreach ( $courses as $cid ) :
			$rt = Community::rating( $cid );
			?>
	<a class="yl-li" href="<?php echo esc_url( Yalla_Admin::url( 'course', array( 'id' => $cid ) ) ); ?>">
	<span class="yl-tag"><?php UI::e_icon( 'book-open', 13 ); ?></span>
	<div class="t"><b><?php echo esc_html( get_the_title( $cid ) ); ?></b><span><?php echo esc_html( implode( ' · ', array_filter( array( (int) get_post_field( 'post_author', $cid ) === $u->ID ? __( 'Author', 'yalla-lms' ) : __( 'Co-instructor', 'yalla-lms' ), sprintf( /* translators: %d: students */ _n( '%d student', '%d students', Course::student_count( $cid ), 'yalla-lms' ), Course::student_count( $cid ) ), $rt['count'] ? number_format( $rt['avg'], 1 ) . ' / 5' : '' ) ) ) ); ?></span></div>
	<span class="yl-tag <?php echo 'publish' === get_post_status( $cid ) ? 'ok' : ''; ?>"><?php echo esc_html( get_post_status_object( get_post_status( $cid ) )->label ); ?></span>
	</a>
			<?php
		endforeach;
	endif;
	?>
</div>
</div>
	<?php
	/**
	 * After one instructor's details (the marketplace adds their earnings and commission rate).
	 *
	 * @param WP_User $u Instructor.
	 */
	do_action( 'yalla_lms_admin_instructor_detail', $u );
	return;
endif;

/* -------------------------------------------------------------------- list */
$all    = Instructors::ids();
$rows   = array();
$counts = array(
	'all'       => 0,
	'pending'   => 0,
	'suspended' => 0,
);
$needle = mb_strtolower( $search );
foreach ( $all as $id ) {
	$x = get_userdata( $id );
	if ( ! $x ) {
		continue;
	}
	$st = Instructors::status( $id );
	if ( 'pending' === $st ) {
		++$counts['pending'];
	} elseif ( 'suspended' === $st ) {
		++$counts['suspended'];
	}
	if ( 'pending' !== $st ) {
		++$counts['all'];
	}
	if ( ( 'all' === $ins_tab && 'pending' === $st ) || ( 'all' !== $ins_tab && $st !== $ins_tab ) ) {
		continue;
	}
	if ( '' !== $needle && false === mb_strpos( mb_strtolower( Builder_Rest::user_name( $x ) . ' ' . $x->user_email ), $needle ) ) {
		continue;
	}
	$rows[] = array( $x, $st );
}
$approval = $settings->enabled( 'general.approve_new_instructors_manually' );
?>
<div class="yl-hd">
<div><div class="yl-mut" style="font-size:14px"><?php echo esc_html( sprintf( /* translators: %s: number */ _n( '%s instructor', '%s instructors', $counts['all'], 'yalla-lms' ), number_format( $counts['all'] ) ) ); ?></div><h1 class="yl-h1"><?php esc_html_e( 'Instructors', 'yalla-lms' ); ?></h1></div>
<div style="display:flex;gap:8px;flex-wrap:wrap">
	<?php if ( current_user_can( 'manage_options' ) ) : ?>
	<a class="yl-btn" href="<?php echo esc_url( Yalla_Admin::url( 'settings', array( 'tab' => 'general' ) ) ); ?>"><?php UI::e_icon( 'settings', 15 ); ?><?php esc_html_e( 'Instructor settings', 'yalla-lms' ); ?></a>
	<?php endif; ?>
	<a class="yl-btn pri" href="<?php echo esc_url( Yalla_Admin::url( 'instructors', array( 'add' => 1 ) ) ); ?>"><?php UI::e_icon( 'user-plus', 16 ); ?><?php esc_html_e( 'Add instructor', 'yalla-lms' ); ?></a>
</div>
</div>

<?php if ( $adding ) : ?>
<form class="yl-tile yl-card yl-ins-add" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
	<input type="hidden" name="action" value="yalla_instructor_add"><?php wp_nonce_field( 'yalla_instructor_add' ); ?>
	<div class="yl-h2"><?php esc_html_e( 'Add an instructor', 'yalla-lms' ); ?><a href="<?php echo esc_url( Yalla_Admin::url( 'instructors' ) ); ?>"><?php esc_html_e( 'Cancel', 'yalla-lms' ); ?></a></div>
	<p class="yl-mut" style="margin:-6px 0 16px;font-size:14px"><?php esc_html_e( 'If the email already has an account, that person becomes an instructor and keeps their other roles. Otherwise a new account is made.', 'yalla-lms' ); ?></p>
	<div class="yl-lrow">
	<div class="yl-lf"><label class="yl-lab2" for="yl-ins-email"><?php esc_html_e( 'Email', 'yalla-lms' ); ?></label><input class="yl-field" id="yl-ins-email" type="email" name="email" required autocomplete="off"></div>
	<div class="yl-lf"><label class="yl-lab2" for="yl-ins-name"><?php esc_html_e( 'Full name', 'yalla-lms' ); ?> <span class="yl-mut" style="font-weight:500"><?php esc_html_e( 'for new accounts', 'yalla-lms' ); ?></span></label><input class="yl-field" id="yl-ins-name" name="name" autocomplete="off"></div>
	</div>
	<label class="yl-check2"><input type="checkbox" name="notify" value="1" checked><span><?php esc_html_e( 'Email new accounts a link to set their password', 'yalla-lms' ); ?></span></label>
	<div class="yl-lsave"><button class="yl-btn pri" type="submit"><?php esc_html_e( 'Add instructor', 'yalla-lms' ); ?></button></div>
</form>
<?php endif; ?>

<div class="yl-tabsbar">
<nav class="yl-ptabs" aria-label="<?php esc_attr_e( 'Instructors', 'yalla-lms' ); ?>">
	<a class="<?php echo 'all' === $ins_tab ? 'on' : ''; ?>" href="<?php echo esc_url( Yalla_Admin::url( 'instructors' ) ); ?>"><?php esc_html_e( 'All', 'yalla-lms' ); ?> <span><?php echo esc_html( (string) $counts['all'] ); ?></span></a>
	<a class="<?php echo 'pending' === $ins_tab ? 'on' : ''; ?>" href="<?php echo esc_url( Yalla_Admin::url( 'instructors', array( 'tab' => 'pending' ) ) ); ?>"><?php esc_html_e( 'Applications', 'yalla-lms' ); ?> <span><?php echo esc_html( (string) $counts['pending'] ); ?></span></a>
	<a class="<?php echo 'suspended' === $ins_tab ? 'on' : ''; ?>" href="<?php echo esc_url( Yalla_Admin::url( 'instructors', array( 'tab' => 'suspended' ) ) ); ?>"><?php esc_html_e( 'Suspended', 'yalla-lms' ); ?> <span><?php echo esc_html( (string) $counts['suspended'] ); ?></span></a>
</nav>
<form class="yl-inline" method="get" action="<?php echo esc_url( admin_url( 'admin.php' ) ); ?>">
	<input type="hidden" name="page" value="yalla"><input type="hidden" name="view" value="instructors"><input type="hidden" name="tab" value="<?php echo esc_attr( $ins_tab ); ?>">
	<input class="yl-field" type="search" name="s" value="<?php echo esc_attr( $search ); ?>" placeholder="<?php esc_attr_e( 'Name or email', 'yalla-lms' ); ?>" aria-label="<?php esc_attr_e( 'Search instructors', 'yalla-lms' ); ?>">
	<button class="yl-btn" type="submit"><?php UI::e_icon( 'search', 15 ); ?><?php esc_html_e( 'Search', 'yalla-lms' ); ?></button>
</form>
</div>

<?php if ( 'pending' === $ins_tab ) : ?>
<div class="yl-alert"><?php UI::e_icon( 'info', 17 ); ?><div><?php echo $approval ? esc_html__( 'Settings › General asks you to approve new instructors. People who apply wait here.', 'yalla-lms' ) : esc_html__( 'New instructors are approved automatically (Settings › General). Applications only wait here when manual approval is on.', 'yalla-lms' ); ?></div></div>
<?php endif; ?>

<div class="yl-tile yl-card">
<?php if ( ! $rows ) : ?>
	<div class="yl-empty yl-empty-lg"><span class="yl-empty-ic"><?php UI::e_icon( 'graduation-cap', 24 ); ?></span><b><?php echo 'pending' === $ins_tab ? esc_html__( 'No applications waiting', 'yalla-lms' ) : ( '' !== $search ? esc_html__( 'No instructors match', 'yalla-lms' ) : esc_html__( 'No instructors here', 'yalla-lms' ) ); ?></b><?php esc_html_e( 'Add an instructor, or let people apply from the website.', 'yalla-lms' ); ?></div>
<?php else : ?>
<div class="yl-tbl-wrap">
<table class="yl-tbl yl-tbl-min">
	<thead><tr><th><?php esc_html_e( 'Instructor', 'yalla-lms' ); ?></th><th class="r"><?php esc_html_e( 'Courses', 'yalla-lms' ); ?></th><th class="r"><?php esc_html_e( 'Students', 'yalla-lms' ); ?></th><th class="r"><?php esc_html_e( 'Rating', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Status', 'yalla-lms' ); ?></th><th><?php echo 'pending' === $ins_tab ? esc_html__( 'Applied', 'yalla-lms' ) : esc_html__( 'Joined', 'yalla-lms' ); ?></th><th></th></tr></thead>
	<tbody>
	<?php
	foreach ( $rows as $row ) :
		list( $x, $st ) = $row;
		$stats          = Instructors::stats( $x->ID );
		$is_adm         = user_can( $x, 'manage_options' );
		$applied        = (int) get_user_meta( $x->ID, Instructors::APPLIED, true );
		?>
	<tr>
	<td><a class="yl-person sm" href="<?php echo esc_url( Yalla_Admin::url( 'instructors', array( 'user' => $x->ID ) ) ); ?>"><span class="yl-av"><?php echo esc_html( $initials( $x ) ); ?></span><span class="t"><b><?php echo esc_html( Builder_Rest::user_name( $x ) ); ?></b><span><?php echo esc_html( $x->user_email ); ?></span></span></a></td>
	<td class="num r"><?php echo esc_html( $stats['published'] . ' / ' . $stats['courses'] ); ?></td>
	<td class="num r"><?php echo esc_html( number_format( $stats['students'] ) ); ?></td>
	<td class="num r"><?php echo $stats['reviews'] ? esc_html( number_format( $stats['rating'], 1 ) ) . ' <span class="yl-mut">(' . esc_html( (string) $stats['reviews'] ) . ')</span>' : '<span class="yl-mut">—</span>'; ?></td>
	<td><span class="yl-tag <?php echo esc_attr( $is_adm ? 'brand' : $status_tag[ $st ][0] ); ?>"><?php echo esc_html( $is_adm ? __( 'Administrator', 'yalla-lms' ) : $status_tag[ $st ][1] ); ?></span></td>
	<td><?php echo esc_html( wp_date( 'j M Y', 'pending' === $st && $applied ? $applied : strtotime( $x->user_registered . ' UTC' ) ) ); ?></td>
	<td class="yl-actions">
		<?php if ( 'pending' === $st ) : ?>
		<div class="yl-row-acts">
			<?php
			$action_btn( $x->ID, 'reject', __( 'Decline', 'yalla-lms' ), 'ghost', __( 'Decline this application?', 'yalla-lms' ) );
			$action_btn( $x->ID, 'approve', __( 'Approve', 'yalla-lms' ), 'pri' );
			?>
		</div>
		<?php else : ?>
		<a class="yl-btn ghost" href="<?php echo esc_url( Yalla_Admin::url( 'instructors', array( 'user' => $x->ID ) ) ); ?>"><?php esc_html_e( 'Manage', 'yalla-lms' ); ?></a>
		<?php endif; ?>
	</td>
	</tr>
	<?php endforeach; ?>
	</tbody>
</table>
</div>
<?php endif; ?>
</div>
