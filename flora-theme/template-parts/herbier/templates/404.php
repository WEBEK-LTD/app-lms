<?php
/**
 * Herbier: page not found. A specimen record with nothing filed under it.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

yf_hb_get_header();
$hb_ids = function_exists( 'yf_hb_products' ) ? yf_hb_products( 'best', 4 ) : array();
?>
<div class="hb-404">
	<div class="hb-wrap hb-404__in">
		<p class="hb-404__no hb-mono" aria-hidden="true">No. 404</p>
		<div class="hb-404__text">
			<p class="hb-label"><?php esc_html_e( 'Not in the herbarium', 'yalla-flora' ); ?></p>
			<h1 class="hb-title__h"><?php echo yf_hb_title( __( 'This page was never {filed}', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></h1>
			<p class="hb-title__lead"><?php esc_html_e( 'The address may have changed, or the bouquet left the shop. Search for it, or start again from the whole catalogue.', 'yalla-flora' ); ?></p>
			<?php yf_hb_part( 'content/searchform' ); ?>
			<div class="hb-ctas">
				<?php if ( yf_wc() ) : ?>
					<a class="hb-btn" href="<?php echo esc_url( wc_get_page_permalink( 'shop' ) ); ?>"><span><?php esc_html_e( 'Every specimen', 'yalla-flora' ); ?></span><span class="hb-btn__arrow" aria-hidden="true">→</span></a>
				<?php endif; ?>
				<a class="hb-btn hb-btn--line" href="<?php echo esc_url( home_url( '/' ) ); ?>"><span><?php esc_html_e( 'Home', 'yalla-flora' ); ?></span></a>
			</div>
		</div>
		<table class="hb-record hb-404__record">
			<caption class="hb-label"><?php esc_html_e( 'Record', 'yalla-flora' ); ?></caption>
			<tbody>
				<tr><th scope="row"><?php esc_html_e( 'Address', 'yalla-flora' ); ?></th><td class="hb-mono" dir="ltr"><?php echo esc_html( isset( $_SERVER['REQUEST_URI'] ) ? wp_parse_url( esc_url_raw( wp_unslash( $_SERVER['REQUEST_URI'] ) ), PHP_URL_PATH ) : '/' ); ?></td></tr>
				<tr><th scope="row"><?php esc_html_e( 'Stems', 'yalla-flora' ); ?></th><td class="hb-mono">0</td></tr>
				<tr><th scope="row"><?php esc_html_e( 'Status', 'yalla-flora' ); ?></th><td><?php esc_html_e( 'Not found', 'yalla-flora' ); ?></td></tr>
			</tbody>
		</table>
	</div>
	<?php if ( $hb_ids ) : ?>
		<section class="hb-section">
			<div class="hb-wrap">
				<header class="hb-sec-head"><p class="hb-label"><span class="hb-mono">§</span> <?php esc_html_e( 'Filed instead', 'yalla-flora' ); ?></p></header>
				<?php echo yf_hb_plates( $hb_ids ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			</div>
		</section>
	<?php endif; ?>
</div>
<?php
yf_hb_get_footer();
