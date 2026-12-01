<?php
/**
 * About: values, as numbered cards. $args: eyebrow, title, items (title and
 * text pairs), hid.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_a     = wp_parse_args(
	isset( $args ) ? (array) $args : array(),
	array(
		'eyebrow' => '',
		'title'   => '',
		'items'   => array(),
		'hid'     => 'yl-h-values',
	)
);
$yalla_items = array_values( array_filter( (array) $yalla_a['items'] ) );
if ( ! $yalla_items ) {
	return;
}
?>
<section class="yl-sec yl-wrap yl-values" aria-labelledby="<?php echo esc_attr( $yalla_a['hid'] ); ?>">
	<?php
	yalla_theme_section_head(
		array(
			'id'      => $yalla_a['hid'],
			'eyebrow' => $yalla_a['eyebrow'],
			'title'   => $yalla_a['title'],
		)
	);
	?>
	<ol class="yl-grid g<?php echo (int) min( 4, max( 2, count( $yalla_items ) ) ); ?> yl-values-g">
		<?php foreach ( $yalla_items as $yalla_i => $yalla_v ) : ?>
		<li class="yl-card yl-value"><span class="yl-value-n"><?php echo esc_html( sprintf( '%02d', $yalla_i + 1 ) ); ?></span><h3><?php echo esc_html( $yalla_v[0] ); ?></h3><p><?php echo esc_html( $yalla_v[1] ); ?></p></li>
		<?php endforeach; ?>
	</ol>
</section>
