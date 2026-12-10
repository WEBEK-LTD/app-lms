<?php
/**
 * Search results: bouquets first, then journal stories and pages.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

get_header();

$yf_term     = get_search_query( false );
$yf_products = is_paged() ? array() : yf_layout_search_products( $yf_term, 8 );
global $wp_query;
$yf_found = (int) $wp_query->found_posts + count( $yf_products );

yf_part(
	'layout/title-band',
	array(
		'eyebrow' => __( 'Search', 'yalla-flora' ),
		/* translators: %s: what the visitor searched for. */
		'title'   => yf_accent( sprintf( __( 'Results for {%s}', 'yalla-flora' ), str_replace( array( '{', '}' ), '', $yf_term ) ) ),
		'lead'    => $yf_found ? '' : __( 'Nothing matches this search yet.', 'yalla-flora' ),
		'extra'   => yf_layout_search_form( array( 'class' => 'yf-searchform--band' ) ),
		'bot'     => 'eucalyptus',
	)
);
?>
<?php if ( $yf_products ) : ?>
	<section class="yf-section yf-section--tight" aria-labelledby="yf-sr-products">
		<div class="yf-wrap">
			<div class="yf-head yf-head--row">
				<h2 class="yf-h3" id="yf-sr-products"><?php esc_html_e( 'Bouquets and gifts', 'yalla-flora' ); ?></h2>
				<?php if ( function_exists( 'wc_get_page_permalink' ) ) : ?>
					<a class="yf-btn yf-btn--link" href="<?php echo esc_url( add_query_arg( array( 's' => $yf_term, 'post_type' => 'product' ), home_url( '/' ) ) ); ?>"><?php esc_html_e( 'See every bouquet', 'yalla-flora' ); ?><?php yf_e_icon( 'f-arrow', 18, 'yf-flip' ); ?></a>
				<?php endif; ?>
			</div>
			<?php echo yf_layout_products_grid( $yf_products ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- from the shop module or escaped tiles. ?>
		</div>
	</section>
<?php endif; ?>

<section class="yf-section yf-section--tight<?php echo $yf_products ? ' yf-section--line' : ''; ?>" aria-labelledby="yf-sr-posts">
	<div class="yf-wrap">
		<?php if ( have_posts() ) : ?>
			<h2 class="yf-h3" id="yf-sr-posts"><?php esc_html_e( 'From the journal and the site', 'yalla-flora' ); ?></h2>
			<ul class="yf-results">
				<?php
				while ( have_posts() ) :
					the_post();
					?>
					<li class="yf-result">
						<a class="yf-result__link" href="<?php the_permalink(); ?>">
							<span class="yf-result__type"><?php echo esc_html( 'page' === get_post_type() ? __( 'Page', 'yalla-flora' ) : __( 'Story', 'yalla-flora' ) ); ?></span>
							<span class="yf-result__title"><?php echo esc_html( wp_strip_all_tags( get_the_title() ) ); ?></span>
							<span class="yf-result__text"><?php echo esc_html( wp_strip_all_tags( get_the_excerpt() ) ); ?></span>
						</a>
						<?php
						if ( has_post_thumbnail() ) {
							the_post_thumbnail(
								'thumbnail',
								array(
									'class'   => 'yf-result__img',
									'loading' => 'lazy',
									'alt'     => '',
								)
							);
						}
						?>
					</li>
				<?php endwhile; ?>
			</ul>
			<?php echo yf_layout_pagination(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		<?php elseif ( ! $yf_products ) : ?>
			<?php
			yf_part(
				'content/none',
				array(
					'title' => __( 'No bouquet by that {name}', 'yalla-flora' ),
					'text'  => __( 'Try another flower, a colour or an occasion: “peonies”, “white”, “birthday”.', 'yalla-flora' ),
				)
			);
			?>
		<?php endif; ?>
	</div>
</section>
<?php
get_footer();
