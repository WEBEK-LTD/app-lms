<?php
/**
 * Front page: questions, taken from the FAQ page's Details blocks.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_page = (int) get_theme_mod( 'yalla_faq_page', 0 );
$yalla_page = $yalla_page ? $yalla_page : yalla_theme_template_page( 'page-templates/faq.php' );
if ( ! $yalla_page ) {
	return;
}
$yalla_items = array();
foreach ( yalla_theme_faq_groups( $yalla_page ) as $yalla_g ) {
	$yalla_items = array_merge( $yalla_items, $yalla_g['items'] );
}
$yalla_items = array_slice( $yalla_items, 0, 5 );
if ( ! $yalla_items ) {
	return;
}
?>
<section class="yl-sec yl-wrap yl-home-faq" aria-labelledby="yl-h-faq">
	<?php
	yalla_theme_section_head(
		array(
			'id'      => 'yl-h-faq',
			'eyebrow' => yalla_theme_copy( 'faq_eyebrow' ),
			'title'   => yalla_theme_copy( 'faq_title' ),
			'actions' => yalla_theme_button( __( 'All questions', 'yalla' ), get_permalink( $yalla_page ), 'is-line is-sm', 'arrow-right' ),
		)
	);
	?>
	<div class="yl-faq">
		<?php foreach ( $yalla_items as $yalla_q ) : ?>
		<details class="yl-q">
			<summary><span><?php echo esc_html( $yalla_q['q'] ); ?></span><?php yalla_theme_e_icon( 'plus', 20, 'yl-q-i' ); ?></summary>
			<div class="yl-prose"><?php echo wp_kses_post( $yalla_q['a'] ); ?></div>
		</details>
		<?php endforeach; ?>
	</div>
</section>
