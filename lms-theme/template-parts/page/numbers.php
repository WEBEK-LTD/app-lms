<?php
/**
 * The academy in numbers: a panel of figures. $args: items (value and label
 * pairs; default: real counts from Yalla LMS), instructors (add their count),
 * eyebrow, title, hid.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_a     = wp_parse_args(
	isset( $args ) ? (array) $args : array(),
	array(
		'items'       => null,
		'instructors' => true,
		'eyebrow'     => __( 'In numbers', 'yalla' ),
		'title'       => __( 'The academy {today.}', 'yalla' ),
		'hid'         => 'yl-h-num',
	)
);
$yalla_items = is_array( $yalla_a['items'] ) && $yalla_a['items'] ? $yalla_a['items'] : array();
if ( ! $yalla_items && yalla_theme_lms() ) {
	$yalla_n     = yalla_theme_numbers();
	$yalla_items = $yalla_n['courses'] ? yalla_theme_hero_stats() : array();
	if ( $yalla_items && $yalla_a['instructors'] && $yalla_n['instructors'] ) {
		$yalla_items[] = array( yalla_theme_num( $yalla_n['instructors'] ), __( 'Instructors', 'yalla' ) );
	}
}
if ( ! $yalla_items ) {
	return;
}
?>
<div class="yl-wrap">
	<section class="yl-sec" aria-labelledby="<?php echo esc_attr( $yalla_a['hid'] ); ?>">
		<?php
		if ( $yalla_a['title'] || $yalla_a['eyebrow'] ) {
			yalla_theme_section_head(
				array(
					'id'      => $yalla_a['hid'],
					'eyebrow' => $yalla_a['eyebrow'],
					'title'   => $yalla_a['title'],
				)
			);
		}
		?>
		<dl class="yl-numbers yl-panel-card">
			<?php foreach ( $yalla_items as $yalla_s ) : ?>
			<div><dt><?php echo esc_html( $yalla_s[1] ); ?></dt><dd><?php echo esc_html( $yalla_s[0] ); ?></dd></div>
			<?php endforeach; ?>
		</dl>
	</section>
</div>
