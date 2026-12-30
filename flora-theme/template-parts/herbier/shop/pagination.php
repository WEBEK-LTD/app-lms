<?php
/**
 * Herbier: pagination of a listing, as page numbers on a rule.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

global $wp_query;
$hb_max = (int) $wp_query->max_num_pages;
if ( $hb_max < 2 ) {
	return;
}
$hb_links = paginate_links(
	array(
		'total'     => $hb_max,
		'current'   => max( 1, (int) get_query_var( 'paged' ) ),
		'type'      => 'array',
		'mid_size'  => 2,
		'prev_text' => yf_hb_arrow( true ) . ' ' . __( 'Previous', 'yalla-flora' ),
		'next_text' => __( 'Next', 'yalla-flora' ) . ' ' . yf_hb_arrow(),
	)
);
if ( ! $hb_links ) {
	return;
}
?>
<nav class="hb-pages" aria-label="<?php esc_attr_e( 'Pages', 'yalla-flora' ); ?>">
	<ul>
		<?php foreach ( $hb_links as $hb_l ) : ?>
			<li><?php echo wp_kses_post( $hb_l ); ?></li>
		<?php endforeach; ?>
	</ul>
</nav>
