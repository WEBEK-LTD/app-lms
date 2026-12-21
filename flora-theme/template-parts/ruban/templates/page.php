<?php
/**
 * Ruban: pages (docs/RUBAN.md §8, "Pages and policies").
 *
 * - A page laid out with a builder keeps its layout.
 * - The basket, the checkout and the account draw their own headings
 *   inside Ruban's frame.
 * - Any other page: the kicker, the two-tone title and the lead, then the
 *   reading column. A page with three parts or more (policies, terms)
 *   gets its table of contents on a ribbon line, marking where you are.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

get_header();

while ( have_posts() ) :
	the_post();
	if ( function_exists( 'yf_layout_has_builder' ) && yf_layout_has_builder( get_the_ID() ) ) {
		echo '<div id="post-' . (int) get_the_ID() . '" class="' . esc_attr( implode( ' ', get_post_class( 'yf-built-content' ) ) ) . '">';
		the_content();
		echo '</div>';
		continue;
	}
	if ( yf_rb_pg_is_wc_page() ) {
		$rb_kind = is_cart() ? 'cart' : ( is_checkout() ? 'checkout' : 'account' );
		?>
		<div id="post-<?php the_ID(); ?>" <?php post_class( 'rb-pg rb-pg--wc rb-pg--' . $rb_kind ); ?>>
			<?php the_content(); ?>
		</div>
		<?php
		continue;
	}
	yf_part( 'ruban/pages/page' );
endwhile;

get_footer();
