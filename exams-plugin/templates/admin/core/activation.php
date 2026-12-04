<?php
/**
 * Activation: the Yallapp code for Yalla Exams, its state, and what can be
 * bought. Shown on its own screen, and in place of an editing screen while
 * there is no licence ($locked names that screen).
 *
 * @var string $locked Screen that needs a licence ('' on the activation screen itself).
 *
 * @package YallaExams
 */

use YallaExams\Core\Admin;
use YallaExams\Core\UI;
use YallaExams\License\Client;
use YallaExams\License\Offer;
use YallaExams\License\Screen;

defined( 'ABSPATH' ) || exit;

$locked    = isset( $locked ) ? (string) $locked : '';
$ye_lic    = yalla_exams()->license();
$ye_state  = $ye_lic->state();
$ye_status = $ye_lic->status();
$ye_admin  = current_user_can( 'manage_options' );
$ye_host   = wp_parse_url( home_url(), PHP_URL_HOST );
$ye_lms    = Client::lms_key();
$ye_on     = in_array( $ye_state, array( 'active', 'grace' ), true );
$ye_labels = array(
	'active'    => __( 'Active', 'yalla-exams' ),
	'grace'     => __( 'Active — can’t reach Yallapp, retrying', 'yalla-exams' ),
	'expired'   => __( 'Plan ended', 'yalla-exams' ),
	'suspended' => __( 'Account paused', 'yalla-exams' ),
	'none'      => __( 'Not activated', 'yalla-exams' ),
	'invalid'   => __( 'Code not valid for this site', 'yalla-exams' ),
);
?>
<div class="yl-hd"><div><div class="yl-mut" style="font-size:14px"><?php esc_html_e( 'Yalla Exams', 'yalla-exams' ); ?></div><h1 class="yl-h1"><?php echo $ye_on ? esc_html__( 'Activation', 'yalla-exams' ) : esc_html__( 'Activate Yalla Exams for this site', 'yalla-exams' ); ?></h1></div></div>
<?php if ( $locked ) : ?>
<div class="yl-alert w" role="status"><?php UI::e_icon( 'lock', 17 ); ?><span><?php esc_html_e( 'Building and editing exams needs an active Yallapp plan for Yalla Exams. Published exams keep working for your students.', 'yalla-exams' ); ?></span></div>
<?php endif; ?>
<div class="yl-tile" style="padding:20px;display:grid;gap:14px;max-width:720px">
	<div class="yl-site" style="display:flex;align-items:center;gap:10px"><?php UI::e_icon( 'globe', 18 ); ?><span style="flex:1"><?php esc_html_e( 'This site:', 'yalla-exams' ); ?> <b dir="ltr"><?php echo esc_html( $ye_host ); ?></b></span><span class="yl-tag <?php echo $ye_on ? 'ok' : ''; ?>"><?php echo esc_html( $ye_labels[ $ye_state ] ?? $ye_state ); ?></span></div>
	<?php if ( 'invalid' === $ye_state && ! empty( $ye_status['message'] ) ) : ?>
	<div class="yl-alert b" role="status"><?php UI::e_icon( 'triangle-alert', 17 ); ?><span><?php echo esc_html( $ye_status['message'] ); ?></span></div>
	<?php endif; ?>
	<?php if ( ! $ye_admin ) : ?>
	<p class="yl-mut"><?php esc_html_e( 'Ask the site administrator to activate Yalla Exams with the code from Yallapp.', 'yalla-exams' ); ?></p>
	<?php elseif ( $ye_on || in_array( $ye_state, array( 'expired', 'suspended' ), true ) ) : ?>
	<p class="yl-mut" style="margin:0">
		<?php
		$ye_when = ! empty( $ye_status['checked_at'] ) ? human_time_diff( (int) $ye_status['checked_at'] ) : '—';
		/* translators: 1: plan name, 2: time ago */
		echo esc_html( sprintf( __( 'Plan: %1$s · checked %2$s ago', 'yalla-exams' ), ! empty( $ye_status['plan'] ) ? ucfirst( (string) $ye_status['plan'] ) : '—', $ye_when ) );
		?>
	</p>
	<div style="display:flex;gap:8px;flex-wrap:wrap">
		<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>"><input type="hidden" name="action" value="yalla_exams_check"><?php wp_nonce_field( 'yalla_exams_check' ); ?><button class="yl-btn" type="submit"><?php UI::e_icon( 'refresh-cw', 16 ); ?><?php esc_html_e( 'Check now', 'yalla-exams' ); ?></button></form>
		<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>"><input type="hidden" name="action" value="yalla_exams_deactivate"><?php wp_nonce_field( 'yalla_exams_deactivate' ); ?><button class="yl-btn ghost" type="submit" data-yl-confirm="<?php esc_attr_e( 'Release the code from this site? Editing exams stops here until it is activated again.', 'yalla-exams' ); ?>"><?php esc_html_e( 'Move to another site', 'yalla-exams' ); ?></button></form>
	</div>
	<?php else : ?>
	<ol class="yl-mut" style="margin:0;padding-inline-start:18px;display:grid;gap:4px">
		<li><?php esc_html_e( 'Open yallapp.com.tr › Your account › Downloads and codes.', 'yalla-exams' ); ?></li>
		<li><?php esc_html_e( 'Copy the Yalla Exams code (or the Yalla LMS code, when your plan includes Yalla Exams).', 'yalla-exams' ); ?></li>
		<li><?php esc_html_e( 'Paste it here. One code works on one website; move it any time.', 'yalla-exams' ); ?></li>
	</ol>
	<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" style="display:grid;gap:10px">
		<input type="hidden" name="action" value="yalla_exams_activate">
		<?php wp_nonce_field( 'yalla_exams_activate' ); ?>
		<label for="ye-code" class="yl-h2" style="display:block"><?php esc_html_e( 'Activation code', 'yalla-exams' ); ?></label>
		<input id="ye-code" name="code" class="yl-field code mono" required autocomplete="off" spellcheck="false" dir="ltr" placeholder="YLEX-____-____-____" pattern="\s*[Yy][Ll]([Ee][Xx]|[Mm][Ss])[\s\-]*[A-Za-z0-9]{4}[\s\-]*[A-Za-z0-9]{4}[\s\-]*[A-Za-z0-9]{4}\s*">
		<button class="yl-btn pri" type="submit"><?php UI::e_icon( 'key-round', 17 ); ?><?php esc_html_e( 'Activate', 'yalla-exams' ); ?></button>
	</form>
		<?php if ( '' !== $ye_lms ) : ?>
	<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
		<input type="hidden" name="action" value="yalla_exams_activate"><input type="hidden" name="use_lms" value="1">
			<?php wp_nonce_field( 'yalla_exams_activate' ); ?>
		<button class="yl-btn" type="submit"><?php UI::e_icon( 'link', 16 ); ?><?php esc_html_e( 'Use this site’s Yalla LMS code', 'yalla-exams' ); ?></button>
		<span class="yl-mut" style="font-size:13px"><?php esc_html_e( 'Works when your Yallapp plan includes Yalla Exams.', 'yalla-exams' ); ?></span>
	</form>
		<?php endif; ?>
		<?php if ( Screen::show_connect() ) : ?>
	<div class="yl-or"><?php esc_html_e( 'or', 'yalla-exams' ); ?></div>
	<a class="yl-btn" href="<?php echo esc_url( $ye_lic->connect_url( Admin::url( 'exams-license' ) ) ); ?>"><?php UI::e_icon( 'link', 17 ); ?><?php esc_html_e( 'Connect with my Yallapp account', 'yalla-exams' ); ?></a>
		<?php endif; ?>
	<?php endif; ?>
</div>
<?php
if ( $ye_admin && ! $ye_on ) {
	// No code yet, or one that doesn't own Yalla Exams: what can be bought (prices from Yallapp).
	Offer::render( (string) get_transient( 'yalla_exams_offer_key_' . get_current_user_id() ) );
}
