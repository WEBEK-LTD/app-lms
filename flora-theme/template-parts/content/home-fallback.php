<?php
/**
 * A quiet home page for when the sections module is not there and the home
 * page has no content yet.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$tagline = trim( (string) yf_opt_t( 'store.tagline', '' ) );
$tagline = '' !== $tagline ? $tagline : get_bloginfo( 'description' );
?>
<section class="yf-hero-lite">
	<?php echo yf_botanical( 'peony', array( 'class' => 'yf-hero-lite__bot' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
	<div class="yf-wrap yf-hero-lite__in">
		<p class="yf-eyebrow"><span class="yf-eyebrow__no">No. 01</span> <?php esc_html_e( 'Flower atelier', 'yalla-flora' ); ?></p>
		<h1 class="yf-display"><?php echo yf_layout_wordmark( yf_layout_shop_name() ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h1>
		<?php if ( '' !== $tagline ) : ?>
			<p class="yf-lead"><?php echo esc_html( $tagline ); ?></p>
		<?php endif; ?>
		<?php if ( yf_wc() && function_exists( 'wc_get_page_permalink' ) ) : ?>
			<p><a class="yf-btn yf-btn--primary yf-btn--lg" href="<?php echo esc_url( wc_get_page_permalink( 'shop' ) ); ?>"><?php esc_html_e( 'Choose a bouquet', 'yalla-flora' ); ?></a></p>
		<?php endif; ?>
		<?php echo yf_seal( __( 'Hand-tied every morning', 'yalla-flora' ), array( 'class' => 'yf-hero-lite__seal' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
	</div>
</section>
