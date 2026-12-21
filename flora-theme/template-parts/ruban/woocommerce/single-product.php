<?php
/**
 * Ruban: the product page (docs/RUBAN.md §8, "Product").
 *
 * The product stands as a cut-out in a large leaf tinted with its own
 * colour, tied with a satin band and a bow; the page ribbon leaves the bow
 * and runs down to the pairs. Beside it the summary keeps every module's
 * hook (WooCommerce's woocommerce_single_product_summary): the two-tone
 * title, the price and offers, the "This gift for Nadia" paper card, the
 * basket form with the add-ons hanging from a short ribbon and the card on
 * paper, Delivery's promise, the trust lines and the notes.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

get_header( 'shop' );

do_action( 'woocommerce_before_main_content' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook (the theme removes WooCommerce's own wrapper and breadcrumbs).

while ( have_posts() ) :
	the_post();
	global $product;
	$product = wc_get_product( get_the_ID() ); // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- WooCommerce's own global for the page's product.
	if ( ! $product ) {
		continue;
	}
	if ( post_password_required() ) {
		echo '<div class="rb-pg rb-pg--narrow">' . get_the_password_form() . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- core form.
		continue;
	}
	$rb_id    = $product->get_id();
	$rb_name  = wp_strip_all_tags( $product->get_name() );
	$rb_views = array_values( array_filter( array_merge( array( (int) $product->get_image_id() ), array_map( 'intval', $product->get_gallery_image_ids() ) ) ) );
	$rb_runs  = yf_on( 'ruban.ribbon' ) ? wp_json_encode( array( 'pd' => array( 'notch' => 'end' ) ) ) : '';
	?>
	<div class="rb-pg rb-pd" data-rb-ribbon-root<?php echo '' !== $rb_runs ? ' data-rb-runs="' . esc_attr( $rb_runs ) . '"' : ''; ?>>
		<div class="rb-pg__notices"><?php do_action( 'woocommerce_before_single_product' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?></div>
		<div id="product-<?php the_ID(); ?>" <?php wc_product_class( 'rb-pd__in', $product ); ?> data-yf-product="<?php echo (int) $rb_id; ?>">
			<div class="rb-pd__stage" data-yf-fx-hero>
				<div class="rb-pd__stick">
				<?php echo yf_rb_pg_crumbs(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- the SEO module's markup. ?>
				<figure class="rb-pd__fig" data-rb-reveal>
					<span class="rb-glow rb-glow--a" aria-hidden="true"></span>
					<div class="rb-pd__leaf"<?php echo yf_rb_pg_tint_attr( $rb_id ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>></div>
					<span class="rb-pd__img" data-rb-pd-img>
						<?php echo yf_rb_pg_leaf_img( $rb_id, 'big', array( 'alt' => $rb_name, 'loading' => 'eager', 'fetchpriority' => 'high' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
					</span>
					<span class="rb-band rb-pd__band" aria-hidden="true"><svg viewBox="0 0 600 80" preserveAspectRatio="none" focusable="false"><defs><linearGradient id="rb-pdband-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC4A5"/><stop offset=".3" stop-color="#FF9466"/><stop offset=".65" stop-color="#EB6339"/><stop offset="1" stop-color="#FF9C72"/></linearGradient><linearGradient id="rb-pdband-s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".18" stop-color="#000" stop-opacity="0"/><stop offset=".82" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient></defs><path d="M0 4 Q300 34 600 4 L600 50 Q300 80 0 50Z" fill="url(#rb-pdband-g)"/><path d="M0 4 Q300 34 600 4 L600 50 Q300 80 0 50Z" fill="url(#rb-pdband-s)"/><path d="M0 8 Q300 38 600 8" stroke="#FFE3D4" stroke-width="2.5" fill="none" opacity=".7"/></svg><span class="rb-band__bow" data-rb-bow="180"></span></span>
					<?php for ( $rb_i = 1; $rb_i <= 4; $rb_i++ ) : ?>
						<span class="rb-petal rb-petal--<?php echo (int) $rb_i; ?>" aria-hidden="true" data-yf-fx-yield></span>
					<?php endfor; ?>
				</figure>
				<?php if ( count( $rb_views ) > 1 ) : ?>
					<div class="rb-pd__views" role="group" aria-label="<?php esc_attr_e( 'Other views', 'yalla-flora' ); ?>">
						<?php foreach ( array_slice( $rb_views, 0, 6 ) as $rb_k => $rb_att ) : ?>
							<?php
							$rb_cut = function_exists( 'yf_img_cutout' ) ? yf_img_cutout( $rb_att ) : null;
							$rb_big = is_array( $rb_cut ) && ! empty( $rb_cut['url'] ) ? (string) $rb_cut['url'] : (string) wp_get_attachment_image_url( $rb_att, 'large' );
							?>
							<button type="button" class="rb-pd__view" data-rb-view="<?php echo esc_url( $rb_big ); ?>" data-cut="<?php echo is_array( $rb_cut ) && ! empty( $rb_cut['url'] ) ? '1' : '0'; ?>" aria-pressed="<?php echo 0 === $rb_k ? 'true' : 'false'; ?>">
								<?php echo wp_get_attachment_image( $rb_att, 'thumbnail', false, array( 'alt' => sprintf( /* translators: 1: view number, 2: product name */ __( 'View %1$d of %2$s', 'yalla-flora' ), $rb_k + 1, $rb_name ), 'loading' => 'lazy' ) ); ?>
							</button>
						<?php endforeach; ?>
					</div>
				<?php endif; ?>
				</div>
				<?php // The run leaves from under the stage (where the sticky leaf comes to rest), clear of every word. ?>
				<span class="rb-anchor rb-pd__a2" data-rb-anchor="pd:1" aria-hidden="true"></span>
				<span class="rb-anchor rb-pd__a3" data-rb-anchor="pd:2" aria-hidden="true"></span>
			</div>
			<div class="summary entry-summary rb-pd__info">
				<span class="rb-anchor rb-pd__a3m" data-rb-anchor="pd:3" aria-hidden="true"></span>
				<?php do_action( 'woocommerce_single_product_summary' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
			</div>
		</div>
		<span class="rb-anchor rb-pd__a4" data-rb-anchor="pd:4" aria-hidden="true"></span>
		<div class="rb-pd__after">
			<?php do_action( 'woocommerce_after_single_product_summary' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
		</div>
		<?php do_action( 'woocommerce_after_single_product' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
	</div>
	<?php
endwhile;

do_action( 'woocommerce_after_main_content' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.

get_footer( 'shop' );
