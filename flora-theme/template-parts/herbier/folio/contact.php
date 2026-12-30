<?php
/**
 * Herbier section: the shop's channels, hours and the contact form.
 *
 * @package YallaFlora
 *
 * @var array $args s, ctx.
 */

defined( 'ABSPATH' ) || exit;

$s     = $args['s'];
$phone = (string) yf_opt( 'store.phone', '' );
$wa    = function_exists( 'yf_layout_whatsapp_url' ) ? yf_layout_whatsapp_url() : '';
$email = (string) yf_opt( 'store.email', '' );
$addr  = trim( (string) yf_opt_t( 'store.address', '' ) );
$hours = trim( (string) yf_opt_t( 'store.hours', '' ) );
$map   = (string) yf_opt( 'store.map', '' );
// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- the outcome of the form, read-only.
$sent  = isset( $_GET['hb_sent'] ) ? sanitize_key( wp_unslash( $_GET['hb_sent'] ) ) : '';
$msgs  = array(
	'1'       => __( 'Thank you. Your message has reached the shop; we reply the same day during opening hours.', 'yalla-flora' ),
	'missing' => __( 'Please fill in your name, a way to reach you and your message.', 'yalla-flora' ),
	'limit'   => __( 'Several messages have already been sent from here. Please write to us on WhatsApp instead.', 'yalla-flora' ),
	'expired' => __( 'The page was open for too long. Please send your message again.', 'yalla-flora' ),
	'fail'    => __( 'The message could not be sent. Please write to us on WhatsApp instead.', 'yalla-flora' ),
);
$rows  = array();
if ( '' !== $phone ) {
	$rows[] = array( __( 'Phone', 'yalla-flora' ), '<a href="' . esc_url( 'tel:' . preg_replace( '/[^\d+]/', '', $phone ) ) . '" dir="ltr">' . esc_html( $phone ) . '</a>' );
}
if ( '' !== $wa ) {
	$rows[] = array( 'WhatsApp', '<a href="' . esc_url( $wa ) . '" target="_blank" rel="noopener">' . esc_html__( 'Write to us', 'yalla-flora' ) . ' ' . yf_hb_arrow() . '</a>' );
}
if ( is_email( $email ) ) {
	$rows[] = array( __( 'Email', 'yalla-flora' ), '<a href="' . esc_url( 'mailto:' . antispambot( $email ) ) . '">' . esc_html( antispambot( $email ) ) . '</a>' );
}
if ( '' !== $addr ) {
	$rows[] = array( __( 'Address', 'yalla-flora' ), ( '' !== $map ? '<a href="' . esc_url( $map ) . '" target="_blank" rel="noopener">' . nl2br( esc_html( $addr ) ) . '</a>' : nl2br( esc_html( $addr ) ) ) );
}
if ( '' !== $hours ) {
	$rows[] = array( __( 'Hours', 'yalla-flora' ), esc_html( $hours ) );
}
?>
<div class="hb-wrap hb-contact" id="hb-contact">
	<div class="hb-contact__side">
		<?php echo yf_hb_sec_head( $s ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<?php if ( $rows ) : ?>
			<table class="hb-record hb-contact__table">
				<tbody>
					<?php foreach ( $rows as $r ) : ?>
						<tr><th scope="row"><?php echo esc_html( $r[0] ); ?></th><td><?php echo wp_kses_post( $r[1] ); ?></td></tr>
					<?php endforeach; ?>
				</tbody>
			</table>
		<?php endif; ?>
		<?php echo yf_hb_clock_html( 'contact' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
	</div>
	<form class="hb-form hb-contact__form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
		<?php if ( isset( $msgs[ $sent ] ) ) : ?>
			<p class="hb-notice<?php echo '1' === $sent ? ' is-ok' : ' is-err'; ?>" role="status"><?php echo esc_html( $msgs[ $sent ] ); ?></p>
		<?php endif; ?>
		<input type="hidden" name="action" value="yf_hb_contact">
		<?php wp_nonce_field( 'yf_hb_contact', '_hbnonce' ); ?>
		<p class="hb-form__hp" aria-hidden="true"><label>Website <input type="text" name="hb_website" tabindex="-1" autocomplete="off"></label></p>
		<p class="hb-field"><label for="hb-c-name"><span class="hb-mono">01</span> <?php esc_html_e( 'Your name', 'yalla-flora' ); ?></label><input id="hb-c-name" name="hb_name" type="text" required autocomplete="name"></p>
		<p class="hb-field"><label for="hb-c-contact"><span class="hb-mono">02</span> <?php esc_html_e( 'Phone or email', 'yalla-flora' ); ?></label><input id="hb-c-contact" name="hb_contact" type="text" required autocomplete="email" dir="auto"></p>
		<p class="hb-field"><label for="hb-c-topic"><span class="hb-mono">03</span> <?php esc_html_e( 'About', 'yalla-flora' ); ?></label>
			<select id="hb-c-topic" name="hb_topic">
				<option><?php esc_html_e( 'An order', 'yalla-flora' ); ?></option>
				<option><?php esc_html_e( 'A delivery', 'yalla-flora' ); ?></option>
				<option><?php esc_html_e( 'A wedding or an event', 'yalla-flora' ); ?></option>
				<option><?php esc_html_e( 'Flowers for a company', 'yalla-flora' ); ?></option>
				<option><?php esc_html_e( 'Something else', 'yalla-flora' ); ?></option>
			</select>
		</p>
		<p class="hb-field"><label for="hb-c-msg"><span class="hb-mono">04</span> <?php esc_html_e( 'Message', 'yalla-flora' ); ?></label><textarea id="hb-c-msg" name="hb_message" rows="6" required></textarea></p>
		<p><button type="submit" class="hb-btn"><span><?php esc_html_e( 'Send the message', 'yalla-flora' ); ?></span><span class="hb-btn__arrow" aria-hidden="true"><?php echo yf_hb_icon( 'arrow_forward', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span></button></p>
	</form>
</div>
