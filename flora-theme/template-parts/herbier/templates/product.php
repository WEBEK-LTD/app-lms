<?php
/**
 * Herbier: the product page, a specimen sheet.
 *
 * The figure (the photograph between two rulers, the other photographs as
 * further figures) on the start side; the record on the end side: number,
 * name, botanical name, the price and the price per stem, the stem field,
 * the colours taken from the photograph, the variations and the button,
 * the living clock, the record table and the notes.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

yf_hb_get_header();

while ( have_posts() ) :
	the_post();
	global $product;
	$product = wc_get_product( get_the_ID() ); // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- WooCommerce's own global for the page's product.
	if ( ! $product ) {
		continue;
	}
	$hb_r       = yf_hb_record( $product );
	$hb_gallery = array_values( array_filter( array_merge( array( $hb_r['img'] ), array_map( 'intval', $product->get_gallery_image_ids() ) ) ) );
	$hb_vstems  = yf_hb_variation_stems( $product );
	$hb_stems   = $hb_r['stems'] ? $hb_r['stems'] : ( $hb_vstems ? (int) reset( $hb_vstems ) : 0 );
	$hb_head    = '';
	foreach ( $hb_r['colours'] as $hb_c ) {
		if ( ! yf_hb_is_neutral( $hb_c ) ) {
			$hb_head = $hb_c['hex'];
			break;
		}
	}
	if ( '' === $hb_head && $hb_r['colours'] ) {
		$hb_head = $hb_r['colours'][0]['hex'];
	}
	$hb_terms = get_the_terms( $product->get_id(), 'product_cat' );
	$hb_terms = is_array( $hb_terms ) ? $hb_terms : array();
	$hb_short = $product->get_short_description();
	$hb_notes = function_exists( 'yf_shop_accordion_items' ) ? yf_shop_accordion_items( $product ) : array();
	?>
	<article id="product-<?php the_ID(); ?>" <?php wc_product_class( 'hb-sheet', $product ); ?>>
		<?php do_action( 'woocommerce_before_single_product' ); ?>
		<div class="hb-wrap hb-sheet__in">
			<div class="hb-sheet__figs">
				<?php if ( function_exists( 'yf_breadcrumbs' ) ) : ?>
					<div class="hb-crumbs"><?php yf_breadcrumbs(); ?></div>
				<?php endif; ?>
				<?php
				$hb_f = 0;
				foreach ( $hb_gallery as $hb_img ) :
					++$hb_f;
					?>
					<figure class="hb-fig<?php echo 1 === $hb_f ? ' hb-fig--main' : ''; ?>"<?php echo 1 === $hb_f ? ' data-hb-morph-target="' . (int) $hb_r['id'] . '"' : ' data-hb-reveal'; ?>>
						<span class="hb-fig__ruler hb-fig__ruler--x" aria-hidden="true"></span>
						<span class="hb-fig__ruler hb-fig__ruler--y" aria-hidden="true"></span>
						<span class="hb-fig__frame">
							<?php
							echo wp_get_attachment_image(
								$hb_img,
								'large',
								false,
								array(
									'class'         => 'hb-fig__img',
									'loading'       => 1 === $hb_f ? 'eager' : 'lazy',
									'fetchpriority' => 1 === $hb_f ? 'high' : 'auto',
									'sizes'         => '(min-width: 1000px) 55vw, 100vw',
									'alt'           => 1 === $hb_f ? $hb_r['name'] : '',
								)
							);
							?>
						</span>
						<figcaption class="hb-fig__cap">
							<span class="hb-mono">Fig. <?php echo (int) $hb_f; ?></span>
							<span><?php echo esc_html( 1 === $hb_f ? $hb_r['name'] : sprintf( /* translators: %s: product name */ __( '%s, another view', 'yalla-flora' ), $hb_r['name'] ) ); ?></span>
							<span class="hb-mono"><?php echo esc_html( $hb_r['no'] ); ?></span>
						</figcaption>
					</figure>
				<?php endforeach; ?>
			</div>

			<div class="hb-sheet__record">
				<div class="hb-sheet__sticky">
					<p class="hb-sheet__ref">
						<span class="hb-mono"><?php esc_html_e( 'No.', 'yalla-flora' ); ?> <?php echo esc_html( $hb_r['no'] ); ?></span>
						<?php if ( '' !== $hb_r['cat'] ) : ?>
							<span><?php echo esc_html( $hb_r['cat'] ); ?></span>
						<?php endif; ?>
					</p>
					<h1 class="hb-sheet__name product_title entry-title"><?php echo esc_html( $hb_r['name'] ); ?></h1>
					<?php if ( '' !== $hb_r['bot'] ) : ?>
						<p class="hb-sheet__bot"><?php echo esc_html( $hb_r['bot'] ); ?></p>
					<?php endif; ?>
					<?php do_action( 'yf_product_after_title', $product ); ?>

					<div class="hb-sheet__price">
						<p class="price hb-mono"><?php echo wp_kses_post( $product->get_price_html() ); ?></p>
						<?php if ( $hb_stems > 1 ) : ?>
							<p class="hb-sheet__per hb-mono" data-hb-per-stem data-price="<?php echo esc_attr( (string) $hb_r['price'] ); ?>">
								<?php
								echo esc_html(
									sprintf(
										/* translators: %s: price of one stem */
										__( '%s per stem', 'yalla-flora' ),
										yf_hb_money_text( $hb_r['price'] / $hb_stems )
									)
								);
								?>
							</p>
						<?php endif; ?>
					</div>
					<?php do_action( 'yf_product_after_price', $product ); ?>

					<?php if ( '' !== trim( wp_strip_all_tags( $hb_short ) ) ) : ?>
						<div class="hb-sheet__short"><?php echo wp_kses_post( wpautop( $hb_short ) ); ?></div>
					<?php endif; ?>

					<?php if ( $hb_stems ) : ?>
						<figure class="hb-stems" data-hb-stems="<?php echo (int) $hb_stems; ?>" data-hb-vstems="<?php echo esc_attr( wp_json_encode( (object) $hb_vstems ) ); ?>" data-hb-reveal>
							<?php echo yf_hb_stem_svg( $hb_stems, $hb_head ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
							<figcaption class="hb-stems__cap">
								<span class="hb-stems__n" data-hb-stems-n><?php echo (int) $hb_stems; ?></span>
								<span class="hb-stems__u"><?php echo esc_html( _n( 'stem, counted one by one', 'stems, counted one by one', $hb_stems, 'yalla-flora' ) ); ?></span>
							</figcaption>
						</figure>
					<?php endif; ?>

					<?php if ( $hb_r['colours'] ) : ?>
						<div class="hb-sheet__spectrum">
							<p class="hb-label"><?php esc_html_e( 'Spectrum', 'yalla-flora' ); ?> <span class="hb-dim"><?php esc_html_e( 'taken from the photograph', 'yalla-flora' ); ?></span></p>
							<?php echo yf_hb_swatches( $hb_r['colours'], 'bar' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
							<?php echo yf_hb_swatches( $hb_r['colours'], 'list' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
						</div>
					<?php endif; ?>

					<div class="hb-sheet__buy">
						<?php woocommerce_template_single_add_to_cart(); ?>
					</div>

					<div class="hb-sheet__clock">
						<?php echo yf_hb_clock_html( 'product' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
					</div>

					<table class="hb-record">
						<caption class="hb-label"><?php esc_html_e( 'Record', 'yalla-flora' ); ?></caption>
						<tbody>
							<tr><th scope="row"><?php esc_html_e( 'Catalogue no.', 'yalla-flora' ); ?></th><td class="hb-mono"><?php echo esc_html( $hb_r['no'] ); ?></td></tr>
							<?php if ( $product->get_sku() ) : ?>
								<tr><th scope="row"><?php esc_html_e( 'Reference', 'yalla-flora' ); ?></th><td class="hb-mono"><?php echo esc_html( $product->get_sku() ); ?></td></tr>
							<?php endif; ?>
							<?php if ( '' !== $hb_r['bot'] ) : ?>
								<tr><th scope="row"><?php esc_html_e( 'Genus', 'yalla-flora' ); ?></th><td><em><?php echo esc_html( $hb_r['bot'] ); ?></em></td></tr>
							<?php endif; ?>
							<tr><th scope="row"><?php esc_html_e( 'Stems', 'yalla-flora' ); ?></th><td class="hb-mono" data-hb-stems-cell><?php echo $hb_stems ? (int) $hb_stems : '—'; ?></td></tr>
							<?php if ( $hb_terms ) : ?>
								<tr><th scope="row"><?php esc_html_e( 'Filed under', 'yalla-flora' ); ?></th><td>
									<?php
									$hb_links = array();
									foreach ( $hb_terms as $hb_t ) {
										if ( 'all-products' === $hb_t->slug ) {
											continue;
										}
										$hb_links[] = '<a href="' . esc_url( get_term_link( $hb_t ) ) . '">' . esc_html( $hb_t->name ) . '</a>';
									}
									echo implode( ', ', $hb_links ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above.
									?>
								</td></tr>
							<?php endif; ?>
							<tr><th scope="row"><?php esc_html_e( 'Availability', 'yalla-flora' ); ?></th><td><?php echo $product->is_in_stock() ? esc_html__( 'Made to order today', 'yalla-flora' ) : esc_html__( 'Out of season', 'yalla-flora' ); ?></td></tr>
						</tbody>
					</table>

					<div class="hb-sheet__trust">
						<?php do_action( 'yf_product_trust', $product ); ?>
					</div>
				</div>
			</div>
		</div>

		<?php if ( $hb_notes ) : ?>
			<section class="hb-notes" aria-labelledby="hb-notes-t">
				<div class="hb-wrap hb-notes__in">
					<h2 class="hb-notes__t" id="hb-notes-t"><span class="hb-mono">§</span> <?php esc_html_e( 'Notes on the specimen', 'yalla-flora' ); ?></h2>
					<div class="hb-notes__list">
						<?php
						$hb_k = 0;
						foreach ( $hb_notes as $hb_id => $hb_note ) :
							++$hb_k;
							?>
							<details class="hb-note" <?php echo 1 === $hb_k ? 'open' : ''; ?> id="hb-note-<?php echo esc_attr( $hb_id ); ?>">
								<summary><span class="hb-mono"><?php echo esc_html( str_pad( (string) $hb_k, 2, '0', STR_PAD_LEFT ) ); ?></span><span><?php echo esc_html( $hb_note[0] ); ?></span><?php echo yf_hb_icon( 'plus', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></summary>
								<div class="hb-note__body hb-prose"><?php echo wp_kses_post( $hb_note[1] ); ?></div>
							</details>
						<?php endforeach; ?>
					</div>
				</div>
			</section>
		<?php endif; ?>

		<?php
		$hb_rel = wc_get_related_products( $product->get_id(), 8 );
		if ( $hb_rel ) :
			?>
			<section class="hb-section hb-related" aria-labelledby="hb-rel-t">
				<div class="hb-wrap">
					<header class="hb-sec-head">
						<p class="hb-label"><span class="hb-mono">§</span> <?php esc_html_e( 'Neighbouring specimens', 'yalla-flora' ); ?></p>
						<h2 class="hb-h2" id="hb-rel-t"><?php echo yf_hb_title( __( 'Filed {beside} it', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></h2>
					</header>
					<?php echo yf_hb_plates( $hb_rel, array( 'layout' => 'rail' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				</div>
			</section>
		<?php endif; ?>
		<?php do_action( 'woocommerce_after_single_product' ); ?>
	</article>
	<?php
endwhile;

yf_hb_get_footer();
