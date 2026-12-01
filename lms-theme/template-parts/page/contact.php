<?php
/**
 * Contact page body: ways to reach you, the form and the address with opening
 * hours. Each value defaults to Customizer › Yalla theme › Contact; $args (from
 * the page template or the Elementor widget) can override any of them.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_a     = wp_parse_args(
	isset( $args ) ? (array) $args : array(),
	array(
		'ways'         => true,
		'side'         => true,
		'whatsapp'     => (string) get_theme_mod( 'yalla_whatsapp', '' ),
		'phone'        => (string) get_theme_mod( 'yalla_phone', '' ),
		'email'        => (string) get_theme_mod( 'yalla_email', get_option( 'admin_email' ) ),
		'address'      => (string) get_theme_mod( 'yalla_address', '' ),
		'map'          => (string) get_theme_mod( 'yalla_map_url', '' ),
		'hours'        => (string) get_theme_mod( 'yalla_hours', '' ),
		'form'         => (string) get_theme_mod( 'yalla_contact_form', '' ),
		'content'      => '',
		'form_eyebrow' => __( 'Send a message', 'yalla' ),
		'form_title'   => __( 'Write to {us.}', 'yalla' ),
	)
);
$yalla_wa    = preg_replace( '/[^0-9]/', '', (string) $yalla_a['whatsapp'] );
$yalla_phone = (string) $yalla_a['phone'];
$yalla_email = sanitize_email( (string) $yalla_a['email'] );
$yalla_addr  = (string) $yalla_a['address'];
$yalla_map   = (string) $yalla_a['map'];
$yalla_hours = array_filter( array_map( 'trim', preg_split( '/\r?\n/', (string) $yalla_a['hours'] ) ) );
$yalla_form  = trim( (string) $yalla_a['form'] );
$yalla_ways  = array();
if ( $yalla_a['ways'] ) {
	if ( $yalla_wa ) {
		$yalla_ways[] = array( 'chat', __( 'WhatsApp', 'yalla' ), __( 'The fastest way to reach an advisor.', 'yalla' ), 0 === strpos( trim( (string) $yalla_a['whatsapp'] ), '+' ) ? trim( (string) $yalla_a['whatsapp'] ) : '+' . $yalla_wa, 'https://wa.me/' . $yalla_wa, __( 'Chat now', 'yalla' ) );
	}
	if ( $yalla_phone ) {
		$yalla_ways[] = array( 'phone', __( 'Phone', 'yalla' ), __( 'Call during opening hours.', 'yalla' ), $yalla_phone, 'tel:' . preg_replace( '/[^0-9+]/', '', $yalla_phone ), __( 'Call', 'yalla' ) );
	}
	if ( $yalla_email ) {
		$yalla_ways[] = array( 'mail', __( 'Email', 'yalla' ), __( 'For invoices and longer questions.', 'yalla' ), $yalla_email, 'mailto:' . $yalla_email, __( 'Write', 'yalla' ) );
	}
}
$yalla_side = $yalla_a['side'] && ( $yalla_addr || $yalla_hours );
?>
<div class="yl-wrap yl-sec-sm yl-contact">
	<?php if ( $yalla_ways ) : ?>
	<div class="yl-grid g<?php echo (int) count( $yalla_ways ); ?> yl-ways">
		<?php foreach ( $yalla_ways as $yalla_w ) : ?>
		<div class="yl-card yl-way">
			<span class="yl-ib is-brand"><?php yalla_theme_e_icon( $yalla_w[0], 18 ); ?></span>
			<h2 class="yl-h4"><?php echo esc_html( $yalla_w[1] ); ?></h2>
			<p class="yl-mut yl-sm"><?php echo esc_html( $yalla_w[2] ); ?></p>
			<p class="yl-row yl-between yl-way-ft"><b dir="ltr"><?php echo esc_html( $yalla_w[3] ); ?></b><a class="yl-btn is-soft is-xs" href="<?php echo esc_url( $yalla_w[4], array( 'https', 'tel', 'mailto' ) ); ?>"><?php echo esc_html( $yalla_w[5] ); ?></a></p>
		</div>
		<?php endforeach; ?>
	</div>
	<?php endif; ?>
	<div class="yl-contact-g<?php echo $yalla_side ? '' : ' is-single'; ?>">
		<section class="yl-card yl-contact-form">
			<?php if ( $yalla_a['form_eyebrow'] ) : ?>
			<p class="yl-eb"><?php echo esc_html( $yalla_a['form_eyebrow'] ); ?></p>
			<?php endif; ?>
			<h2 class="yl-h2"<?php yalla_theme_e_lang_attr( $yalla_a['form_title'] ); ?>><?php echo yalla_theme_accent( $yalla_a['form_title'], 'yl-g' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by yalla_theme_accent(). ?></h2>
			<div class="yl-prose yl-entry">
				<?php
				$yalla_text = (string) $yalla_a['content'];
				if ( '' !== trim( wp_strip_all_tags( $yalla_text ) ) || false !== stripos( $yalla_text, '<form' ) ) {
					echo $yalla_text; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- the page content (the_content) or the widget's text, filtered by the caller.
				}
				if ( $yalla_form ) {
					echo do_shortcode( $yalla_form ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- the form plugin's shortcode output.
				} elseif ( false === stripos( $yalla_text, '<form' ) ) {
					// The page content may hold a form block of its own; otherwise the theme's form.
					yalla_theme_contact_form();
				}
				?>
			</div>
		</section>
		<?php if ( $yalla_side ) : ?>
		<aside class="yl-contact-side">
			<?php if ( $yalla_addr ) : ?>
			<div class="yl-card yl-visit">
				<p class="yl-eb"><?php esc_html_e( 'Visit us', 'yalla' ); ?></p>
				<p class="yl-row yl-astart"><?php yalla_theme_e_icon( 'pin', 18 ); ?><span><?php echo nl2br( esc_html( $yalla_addr ) ); ?></span></p>
				<?php if ( $yalla_map ) : ?>
				<a class="yl-btn is-line is-sm is-wide" href="<?php echo esc_url( $yalla_map ); ?>" rel="noopener" target="_blank"><?php esc_html_e( 'Get directions', 'yalla' ); ?><?php yalla_theme_e_icon( 'arrow-up-right', 15, 'yl-flip' ); ?></a>
				<?php endif; ?>
			</div>
			<?php endif; ?>
			<?php if ( $yalla_hours ) : ?>
			<div class="yl-card yl-hours">
				<p class="yl-eb"><?php esc_html_e( 'Opening hours', 'yalla' ); ?></p>
				<dl>
					<?php
					foreach ( $yalla_hours as $yalla_h ) :
						$yalla_p = array_map( 'trim', explode( ':', $yalla_h, 2 ) );
						?>
					<div><dt><?php echo esc_html( $yalla_p[0] ); ?></dt><dd dir="ltr"><?php echo esc_html( isset( $yalla_p[1] ) ? $yalla_p[1] : '' ); ?></dd></div>
					<?php endforeach; ?>
				</dl>
			</div>
			<?php endif; ?>
		</aside>
		<?php endif; ?>
	</div>
</div>
