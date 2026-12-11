<?php
/**
 * Herbier (Greenhouse): the product page.
 *
 * The product stands as a cut-out on the page's sky, its own glass petals
 * open behind it, with the glass tag (No., family, swatches read from the
 * photograph, stems and the live arrival from Delivery); the other views
 * are glass buds. Beside it: the title in two tones, price and price per
 * stem, the stem field, the basket form (variations, the delivery choice,
 * add-ons on a leaf stem), the record and the notes. Neighbours as panes.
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
	<?php
	$hb_row  = yf_hb_rows_by_ids( array( $product->get_id() ) );
	$hb_row  = $hb_row ? $hb_row[0] : null;
	$hb_labs = yf_hb_family_labels();
	$hb_famk = $hb_row ? $hb_row['f'] : '';
	$hb_arr  = yf_hb_arrival( $product );
	$hb_clk  = yf_hb_clock();
	$hb_tint = function_exists( 'yf_img_tint' ) && '' !== $hb_head ? yf_img_tint( $hb_head, 0.55 ) : '#ffc9bc';
	?>
	<article id="product-<?php the_ID(); ?>" <?php wc_product_class( 'hb-pd', $product ); ?> style="--hb-pd-tint:<?php echo esc_attr( $hb_tint ); ?>">
		<?php do_action( 'woocommerce_before_single_product' ); ?>
		<div class="hb-wrap hb-pd__in">
			<div class="hb-pd__stage">
				<?php if ( function_exists( 'yf_breadcrumbs' ) ) : ?>
					<div class="hb-crumbs"><?php yf_breadcrumbs(); ?></div>
				<?php endif; ?>
				<figure class="hb-pd__fig" data-yf-fx-hero>
					<span class="hb-pd__petals" aria-hidden="true"><?php echo str_repeat( '<i></i>', 9 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static markup. ?></span>
					<span class="hb-pd__img" data-hb-pd-img data-hb-morph-target="<?php echo (int) $hb_r['id']; ?>">
						<?php
						echo yf_hb_att_img( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
							$hb_gallery ? $hb_gallery[0] : 0,
							'large',
							false,
							array(
								'loading'       => 'eager',
								'fetchpriority' => 'high',
								'sizes'         => '(min-width: 1000px) 50vw, 100vw',
								'alt'           => $hb_r['name'],
							)
						);
						?>
					</span>
					<figcaption class="hb-pd__tag hb-glass">
						<span class="hb-m"><?php echo esc_html__( 'No.', 'yalla-flora' ) . ' ' . esc_html( $hb_r['no'] ); ?><?php echo isset( $hb_labs[ $hb_famk ] ) ? ' · ' . esc_html( $hb_labs[ $hb_famk ][0] ) : ''; ?></span>
						<?php if ( $hb_r['colours'] ) : ?>
							<span class="hb-pd__sw" aria-hidden="true">
								<?php foreach ( array_slice( $hb_r['colours'], 0, 6 ) as $hb_c ) : ?>
									<i style="background:<?php echo esc_attr( $hb_c['hex'] ); ?>"></i>
								<?php endforeach; ?>
							</span>
						<?php endif; ?>
						<?php if ( $hb_stems ) : ?>
							<span class="hb-pd__tag-st"><b data-hb-stems-tag><?php echo (int) $hb_stems; ?></b> <?php echo esc_html( _n( 'stem', 'stems', $hb_stems, 'yalla-flora' ) ); ?></span>
						<?php endif; ?>
						<?php if ( $hb_arr ) : ?>
							<span class="hb-pd__arr" data-hb-clock data-now="<?php echo (int) $hb_clk['now']; ?>" data-offset="<?php echo (int) $hb_clk['offset']; ?>" data-deadline="<?php echo (int) $hb_arr['deadline']; ?>" data-next="<?php echo esc_attr( $hb_arr['next'] ); ?>" data-tpl="<?php echo esc_attr( $hb_arr['tpl'] ); ?>"><i class="hb-pd__dot" aria-hidden="true"></i><span data-hb-clock-text><?php echo esc_html( $hb_arr['text'] ); ?></span></span>
						<?php endif; ?>
					</figcaption>
				</figure>
				<?php if ( count( $hb_gallery ) > 1 ) : ?>
					<div class="hb-pd__buds" role="group" aria-label="<?php esc_attr_e( 'Other views', 'yalla-flora' ); ?>">
						<?php foreach ( $hb_gallery as $hb_i => $hb_img ) : ?>
							<?php
							$hb_cut = yf_hb_cutout( $hb_img );
							$hb_big = $hb_cut ? $hb_cut['url'] : (string) wp_get_attachment_image_url( $hb_img, 'large' );
							?>
							<button type="button" class="hb-pd__bud" data-hb-bud="<?php echo esc_url( $hb_big ); ?>" data-cut="<?php echo $hb_cut ? '1' : '0'; ?>" aria-pressed="<?php echo 0 === $hb_i ? 'true' : 'false'; ?>">
								<?php echo yf_hb_att_img( $hb_img, 'thumbnail', false, array( 'alt' => sprintf( /* translators: 1: view number, 2: product name */ __( 'View %1$d of %2$s', 'yalla-flora' ), $hb_i + 1, $hb_r['name'] ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
							</button>
						<?php endforeach; ?>
					</div>
				<?php endif; ?>
			</div>

			<div class="hb-pd__info">
				<p class="hb-kick"><?php echo esc_html__( 'No.', 'yalla-flora' ) . ' ' . esc_html( $hb_r['no'] ); ?><?php echo '' !== $hb_r['cat'] ? ' · ' . esc_html( $hb_r['cat'] ) : ''; ?></p>
				<h1 class="hb-pd__name hb-title product_title entry-title"><?php echo yf_hb_title( yf_hb_two_tone( $hb_r['name'] ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h1>
				<?php if ( '' !== $hb_r['bot'] ) : ?>
					<p class="hb-pd__bot"><?php echo esc_html( $hb_r['bot'] ); ?></p>
				<?php endif; ?>
				<?php do_action( 'yf_product_after_title', $product ); ?>

				<div class="hb-pd__price">
					<p class="price"><?php echo wp_kses_post( $product->get_price_html() ); ?></p>
					<?php if ( $hb_stems > 1 ) : ?>
						<p class="hb-pd__per hb-m" data-hb-per-stem data-price="<?php echo esc_attr( (string) $hb_r['price'] ); ?>">
							<?php
							/* translators: %s: price of one stem */
							echo esc_html( sprintf( __( '%s per stem', 'yalla-flora' ), yf_hb_money_text( $hb_r['price'] / $hb_stems ) ) );
							?>
						</p>
					<?php endif; ?>
				</div>
				<?php do_action( 'yf_product_after_price', $product ); ?>

				<?php if ( '' !== trim( wp_strip_all_tags( $hb_short ) ) ) : ?>
					<div class="hb-pd__short"><?php echo wp_kses_post( wpautop( $hb_short ) ); ?></div>
				<?php endif; ?>

				<?php if ( $hb_stems ) : ?>
					<figure class="hb-stems hb-pd__stems hb-glass" data-hb-stems="<?php echo (int) $hb_stems; ?>" data-hb-vstems="<?php echo esc_attr( wp_json_encode( (object) $hb_vstems ) ); ?>" data-hb-reveal>
						<?php echo yf_hb_stem_svg( $hb_stems, $hb_head ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
						<figcaption class="hb-stems__cap">
							<span class="hb-stems__n" data-hb-stems-n><?php echo (int) $hb_stems; ?></span>
							<span class="hb-stems__u"><?php echo esc_html( _n( 'stem, counted one by one', 'stems, counted one by one', $hb_stems, 'yalla-flora' ) ); ?></span>
							<?php if ( $hb_stems > 1 ) : ?>
								<span class="hb-stems__per hb-m" data-hb-per-stem data-price="<?php echo esc_attr( (string) $hb_r['price'] ); ?>"><?php echo esc_html( sprintf( /* translators: %s: price of one stem */ __( '%s per stem', 'yalla-flora' ), yf_hb_money_text( $hb_r['price'] / $hb_stems ) ) ); ?></span>
							<?php endif; ?>
						</figcaption>
					</figure>
				<?php endif; ?>

				<div class="hb-pd__buy">
					<?php woocommerce_template_single_add_to_cart(); ?>
				</div>

				<table class="hb-record hb-glass">
					<caption class="hb-kick"><?php esc_html_e( 'Record', 'yalla-flora' ); ?></caption>
					<tbody>
						<tr><th scope="row"><?php esc_html_e( 'Catalogue no.', 'yalla-flora' ); ?></th><td class="hb-m"><?php echo esc_html( $hb_r['no'] ); ?></td></tr>
						<?php if ( $product->get_sku() ) : ?>
							<tr><th scope="row"><?php esc_html_e( 'Reference', 'yalla-flora' ); ?></th><td class="hb-m"><?php echo esc_html( $product->get_sku() ); ?></td></tr>
						<?php endif; ?>
						<?php if ( '' !== $hb_r['bot'] ) : ?>
							<tr><th scope="row"><?php esc_html_e( 'Genus', 'yalla-flora' ); ?></th><td><em><?php echo esc_html( $hb_r['bot'] ); ?></em></td></tr>
						<?php endif; ?>
						<tr><th scope="row"><?php esc_html_e( 'Stems', 'yalla-flora' ); ?></th><td class="hb-m" data-hb-stems-cell><?php echo $hb_stems ? (int) $hb_stems : '—'; ?></td></tr>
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

				<div class="hb-pd__trust">
					<?php do_action( 'yf_product_trust', $product ); ?>
				</div>
			</div>
		</div>

		<?php if ( $hb_notes ) : ?>
			<section class="hb-notes" aria-labelledby="hb-notes-t">
				<div class="hb-wrap hb-notes__in">
					<h2 class="hb-notes__t" id="hb-notes-t"><?php esc_html_e( 'Notes on the specimen', 'yalla-flora' ); ?></h2>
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
						<p class="hb-kick"><?php esc_html_e( 'Neighbouring specimens', 'yalla-flora' ); ?></p>
						<h2 class="hb-h2" id="hb-rel-t"><?php echo yf_hb_title( __( 'Filed {beside} it', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></h2>
					</header>
					<ul class="hb-panes hb-panes--rail">
						<?php
						foreach ( yf_hb_rows_by_ids( $hb_rel ) as $hb_k => $hb_rr ) {
							echo yf_hb_pane_html( $hb_rr, $hb_k ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
						}
						?>
					</ul>
				</div>
			</section>
		<?php endif; ?>
		<?php do_action( 'woocommerce_after_single_product' ); ?>
	</article>
	<?php
endwhile;

yf_hb_get_footer();
