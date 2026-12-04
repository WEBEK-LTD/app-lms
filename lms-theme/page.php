<?php
/**
 * Pages.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

the_post();
$yalla_built = 'builder' === get_post_meta( get_the_ID(), '_elementor_edit_mode', true ) || yalla_editor_shows( get_the_ID() );
$yalla_cr    = array();
foreach ( array_reverse( get_post_ancestors( get_the_ID() ) ) as $yalla_p ) {
	$yalla_cr[] = array( get_the_title( $yalla_p ), get_permalink( $yalla_p ) );
}
$yalla_cr[] = array( get_the_title(), '' );
$yalla_shop = function_exists( 'yalla_theme_woo_head' ) ? yalla_theme_woo_head() : null;
get_header(
	null,
	$yalla_shop ? $yalla_shop : array(
		'head'   => 'page',
		'crumbs' => $yalla_cr,
		'title'  => get_the_title(),
		'lead'   => has_excerpt() ? get_the_excerpt() : '',
		'size'   => 'md',
	)
);
?>
<div class="<?php echo $yalla_built ? 'yl-page-content' : ( $yalla_shop ? 'yl-wrap yl-store' : 'yl-wrap yl-page' ); ?>">
	<div class="<?php echo $yalla_built ? '' : ( $yalla_shop ? 'yl-store-in' : 'yl-prose yl-entry' ); ?>">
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
get_footer();
