<?php
/**
 * Herbier: search across the site (products go to the shop's own search).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

yf_hb_get_header();

global $wp_query;
$hb_q = get_search_query( false );
yf_hb_title_band(
	array(
		'eyebrow' => __( 'Search', 'yalla-flora' ),
		'no'      => yf_hb_no( (int) $wp_query->found_posts ),
		/* translators: %s: search terms */
		'title'   => yf_hb_title( sprintf( __( 'Found for {%s}', 'yalla-flora' ), $hb_q ) ),
		'extra'   => yf_hb_get_part( 'content/searchform' ),
	)
);
$hb_products = array();
$hb_other    = array();
while ( have_posts() ) {
	the_post();
	if ( 'product' === get_post_type() ) {
		$hb_p = wc_get_product( get_the_ID() );
		if ( $hb_p ) {
			$hb_products[] = $hb_p;
		}
	} else {
		$hb_other[] = get_post();
	}
}
?>
<div class="hb-wrap hb-searchres">
	<?php if ( $hb_products ) : ?>
		<section class="hb-searchres__block">
			<p class="hb-label"><span class="hb-mono"><?php echo esc_html( yf_hb_no( count( $hb_products ) ) ); ?></span> <?php esc_html_e( 'Specimens', 'yalla-flora' ); ?></p>
			<?php echo yf_hb_plates( $hb_products ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		</section>
	<?php endif; ?>
	<?php if ( $hb_other ) : ?>
		<section class="hb-searchres__block">
			<p class="hb-label"><span class="hb-mono"><?php echo esc_html( yf_hb_no( count( $hb_other ) ) ); ?></span> <?php esc_html_e( 'Pages and journal', 'yalla-flora' ); ?></p>
			<ol class="hb-register">
				<?php foreach ( $hb_other as $hb_k => $hb_p ) : ?>
					<li><?php yf_hb_part( 'content/entry', array( 'post' => $hb_p, 'n' => $hb_k + 1 ) ); ?></li>
				<?php endforeach; ?>
			</ol>
		</section>
	<?php endif; ?>
	<?php if ( ! $hb_products && ! $hb_other ) : ?>
		<?php yf_hb_part( 'shop/empty' ); ?>
	<?php endif; ?>
	<?php yf_hb_part( 'shop/pagination' ); ?>
</div>
<?php
yf_hb_get_footer();
