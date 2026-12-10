<?php
/**
 * Section "contact": the shop's channels and hours from Flora Admin ›
 * General, a link to the map, and a message form (sent to the shop's email
 * address, with a nonce, a honeypot and a rate limit).
 *
 * @package YallaFlora
 * @var array $args s, uid.
 */

defined( 'ABSPATH' ) || exit;

$s     = $args['s'];
$uid   = $args['uid'];
$wa    = function_exists( 'yf_layout_whatsapp_url' ) ? yf_layout_whatsapp_url() : '';
$phone = (string) yf_opt( 'store.phone', '' );
$mail  = sanitize_email( (string) yf_opt( 'store.email', '' ) );
$addr  = trim( (string) yf_opt_t( 'store.address', '' ) );
$hours = function_exists( 'yf_layout_hours' ) ? yf_layout_hours() : array();
$state = isset( $_GET['mj_contact'] ) ? sanitize_key( wp_unslash( $_GET['mj_contact'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- display only.
$rows  = array();
if ( '' !== $wa ) {
	$rows[] = array( __( 'WhatsApp', 'yalla-flora' ), '<a href="' . esc_url( $wa ) . '" target="_blank" rel="noopener">' . esc_html__( 'Write to a florist', 'yalla-flora' ) . '</a>' );
}
if ( '' !== $phone ) {
	$rows[] = array( __( 'Telephone', 'yalla-flora' ), '<a href="' . esc_url( 'tel:' . yf_phone( $phone ) ) . '" dir="ltr">' . esc_html( $phone ) . '</a>' );
}
if ( $mail ) {
	$rows[] = array( __( 'Email', 'yalla-flora' ), '<a href="' . esc_url( 'mailto:' . $mail ) . '">' . esc_html( $mail ) . '</a>' );
}
if ( '' !== $addr ) {
	$rows[] = array( __( 'Atelier', 'yalla-flora' ), esc_html( $addr ) . '<br><a class="mj-link" href="' . esc_url( 'https://www.google.com/maps/search/?api=1&query=' . rawurlencode( $addr ) ) . '" target="_blank" rel="noopener">' . esc_html__( 'Open the map', 'yalla-flora' ) . yf_mj_arrow() . '</a>' );
}
?>
<div class="mj-wrap mj-contact">
	<div class="mj-contact__info">
		<?php echo yf_mj_head( $s, $uid ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<?php if ( $rows ) : ?>
			<dl class="mj-contact__list">
				<?php foreach ( $rows as $r ) : ?>
					<div><dt><?php echo esc_html( $r[0] ); ?></dt><dd><?php echo wp_kses_post( $r[1] ); ?></dd></div>
				<?php endforeach; ?>
			</dl>
		<?php endif; ?>
		<?php if ( $hours ) : ?>
			<ul class="mj-hours mj-contact__hours">
				<?php foreach ( $hours as $l ) : ?>
					<?php $p = preg_split( '/\s{2,}|\t/u', $l, 2 ); ?>
					<li><span><?php echo esc_html( $p[0] ); ?></span><?php echo isset( $p[1] ) ? '<span>' . esc_html( $p[1] ) . '</span>' : ''; ?></li>
				<?php endforeach; ?>
			</ul>
		<?php endif; ?>
	</div>
	<form class="mj-contact__form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
		<input type="hidden" name="action" value="yf_mj_contact">
		<input type="hidden" name="back" value="<?php echo esc_url( get_permalink() ? get_permalink() : home_url( '/' ) ); ?>">
		<?php wp_nonce_field( 'yf_mj_contact', '_mjc' ); ?>
		<div class="mj-contact__hp" aria-hidden="true"><label><?php esc_html_e( 'Leave empty', 'yalla-flora' ); ?><input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
		<?php if ( 'ok' === $state ) : ?>
			<p class="yf-notice yf-notice--success" role="status"><?php esc_html_e( 'Thank you. A florist will answer you within the day.', 'yalla-flora' ); ?></p>
		<?php elseif ( 'bad' === $state ) : ?>
			<p class="yf-notice yf-notice--error" role="alert"><?php esc_html_e( 'Please give your name, a valid email address and a message.', 'yalla-flora' ); ?></p>
		<?php elseif ( 'wait' === $state ) : ?>
			<p class="yf-notice yf-notice--error" role="alert"><?php esc_html_e( 'Too many messages in a short time. Please try again a little later.', 'yalla-flora' ); ?></p>
		<?php endif; ?>
		<div class="mj-field"><label for="<?php echo esc_attr( $uid ); ?>-n"><?php esc_html_e( 'Your name', 'yalla-flora' ); ?></label><input class="mj-input" id="<?php echo esc_attr( $uid ); ?>-n" name="name" type="text" required autocomplete="name"></div>
		<div class="mj-field"><label for="<?php echo esc_attr( $uid ); ?>-e"><?php esc_html_e( 'Your email', 'yalla-flora' ); ?></label><input class="mj-input" id="<?php echo esc_attr( $uid ); ?>-e" name="email" type="email" required autocomplete="email" inputmode="email"></div>
		<div class="mj-field"><label for="<?php echo esc_attr( $uid ); ?>-p"><?php esc_html_e( 'Telephone or WhatsApp (optional)', 'yalla-flora' ); ?></label><input class="mj-input" id="<?php echo esc_attr( $uid ); ?>-p" name="phone" type="tel" autocomplete="tel" inputmode="tel"></div>
		<div class="mj-field mj-field--wide"><label for="<?php echo esc_attr( $uid ); ?>-m"><?php esc_html_e( 'Your message', 'yalla-flora' ); ?></label><textarea class="mj-input" id="<?php echo esc_attr( $uid ); ?>-m" name="message" rows="6" required></textarea></div>
		<button class="mj-btn" type="submit"><span><?php esc_html_e( 'Send the message', 'yalla-flora' ); ?></span><?php echo yf_mj_arrow(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></button>
	</form>
</div>
