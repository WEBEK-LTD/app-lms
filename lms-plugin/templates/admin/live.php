<?php
/**
 * Live Classes: upcoming and past sessions, and the form for one session
 * (Zoom, Google Meet or any link), with its reminder and recording.
 *
 * @var \YallaLMS\Core\Settings $settings
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Admin\Yalla_Admin;
use YallaLMS\Courses\Course;
use YallaLMS\Courses\Post_Types;
use YallaLMS\Live\Live;
use YallaLMS\Live\Schedule;
use YallaLMS\Live\Reminders;
use YallaLMS\Live\Zoom;

defined( 'ABSPATH' ) || exit;

// phpcs:disable WordPress.Security.NonceVerification -- read-only filters.
$live_id  = isset( $_GET['id'] ) ? absint( $_GET['id'] ) : 0;
$is_new   = ! empty( $_GET['new'] );
$live_tab = isset( $_GET['tab'] ) && 'past' === $_GET['tab'] ? 'past' : 'upcoming';
$paged    = isset( $_GET['p'] ) ? max( 1, absint( $_GET['p'] ) ) : 1;
// phpcs:enable
$uid       = get_current_user_id();
$zoom      = new Zoom( $settings );
$connected = $zoom->connected();
$site_tz   = Live::site_timezone();
$providers = array(
	'zoom'   => __( 'Zoom', 'yalla-lms' ),
	'meet'   => __( 'Google Meet', 'yalla-lms' ),
	'custom' => __( 'Other link', 'yalla-lms' ),
);
$states    = array(
	'upcoming'  => array( '', __( 'Upcoming', 'yalla-lms' ) ),
	'open'      => array( 'brand', __( 'Join is open', 'yalla-lms' ) ),
	'live'      => array( 'ok', __( 'Live now', 'yalla-lms' ) ),
	'ended'     => array( 'w', __( 'Ended · no recording', 'yalla-lms' ) ),
	'recording' => array( 'ok', __( 'Recording added', 'yalla-lms' ) ),
);
$when      = function ( $ts, $tz ) {
	$zone = new DateTimeZone( $tz );
	return wp_date( 'D j M Y · H:i', $ts, $zone );
};

/* ------------------------------------------------------------- one session */
if ( $live_id || $is_new ) :
	$s = $live_id ? Live::get( $live_id ) : null;
	if ( $live_id && ( ! $s || ! Live::can_manage( $live_id ) ) ) :
		?>
<div class="yl-tile yl-card yl-empty yl-empty-lg"><span class="yl-empty-ic"><?php UI::e_icon( 'video', 24 ); ?></span><b><?php esc_html_e( 'Live class not found', 'yalla-lms' ); ?></b><a class="yl-btn" style="margin-top:14px" href="<?php echo esc_url( Yalla_Admin::url( 'live' ) ); ?>"><?php esc_html_e( 'All live classes', 'yalla-lms' ); ?></a></div>
		<?php
		return;
	endif;
	$draft = get_transient( 'yalla_live_draft_' . $uid );
	delete_transient( 'yalla_live_draft_' . $uid );
	$start = $s ? $s['starts_at'] : ( ceil( time() / HOUR_IN_SECONDS ) + 24 ) * HOUR_IN_SECONDS;
	$tz    = $s ? $s['timezone'] : $site_tz;
	$v     = array(
		'title'         => $s ? $s['title'] : '',
		'course'        => $s ? $s['course'] : 0,
		'date'          => Schedule::local( $start, $tz, 'Y-m-d' ),
		'time'          => Schedule::local( $start, $tz, 'H:i' ),
		'timezone'      => $tz,
		'duration'      => $s ? $s['duration'] : 60,
		'provider'      => $s ? $s['provider'] : ( $connected ? 'zoom' : 'meet' ),
		'join_url'      => $s ? $s['join_url'] : '',
		'recording_url' => $s ? $s['recording_url'] : '',
		'description'   => $s ? $s['description'] : '',
		'zoom_auto'     => $s ? $s['zoom_auto'] : $connected,
		'meet_auto'     => $s ? $s['meet_auto'] : \YallaLMS\Live\Google_Meet::connected(),
		'reminder'      => $s ? $s['reminder'] : true,
		'status'        => $s ? $s['status'] : 'publish',
	);
	if ( is_array( $draft ) ) {
		$v = array_merge( $v, array_intersect_key( $draft, $v ) );
	}
	$scope   = Course::ids_for( $uid, array( 'publish', 'draft', 'pending', 'private', 'future' ) );
	$courses = get_posts(
		array(
			'post_type'      => Post_Types::COURSE,
			'post_status'    => array( 'publish', 'draft', 'pending', 'private', 'future' ),
			'posts_per_page' => 100,
			'orderby'        => 'title',
			'order'          => 'ASC',
			'post__in'       => null === $scope ? array() : ( $scope ? $scope : array( 0 ) ),
		)
	);
	$zones   = array();
	foreach ( DateTimeZone::listIdentifiers() as $z ) {
		$region             = false !== strpos( $z, '/' ) ? strstr( $z, '/', true ) : __( 'Other', 'yalla-lms' );
		$zones[ $region ][] = $z;
	}
	$state  = $s ? Live::state( $s ) : 'upcoming';
	$report = $s ? Reminders::report( $s['id'] ) : null;
	$next   = $s ? Reminders::next( $s['id'] ) : null;
	?>
<div class="yl-hd">
<div>
	<a class="yl-mut" style="font-size:14px" href="<?php echo esc_url( Yalla_Admin::url( 'live' ) ); ?>">← <?php esc_html_e( 'Live classes', 'yalla-lms' ); ?></a>
	<h1 class="yl-h1"><?php echo $s ? esc_html( $s['title'] ) : esc_html__( 'New live class', 'yalla-lms' ); ?></h1>
</div>
	<?php if ( $s ) : ?>
<div style="display:flex;gap:8px;flex-wrap:wrap">
		<?php if ( $s['course'] && 'publish' === $s['status'] ) : ?>
	<a class="yl-btn" href="<?php echo esc_url( get_permalink( $s['id'] ) ); ?>" target="_blank" rel="noopener"><?php UI::e_icon( 'external-link', 15 ); ?><?php esc_html_e( 'Class page', 'yalla-lms' ); ?></a>
	<?php endif; ?>
	<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
	<input type="hidden" name="action" value="yalla_live_delete"><input type="hidden" name="id" value="<?php echo (int) $s['id']; ?>"><?php wp_nonce_field( 'yalla_live_delete' ); ?>
	<button class="yl-btn danger" type="submit" data-yl-confirm="<?php esc_attr_e( 'Delete this live class? It leaves its course, and a Zoom meeting made here is deleted in Zoom too.', 'yalla-lms' ); ?>"><?php UI::e_icon( 'trash-2', 15 ); ?><?php esc_html_e( 'Delete', 'yalla-lms' ); ?></button>
	</form>
</div>
	<?php endif; ?>
</div>

<div class="yl-grid2 yl-live-edit">
<form class="yl-tile yl-card yl-live-form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
	<input type="hidden" name="action" value="yalla_live_save"><input type="hidden" name="id" value="<?php echo (int) ( $s ? $s['id'] : 0 ); ?>"><?php wp_nonce_field( 'yalla_live_save' ); ?>
	<div class="yl-lf">
	<label class="yl-lab2" for="yl-live-title"><?php esc_html_e( 'Title', 'yalla-lms' ); ?></label>
	<input class="yl-field" id="yl-live-title" name="title" maxlength="200" required value="<?php echo esc_attr( $v['title'] ); ?>" placeholder="<?php esc_attr_e( 'e.g. Week 2 review session', 'yalla-lms' ); ?>">
	</div>
	<div class="yl-lf">
	<label class="yl-lab2" for="yl-live-course"><?php esc_html_e( 'Course', 'yalla-lms' ); ?></label>
	<select class="yl-field" id="yl-live-course" name="course">
		<option value="0"><?php esc_html_e( 'Choose a course', 'yalla-lms' ); ?></option>
		<?php foreach ( $courses as $c ) : ?>
		<option value="<?php echo (int) $c->ID; ?>" <?php selected( (int) $v['course'], (int) $c->ID ); ?>><?php echo esc_html( $c->post_title ); ?></option>
		<?php endforeach; ?>
	</select>
	<?php if ( $s && \YallaLMS\Courses\Curriculum::course_of( 'live', $s['id'] ) ) : ?>
	<span class="yl-hint2"><?php esc_html_e( 'In the course content. Move or remove it in the course builder.', 'yalla-lms' ); ?></span>
	<?php else : ?>
	<label class="yl-check2"><input type="checkbox" name="attach" value="1" <?php checked( ! $s ); ?>><span><?php esc_html_e( 'Add it to the course content (at the end; you can move it in the course builder)', 'yalla-lms' ); ?></span></label>
	<?php endif; ?>
	</div>
	<div class="yl-lrow">
	<div class="yl-lf"><label class="yl-lab2" for="yl-live-date"><?php esc_html_e( 'Date', 'yalla-lms' ); ?></label><input class="yl-field" id="yl-live-date" type="date" name="date" required value="<?php echo esc_attr( $v['date'] ); ?>"></div>
	<div class="yl-lf"><label class="yl-lab2" for="yl-live-time"><?php esc_html_e( 'Start time', 'yalla-lms' ); ?></label><input class="yl-field" id="yl-live-time" type="time" name="time" required value="<?php echo esc_attr( $v['time'] ); ?>"></div>
	<div class="yl-lf"><label class="yl-lab2" for="yl-live-len"><?php esc_html_e( 'Length', 'yalla-lms' ); ?></label><div class="yl-unit"><input class="yl-field" id="yl-live-len" type="number" min="5" max="1440" step="5" name="duration" value="<?php echo (int) $v['duration']; ?>"><span><?php esc_html_e( 'minutes', 'yalla-lms' ); ?></span></div></div>
	</div>
	<div class="yl-lf">
	<label class="yl-lab2" for="yl-live-tz"><?php esc_html_e( 'Time zone', 'yalla-lms' ); ?></label>
	<select class="yl-field" id="yl-live-tz" name="timezone">
		<?php foreach ( $zones as $region => $list ) : ?>
		<optgroup label="<?php echo esc_attr( $region ); ?>">
			<?php foreach ( $list as $z ) : ?>
			<option value="<?php echo esc_attr( $z ); ?>" <?php selected( $v['timezone'], $z ); ?>><?php echo esc_html( str_replace( '_', ' ', $z ) ); ?></option>
			<?php endforeach; ?>
		</optgroup>
		<?php endforeach; ?>
	</select>
	<span class="yl-hint2"><?php esc_html_e( 'The time you type is in this zone. Students see it in their own time zone.', 'yalla-lms' ); ?></span>
	</div>
	<div class="yl-lf">
	<span class="yl-lab2"><?php esc_html_e( 'Where it happens', 'yalla-lms' ); ?></span>
	<div class="yl-seg">
		<?php foreach ( $providers as $k => $label ) : ?>
		<label><input type="radio" name="provider" value="<?php echo esc_attr( $k ); ?>" <?php checked( $v['provider'], $k ); ?>><span><?php echo esc_html( $label ); ?></span></label>
		<?php endforeach; ?>
	</div>
	</div>
	<div class="yl-lf" data-for="zoom">
		<?php if ( $connected ) : ?>
	<label class="yl-check2" style="margin-top:0"><input type="checkbox" name="zoom_auto" value="1" <?php checked( $v['zoom_auto'] ); ?>><span><?php esc_html_e( 'Create the Zoom meeting for me (uses Settings › Zoom & Meet › Meeting defaults)', 'yalla-lms' ); ?></span></label>
			<?php if ( $s && $s['zoom_id'] ) : ?>
	<span class="yl-hint2"><?php /* translators: %s: meeting ID */ echo esc_html( sprintf( __( 'Zoom meeting %s. Changes to the title or time update it in Zoom.', 'yalla-lms' ), trim( chunk_split( $s['zoom_id'], 3, ' ' ) ) ) ); ?></span>
			<?php endif; ?>
		<?php else : ?>
	<div class="yl-alert"><?php UI::e_icon( 'info', 17 ); ?><div><?php esc_html_e( 'Paste your Zoom link below, or connect a Zoom Server-to-Server OAuth app to create meetings automatically.', 'yalla-lms' ); ?>
			<?php if ( current_user_can( 'manage_options' ) ) : ?>
		<a href="<?php echo esc_url( Yalla_Admin::url( 'settings', array( 'tab' => 'live' ) ) ); ?>" style="text-decoration:underline;text-underline-offset:3px"><?php esc_html_e( 'Connect Zoom', 'yalla-lms' ); ?></a>
		<?php endif; ?>
	</div></div>
	<?php endif; ?>
	</div>
	<div class="yl-lf" data-for="meet">
		<?php if ( \YallaLMS\Live\Google_Meet::connected() ) : ?>
	<label class="yl-check2" style="margin-top:0"><input type="checkbox" name="meet_auto" value="1" <?php checked( $v['meet_auto'] ); ?>><span><?php esc_html_e( 'Create the Meet meeting for me (an event in the connected Google Calendar)', 'yalla-lms' ); ?></span></label>
			<?php if ( $s && $s['meet_event_id'] ) : ?>
	<span class="yl-hint2"><?php esc_html_e( 'Made in Google Calendar. Changes to the title or time update the event; deleting the class deletes it.', 'yalla-lms' ); ?></span>
			<?php endif; ?>
		<?php else : ?>
	<div class="yl-alert"><?php UI::e_icon( 'info', 17 ); ?><div><?php esc_html_e( 'Paste your Google Meet link below, or connect a Google account to create Meet links automatically.', 'yalla-lms' ); ?>
			<?php if ( current_user_can( 'manage_options' ) ) : ?>
		<a href="<?php echo esc_url( Yalla_Admin::url( 'settings', array( 'tab' => 'live' ) ) ); ?>" style="text-decoration:underline;text-underline-offset:3px"><?php esc_html_e( 'Connect Google', 'yalla-lms' ); ?></a>
		<?php endif; ?>
	</div></div>
		<?php endif; ?>
	</div>
	<div class="yl-lf" data-join>
	<label class="yl-lab2" for="yl-live-join"><?php esc_html_e( 'Join link', 'yalla-lms' ); ?></label>
	<input class="yl-field mono" id="yl-live-join" type="url" name="join_url" value="<?php echo esc_attr( $v['join_url'] ); ?>" placeholder="https://meet.google.com/abc-defg-hij" spellcheck="false">
	<span class="yl-hint2"><?php esc_html_e( 'Students never see this link before the class: the Join button asks for it when it opens.', 'yalla-lms' ); ?></span>
	</div>
	<div class="yl-lf">
	<label class="yl-lab2" for="yl-live-rec"><?php esc_html_e( 'Recording link', 'yalla-lms' ); ?> <span class="yl-mut" style="font-weight:500"><?php esc_html_e( 'after the class', 'yalla-lms' ); ?></span></label>
	<input class="yl-field mono" id="yl-live-rec" type="url" name="recording_url" value="<?php echo esc_attr( $v['recording_url'] ); ?>" placeholder="https://" spellcheck="false">
	</div>
	<div class="yl-lf">
	<label class="yl-lab2" for="yl-live-desc"><?php esc_html_e( 'What the class covers', 'yalla-lms' ); ?> <span class="yl-mut" style="font-weight:500"><?php esc_html_e( 'optional', 'yalla-lms' ); ?></span></label>
	<textarea class="yl-field" id="yl-live-desc" name="description" rows="4"><?php echo esc_textarea( $v['description'] ); ?></textarea>
	</div>
	<label class="yl-check2"><input type="checkbox" name="reminder" value="1" <?php checked( $v['reminder'] ); ?>><span>
	<?php
	/* translators: %d: minutes */
	echo esc_html( sprintf( _n( 'Remind enrolled students %d minute before (WhatsApp, then email)', 'Remind enrolled students %d minutes before (WhatsApp, then email)', Reminders::minutes(), 'yalla-lms' ), Reminders::minutes() ) );
	?>
	</span></label>
	<label class="yl-check2"><input type="checkbox" name="status" value="draft" <?php checked( 'draft', $v['status'] ); ?>><span><?php esc_html_e( 'Keep as a draft (hidden from students)', 'yalla-lms' ); ?></span></label>
	<div class="yl-lsave">
	<a class="yl-btn ghost" href="<?php echo esc_url( Yalla_Admin::url( 'live' ) ); ?>"><?php esc_html_e( 'Cancel', 'yalla-lms' ); ?></a>
	<button class="yl-btn pri" type="submit"><?php echo $s ? esc_html__( 'Save changes', 'yalla-lms' ) : esc_html__( 'Create live class', 'yalla-lms' ); ?></button>
	</div>
</form>

<div class="yl-tile yl-card">
	<div class="yl-h2"><?php esc_html_e( 'At a glance', 'yalla-lms' ); ?>
	<?php
	if ( $s ) :
		?>
		<span class="yl-tag <?php echo esc_attr( $states[ $state ][0] ); ?>"><?php echo esc_html( $states[ $state ][1] ); ?></span><?php endif; ?></div>
	<?php if ( ! $s ) : ?>
	<p class="yl-mut" style="margin:0;font-size:14px"><?php esc_html_e( 'Students open the class from the course content. The Join button opens shortly before the start, and the recording replaces it afterwards. Joining or watching the recording marks the class complete.', 'yalla-lms' ); ?></p>
	<?php else : ?>
	<dl class="yl-dl">
	<dt><?php esc_html_e( 'Starts', 'yalla-lms' ); ?></dt><dd><?php echo esc_html( $when( $s['starts_at'], $s['timezone'] ) ); ?></dd>
	<dt><?php esc_html_e( 'Time zone', 'yalla-lms' ); ?></dt><dd><?php echo esc_html( str_replace( '_', ' ', $s['timezone'] ) . ' · ' . Schedule::offset_label( $s['starts_at'], $s['timezone'] ) ); ?></dd>
		<?php if ( $s['timezone'] !== $site_tz ) : ?>
	<dt><?php esc_html_e( 'Site time', 'yalla-lms' ); ?></dt><dd><?php echo esc_html( $when( $s['starts_at'], $site_tz ) ); ?></dd>
	<?php endif; ?>
	<dt><?php esc_html_e( 'Join opens', 'yalla-lms' ); ?></dt><dd><?php echo esc_html( wp_date( 'H:i', Schedule::opens_at( $s['starts_at'], Live::window() ), new DateTimeZone( $s['timezone'] ) ) . ' · ' . sprintf( /* translators: %d: minutes */ _n( '%d minute before', '%d minutes before', Live::window(), 'yalla-lms' ), Live::window() ) ); ?></dd>
	<dt><?php esc_html_e( 'Ends', 'yalla-lms' ); ?></dt><dd><?php echo esc_html( wp_date( 'H:i', Schedule::ends_at( $s['starts_at'], $s['duration'] ), new DateTimeZone( $s['timezone'] ) ) ); ?></dd>
	<dt><?php esc_html_e( 'Where', 'yalla-lms' ); ?></dt><dd><?php echo esc_html( $providers[ $s['provider'] ] . ( $s['zoom_auto'] || $s['meet_auto'] ? ' · ' . __( 'made by Yalla LMS', 'yalla-lms' ) : '' ) ); ?></dd>
		<?php if ( '' !== $s['zoom_password'] ) : ?>
	<dt><?php esc_html_e( 'Zoom passcode', 'yalla-lms' ); ?></dt><dd><code><?php echo esc_html( $s['zoom_password'] ); ?></code></dd>
	<?php endif; ?>
	<dt><?php esc_html_e( 'Course', 'yalla-lms' ); ?></dt><dd><?php echo $s['course'] ? esc_html( get_the_title( $s['course'] ) ) : esc_html__( 'None yet', 'yalla-lms' ); ?></dd>
	</dl>
	<div class="yl-h2" style="margin:22px 0 6px;font-size:15px"><?php esc_html_e( 'Reminder', 'yalla-lms' ); ?></div>
		<?php if ( $report && ! empty( $report['done'] ) ) : ?>
	<div class="yl-li"><span class="yl-tag ok"><?php UI::e_icon( 'check', 13 ); ?></span><div class="t"><b><?php esc_html_e( 'Sent', 'yalla-lms' ); ?></b><span><?php echo esc_html( sprintf( /* translators: 1: WhatsApp count 2: email count 3: not reached */ __( '%1$d on WhatsApp · %2$d by email · %3$d not reached', 'yalla-lms' ), $report['whatsapp'], $report['email'], $report['failed'] ) ); ?></span></div></div>
	<?php elseif ( $next ) : ?>
	<div class="yl-li"><span class="yl-tag brand"><?php UI::e_icon( 'bell', 13 ); ?></span><div class="t"><b><?php echo esc_html( $when( $next, $s['timezone'] ) ); ?></b><span><?php esc_html_e( 'Scheduled. WhatsApp first, email when WhatsApp can’t reach a student.', 'yalla-lms' ); ?></span></div></div>
	<?php else : ?>
	<div class="yl-li"><span class="yl-tag"><?php UI::e_icon( 'bell', 13 ); ?></span><div class="t"><b><?php esc_html_e( 'No reminder scheduled', 'yalla-lms' ); ?></b><span><?php echo ! $s['course'] ? esc_html__( 'Choose a course first.', 'yalla-lms' ) : ( ! $s['reminder'] ? esc_html__( 'Reminders are off for this class.', 'yalla-lms' ) : esc_html__( 'The reminder time has passed.', 'yalla-lms' ) ); ?></span></div></div>
	<?php endif; ?>
		<?php if ( $s['zoom_auto'] && $s['zoom_id'] && $connected && in_array( $state, array( 'ended', 'recording' ), true ) ) : ?>
	<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" style="margin-top:16px">
	<input type="hidden" name="action" value="yalla_live_recording"><input type="hidden" name="id" value="<?php echo (int) $s['id']; ?>"><?php wp_nonce_field( 'yalla_live_recording' ); ?>
	<button class="yl-btn wide" type="submit"><?php UI::e_icon( 'refresh-cw', 15 ); ?><?php esc_html_e( 'Get the recording from Zoom', 'yalla-lms' ); ?></button>
	</form>
	<?php endif; ?>
	<?php endif; ?>
</div>
</div>
	<?php
	return;
endif;

/* -------------------------------------------------------------------- list */
$scope = Live::ids_for( $uid );
$now   = time();
$args  = array(
	'post_type'      => Live::TYPE,
	'post_status'    => array( 'publish', 'draft' ),
	'posts_per_page' => Yalla_Admin::per_page(), // Settings › General › Pagination.
	'paged'          => $paged,
	'meta_key'       => Live::START, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- sorted by start time.
	'orderby'        => 'meta_value_num',
	'order'          => 'upcoming' === $live_tab ? 'ASC' : 'DESC',
	'meta_query'     => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query -- upcoming or past, by start time.
		array(
			'key'     => Live::START,
			'value'   => $now - DAY_IN_SECONDS,
			'type'    => 'NUMERIC',
			'compare' => 'upcoming' === $live_tab ? '>=' : '<',
		),
	),
	'post__in'       => null === $scope ? array() : ( $scope ? $scope : array( 0 ) ),
);
$q     = new WP_Query( $args );
$rows  = array();
foreach ( $q->posts as $p ) {
	$one = Live::get( $p->ID );
	// "Upcoming" keeps classes from the last day only while they haven't ended.
	if ( $one && ( 'upcoming' !== $live_tab || Schedule::ends_at( $one['starts_at'], $one['duration'] ) > $now || 'live' === Live::state( $one ) ) ) {
		$rows[] = $one;
	}
}
$total = (int) $q->found_posts;
?>
<div class="yl-hd">
<div><div class="yl-mut" style="font-size:14px"><?php esc_html_e( 'Zoom, Google Meet or any link, inside your courses', 'yalla-lms' ); ?></div><h1 class="yl-h1"><?php esc_html_e( 'Live Classes', 'yalla-lms' ); ?></h1></div>
<a class="yl-btn pri" href="<?php echo esc_url( Yalla_Admin::url( 'live', array( 'new' => 1 ) ) ); ?>"><?php UI::e_icon( 'plus', 16 ); ?><?php esc_html_e( 'New live class', 'yalla-lms' ); ?></a>
</div>

<?php if ( ! $connected && current_user_can( 'manage_options' ) ) : ?>
<a class="yl-alert" href="<?php echo esc_url( Yalla_Admin::url( 'settings', array( 'tab' => 'live' ) ) ); ?>"><?php UI::e_icon( 'plug', 17 ); ?><div><b><?php esc_html_e( 'Zoom isn’t connected', 'yalla-lms' ); ?></b><div class="yl-mut"><?php esc_html_e( 'Add a Zoom Server-to-Server OAuth app in Settings › Zoom & Meet and Yalla LMS creates the meetings for you. Google Meet and other links work without it.', 'yalla-lms' ); ?></div></div></a>
<?php endif; ?>

<div class="yl-tabsbar" style="margin-top:14px">
<nav class="yl-ptabs" aria-label="<?php esc_attr_e( 'Live classes', 'yalla-lms' ); ?>">
	<a class="<?php echo 'upcoming' === $live_tab ? 'on' : ''; ?>" href="<?php echo esc_url( Yalla_Admin::url( 'live' ) ); ?>"><?php esc_html_e( 'Upcoming', 'yalla-lms' ); ?></a>
	<a class="<?php echo 'past' === $live_tab ? 'on' : ''; ?>" href="<?php echo esc_url( Yalla_Admin::url( 'live', array( 'tab' => 'past' ) ) ); ?>"><?php esc_html_e( 'Past', 'yalla-lms' ); ?></a>
</nav>
<span class="yl-mut" style="font-size:13px"><?php /* translators: %s: time zone */ echo esc_html( sprintf( __( 'Times in each class’s own time zone · site: %s', 'yalla-lms' ), str_replace( '_', ' ', $site_tz ) ) ); ?></span>
</div>

<div class="yl-tile yl-card">
<?php if ( ! $rows ) : ?>
	<div class="yl-empty yl-empty-lg"><span class="yl-empty-ic"><?php UI::e_icon( 'video', 24 ); ?></span><b><?php echo 'upcoming' === $live_tab ? esc_html__( 'No live classes coming up', 'yalla-lms' ) : esc_html__( 'No past live classes', 'yalla-lms' ); ?></b><?php esc_html_e( 'Schedule one here or from a topic in the course builder.', 'yalla-lms' ); ?></div>
<?php else : ?>
<div class="yl-tbl-wrap">
<table class="yl-tbl yl-tbl-min">
	<thead><tr><th><?php esc_html_e( 'Class', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'When', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Length', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Where', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Status', 'yalla-lms' ); ?></th><th></th></tr></thead>
	<tbody>
	<?php
	foreach ( $rows as $r ) :
		$st = Live::state( $r );
		?>
	<tr>
	<td><a class="yl-person sm" href="<?php echo esc_url( Yalla_Admin::url( 'live', array( 'id' => $r['id'] ) ) ); ?>"><span class="yl-trace-ic" style="width:38px;height:38px;border-radius:10px"><?php UI::e_icon( 'video', 18 ); ?></span><span class="t"><b><?php echo esc_html( $r['title'] ); ?></b><span><?php echo esc_html( $r['course'] ? get_the_title( $r['course'] ) : __( 'No course', 'yalla-lms' ) ); ?><?php echo 'draft' === $r['status'] ? ' · ' . esc_html__( 'Draft', 'yalla-lms' ) : ''; ?></span></span></a></td>
	<td class="num"><?php echo esc_html( $when( $r['starts_at'], $r['timezone'] ) ); ?><div class="yl-mut" style="font-size:12.5px"><?php echo esc_html( str_replace( '_', ' ', $r['timezone'] ) . ' · ' . Schedule::offset_label( $r['starts_at'], $r['timezone'] ) ); ?></div></td>
	<td class="num"><?php /* translators: %d: minutes */ echo esc_html( sprintf( __( '%d min', 'yalla-lms' ), $r['duration'] ) ); ?></td>
	<td><span class="yl-tag"><?php echo esc_html( $providers[ $r['provider'] ] ); ?></span></td>
	<td><span class="yl-tag <?php echo esc_attr( $states[ $st ][0] ); ?>"><?php echo esc_html( $states[ $st ][1] ); ?></span></td>
	<td class="yl-actions"><a class="yl-btn" href="<?php echo esc_url( Yalla_Admin::url( 'live', array( 'id' => $r['id'] ) ) ); ?>"><?php esc_html_e( 'Edit', 'yalla-lms' ); ?></a></td>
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
		<?php if ( $paged > 1 ) : ?>
	<a class="yl-btn" href="
			<?php
			echo esc_url(
				Yalla_Admin::url(
					'live',
					array(
						'tab' => $live_tab,
						'p'   => $paged - 1,
					)
				)
			);
			?>
							"><?php esc_html_e( 'Previous', 'yalla-lms' ); ?></a>
	<?php endif; ?>
	<span class="yl-mut"><?php echo esc_html( sprintf( /* translators: 1: page 2: pages */ __( 'Page %1$d of %2$d', 'yalla-lms' ), $paged, $pages ) ); ?></span>
		<?php if ( $paged < $pages ) : ?>
	<a class="yl-btn" href="
			<?php
			echo esc_url(
				Yalla_Admin::url(
					'live',
					array(
						'tab' => $live_tab,
						'p'   => $paged + 1,
					)
				)
			);
			?>
							"><?php esc_html_e( 'Next', 'yalla-lms' ); ?></a>
	<?php endif; ?>
</div>
	<?php endif; ?>
<?php endif; ?>
</div>
