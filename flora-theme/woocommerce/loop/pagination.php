<?php
/**
 * Pagination: a "Load more" button (it adds the next page under the grid
 * when JavaScript runs) and the page numbers.
 *
 * @see     https://woocommerce.com/document/template-structure/
 * @package YallaFlora
 * @version 9.3.0
 */

defined( 'ABSPATH' ) || exit;

$total   = isset( $total ) ? $total : wc_get_loop_prop( 'total_pages' );
$current = isset( $current ) ? $current : wc_get_loop_prop( 'current_page' );
$base    = isset( $base ) ? $base : esc_url_raw( str_replace( 999999999, '%#%', remove_query_arg( 'add-to-cart', get_pagenum_link( 999999999, false ) ) ) );
$format  = isset( $format ) ? $format : '';

if ( $total <= 1 ) {
	return;
}
$current = max( 1, (int) $current );
?>
<div class="yf-paging">
	<?php
	if ( $current < $total && yf_opt( 'shop.load_more', true ) ) :
		$yf_next   = $current + 1;
		$yf_url    = str_replace( array( '%_%', '%#%' ), array( '' !== $format ? str_replace( '%#%', (string) $yf_next, $format ) : '', (string) $yf_next ), $base );
		$yf_total  = (int) wc_get_loop_prop( 'total' );
		$yf_per    = max( 1, (int) wc_get_loop_prop( 'per_page' ) );
		$yf_shown  = min( $yf_total, $current * $yf_per );
		?>
		<div class="yf-more" data-yf-more-wrap>
			<?php if ( $yf_total ) : ?>
				<p class="yf-more__count" data-yf-more-count>
					<?php
					/* translators: 1: products shown, 2: products in total */
					echo esc_html( sprintf( __( '%1$s of %2$s', 'yalla-flora' ), yf_num( $yf_shown ), yf_num( $yf_total ) ) );
					?>
				</p>
				<span class="yf-more__bar" aria-hidden="true"><span style="inline-size:<?php echo esc_attr( round( $yf_shown / max( 1, $yf_total ) * 100 ) ); ?>%"></span></span>
			<?php endif; ?>
			<a class="yf-btn yf-btn--ghost yf-more__btn" href="<?php echo esc_url( $yf_url ); ?>" data-yf-more data-total="<?php echo (int) $yf_total; ?>"><?php esc_html_e( 'Load more bouquets', 'yalla-flora' ); ?></a>
		</div>
	<?php endif; ?>
	<nav class="woocommerce-pagination yf-pages" aria-label="<?php esc_attr_e( 'Product pages', 'yalla-flora' ); ?>">
		<?php
		echo paginate_links( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- paginate_links() escapes.
			apply_filters( // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
				'woocommerce_pagination_args',
				array(
					'base'      => $base,
					'format'    => $format,
					'add_args'  => false,
					'current'   => $current,
					'total'     => $total,
					'prev_text' => yf_icon( 'arrow-left', 18, 'yf-flip' ) . '<span class="screen-reader-text">' . esc_html__( 'Previous page', 'yalla-flora' ) . '</span>',
					'next_text' => yf_icon( 'arrow-right', 18, 'yf-flip' ) . '<span class="screen-reader-text">' . esc_html__( 'Next page', 'yalla-flora' ) . '</span>',
					'type'      => 'list',
					'end_size'  => 2,
					'mid_size'  => 2,
				)
			)
		);
		?>
	</nav>
</div>
