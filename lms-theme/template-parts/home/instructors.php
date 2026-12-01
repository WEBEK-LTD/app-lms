<?php
/**
 * Front page: instructors. $args (from the Elementor widget) can set the
 * texts, the number of people, the card variant and the button label.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_a   = wp_parse_args(
	isset( $args ) ? (array) $args : array(),
	array(
		'count'   => 4,
		'variant' => 'photo',
		'eyebrow' => yalla_theme_copy( 'instructors_eyebrow' ),
		'title'   => yalla_theme_copy( 'instructors_title' ),
		'button'  => __( 'Meet all instructors', 'yalla' ),
		'hid'     => 'yl-h-inst',
	)
);
$yalla_ids = array_slice( yalla_theme_instructor_ids(), 0, max( 1, (int) $yalla_a['count'] ) );
if ( ! $yalla_ids ) {
	return;
}
$yalla_photo = 'profile' !== $yalla_a['variant'];
$yalla_page  = yalla_theme_template_url( 'page-templates/instructors.php' );
?>
<section class="yl-sec yl-wrap yl-home-inst" aria-labelledby="<?php echo esc_attr( $yalla_a['hid'] ); ?>">
	<?php
	yalla_theme_section_head(
		array(
			'id'      => $yalla_a['hid'],
			'eyebrow' => $yalla_a['eyebrow'],
			'title'   => $yalla_a['title'],
			'actions' => $yalla_page && $yalla_a['button'] ? yalla_theme_button( $yalla_a['button'], $yalla_page, 'is-line is-sm', 'arrow-right' ) : '',
		)
	);
	?>
	<div class="yl-grid <?php echo $yalla_photo ? 'g4' : 'g3'; ?>">
		<?php
		foreach ( $yalla_ids as $yalla_id ) {
			get_template_part(
				'template-parts/cards/instructor',
				null,
				array(
					'id'      => $yalla_id,
					'variant' => $yalla_photo ? 'photo' : 'profile',
				)
			);
		}
		?>
	</div>
</section>
