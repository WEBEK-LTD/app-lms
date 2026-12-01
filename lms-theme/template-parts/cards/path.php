<?php
/**
 * Learning path card (image with title and totals).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_p = yalla_theme_path( isset( $args['id'] ) ? (int) $args['id'] : get_the_ID() );
$yalla_m = array( sprintf( /* translators: %d: courses */ _n( '%d course', '%d courses', count( $yalla_p['courses'] ), 'yalla' ), count( $yalla_p['courses'] ) ) );
if ( $yalla_p['runtime'] ) {
	$yalla_m[] = yalla_theme_runtime( $yalla_p['runtime'] );
}
if ( $yalla_p['price'] > 0 ) {
	/* translators: %s: price */
	$yalla_m[] = sprintf( __( 'from %s', 'yalla' ), yalla_theme_money( $yalla_p['price'] ) );
}
?>
<a class="yl-pathcard" href="<?php echo esc_url( $yalla_p['url'] ); ?>">
	<?php yalla_theme_media( $yalla_p['id'], 'yalla-card', 'yl-pathcard-media' ); ?>
	<span class="yl-pathcard-t"><b><?php echo esc_html( $yalla_p['title'] ); ?></b><span><?php echo wp_kses( yalla_theme_bidi_join( $yalla_m ), array( 'bdi' => array() ) ); ?></span></span>
</a>
