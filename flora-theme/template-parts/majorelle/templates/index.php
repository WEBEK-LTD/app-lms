<?php
/**
 * Majorelle journal, archives and search: a title band, the newest story
 * set large, then the others in an editorial grid, and the pages.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

get_header();

$mj_title = '';
$mj_eye   = '';
$mj_lead  = '';
if ( is_search() ) {
	$mj_eye   = __( 'Search', 'yalla-flora' );
	/* translators: %s: search words */
	$mj_title = esc_html( sprintf( __( 'Results for “%s”', 'yalla-flora' ), get_search_query( false ) ) );
} elseif ( is_home() ) {
	$mj_pid   = (int) get_option( 'page_for_posts' );
	$mj_eye   = __( 'The journal', 'yalla-flora' );
	$mj_title = $mj_pid ? yf_layout_title_html( get_post( $mj_pid ) ) : esc_html__( 'Journal', 'yalla-flora' );
	// The excerpt in the page's language (yf_tr_post falls back to the original).
	$mj_lead = $mj_pid && function_exists( 'yf_tr_post' ) ? wp_strip_all_tags( (string) yf_tr_post( $mj_pid, 'excerpt' ) ) : '';
	if ( '' === $mj_lead && $mj_pid ) {
		$mj_lead = wp_strip_all_tags( (string) get_post_field( 'post_excerpt', $mj_pid ) );
	}
} else {
	$mj_eye   = __( 'The journal', 'yalla-flora' );
	$mj_title = esc_html( wp_strip_all_tags( get_the_archive_title() ) );
	$mj_lead  = wp_strip_all_tags( get_the_archive_description() );
}

yf_part(
	'layout/title-band',
	array(
		'title'   => $mj_title,
		'lead'    => $mj_lead,
		'eyebrow' => $mj_eye,
	)
);

// The journal page's own sections (when the posts page has some), above the list.
$mj_pid = is_home() ? (int) get_option( 'page_for_posts' ) : 0;
?>
<div class="mj-wrap mj-journal">
	<?php if ( have_posts() ) : ?>
		<div class="mj-journal__grid">
			<?php
			$mj_i = 0;
			while ( have_posts() ) :
				the_post();
				if ( is_search() && 'post' !== get_post_type() && 'product' !== get_post_type() ) {
					yf_part( 'majorelle/content/post-card', array( 'post' => get_post(), 'heading' => 'h2' ) );
					continue;
				}
				yf_part(
					'majorelle/content/post-card',
					array(
						'post'    => get_post(),
						'big'     => 0 === $mj_i && ! is_paged(),
						'heading' => 'h2',
					)
				);
				++$mj_i;
			endwhile;
			?>
		</div>
		<?php
		the_posts_pagination(
			array(
				'class'     => 'mj-pages',
				'mid_size'  => 1,
				'prev_text' => '<span class="mj-sr">' . esc_html__( 'Previous page', 'yalla-flora' ) . '</span>' . yf_mj_arrow(),
				'next_text' => '<span class="mj-sr">' . esc_html__( 'Next page', 'yalla-flora' ) . '</span>' . yf_mj_arrow(),
			)
		);
		?>
	<?php else : ?>
		<?php yf_part( 'majorelle/content/none' ); ?>
	<?php endif; ?>
</div>
<?php
if ( $mj_pid ) {
	$mj_sections = array_values(
		array_filter(
			yf_mj_page_sections( $mj_pid ),
			function ( $s ) {
				return ! in_array( $s['type'] ?? '', array( 'hero', 'journal' ), true );
			}
		)
	);
	if ( $mj_sections ) {
		yf_mj_sections( $mj_sections );
	}
}
get_footer();
