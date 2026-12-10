<?php
/**
 * Majorelle 404: a large arch with nothing in it, a few words, the search,
 * and the collections people look for.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

get_header();
$mj_cats = function_exists( 'yf_layout_popular_cats' ) ? yf_layout_popular_cats( 4 ) : array();
?>
<section class="mj-404">
	<div class="mj-wrap mj-404__in">
		<div class="mj-404__arch" aria-hidden="true">
			<?php echo yf_mj_ornament( 'arch', 'mj-404__line' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
			<span class="mj-404__no">404</span>
		</div>
		<div class="mj-404__text">
			<p class="mj-eyebrow"><span><?php esc_html_e( 'Page not found', 'yalla-flora' ); ?></span></p>
			<h1 class="mj-h1"><?php echo yf_accent( __( 'This stem has {gone}', 'yalla-flora' ), 'mj-em' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped. ?></h1>
			<p class="mj-lead"><?php esc_html_e( 'The page you were looking for has moved or no longer exists. Search the shop, or start again from one of the collections.', 'yalla-flora' ); ?></p>
			<div class="mj-404__search"><?php echo yf_layout_search_form( array( 'id' => 'mj-404s', 'class' => 'mj-searchform mj-searchform--small' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></div>
			<div class="mj-actions"><a class="mj-btn" href="<?php echo esc_url( home_url( '/' ) ); ?>"><span><?php esc_html_e( 'Back to the home page', 'yalla-flora' ); ?></span><?php echo yf_mj_arrow(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></a></div>
		</div>
	</div>
	<?php if ( $mj_cats ) : ?>
		<div class="mj-404__cats">
			<?php
			yf_mj_section(
				array(
					'type'    => 'categories',
					'layout'  => 'tiles',
					'eyebrow' => __( 'Often looked for', 'yalla-flora' ),
					'title'   => __( 'Start {here}', 'yalla-flora' ),
					'slugs'   => wp_list_pluck( $mj_cats, 'slug' ),
				)
			);
			?>
		</div>
	<?php endif; ?>
</section>
<?php
get_footer();
