<?php
/**
 * Site-wide options from Settings › General and › Advanced that are not tied to
 * one screen: maintenance mode, the profile-completion reminder, the
 * "Become an instructor" card on the student dashboard, and YouTube video
 * lengths read with the YouTube API key.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Core;

use YallaLMS\UI;
use YallaLMS\Auth\Phone;
use YallaLMS\Courses\Dashboard;
use YallaLMS\Courses\Instructors;

defined( 'ABSPATH' ) || exit;

final class Site_Options {

	/** @var Settings */
	private $settings;

	public function __construct( Settings $settings ) {
		$this->settings = $settings;
	}

	public function register() {
		add_action( 'template_redirect', array( $this, 'maintenance' ), 0 );
		add_action( 'yalla_lms_dashboard_before', array( $this, 'dashboard_cards' ), 10, 2 );
		add_action( 'admin_post_yalla_become_instructor', array( $this, 'handle_apply' ) );
		add_action( 'yalla_lms_item_saved', array( $this, 'youtube_runtime' ), 20, 3 );
	}

	/* ------------------------------------------------------ YouTube lengths */

	/**
	 * The 11-character id in a YouTube link, or ''.
	 *
	 * @param string $url Link.
	 * @return string
	 */
	public static function youtube_id( $url ) {
		return preg_match( '~(?:youtube(?:-nocookie)?\.com/(?:watch\?(?:.*&)?v=|embed/|shorts/|live/)|youtu\.be/)([A-Za-z0-9_-]{11})~', (string) $url, $m ) ? $m[1] : '';
	}

	/**
	 * Seconds in an ISO 8601 duration as YouTube gives it (PT1H2M3S, P1DT2H).
	 *
	 * @param string $iso Duration.
	 * @return int
	 */
	public static function iso_seconds( $iso ) {
		if ( ! preg_match( '/^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/', (string) $iso, $m ) ) {
			return 0;
		}
		$m = array_pad( $m, 5, '' );
		return (int) $m[1] * DAY_IN_SECONDS + (int) $m[2] * HOUR_IN_SECONDS + (int) $m[3] * MINUTE_IN_SECONDS + (int) $m[4];
	}

	/**
	 * A lesson saved with a YouTube video and no length gets the length from
	 * the YouTube Data API (Settings › Advanced › YouTube API Key).
	 *
	 * @param int    $id     Item.
	 * @param string $type   lesson | assignment | exam.
	 * @param int    $course Course.
	 */
	public function youtube_runtime( $id, $type, $course ) {
		$key = trim( (string) $this->settings->get( 'advanced.youtube_api_key', '' ) );
		if ( 'lesson' !== $type || '' === $key ) {
			return;
		}
		$s = \YallaLMS\Courses\Lesson::settings( $id );
		$v = (array) $s['video'];
		if ( empty( $v['source'] ) || 'youtube' !== $v['source'] || ! empty( $v['runtime'] ) ) {
			return;
		}
		$vid = self::youtube_id( isset( $v['url'] ) ? $v['url'] : '' );
		if ( '' === $vid ) {
			return;
		}
		$res = wp_remote_get(
			add_query_arg(
				array(
					'part' => 'contentDetails',
					'id'   => $vid,
					'key'  => rawurlencode( $key ),
				),
				'https://www.googleapis.com/youtube/v3/videos'
			),
			array( 'timeout' => 8 )
		);
		if ( is_wp_error( $res ) || 200 !== (int) wp_remote_retrieve_response_code( $res ) ) {
			return;
		}
		$body = json_decode( (string) wp_remote_retrieve_body( $res ), true );
		$secs = isset( $body['items'][0]['contentDetails']['duration'] ) ? self::iso_seconds( $body['items'][0]['contentDetails']['duration'] ) : 0;
		if ( $secs > 0 ) {
			$s['video']['runtime'] = $secs;
			update_post_meta( $id, \YallaLMS\Courses\Lesson::META, $s );
			\YallaLMS\Courses\Curriculum::flush( (int) $course );
		}
	}

	/* ------------------------------------------------------- maintenance */

	/**
	 * Who still sees the site while Maintenance Mode is on: anyone who can
	 * edit content or teach. Everyone else gets the maintenance page (503).
	 *
	 * @return bool
	 */
	public static function bypasses_maintenance() {
		return current_user_can( 'edit_posts' ) || current_user_can( 'teach_yalla_lms' ) || current_user_can( 'manage_options' );
	}

	public function maintenance() {
		if ( ! $this->settings->enabled( 'advanced.maintenance_mode' ) || self::bypasses_maintenance() ) {
			return;
		}
		if ( wp_doing_ajax() || wp_doing_cron() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) || is_robots() || is_feed() ) {
			return;
		}
		// The sign-in page stays open so the team can sign in.
		$login = (int) get_option( 'yalla_lms_login_page_id', 0 );
		if ( $login && is_page( $login ) ) {
			return;
		}
		status_header( 503 );
		header( 'Retry-After: 3600' );
		nocache_headers();
		$yl_message = __( 'We’re making some improvements. Please check back soon.', 'yalla-lms' );
		include YALLA_LMS_DIR . 'templates/coming-soon.php';
		exit;
	}

	/* --------------------------------------------------- student dashboard */

	/**
	 * Profile fields the student hasn't filled in yet.
	 *
	 * @param \WP_User $user Student.
	 * @return string[] Field names.
	 */
	public static function missing_profile( \WP_User $user ) {
		$missing = array();
		if ( '' === trim( $user->first_name ) || '' === trim( $user->last_name ) ) {
			$missing[] = __( 'your full name', 'yalla-lms' );
		}
		if ( '' === (string) get_user_meta( $user->ID, Phone::META, true ) ) {
			$missing[] = __( 'your mobile number', 'yalla-lms' );
		}
		if ( ! is_email( $user->user_email ) ) {
			$missing[] = __( 'your email address', 'yalla-lms' );
		}
		return $missing;
	}

	/**
	 * Cards at the top of the dashboard home.
	 *
	 * @param string   $tab  Current section.
	 * @param \WP_User $user Student.
	 */
	public function dashboard_cards( $tab, $user ) {
		if ( 'home' !== $tab || ! $user instanceof \WP_User ) {
			return;
		}
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- display-only notice after the redirect.
		$applied = isset( $_GET['yl_applied'] ) ? sanitize_key( $_GET['yl_applied'] ) : '';
		if ( 'approved' === $applied || 'pending' === $applied ) {
			$this->card( 'circle-check', 'approved' === $applied ? __( 'You can teach now', 'yalla-lms' ) : __( 'Application sent', 'yalla-lms' ), 'approved' === $applied ? __( 'Create your first course from “My courses” in the menu.', 'yalla-lms' ) : __( 'We’ll email you when the team has looked at it.', 'yalla-lms' ) );
		}
		if ( $this->settings->enabled( 'advanced.profile_completion' ) ) {
			$missing = self::missing_profile( $user );
			if ( $missing ) {
				/* translators: %s: list of missing fields */
				$this->card( 'user', __( 'Complete your profile', 'yalla-lms' ), sprintf( __( 'Add %s so your certificates and messages reach you.', 'yalla-lms' ), implode( ', ', $missing ) ), Dashboard::url( 'settings' ), __( 'Complete profile', 'yalla-lms' ) );
			}
		}
		if ( $this->settings->enabled( 'general.become_an_instructor_button' ) && ! user_can( $user, 'teach_yalla_lms' ) && ! $applied ) {
			$status = Instructors::status( $user->ID );
			if ( 'pending' === $status ) {
				$this->card( 'graduation-cap', __( 'Your instructor application is waiting for review', 'yalla-lms' ), __( 'We’ll email you when the team has looked at it.', 'yalla-lms' ) );
			} elseif ( 'suspended' !== $status ) {
				?>
<section class="yd-notice">
	<span class="yd-notice-ic"><?php UI::e_icon( 'graduation-cap', 20 ); ?></span>
	<div class="t"><b><?php esc_html_e( 'Teach on this site', 'yalla-lms' ); ?></b><span><?php esc_html_e( 'Apply to become an instructor and publish your own courses.', 'yalla-lms' ); ?></span></div>
	<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
		<input type="hidden" name="action" value="yalla_become_instructor">
				<?php wp_nonce_field( 'yalla_become_instructor' ); ?>
		<button class="yd-notice-btn" type="submit"><?php esc_html_e( 'Become an instructor', 'yalla-lms' ); ?></button>
	</form>
</section>
				<?php
			}
		}
	}

	private function card( $icon, $title, $text, $url = '', $button = '' ) {
		?>
<section class="yd-notice">
	<span class="yd-notice-ic"><?php UI::e_icon( $icon, 20 ); ?></span>
	<div class="t"><b><?php echo esc_html( $title ); ?></b><span><?php echo esc_html( $text ); ?></span></div>
		<?php if ( $url ) : ?>
	<a class="yd-notice-btn" href="<?php echo esc_url( $url ); ?>"><?php echo esc_html( $button ); ?></a>
	<?php endif; ?>
</section>
		<?php
	}

	/** Student dashboard › Become an instructor. */
	public function handle_apply() {
		check_admin_referer( 'yalla_become_instructor' );
		if ( ! is_user_logged_in() || ! $this->settings->enabled( 'general.become_an_instructor_button' ) ) {
			wp_die( esc_html__( 'Applications to teach are closed.', 'yalla-lms' ), 403 );
		}
		$res = Instructors::apply( get_current_user_id() );
		if ( is_wp_error( $res ) ) {
			wp_die( esc_html( $res->get_error_message() ), 400 );
		}
		wp_safe_redirect( add_query_arg( 'yl_applied', $res, Dashboard::url() ) );
		exit;
	}
}
