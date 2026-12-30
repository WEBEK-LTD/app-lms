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
$hb_more     = 0;
// Specimens are searched on their own (the site search lists pages and the journal).
if ( yf_wc() && '' !== $hb_q ) {
	$hb_pq = new WP_Query(
		array(
			'post_type'      => 'product',
			'post_status'    => 'publish',
			's'              => $hb_q,
			'posts_per_page' => 12,
		)
	);
	foreach ( $hb_pq->posts as $hb_pp ) {
		$hb_p = wc_get_product( $hb_pp );
		if ( $hb_p && $hb_p->is_visible() ) {
			$hb_products[ $hb_p->get_id() ] = $hb_p;
		}
	}
	$hb_more = (int) $hb_pq->found_posts;
}
while ( have_posts() ) {
	the_post();
	if ( 'product' === get_post_type() ) {
		$hb_p = wc_get_product( get_the_ID() );
		if ( $hb_p ) {
			$hb_products[ $hb_p->get_id() ] = $hb_p;
		}
	} else {
		$hb_other[] = get_post();
	}
}
?>
<div class="hb-wrap hb-searchres">
	<?php if ( $hb_products ) : ?>
		<section class="hb-searchres__block">
			<header class="hb-searchres__head">
				<p class="hb-kick"><span class="hb-mono"><?php echo esc_html( yf_hb_no( max( $hb_more, count( $hb_products ) ) ) ); ?></span> <?php esc_html_e( 'Specimens', 'yalla-flora' ); ?></p>
				<?php if ( $hb_more > count( $hb_products ) ) : ?>
					<a class="hb-link" href="<?php echo esc_url( add_query_arg( array( 's' => rawurlencode( $hb_q ), 'post_type' => 'product' ), home_url( '/' ) ) ); ?>"><?php echo esc_html( sprintf( /* translators: %d: number of products */ __( 'See all %d specimens', 'yalla-flora' ), $hb_more ) ); ?> <span aria-hidden="true"><?php echo esc_html( yf_hb_arrow() ); ?></span></a>
				<?php endif; ?>
			</header>
			<ul class="hb-panes">
				<?php
				foreach ( yf_hb_rows_by_ids( array_keys( $hb_products ) ) as $hb_k => $hb_r ) {
					echo yf_hb_pane_html( $hb_r, $hb_k ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
				}
				?>
			</ul>
		</section>
	<?php endif; ?>
	<?php if ( $hb_other ) : ?>
		<section class="hb-searchres__block">
			<p class="hb-kick"><span class="hb-mono"><?php echo esc_html( yf_hb_no( count( $hb_other ) ) ); ?></span> <?php esc_html_e( 'Pages and journal', 'yalla-flora' ); ?></p>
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
