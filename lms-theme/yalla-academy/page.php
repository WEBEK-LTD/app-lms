<?php
/**
 * Pages. Elementor pages render full width; other pages get the dark title hero.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

if ( yalla_ac_is_elementor() ) {
	get_header();
	while ( have_posts() ) {
		the_post();
		the_content();
	}
	get_footer();
	return;
}

yalla_ac_header_mode( 'shell' );
get_header();

while ( have_posts() ) :
	the_post();

	$yalla_ac_is_cart     = function_exists( 'is_cart' ) && is_cart();
	$yalla_ac_is_checkout = function_exists( 'is_checkout' ) && is_checkout() && ! is_wc_endpoint_url( 'order-received' );
	$yalla_ac_extra       = '';
	if ( $yalla_ac_is_cart || $yalla_ac_is_checkout ) {
		ob_start();
		yalla_ac_part( 'template-parts/checkout-steps', null, array( 'step' => $yalla_ac_is_cart ? 1 : 2 ) );
		$yalla_ac_extra = ob_get_clean();
	}

	yalla_ac_hero(
		array(
			'title'  => get_the_title(),
			'text'   => has_excerpt() ? get_the_excerpt() : '',
			'crumbs' => ! ( $yalla_ac_is_cart || $yalla_ac_is_checkout ),
			'extra'  => $yalla_ac_extra,
			'class'  => ( $yalla_ac_is_cart || $yalla_ac_is_checkout ) ? 'yac-hero-page--compact' : '',
		)
	);
	?>
	<div class="wrap yac-page-body<?php echo ( $yalla_ac_is_cart || $yalla_ac_is_checkout ) ? ' yac-page-body--shop' : ''; ?>">
		<div class="yac-content entry-content">
			<?php
			the_content();
			wp_link_pages();
			?>
		</div>
		<?php
		if ( comments_open() || get_comments_number() ) {
			comments_template();
		}
		?>
	</div>
	<?php
endwhile;

get_footer();
