<?php
/**
 * Front page: instructors.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_ids = array_slice( yalla_theme_instructor_ids(), 0, 4 );
if ( ! $yalla_ids ) {
	return;
}
$yalla_page = yalla_theme_template_url( 'page-templates/instructors.php' );
?>
<section class="yl-sec yl-wrap yl-home-inst" aria-labelledby="yl-h-inst">
	<?php
	yalla_theme_section_head(
		array(
			'id'      => 'yl-h-inst',
			'eyebrow' => yalla_theme_copy( 'instructors_eyebrow' ),
			'title'   => yalla_theme_copy( 'instructors_title' ),
			'actions' => $yalla_page ? yalla_theme_button( __( 'Meet all instructors', 'yalla' ), $yalla_page, 'is-line is-sm', 'arrow-right' ) : '',
		)
	);
	?>
	<div class="yl-grid g4">
		<?php
		foreach ( $yalla_ids as $yalla_id ) {
			get_template_part(
				'template-parts/cards/instructor',
				null,
				array(
					'id'      => $yalla_id,
					'variant' => 'photo',
				)
			);
		}
		?>
	</div>
</section>
