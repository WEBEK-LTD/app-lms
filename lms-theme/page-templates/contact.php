<?php
/**
 * Template Name: Contact
 *
 * Ways to reach you (from Customizer › Yalla theme › Contact details), the
 * form (a form plugin's shortcode, or the page content), the address and
 * opening hours.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

the_post();
$yalla_wa    = preg_replace( '/[^0-9]/', '', (string) get_theme_mod( 'yalla_whatsapp', '' ) );
$yalla_phone = (string) get_theme_mod( 'yalla_phone', '' );
$yalla_email = sanitize_email( (string) get_theme_mod( 'yalla_email', get_option( 'admin_email' ) ) );
$yalla_addr  = (string) get_theme_mod( 'yalla_address', '' );
$yalla_map   = (string) get_theme_mod( 'yalla_map_url', '' );
$yalla_hours = array_filter( array_map( 'trim', preg_split( '/\r?\n/', (string) get_theme_mod( 'yalla_hours', '' ) ) ) );
$yalla_form  = trim( (string) get_theme_mod( 'yalla_contact_form', '' ) );
get_header(
	null,
	array(
		'head'    => 'page',
		'crumbs'  => array( array( get_the_title(), '' ) ),
		'eyebrow' => __( 'Contact us', 'yalla' ),
		'title'   => get_theme_mod( 'yalla_contact_title', '' ) ? get_theme_mod( 'yalla_contact_title', '' ) : __( 'We’re here to {help.}', 'yalla' ),
		'lead'    => has_excerpt() ? get_the_excerpt() : __( 'Questions about a course, a payment or your certificate? Message us, call, or visit.', 'yalla' ),
	)
);
$yalla_ways = array();
if ( $yalla_wa ) {
	$yalla_ways[] = array( 'chat', __( 'WhatsApp', 'yalla' ), __( 'The fastest way to reach an advisor.', 'yalla' ), '+' . $yalla_wa, 'https://wa.me/' . $yalla_wa, __( 'Chat now', 'yalla' ) );
}
if ( $yalla_phone ) {
	$yalla_ways[] = array( 'phone', __( 'Phone', 'yalla' ), __( 'Call during opening hours.', 'yalla' ), $yalla_phone, 'tel:' . preg_replace( '/[^0-9+]/', '', $yalla_phone ), __( 'Call', 'yalla' ) );
}
if ( $yalla_email ) {
	$yalla_ways[] = array( 'mail', __( 'Email', 'yalla' ), __( 'For invoices and longer questions.', 'yalla' ), $yalla_email, 'mailto:' . $yalla_email, __( 'Write', 'yalla' ) );
}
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
	<div class="yl-contact-g">
		<section class="yl-card yl-contact-form">
			<p class="yl-eb"><?php esc_html_e( 'Send a message', 'yalla' ); ?></p>
			<h2 class="yl-h2"><?php echo yalla_theme_accent( __( 'Write to {us.}', 'yalla' ), 'yl-g' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by yalla_theme_accent(). ?></h2>
			<div class="yl-prose yl-entry">
				<?php
				if ( $yalla_form ) {
					echo do_shortcode( $yalla_form );
				} else {
					the_content();
				}
				?>
			</div>
		</section>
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
	</div>
</div>
<?php
get_footer();
