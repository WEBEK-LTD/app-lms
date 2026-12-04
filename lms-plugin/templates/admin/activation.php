<?php
/**
 * Activation screen — the only screen until Yalla LMS has a Yallapp code.
 *
 * @var string     $theme
 * @var string     $state
 * @var array      $status
 * @var array|null $flash
 * @var string     $connect
 *
 * @package YallaLMS
 */

use YallaLMS\UI;

defined( 'ABSPATH' ) || exit;
$host = wp_parse_url( home_url(), PHP_URL_HOST );
?>
<div class="yl-root" data-yl-theme="<?php echo esc_attr( $theme ); ?>" dir="<?php echo is_rtl() ? 'rtl' : 'ltr'; ?>">
<div class="yl-act">
<div class="l">
	<div class="yl-brand"><img src="<?php echo esc_url( UI::asset( 'img/yalla-icon.svg' ) ); ?>" alt=""><div><b>Yalla LMS</b><span><?php esc_html_e( 'by Yallapp', 'yalla-lms' ); ?></span></div></div>
	<h1><?php esc_html_e( 'Activate Yalla LMS for this site.', 'yalla-lms' ); ?></h1>
	<p class="yl-mut" style="font-size:17px;line-height:1.6;max-width:520px;margin:0"><?php esc_html_e( 'Yalla LMS comes with the Yallapp Business plan, or on its own. Copy the activation code from your Yallapp dashboard and paste it here.', 'yalla-lms' ); ?></p>
	<div class="steps">
	<div class="st done"><span class="n"><?php UI::e_icon( 'check', 15 ); ?></span><div><b><?php esc_html_e( 'Plugin installed', 'yalla-lms' ); ?></b><span><?php echo esc_html( 'Yalla LMS ' . YALLA_LMS_VERSION ); ?></span></div></div>
	<div class="st"><span class="n">2</span><div><b><?php esc_html_e( 'Open yallapp.com.tr › Your account › Downloads and codes', 'yalla-lms' ); ?></b><span><?php esc_html_e( 'Your activation code is shown there with a Copy button. If Yalla LMS comes with your app’s plan, its code is shown there too.', 'yalla-lms' ); ?></span></div></div>
	<div class="st"><span class="n">3</span><div><b><?php esc_html_e( 'Paste the code and activate', 'yalla-lms' ); ?></b><span><?php esc_html_e( 'One code works on one website. Move it any time from Yallapp.', 'yalla-lms' ); ?></span></div></div>
	</div>
</div>
<div class="r">
	<div class="card">
	<?php if ( $flash ) : ?>
	<div class="yl-alert <?php echo esc_attr( $flash[0] ); ?>" role="status"><?php UI::e_icon( 'b' === $flash[0] ? 'triangle-alert' : 'circle-check', 17 ); ?><span><?php echo esc_html( $flash[1] ); ?></span></div>
	<?php elseif ( 'invalid' === $state && ! empty( $status['message'] ) ) : ?>
	<div class="yl-alert b" role="status"><?php UI::e_icon( 'triangle-alert', 17 ); ?><span><?php echo esc_html( $status['message'] ); ?></span></div>
	<?php endif; ?>
	<?php if ( current_user_can( 'manage_options' ) ) : ?>
	<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
	<input type="hidden" name="action" value="yalla_activate">
		<?php wp_nonce_field( 'yalla_activate' ); ?>
	<label for="yl-code" class="yl-h2" style="display:block;font-size:22px"><?php esc_html_e( 'Activation code', 'yalla-lms' ); ?></label>
	<p class="yl-mut" style="margin:4px 0 12px;font-size:14px"><?php esc_html_e( 'Format: YLMS-XXXX-XXXX-XXXX', 'yalla-lms' ); ?></p>
	<input id="yl-code" name="code" class="yl-field code" required autocomplete="off" spellcheck="false" placeholder="YLMS-____-____-____" pattern="\s*[Yy][Ll][Mm][Ss][\s\-]*[A-Za-z0-9]{4}[\s\-]*[A-Za-z0-9]{4}[\s\-]*[A-Za-z0-9]{4}\s*">
	<button class="yl-btn pri lg wide" style="margin-top:14px" type="submit"><?php UI::e_icon( 'key-round', 17 ); ?><?php esc_html_e( 'Activate', 'yalla-lms' ); ?></button>
	</form>
	<p class="yl-mut" style="font-size:13px;margin:10px 0 0"><?php esc_html_e( 'Find the code in your Yallapp dashboard under License.', 'yalla-lms' ); ?></p>
		<?php
		/**
		 * Connecting with a Yallapp account (the claim flow). Off until Yallapp's
		 * connect page and POST /licenses/claim are live; return true to show it.
		 */
		if ( apply_filters( 'yalla_lms_show_connect', false ) ) :
			?>
	<div class="yl-or"><?php esc_html_e( 'or', 'yalla-lms' ); ?></div>
	<a class="yl-btn lg wide" href="<?php echo esc_url( $connect ); ?>"><?php UI::e_icon( 'link', 17 ); ?><?php esc_html_e( 'Connect with my Yallapp account', 'yalla-lms' ); ?></a>
	<p class="yl-mut" style="font-size:13px;margin:10px 0 0;text-align:center"><?php esc_html_e( 'Opens Yallapp, you approve this site, and the code is filled in for you.', 'yalla-lms' ); ?></p>
		<?php endif; ?>
	<?php else : ?>
	<p class="yl-mut"><?php esc_html_e( 'Yalla LMS is not activated yet. Ask the site administrator to activate it with the code from Yallapp.', 'yalla-lms' ); ?></p>
	<?php endif; ?>
	<div class="yl-site"><?php UI::e_icon( 'globe', 18 ); ?><span style="flex:1"><?php esc_html_e( 'This site:', 'yalla-lms' ); ?> <b><?php echo esc_html( $host ); ?></b></span><span class="yl-tag"><?php esc_html_e( 'Not activated', 'yalla-lms' ); ?></span></div>
	<p class="yl-mut" style="font-size:13px;margin:16px 0 0"><?php esc_html_e( 'Until it is activated, visitors see a “Coming soon” page and only this screen works.', 'yalla-lms' ); ?></p>
	</div>
	<?php
	if ( current_user_can( 'manage_options' ) ) {
		// No code yet, or a code that doesn't own Yalla LMS: what can be bought (with that code's plan discount).
		\YallaLMS\License\Offer::render( (string) get_transient( 'yalla_lms_offer_key_' . get_current_user_id() ) );
	}
	?>
</div>
</div>
</div>
