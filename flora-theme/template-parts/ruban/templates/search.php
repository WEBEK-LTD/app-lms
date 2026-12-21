<?php
/**
 * Ruban: search results. Gifts as leaf cards, then stories and pages.
 * (A search limited to products is the shop's own page.)
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

get_header();

global $wp_query;
$rb_q     = get_search_query();
$rb_prods = array();
$rb_other = array();
while ( have_posts() ) {
	the_post();
	if ( 'product' === get_post_type() ) {
		$rb_prods[] = get_the_ID();
	} else {
		$rb_other[] = get_post();
	}
}
$rb_n = (int) $wp_query->found_posts;
?>
<div class="rb-pg rb-search">
	<header class="rb-pg__head">
		<?php echo yf_rb_pg_kick( __( 'Search', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<h1 class="rb-h1 rb-pg__t">
			<?php
			echo yf_rb_two_tone( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
				$rb_n
					/* translators: 1: number of results, 2: search words */
					? sprintf( _n( '%1$s result for {%2$s}', '%1$s results for {%2$s}', $rb_n, 'yalla-flora' ), yf_num( $rb_n ), $rb_q )
					/* translators: %s: search words */
					: sprintf( __( 'Nothing for {%s}', 'yalla-flora' ), $rb_q )
			);
			?>
		</h1>
		<form class="rb-pill rb-search__f" role="search" method="get" action="<?php echo esc_url( home_url( '/' ) ); ?>">
			<label class="screen-reader-text" for="rb-s-q"><?php esc_html_e( 'Search the shop', 'yalla-flora' ); ?></label>
			<?php yf_e_icon( 'search', 22 ); ?>
			<input id="rb-s-q" type="search" name="s" value="<?php echo esc_attr( $rb_q ); ?>">
			<button type="submit" class="rb-ib rb-ib--ink" aria-label="<?php esc_attr_e( 'Search', 'yalla-flora' ); ?>"><?php yf_e_icon( yf_rtl() ? 'arrow_back' : 'arrow_forward', 20 ); ?></button>
		</form>
	</header>
	<?php if ( $rb_prods && yf_wc() ) : ?>
		<section class="rb-pg__sec rb-search__gifts" aria-label="<?php esc_attr_e( 'Gifts', 'yalla-flora' ); ?>">
			<div class="rb-sgrid"><?php echo yf_rb_pg_cards( $rb_prods, 48 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></div>
		</section>
	<?php endif; ?>
	<?php if ( $rb_other ) : ?>
		<section class="rb-pg__sec" aria-label="<?php esc_attr_e( 'Stories and pages', 'yalla-flora' ); ?>">
			<div class="rb-posts">
				<?php
				foreach ( $rb_other as $rb_k => $rb_p ) {
					yf_part(
						'ruban/pages/post-card',
						array(
							'post' => $rb_p,
							'k'    => $rb_k,
						)
					);
				}
				?>
			</div>
		</section>
	<?php endif; ?>
	<?php the_posts_pagination( array( 'class' => 'rb-pager' ) ); ?>
</div>
<?php
get_footer();
