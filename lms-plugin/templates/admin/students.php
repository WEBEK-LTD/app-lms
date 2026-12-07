<?php
/**
 * Students: list, one student's devices and sign-in history, and the
 * leak tracer (type the ID code seen on a leaked screenshot or file).
 *
 * @var \YallaLMS\Core\Settings $settings
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Admin\Yalla_Admin;
use YallaLMS\Auth\Phone;
use YallaLMS\Core\Installer;
use YallaLMS\Protection\Watermark;

defined( 'ABSPATH' ) || exit;

global $wpdb;
// phpcs:disable WordPress.Security.NonceVerification -- read-only filters.
$search  = isset( $_GET['s'] ) ? sanitize_text_field( wp_unslash( $_GET['s'] ) ) : '';
$trace   = isset( $_GET['trace'] ) ? sanitize_text_field( wp_unslash( $_GET['trace'] ) ) : '';
$user_id = isset( $_GET['user'] ) ? absint( $_GET['user'] ) : 0;
$paged   = isset( $_GET['p'] ) ? max( 1, absint( $_GET['p'] ) ) : 1;
// phpcs:enable
$devices   = yalla_lms()->protection() ? yalla_lms()->protection()->devices() : null;
$dev_table = Installer::table( 'devices' );
$log_table = Installer::table( 'auth_log' );

$phone_of    = function ( $uid ) {
	$p = (string) get_user_meta( $uid, Phone::META, true );
	return '' !== $p ? UI::mask_target( '+' . $p ) : '';
};
$ago         = function ( $mysql_gmt ) {
	if ( ! $mysql_gmt || '0000-00-00 00:00:00' === $mysql_gmt ) {
		return '—';
	}
	/* translators: %s: time span */
	return sprintf( __( '%s ago', 'yalla-lms' ), human_time_diff( strtotime( $mysql_gmt . ' UTC' ) ) );
};
$initials    = function ( WP_User $u ) {
	$n = trim( $u->first_name . ' ' . $u->last_name );
	$n = '' !== $n ? $n : $u->display_name;
	$w = preg_split( '/\s+/u', $n );
	return mb_strtoupper( mb_substr( $w[0], 0, 1 ) . ( isset( $w[1] ) ? "\u{200C}" . mb_substr( $w[1], 0, 1 ) : '' ) );
};
$name_of     = function ( WP_User $u ) {
	$n = trim( $u->first_name . ' ' . $u->last_name );
	return '' !== $n ? $n : $u->display_name;
};
$event_label = array(
	'signed_in'              => __( 'Signed in', 'yalla-lms' ),
	'registered'             => __( 'Created the account', 'yalla-lms' ),
	'password_reset'         => __( 'Reset the password', 'yalla-lms' ),
	'password_wrong'         => __( 'Wrong password', 'yalla-lms' ),
	'sign_in_refused'        => __( 'Sign-in refused (device limit)', 'yalla-lms' ),
	'shared_account'         => __( 'Possible shared account', 'yalla-lms' ),
	'protect_tamper'         => __( 'Tried to remove the watermark', 'yalla-lms' ),
	'protect_devtools'       => __( 'Opened developer tools on a lesson', 'yalla-lms' ),
	'protect_screenshot_key' => __( 'Pressed a screenshot shortcut', 'yalla-lms' ),
	'protect_print'          => __( 'Tried to print a lesson', 'yalla-lms' ),
	'code_sent'              => __( 'Sign-in code sent', 'yalla-lms' ),
	'code_blocked'           => __( 'Sign-in code blocked (too many requests)', 'yalla-lms' ),
	'code_wrong'             => __( 'Wrong sign-in code', 'yalla-lms' ),
);
?>
<?php
/* ---------------------------------------------------------------- one student */
$u = $user_id && Yalla_Admin::may_act_on( $user_id ) ? get_userdata( $user_id ) : false; // The team sees students only, never staff accounts.
if ( $u ) :
	$rows = $devices ? $devices->active( $user_id ) : array();
	$log  = $wpdb->get_results( $wpdb->prepare( "SELECT * FROM {$log_table} WHERE user_id = %d ORDER BY id DESC LIMIT 20", $user_id ) ); // phpcs:ignore WordPress.DB
	$code = Watermark::code( $user_id );
	$flag = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM {$log_table} WHERE user_id = %d AND event IN ('shared_account','protect_tamper') AND created_at > %s", $user_id, gmdate( 'Y-m-d H:i:s', time() - 30 * DAY_IN_SECONDS ) ) ); // phpcs:ignore WordPress.DB
	?>
<div class="yl-hd">
<div>
	<a class="yl-mut" style="font-size:14px" href="<?php echo esc_url( Yalla_Admin::url( 'students' ) ); ?>">← <?php esc_html_e( 'Students', 'yalla-lms' ); ?></a>
	<h1 class="yl-h1"><?php echo esc_html( $name_of( $u ) ); ?></h1>
</div>
<div style="display:flex;gap:8px;flex-wrap:wrap">
	<?php if ( \YallaLMS\Admin\Bulk_Enrol::allowed() ) : ?>
	<a class="yl-btn" href="<?php echo esc_url( Yalla_Admin::url( 'enrol', array( 'user' => $user_id ) ) ); ?>"><?php UI::e_icon( 'user-plus', 15 ); ?><?php esc_html_e( 'Add to courses', 'yalla-lms' ); ?></a>
	<?php endif; ?>
	<a class="yl-btn" href="<?php echo esc_url( get_edit_user_link( $user_id ) ); ?>"><?php UI::e_icon( 'user-pen', 15 ); ?><?php esc_html_e( 'Edit profile', 'yalla-lms' ); ?></a>
	<?php if ( $rows ) : ?>
	<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
	<input type="hidden" name="action" value="yalla_devices_reset"><input type="hidden" name="user" value="<?php echo (int) $user_id; ?>"><?php wp_nonce_field( 'yalla_devices_reset' ); ?>
	<button class="yl-btn danger" type="submit" data-yl-confirm="<?php esc_attr_e( 'Sign this student out on every device?', 'yalla-lms' ); ?>"><?php UI::e_icon( 'log-out', 15 ); ?><?php esc_html_e( 'Sign out everywhere', 'yalla-lms' ); ?></button>
	</form>
	<?php endif; ?>
</div>
</div>

<div class="yl-grid2 yl-student">
<div class="yl-tile yl-card">
	<div class="yl-person">
	<span class="yl-av lg"><?php echo esc_html( $initials( $u ) ); ?></span>
	<div class="t">
	<b><?php echo esc_html( $name_of( $u ) ); ?></b>
	<span><?php echo esc_html( implode( ' · ', array_filter( array( is_email( $u->user_email ) ? $u->user_email : '', $phone_of( $user_id ) ) ) ) ); ?></span>
	</div>
	<?php
	if ( $flag ) :
		?>
		<span class="yl-tag w"><?php UI::e_icon( 'shield-alert', 13 ); ?><?php esc_html_e( 'Needs a look', 'yalla-lms' ); ?></span><?php endif; ?>
	</div>
	<dl class="yl-dl">
	<dt><?php esc_html_e( 'Watermark ID', 'yalla-lms' ); ?></dt><dd><code><?php echo esc_html( $code ); ?></code></dd>
	<dt><?php esc_html_e( 'Joined', 'yalla-lms' ); ?></dt><dd><?php echo esc_html( wp_date( get_option( 'date_format' ), strtotime( $u->user_registered . ' UTC' ) ) ); ?></dd>
	<dt><?php esc_html_e( 'Active devices', 'yalla-lms' ); ?></dt><dd><?php echo esc_html( count( $rows ) . ' / ' . ( $devices ? $devices->limit() : '—' ) ); ?></dd>
	<dt><?php esc_html_e( 'Phone verified', 'yalla-lms' ); ?></dt><dd><?php echo get_user_meta( $user_id, 'yalla_phone_verified', true ) ? esc_html__( 'Yes', 'yalla-lms' ) : esc_html__( 'No', 'yalla-lms' ); ?></dd>
	</dl>
</div>

<div class="yl-tile yl-card">
	<div class="yl-h2"><?php esc_html_e( 'Devices', 'yalla-lms' ); ?><span class="yl-mut" style="font-size:13px;font-weight:500"><?php echo esc_html( sprintf( /* translators: %d: limit */ __( 'Limit %d', 'yalla-lms' ), $devices ? $devices->limit() : 0 ) ); ?></span></div>
	<?php if ( ! $rows ) : ?>
	<div class="yl-empty"><b><?php esc_html_e( 'Not signed in anywhere', 'yalla-lms' ); ?></b><?php esc_html_e( 'Devices show here while the student is signed in.', 'yalla-lms' ); ?></div>
		<?php
	else :
		foreach ( array_reverse( $rows ) as $r ) :
			?>
	<div class="yl-li">
	<span class="yl-tag"><?php UI::e_icon( preg_match( '/iPhone|Android|iPad/', $r['label'] ) ? 'smartphone' : 'laptop', 14 ); ?></span>
	<div class="t"><b><?php echo esc_html( $r['label'] ); ?></b><span><?php echo esc_html( implode( ' · ', array_filter( array( $r['city'], $r['country'], $r['ip'] ) ) ) . ' · ' . sprintf( /* translators: %s: time ago */ __( 'active %s', 'yalla-lms' ), $ago( $r['last_seen'] ) ) ); ?></span></div>
	<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
	<input type="hidden" name="action" value="yalla_device_signout"><input type="hidden" name="user" value="<?php echo (int) $user_id; ?>"><input type="hidden" name="device" value="<?php echo (int) $r['id']; ?>"><?php wp_nonce_field( 'yalla_device_signout' ); ?>
	<button class="yl-btn ghost" type="submit"><?php esc_html_e( 'Sign out', 'yalla-lms' ); ?></button>
	</form>
	</div>
			<?php
	endforeach;
endif;
	?>
</div>
</div>

<div class="yl-tile yl-card" style="margin-top:14px">
<div class="yl-h2"><?php esc_html_e( 'Sign-in and protection activity', 'yalla-lms' ); ?></div>
	<?php if ( ! $log ) : ?>
	<div class="yl-empty"><?php esc_html_e( 'Nothing recorded yet.', 'yalla-lms' ); ?></div>
		<?php
else :
	foreach ( $log as $l ) :
		?>
	<div class="yl-li">
	<span class="yl-tag <?php echo $l->ok ? 'ok' : ( 0 === strpos( $l->event, 'protect_' ) || 'shared_account' === $l->event ? 'w' : '' ); ?>"><?php UI::e_icon( $l->ok ? 'check' : ( 0 === strpos( $l->event, 'protect_' ) || 'shared_account' === $l->event ? 'shield-alert' : 'info' ), 13 ); ?></span>
	<div class="t"><b><?php echo esc_html( 'code_sent' === $l->event && ! $l->ok ? __( 'Sign-in code not delivered', 'yalla-lms' ) : ( isset( $event_label[ $l->event ] ) ? $event_label[ $l->event ] : ucfirst( str_replace( '_', ' ', $l->event ) ) ) ); ?></b><span><?php echo esc_html( trim( implode( ' · ', array_filter( array( $l->channel, $l->explanation, $l->ip ) ) ) ) ); ?></span></div>
	<span class="yl-mut" style="font-size:13px;white-space:nowrap"><?php echo esc_html( $ago( $l->created_at ) ); ?></span>
	</div>
		<?php
	endforeach;
endif;
?>
</div>

	<?php
	/* -------------------------------------------------------------------- list */
else :
	$traced = null;
	if ( '' !== $trace ) {
		$tid    = Watermark::decode( preg_replace( '/^ID\s*/i', '', $trace ) );
		$traced = $tid && Yalla_Admin::may_act_on( $tid ) ? get_userdata( $tid ) : false;
	}
	$args = array(
		'role__not_in' => array_merge( array( 'administrator', 'editor', 'shop_manager', 'yalla_instructor' ), array_keys( \YallaLMS\Admin\Access::roles() ) ), // Staff and the team are not students.
		'number'       => Yalla_Admin::per_page(),
		'paged'        => $paged,
		'orderby'      => 'registered',
		'order'        => 'DESC',
		'count_total'  => true,
	);
	if ( '' !== $search ) {
		$digits = preg_replace( '/\D/', '', $search );
		if ( strlen( $digits ) >= 6 && strlen( $digits ) >= strlen( preg_replace( '/\s/', '', $search ) ) - 2 ) {
			$args['meta_query'] = array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query -- a student search by phone, from the admin only.
				array(
					'key'     => Phone::META,
					'value'   => ltrim( $digits, '0' ),
					'compare' => 'LIKE',
				),
			); // phpcs:ignore WordPress.DB.SlowDBQuery
		} else {
			$args['search']         = '*' . $search . '*';
			$args['search_columns'] = array( 'user_login', 'user_email', 'display_name' );
		}
	}
	$q     = new WP_User_Query( $args );
	$users = $q->get_results();
	$total = (int) $q->get_total();
	$ids   = wp_list_pluck( $users, 'ID' );
	$dev   = array();
	$flags = array();
	if ( $ids ) {
		$in = implode( ',', array_map( 'intval', $ids ) );
		foreach ( (array) $wpdb->get_results( "SELECT user_id, COUNT(*) n, MAX(last_seen) seen FROM {$dev_table} WHERE user_id IN ({$in}) GROUP BY user_id" ) as $r ) { // phpcs:ignore WordPress.DB
			$dev[ (int) $r->user_id ] = $r;
		}
		foreach ( (array) $wpdb->get_col( $wpdb->prepare( "SELECT DISTINCT user_id FROM {$log_table} WHERE user_id IN ({$in}) AND event IN ('shared_account','protect_tamper') AND created_at > %s", gmdate( 'Y-m-d H:i:s', time() - 30 * DAY_IN_SECONDS ) ) ) as $fid ) { // phpcs:ignore WordPress.DB
			$flags[ (int) $fid ] = true;
		}
	}
	?>
<div class="yl-hd">
<div><div class="yl-mut" style="font-size:14px"><?php echo esc_html( sprintf( /* translators: %s: number */ _n( '%s student', '%s students', $total, 'yalla-lms' ), number_format_i18n( $total ) ) ); ?></div><h1 class="yl-h1"><?php esc_html_e( 'Students', 'yalla-lms' ); ?></h1></div>
<form class="yl-inline" method="get" action="<?php echo esc_url( admin_url( 'admin.php' ) ); ?>">
	<input type="hidden" name="page" value="yalla"><input type="hidden" name="view" value="students">
	<input class="yl-field" type="search" name="s" value="<?php echo esc_attr( $search ); ?>" placeholder="<?php esc_attr_e( 'Name, email or phone', 'yalla-lms' ); ?>" aria-label="<?php esc_attr_e( 'Search students', 'yalla-lms' ); ?>">
	<button class="yl-btn" type="submit"><?php UI::e_icon( 'search', 15 ); ?><?php esc_html_e( 'Search', 'yalla-lms' ); ?></button>
	<?php if ( \YallaLMS\Admin\Bulk_Enrol::allowed() ) : ?>
	<a class="yl-btn pri" href="<?php echo esc_url( Yalla_Admin::url( 'enrol' ) ); ?>"><?php UI::e_icon( 'user-plus', 15 ); ?><?php esc_html_e( 'Enrol students', 'yalla-lms' ); ?></a>
	<?php endif; ?>
</form>
</div>

<div class="yl-tile yl-card yl-trace">
<div class="yl-trace-in">
	<span class="yl-trace-ic"><?php UI::e_icon( 'scan-search', 22 ); ?></span>
	<div class="t"><b><?php esc_html_e( 'Found a leaked screenshot or file?', 'yalla-lms' ); ?></b><span><?php esc_html_e( 'Type the ID printed in its watermark (for example 5-2B1IK0) to see which student it belongs to.', 'yalla-lms' ); ?></span></div>
	<form class="yl-inline" method="get" action="<?php echo esc_url( admin_url( 'admin.php' ) ); ?>">
	<input type="hidden" name="page" value="yalla"><input type="hidden" name="view" value="students">
	<input class="yl-field mono" type="text" name="trace" value="<?php echo esc_attr( $trace ); ?>" placeholder="5-2B1IK0" aria-label="<?php esc_attr_e( 'Watermark ID', 'yalla-lms' ); ?>" autocomplete="off" spellcheck="false">
	<button class="yl-btn pri" type="submit"><?php esc_html_e( 'Find student', 'yalla-lms' ); ?></button>
	</form>
</div>
	<?php if ( null !== $traced ) : ?>
		<?php if ( $traced ) : ?>
	<a class="yl-li yl-trace-hit" href="<?php echo esc_url( Yalla_Admin::url( 'students', array( 'user' => $traced->ID ) ) ); ?>">
	<span class="yl-av"><?php echo esc_html( $initials( $traced ) ); ?></span>
	<div class="t"><b><?php echo esc_html( $name_of( $traced ) ); ?></b><span><?php echo esc_html( implode( ' · ', array_filter( array( is_email( $traced->user_email ) ? $traced->user_email : '', $phone_of( $traced->ID ), sprintf( /* translators: %s: student or certificate code */ __( 'ID %s', 'yalla-lms' ), Watermark::code( $traced->ID ) ) ) ) ) ); ?></span></div>
	<span class="yl-tag ok"><?php UI::e_icon( 'check', 13 ); ?><?php esc_html_e( 'Genuine ID', 'yalla-lms' ); ?></span>
	</a>
	<?php else : ?>
	<div class="yl-msg-b"><?php esc_html_e( 'No student has this ID. Check the characters, or the mark may have been edited.', 'yalla-lms' ); ?></div>
	<?php endif; ?>
<?php endif; ?>
</div>

<div class="yl-tile yl-card" style="margin-top:14px">
	<?php if ( ! $users ) : ?>
	<div class="yl-empty"><b><?php echo '' !== $search ? esc_html__( 'No students match', 'yalla-lms' ) : esc_html__( 'No students yet', 'yalla-lms' ); ?></b><?php echo '' !== $search ? esc_html__( 'Try part of the name, the email, or the phone number.', 'yalla-lms' ) : esc_html__( 'Students appear here after they create an account.', 'yalla-lms' ); ?></div>
<?php else : ?>
<div class="yl-tbl-wrap">
<table class="yl-tbl">
	<thead><tr><th><?php esc_html_e( 'Student', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Phone', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Joined', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Devices', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Last active', 'yalla-lms' ); ?></th><th></th></tr></thead>
	<tbody>
	<?php
	foreach ( $users as $u ) :
			$d = isset( $dev[ $u->ID ] ) ? $dev[ $u->ID ] : null;
		?>
	<tr>
	<td><a class="yl-person sm" href="<?php echo esc_url( Yalla_Admin::url( 'students', array( 'user' => $u->ID ) ) ); ?>"><span class="yl-av"><?php echo esc_html( $initials( $u ) ); ?></span><span class="t"><b><?php echo esc_html( $name_of( $u ) ); ?></b><span><?php echo esc_html( is_email( $u->user_email ) ? $u->user_email : '—' ); ?></span></span></a></td>
	<td class="num"><?php echo esc_html( $phone_of( $u->ID ) ? $phone_of( $u->ID ) : '—' ); ?></td>
	<td><?php echo esc_html( wp_date( 'j M Y', strtotime( $u->user_registered . ' UTC' ) ) ); ?></td>
	<td class="num"><?php echo esc_html( $d ? (int) $d->n : 0 ); ?></td>
	<td><?php echo esc_html( $d ? $ago( $d->seen ) : '—' ); ?></td>
	<td style="text-align:end">
		<?php
		if ( isset( $flags[ $u->ID ] ) ) :
			?>
		<span class="yl-tag w"><?php UI::e_icon( 'shield-alert', 13 ); ?><?php esc_html_e( 'Needs a look', 'yalla-lms' ); ?></span><?php endif; ?></td>
	</tr>
	<?php endforeach; ?>
	</tbody>
</table>
</div>
	<?php
		$pages = (int) ceil( $total / Yalla_Admin::per_page() );
	if ( $pages > 1 ) :
		?>
<div class="yl-pager">
		<?php
		if ( $paged > 1 ) :
			?>
				<a class="yl-btn" href="
				<?php
				echo esc_url(
					Yalla_Admin::url(
						'students',
						array(
							's' => $search,
							'p' => $paged - 1,
						)
					)
				);
				?>
				"><?php esc_html_e( 'Previous', 'yalla-lms' ); ?></a><?php endif; ?>
	<span class="yl-mut"><?php echo esc_html( sprintf( /* translators: 1: page 2: pages */ __( 'Page %1$d of %2$d', 'yalla-lms' ), $paged, $pages ) ); ?></span>
		<?php
		if ( $paged < $pages ) :
			?>
				<a class="yl-btn" href="
				<?php
				echo esc_url(
					Yalla_Admin::url(
						'students',
						array(
							's' => $search,
							'p' => $paged + 1,
						)
					)
				);
				?>
				"><?php esc_html_e( 'Next', 'yalla-lms' ); ?></a><?php endif; ?>
</div>
	<?php endif; ?>
<?php endif; ?>
</div>
<?php endif; ?>
