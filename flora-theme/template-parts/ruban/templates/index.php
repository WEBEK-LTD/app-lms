<?php
/**
 * Ruban: the journal and its archives (docs/RUBAN.md §8, "Journal and
 * posts"). A two-tone serif title, then the stories in leaves; the first
 * one larger.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

get_header();

if ( is_home() && ! is_front_page() && get_option( 'page_for_posts' ) ) {
	$rb_title = (string) get_the_title( (int) get_option( 'page_for_posts' ) );
	$rb_kick  = (string) yf_opt_t( 'store.name', get_bloginfo( 'name' ) );
} elseif ( is_archive() ) {
	$rb_title = wp_strip_all_tags( (string) get_the_archive_title() );
	$rb_kick  = __( 'The journal', 'yalla-flora' );
} else {
	$rb_title = __( 'The {journal}', 'yalla-flora' );
	$rb_kick  = (string) yf_opt_t( 'store.name', get_bloginfo( 'name' ) );
}
$rb_desc = is_archive() ? wp_strip_all_tags( (string) get_the_archive_description() ) : '';
global $wp_query;
$rb_n = (int) $wp_query->found_posts;
?>
<div class="rb-pg rb-journal">
	<header class="rb-pg__head">
		<?php echo yf_rb_pg_crumbs(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- the SEO module's markup. ?>
		<?php echo yf_rb_pg_kick( $rb_kick ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<h1 class="rb-h1 rb-pg__t"><?php echo false !== strpos( $rb_title, '{' ) ? yf_rb_two_tone( $rb_title ) : yf_rb_pg_title( $rb_title ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h1>
		<?php if ( '' !== $rb_desc ) : ?>
			<p class="rb-pg__lead"><?php echo esc_html( $rb_desc ); ?></p>
		<?php elseif ( $rb_n ) : ?>
			<p class="rb-pg__lead"><?php echo esc_html( sprintf( /* translators: %s: number of stories */ _n( '%s story', '%s stories', $rb_n, 'yalla-flora' ), yf_num( $rb_n ) ) ); ?></p>
		<?php endif; ?>
	</header>
	<?php if ( have_posts() ) : ?>
		<div class="rb-posts">
			<?php
			$rb_k = 0;
			while ( have_posts() ) :
				the_post();
				yf_part(
					'ruban/pages/post-card',
					array(
						'post' => get_post(),
						'k'    => $rb_k++,
					)
				);
			endwhile;
			?>
		</div>
		<?php
		the_posts_pagination(
			array(
				'class'     => 'rb-pager',
				'prev_text' => yf_icon( yf_rtl() ? 'arrow_forward' : 'arrow_back', 20 ) . '<span class="screen-reader-text">' . esc_html__( 'Newer stories', 'yalla-flora' ) . '</span>',
				'next_text' => '<span class="screen-reader-text">' . esc_html__( 'Older stories', 'yalla-flora' ) . '</span>' . yf_icon( yf_rtl() ? 'arrow_back' : 'arrow_forward', 20 ),
			)
		);
		?>
	<?php else : ?>
		<p class="rb-pg__lead"><?php esc_html_e( 'No stories here yet.', 'yalla-flora' ); ?></p>
	<?php endif; ?>
</div>
<?php
get_footer();
