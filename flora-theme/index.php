<?php
/**
 * The journal (posts page) and the fallback of every view: an editorial
 * grid with the first story set large.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

get_header();

$yf_posts_page = (int) get_option( 'page_for_posts' );
if ( is_home() && ! is_front_page() && $yf_posts_page ) {
	$yf_title = yf_layout_title_html( $yf_posts_page );
	$yf_lead  = has_excerpt( $yf_posts_page ) ? wp_strip_all_tags( get_the_excerpt( $yf_posts_page ) ) : '';
} else {
	$yf_title = yf_accent( __( 'The {journal}', 'yalla-flora' ) );
	$yf_lead  = __( 'Notes from the atelier: what is in season, how to keep a bouquet fresh, and the people we make them for.', 'yalla-flora' );
}

yf_part(
	'layout/title-band',
	array(
		'eyebrow' => __( 'Journal', 'yalla-flora' ),
		'title'   => $yf_title,
		'lead'    => $yf_lead,
		'extra'   => yf_get_part( 'content/cat-chips' ),
		'bot'     => 'olive',
	)
);
?>
<div class="yf-section yf-section--tight">
	<div class="yf-wrap">
		<?php if ( have_posts() ) : ?>
			<div class="yf-posts">
				<?php
				$yf_i = 0;
				while ( have_posts() ) :
					the_post();
					yf_part(
						'content/card',
						array(
							'post'    => get_post(),
							'variant' => ( 0 === $yf_i && ! is_paged() ) ? 'lead' : 'std',
							'heading' => 'h2',
						)
					);
					++$yf_i;
				endwhile;
				?>
			</div>
			<?php echo yf_layout_pagination(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- core markup. ?>
		<?php else : ?>
			<?php yf_part( 'content/none' ); ?>
		<?php endif; ?>
	</div>
</div>
<?php
get_footer();
