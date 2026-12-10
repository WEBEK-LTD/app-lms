<?php
/**
 * Herbier: the journal and every other listing of posts.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

yf_hb_get_header();

$hb_pp = (int) get_option( 'page_for_posts' );
if ( is_home() && $hb_pp ) {
	$hb_title = yf_hb_title( get_the_title( $hb_pp ) );
	$hb_lead  = has_excerpt( $hb_pp ) ? wp_strip_all_tags( get_the_excerpt( $hb_pp ) ) : '';
} elseif ( is_archive() ) {
	$hb_title = esc_html( wp_strip_all_tags( get_the_archive_title() ) );
	$hb_lead  = wp_strip_all_tags( get_the_archive_description() );
} else {
	$hb_title = yf_hb_title( __( 'The {journal}', 'yalla-flora' ) );
	$hb_lead  = '';
}
global $wp_query;
yf_hb_title_band(
	array(
		'eyebrow' => __( 'Journal', 'yalla-flora' ),
		'no'      => yf_hb_no( (int) $wp_query->found_posts ),
		'title'   => $hb_title,
		'lead'    => $hb_lead,
	)
);
?>
<div class="hb-wrap hb-journal">
	<?php if ( have_posts() ) : ?>
		<ol class="hb-register hb-register--big">
			<?php
			$hb_n = ( max( 1, (int) get_query_var( 'paged' ) ) - 1 ) * (int) get_option( 'posts_per_page' );
			while ( have_posts() ) :
				the_post();
				++$hb_n;
				?>
				<li><?php yf_hb_part( 'content/entry', array( 'post' => get_post(), 'n' => $hb_n ) ); ?></li>
			<?php endwhile; ?>
		</ol>
		<?php yf_hb_part( 'shop/pagination' ); ?>
	<?php else : ?>
		<?php yf_hb_part( 'shop/empty' ); ?>
	<?php endif; ?>
</div>
<?php
yf_hb_get_footer();
