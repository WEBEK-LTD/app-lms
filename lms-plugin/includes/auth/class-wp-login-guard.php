<?php
/**
 * Settings › Login & Registration › Also Protect wp-login.php: a correct
 * password on wp-login.php is not enough; a code is emailed and must be
 * entered before the cookie is set.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Auth;

use WP_Error;
use WP_User;
use YallaLMS\Core\Settings;
use YallaLMS\UI;

defined( 'ABSPATH' ) || exit;

final class WP_Login_Guard {

	const ACTION = 'yalla_code';

	/** @var Settings */
	private $settings;

	/** @var Auth_Service */
	private $auth;

	public function __construct( Settings $settings, Auth_Service $auth ) {
		$this->settings = $settings;
		$this->auth     = $auth;
	}

	public function register() {
		if ( ! $this->settings->enabled( 'login.also_protect_wp_login_php' ) ) {
			return;
		}
		add_filter( 'authenticate', array( $this, 'authenticate' ), 100, 3 );
		add_action( 'login_form_' . self::ACTION, array( $this, 'check_code' ) );
	}

	/** Password form posts on wp-login.php only (not XML-RPC, REST or app passwords). */
	private static function is_wp_login_post() {
		// phpcs:ignore WordPress.Security.NonceVerification -- wp-login.php's own form.
		return isset( $GLOBALS['pagenow'] ) && 'wp-login.php' === $GLOBALS['pagenow'] && isset( $_POST['log'], $_POST['pwd'] );
	}

	/**
	 * After WordPress accepted the password: email a code and show the code form instead of signing in.
	 *
	 * @param WP_User|WP_Error|null $user     Result so far.
	 * @param string                $username Username.
	 * @param string                $password Password.
	 * @return WP_User|WP_Error|null
	 */
	public function authenticate( $user, $username, $password ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundAfterLastUsed -- the authenticate filter's arguments.
		if ( ! $user instanceof WP_User || ! self::is_wp_login_post() ) {
			return $user;
		}
		if ( ! is_email( $user->user_email ) ) {
			return new WP_Error( 'yalla_no_email', __( 'This account has no email address for the sign-in code. Ask an administrator to add one.', 'yalla-lms' ) );
		}
		$sent = $this->auth->request_code( 'email', $user->user_email, 'admin' );
		if ( is_wp_error( $sent ) ) {
			return new WP_Error( 'yalla_code', $sent->get_error_message() );
		}
		// phpcs:disable WordPress.Security.NonceVerification -- wp-login.php's own form.
		set_transient(
			'yalla_wplg_' . $sent['challenge'],
			array(
				'user'     => $user->ID,
				'remember' => ! empty( $_POST['rememberme'] ),
				'to'       => isset( $_REQUEST['redirect_to'] ) ? esc_url_raw( wp_unslash( $_REQUEST['redirect_to'] ) ) : '',
				'interim'  => ! empty( $_REQUEST['interim-login'] ),
			),
			15 * MINUTE_IN_SECONDS
		);
		// phpcs:enable
		$this->form( $sent['challenge'], $sent['sent_to'], (int) $sent['length'] );
		exit;
	}

	/** The code form, in wp-login.php's own layout. */
	private function form( $challenge, $sent_to, $length, $error = '' ) {
		if ( ! function_exists( 'login_header' ) ) {
			wp_die( esc_html__( 'Open the sign-in page again.', 'yalla-lms' ) );
		}
		$errors = new WP_Error();
		if ( $error ) {
			$errors->add( 'yalla_code', $error );
		}
		login_header( __( 'Enter your code', 'yalla-lms' ), '<p class="message">' . esc_html( sprintf( /* translators: %s: masked email */ __( 'We emailed a sign-in code to %s. Enter it to finish signing in.', 'yalla-lms' ), $sent_to ) ) . '</p>', $errors );
		?>
		<form name="yallacodeform" id="loginform" action="<?php echo esc_url( site_url( 'wp-login.php?action=' . self::ACTION, 'login_post' ) ); ?>" method="post">
			<p>
				<label for="yalla_code"><?php esc_html_e( 'Code', 'yalla-lms' ); ?></label>
				<input type="text" name="yalla_code" id="yalla_code" class="input" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]*" maxlength="<?php echo (int) $length; ?>" size="20" dir="ltr" required autofocus>
			</p>
			<input type="hidden" name="challenge" value="<?php echo esc_attr( $challenge ); ?>">
			<?php wp_nonce_field( 'yalla_wp_login_code', '_yalla_nonce' ); ?>
			<p class="submit"><input type="submit" class="button button-primary button-large" value="<?php esc_attr_e( 'Sign in', 'yalla-lms' ); ?>"></p>
		</form>
		<?php
		login_footer( 'yalla_code' );
	}

	/** wp-login.php?action=yalla_code: checks the code and signs in. */
	public function check_code() {
		if ( 'POST' !== ( isset( $_SERVER['REQUEST_METHOD'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REQUEST_METHOD'] ) ) : '' ) ) {
			wp_safe_redirect( wp_login_url() );
			exit;
		}
		check_admin_referer( 'yalla_wp_login_code', '_yalla_nonce' );
		$challenge = isset( $_POST['challenge'] ) ? sanitize_key( wp_unslash( $_POST['challenge'] ) ) : '';
		$code      = isset( $_POST['yalla_code'] ) ? sanitize_text_field( wp_unslash( $_POST['yalla_code'] ) ) : '';
		$pending   = get_transient( 'yalla_wplg_' . $challenge );
		if ( ! is_array( $pending ) ) {
			wp_safe_redirect( add_query_arg( 'wp', 1, wp_login_url() ) );
			exit;
		}
		$v = $this->auth->verify_code( $challenge, $code );
		if ( is_wp_error( $v ) ) {
			$this->form( $challenge, UI::mask_target( (string) get_userdata( (int) $pending['user'] )->user_email ), $this->auth->email_code_length(), $v->get_error_message() );
			exit;
		}
		delete_transient( 'yalla_wplg_' . $challenge );
		$user = get_userdata( (int) $pending['user'] );
		if ( ! $user || 'email' !== $v['channel'] || strtolower( $v['target'] ) !== strtolower( $user->user_email ) ) {
			wp_safe_redirect( add_query_arg( 'wp', 1, wp_login_url() ) );
			exit;
		}
		wp_set_auth_cookie( $user->ID, (bool) $pending['remember'], is_ssl() );
		$this->auth->log( 'signed_in', 'wplogin', '', $user->ID, true );
		do_action( 'wp_login', $user->user_login, $user ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals -- core hook.
		if ( ! empty( $pending['interim'] ) ) {
			add_filter(
				'login_body_class',
				function ( $c ) {
					$c[] = 'interim-login-success';
					return $c;
				}
			);
			$GLOBALS['interim_login'] = 'success'; // phpcs:ignore WordPress.WP.GlobalVariablesOverride -- read by login_header().
			login_header( '', '<p class="message">' . esc_html__( 'You have logged in successfully.', 'yalla-lms' ) . '</p>' );
			login_footer();
			exit;
		}
		$to = apply_filters( 'login_redirect', $pending['to'] ? $pending['to'] : admin_url(), $pending['to'], $user ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals -- core filter.
		wp_safe_redirect( wp_validate_redirect( $to, admin_url() ) );
		exit;
	}
}
