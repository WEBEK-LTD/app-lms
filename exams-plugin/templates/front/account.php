<?php
/**
 * Sign-in or sign-up form (used when Yalla LMS isn't active).
 *
 * @var array    $a        Attributes (title).
 * @var string   $kind     login | register.
 * @var string   $style    CSS variables (sanitised colours and numbers).
 * @var string[] $required Required sign-up fields.
 * @var string   $error    Message code.
 * @var string   $action   Form address.
 * @var bool     $open     The site lets people sign up.
 * @var string   $here     This page.
 * @package YallaExams
 */

use YallaExams\Core\UI;
use YallaExams\Frontend\Account;
use YallaExams\Frontend\View;

defined( 'ABSPATH' ) || exit;

$yx_id  = $a['_uid'];
$yx_msg = Account::messages()[ $error ] ?? '';
$yx_req = function ( $f ) use ( $required ) {
	return in_array( $f, $required, true );
};
?>
<div class="yxf-acc"<?php echo '' !== $style ? ' style="' . esc_attr( $style ) . '"' : ''; ?>>
<?php if ( is_user_logged_in() && empty( $a['_edit'] ) ) : ?>
	<div class="yxf-acc-in">
		<img class="yxf-av yxf-av-lg" src="<?php echo esc_url( get_avatar_url( get_current_user_id(), array( 'size' => 112 ) ) ); ?>" alt="" width="56" height="56">
		<p><?php echo esc_html( sprintf( /* translators: %s: name */ __( 'You’re signed in as %s.', 'yalla-exams' ), UI::user_name( wp_get_current_user() ) ) ); ?></p>
		<a class="yxf-btn" href="<?php echo esc_url( wp_logout_url( $here ) ); ?>"><?php UI::e_icon( 'log-out', 17 ); ?><span><?php esc_html_e( 'Sign out', 'yalla-exams' ); ?></span></a>
	</div>
<?php elseif ( 'register' === $kind && ! $open ) : ?>
	<?php echo View::blank( __( 'Sign-up is closed', 'yalla-exams' ), __( 'This site doesn’t take new accounts right now.', 'yalla-exams' ), 'lock', wp_login_url( $here ), __( 'Sign in', 'yalla-exams' ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside. ?>
<?php else : ?>
	<form class="yxf-acc-f" method="post" action="<?php echo esc_url( $action ); ?>">
		<?php echo View::head( isset( $a['title'] ) && '' !== (string) $a['title'] ? (string) $a['title'] : ( 'register' === $kind ? __( 'Create your account', 'yalla-exams' ) : __( 'Sign in', 'yalla-exams' ) ), 'register' === $kind ? __( 'Take exams and keep your results in one place.', 'yalla-exams' ) : __( 'Welcome back.', 'yalla-exams' ), 'register' === $kind ? 'user-plus' : 'user' ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside. ?>
		<?php if ( '' !== $yx_msg ) : ?>
		<p class="yxf-note is-bad" role="alert"><?php UI::e_icon( 'triangle-alert', 17 ); ?><span><?php echo esc_html( $yx_msg ); ?></span></p>
		<?php endif; ?>
		<input type="hidden" name="action" value="<?php echo esc_attr( 'register' === $kind ? Account::REGISTER : Account::LOGIN ); ?>">
		<input type="hidden" name="redirect_to" value="<?php echo esc_url( $here ); ?>">
		<?php wp_nonce_field( 'register' === $kind ? Account::REGISTER : Account::LOGIN, '_yxnonce', true ); ?>
		<?php if ( 'login' === $kind ) : ?>
		<label class="yxf-lbl" for="<?php echo esc_attr( $yx_id . '-log' ); ?>"><?php esc_html_e( 'Email or user name', 'yalla-exams' ); ?></label>
		<input class="yxf-input" id="<?php echo esc_attr( $yx_id . '-log' ); ?>" name="log" type="text" autocomplete="username" required dir="auto">
		<label class="yxf-lbl" for="<?php echo esc_attr( $yx_id . '-pwd' ); ?>"><?php esc_html_e( 'Password', 'yalla-exams' ); ?></label>
		<input class="yxf-input" id="<?php echo esc_attr( $yx_id . '-pwd' ); ?>" name="pwd" type="password" autocomplete="current-password" required>
		<div class="yxf-acc-row">
			<label class="yxf-check"><input type="checkbox" name="remember" value="1"><span><?php esc_html_e( 'Keep me signed in', 'yalla-exams' ); ?></span></label>
			<a class="yxf-link" href="<?php echo esc_url( wp_lostpassword_url( $here ) ); ?>"><?php esc_html_e( 'Forgot your password?', 'yalla-exams' ); ?></a>
		</div>
		<button type="submit" class="yxf-btn yxf-btn-pri yxf-btn-block"<?php echo ! empty( $a['_edit'] ) ? ' disabled' : ''; ?>><?php esc_html_e( 'Sign in', 'yalla-exams' ); ?></button>
			<?php if ( $open ) : ?>
		<p class="yxf-acc-alt"><?php esc_html_e( 'New here?', 'yalla-exams' ); ?> <a class="yxf-link" href="<?php echo esc_url( wp_registration_url() ); ?>"><?php esc_html_e( 'Create an account', 'yalla-exams' ); ?></a></p>
			<?php endif; ?>
		<?php else : ?>
		<div class="yxf-grid2">
			<?php
			foreach ( array(
				'first_name' => array( __( 'First name', 'yalla-exams' ), 'text', 'given-name' ),
				'last_name'  => array( __( 'Last name', 'yalla-exams' ), 'text', 'family-name' ),
			) as $f => $d ) :
				?>
			<div>
				<label class="yxf-lbl" for="<?php echo esc_attr( $yx_id . '-' . $f ); ?>"><?php echo esc_html( $d[0] ); ?><?php echo $yx_req( $f ) ? ' <span class="yxf-req-star" aria-hidden="true">*</span>' : ''; ?></label>
				<input class="yxf-input" id="<?php echo esc_attr( $yx_id . '-' . $f ); ?>" name="<?php echo esc_attr( $f ); ?>" type="<?php echo esc_attr( $d[1] ); ?>" autocomplete="<?php echo esc_attr( $d[2] ); ?>" dir="auto"<?php echo $yx_req( $f ) ? ' required' : ''; ?>>
			</div>
			<?php endforeach; ?>
		</div>
			<?php
			foreach ( array(
				'user_login' => array( __( 'User name', 'yalla-exams' ), 'text', 'username' ),
				'email'      => array( __( 'Email', 'yalla-exams' ), 'email', 'email' ),
				'password'   => array( __( 'Password', 'yalla-exams' ), 'password', 'new-password' ),
			) as $f => $d ) :
				?>
		<label class="yxf-lbl" for="<?php echo esc_attr( $yx_id . '-' . $f ); ?>"><?php echo esc_html( $d[0] ); ?><?php echo $yx_req( $f ) ? ' <span class="yxf-req-star" aria-hidden="true">*</span>' : ''; ?></label>
		<input class="yxf-input" id="<?php echo esc_attr( $yx_id . '-' . $f ); ?>" name="<?php echo esc_attr( $f ); ?>" type="<?php echo esc_attr( $d[1] ); ?>" autocomplete="<?php echo esc_attr( $d[2] ); ?>"<?php echo 'password' === $f ? ' minlength="8"' : ' dir="auto"'; ?><?php echo $yx_req( $f ) ? ' required' : ''; ?>>
				<?php if ( 'password' === $f && ! $yx_req( 'password' ) ) : ?>
		<p class="yxf-help"><?php esc_html_e( 'Leave it empty to get an email to set your password.', 'yalla-exams' ); ?></p>
			<?php endif; ?>
			<?php endforeach; ?>
		<button type="submit" class="yxf-btn yxf-btn-pri yxf-btn-block"<?php echo ! empty( $a['_edit'] ) ? ' disabled' : ''; ?>><?php esc_html_e( 'Create account', 'yalla-exams' ); ?></button>
		<p class="yxf-acc-alt"><?php esc_html_e( 'Have an account?', 'yalla-exams' ); ?> <a class="yxf-link" href="<?php echo esc_url( wp_login_url( $here ) ); ?>"><?php esc_html_e( 'Sign in', 'yalla-exams' ); ?></a></p>
		<?php endif; ?>
	</form>
<?php endif; ?>
</div>
