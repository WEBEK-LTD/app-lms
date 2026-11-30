<?php
/**
 * Active catalogue filters as removable chips.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_f      = $args['filters'];
$yalla_levels = yalla_theme_levels();
$yalla_chips  = array();
$yalla_names  = array(
	'cat' => 'yl_course_category',
	'tag' => 'yl_course_tag',
);
foreach ( $yalla_names as $yalla_k => $yalla_tax ) {
	foreach ( $yalla_f[ $yalla_k ] as $yalla_slug ) {
		$yalla_t = get_term_by( 'slug', $yalla_slug, $yalla_tax );
		if ( $yalla_t ) {
			$yalla_chips[] = array( $yalla_t->name, remove_query_arg( 'yl_' . $yalla_k, add_query_arg( array() ) ) );
		}
	}
}
foreach ( $yalla_f['level'] as $yalla_l ) {
	$yalla_chips[] = array( $yalla_levels[ $yalla_l ], remove_query_arg( 'yl_level' ) );
}
if ( $yalla_f['price'] ) {
	$yalla_chips[] = array( 'free' === $yalla_f['price'] ? __( 'Free', 'yalla' ) : __( 'Paid', 'yalla' ), remove_query_arg( 'yl_price' ) );
}
if ( $yalla_f['q'] ) {
	/* translators: %s: search terms */
	$yalla_chips[] = array( sprintf( __( '“%s”', 'yalla' ), $yalla_f['q'] ), remove_query_arg( 's' ) );
}
if ( ! $yalla_chips ) {
	return;
}
?>
<ul class="yl-active">
	<?php foreach ( $yalla_chips as $yalla_c ) : ?>
	<li><a class="yl-chip" href="<?php echo esc_url( is_tax() ? $yalla_c[1] : $yalla_c[1] ); ?>" aria-label="<?php echo esc_attr( sprintf( /* translators: %s: filter */ __( 'Remove filter %s', 'yalla' ), $yalla_c[0] ) ); ?>"><?php echo esc_html( $yalla_c[0] ); ?><?php yalla_theme_e_icon( 'close', 13 ); ?></a></li>
	<?php endforeach; ?>
</ul>
