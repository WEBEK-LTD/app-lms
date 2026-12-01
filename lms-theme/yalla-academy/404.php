<?php
/**
 * 404.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

yalla_ac_header_mode( 'shell' );
get_header();

ob_start();
?>
<div class="yac-btnrow">
	<a class="yac-btn yac-btn--red yac-btn--lg" href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Back to home', 'yalla' ); ?></a>
</div>
<?php
$yalla_ac_after = ob_get_clean();

yalla_ac_hero(
	array(
		'kicker'    => '404',
		'title'     => __( 'This page', 'yalla' ),
		'highlight' => __( 'has moved.', 'yalla' ),
		'text'      => __( 'The link may be old or mistyped. Try the home page or search the journal.', 'yalla' ),
		'crumbs'    => false,
		'extra'     => get_search_form( array( 'echo' => false ) ),
		'after'     => $yalla_ac_after,
	)
);
get_footer();
