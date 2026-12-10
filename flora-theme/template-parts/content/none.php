<?php
/**
 * Nothing to show: a quiet empty state with a botanical drawing.
 *
 * @package YallaFlora
 *
 * @var array $args { @type string $title, @type string $text }
 */

defined( 'ABSPATH' ) || exit;

$title = isset( $args['title'] ) ? (string) $args['title'] : __( 'Nothing in this vase {yet}', 'yalla-flora' );
$text  = isset( $args['text'] ) ? (string) $args['text'] : __( 'There is nothing here for now. Try a search, or have a look at the shop.', 'yalla-flora' );
?>
<div class="yf-empty">
	<?php echo yf_botanical( 'eucalyptus', array( 'class' => 'yf-empty__bot' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
	<h2 class="yf-h2"><?php echo yf_accent( $title ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></h2>
	<p class="yf-lead"><?php echo esc_html( $text ); ?></p>
	<?php echo yf_layout_search_form(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
	<?php if ( yf_wc() && function_exists( 'wc_get_page_permalink' ) ) : ?>
		<a class="yf-btn yf-btn--ghost" href="<?php echo esc_url( wc_get_page_permalink( 'shop' ) ); ?>"><?php esc_html_e( 'Visit the shop', 'yalla-flora' ); ?></a>
	<?php endif; ?>
</div>
