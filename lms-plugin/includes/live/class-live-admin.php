<?php
/**
 * Yalla Admin › Live Classes: save, delete and fetch the Zoom recording
 * (admin-post), and the automatic recording check after a Zoom class.
 *
 * Hook: yalla_lms_live_recording( $session_id, $try ) runs 30 minutes after a
 * Zoom class made here ends (cloud recording on), then hourly, six tries.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Live;

use YallaLMS\Admin\Yalla_Admin;

defined( 'ABSPATH' ) || exit;

final class Live_Admin {

	const RECORDING_HOOK = 'yalla_lms_live_recording';

	public function register() {
		add_action( 'admin_post_yalla_live_save', array( $this, 'handle_save' ) );
		add_action( 'admin_post_yalla_live_delete', array( $this, 'handle_delete' ) );
		add_action( 'admin_post_yalla_live_recording', array( $this, 'handle_recording' ) );
		add_action( 'yalla_lms_live_saved', array( $this, 'schedule_recording' ) );
		add_action( self::RECORDING_HOOK, array( $this, 'check_recording' ), 10, 2 );
	}

	private static function flash( $kind, $text ) {
		set_transient( 'yalla_flash_' . get_current_user_id(), array( $kind, $text ), 60 );
	}

	/** Capability (the caller checked the nonce); dies otherwise. */
	private static function guard( $id = 0 ) {
		if ( ! current_user_can( 'teach_yalla_lms' ) || ( $id && ! Live::can_manage( $id ) ) ) {
			wp_die( esc_html__( 'You can’t change this live class.', 'yalla-lms' ), 403 );
		}
	}

	public function handle_save() {
		check_admin_referer( 'yalla_live_save' );
		$id = isset( $_POST['id'] ) ? absint( $_POST['id'] ) : 0;
		self::guard( $id );
		if ( ! yalla_lms()->gate()->can_write() ) {
			self::flash( 'b', __( 'Your Yallapp plan has ended, so live classes are read-only. Renew it from your Yallapp dashboard.', 'yalla-lms' ) );
			wp_safe_redirect( Yalla_Admin::url( 'live' ) );
			exit;
		}
		$fields = array( 'title', 'date', 'time', 'timezone', 'duration', 'provider', 'join_url', 'recording_url', 'course', 'status' );
		$in     = array();
		foreach ( $fields as $f ) {
			$in[ $f ] = isset( $_POST[ $f ] ) ? sanitize_text_field( wp_unslash( $_POST[ $f ] ) ) : '';
		}
		$in['description'] = isset( $_POST['description'] ) ? wp_kses_post( wp_unslash( $_POST['description'] ) ) : '';
		$in['zoom_auto']   = ! empty( $_POST['zoom_auto'] );
		$in['meet_auto']   = ! empty( $_POST['meet_auto'] );
		$in['reminder']    = ! empty( $_POST['reminder'] );
		$res               = Live::save( $id, $in, get_current_user_id() );
		if ( is_wp_error( $res ) ) {
			$detail = (array) $res->get_error_data();
			self::flash( 'b', $res->get_error_message() . ( ! empty( $detail['detail'] ) && current_user_can( 'manage_options' ) ? ' (' . $detail['detail'] . ')' : '' ) );
			// Keep what was typed for the form.
			set_transient( 'yalla_live_draft_' . get_current_user_id(), $in, 120 );
			wp_safe_redirect( Yalla_Admin::url( 'live', $id ? array( 'id' => $id ) : array( 'new' => 1 ) ) );
			exit;
		}
		$attached = false;
		if ( $res['course'] && ! empty( $_POST['attach'] ) ) {
			$attached = Live::attach( $res['id'], $res['course'] );
		}
		$msg = $id ? __( 'Live class saved.', 'yalla-lms' ) : __( 'Live class created.', 'yalla-lms' );
		if ( $attached && ! $id ) {
			$msg .= ' ' . __( 'It was added at the end of the course; move it in the course builder.', 'yalla-lms' );
		}
		if ( $res['reminder'] && Reminders::next( $res['id'] ) ) {
			/* translators: %d: minutes */
			$msg .= ' ' . sprintf( _n( 'Students get a reminder %d minute before.', 'Students get a reminder %d minutes before.', Reminders::minutes(), 'yalla-lms' ), Reminders::minutes() );
		}
		self::flash( 'ok', $msg );
		wp_safe_redirect( Yalla_Admin::url( 'live', array( 'id' => $res['id'] ) ) );
		exit;
	}

	public function handle_delete() {
		check_admin_referer( 'yalla_live_delete' );
		$id = isset( $_POST['id'] ) ? absint( $_POST['id'] ) : 0;
		self::guard( $id );
		if ( ! $id || ! yalla_lms()->gate()->can_write() ) {
			wp_safe_redirect( Yalla_Admin::url( 'live' ) );
			exit;
		}
		Live::delete( $id );
		self::flash( 'ok', __( 'Live class deleted. It was removed from its course.', 'yalla-lms' ) );
		wp_safe_redirect( Yalla_Admin::url( 'live' ) );
		exit;
	}

	public function handle_recording() {
		check_admin_referer( 'yalla_live_recording' );
		$id = isset( $_POST['id'] ) ? absint( $_POST['id'] ) : 0;
		self::guard( $id );
		$found = self::fetch_recording( $id );
		if ( is_wp_error( $found ) ) {
			self::flash( 'b', $found->get_error_message() );
		} else {
			self::flash( $found ? 'ok' : 'w', $found ? __( 'The Zoom recording was added. Students see it on the class page.', 'yalla-lms' ) : __( 'Zoom has no recording for this meeting yet. Cloud recordings can take a while after the class.', 'yalla-lms' ) );
		}
		wp_safe_redirect( Yalla_Admin::url( 'live', array( 'id' => $id ) ) );
		exit;
	}

	/**
	 * Asks Zoom for the recording and stores its link.
	 *
	 * @return bool|\WP_Error True when a link was stored.
	 */
	public static function fetch_recording( $id ) {
		$s    = Live::get( $id );
		$zoom = new Zoom( yalla_lms()->settings() );
		if ( ! $s || '' === $s['zoom_id'] || ! $zoom->connected() ) {
			return new \WP_Error( 'no_zoom', __( 'This class isn’t a Zoom meeting made by Yalla LMS.', 'yalla-lms' ) );
		}
		$url = $zoom->recording( $s['zoom_id'] );
		if ( is_wp_error( $url ) ) {
			return $url;
		}
		if ( '' === $url ) {
			return false;
		}
		$meta                  = get_post_meta( $id, Live::META, true );
		$meta                  = is_array( $meta ) ? $meta : array();
		$meta['recording_url'] = esc_url_raw( $url, array( 'https' ) );
		update_post_meta( $id, Live::META, $meta );
		return true;
	}

	/** After a Zoom class with cloud recording, look for the recording. */
	public function schedule_recording( $id ) {
		wp_clear_scheduled_hook( self::RECORDING_HOOK, array( (int) $id, 1 ) );
		$s = Live::get( $id );
		if ( ! $s || ! $s['zoom_auto'] || '' === $s['zoom_id'] || '' !== $s['recording_url'] || ! yalla_lms()->settings()->enabled( 'live.meeting_defaults_record_to_cloud' ) ) {
			return;
		}
		wp_schedule_single_event( Schedule::ends_at( $s['starts_at'], $s['duration'] ) + 30 * MINUTE_IN_SECONDS, self::RECORDING_HOOK, array( (int) $id, 1 ) );
	}

	public function check_recording( $id, $attempt = 1 ) {
		$found = self::fetch_recording( $id );
		if ( true !== $found && ! is_wp_error( $found ) && (int) $attempt < 6 ) {
			wp_schedule_single_event( time() + HOUR_IN_SECONDS, self::RECORDING_HOOK, array( (int) $id, (int) $attempt + 1 ) );
		}
	}
}
