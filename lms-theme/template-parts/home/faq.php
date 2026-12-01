<?php
/**
 * Front page: questions, taken from the FAQ page (its Details blocks, or its
 * Elementor questions). $args (from the Elementor widget) can pass its own
 * questions, the texts, how many to show and the button.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_a     = wp_parse_args(
	isset( $args ) ? (array) $args : array(),
	array(
		'items'   => null,
		'count'   => 5,
		'eyebrow' => yalla_theme_copy( 'faq_eyebrow' ),
		'title'   => yalla_theme_copy( 'faq_title' ),
		'button'  => __( 'All questions', 'yalla' ),
		'url'     => '',
		'hid'     => 'yl-h-faq',
	)
);
$yalla_page  = (int) get_theme_mod( 'yalla_faq_page', 0 );
$yalla_page  = $yalla_page ? $yalla_page : yalla_theme_template_page( 'page-templates/faq.php' );
$yalla_items = array();
if ( is_array( $yalla_a['items'] ) ) {
	$yalla_items = $yalla_a['items'];
} elseif ( $yalla_page ) {
	foreach ( yalla_theme_faq_groups( $yalla_page ) as $yalla_g ) {
		$yalla_items = array_merge( $yalla_items, $yalla_g['items'] );
	}
}
$yalla_items = array_slice( $yalla_items, 0, max( 1, (int) $yalla_a['count'] ) );
if ( ! $yalla_items ) {
	return;
}
$yalla_url = $yalla_a['url'] ? $yalla_a['url'] : ( $yalla_page ? get_permalink( $yalla_page ) : '' );
?>
<section class="yl-sec yl-wrap yl-home-faq" aria-labelledby="<?php echo esc_attr( $yalla_a['hid'] ); ?>">
	<?php
	yalla_theme_section_head(
		array(
			'id'      => $yalla_a['hid'],
			'eyebrow' => $yalla_a['eyebrow'],
			'title'   => $yalla_a['title'],
			'actions' => $yalla_url && $yalla_a['button'] ? yalla_theme_button( $yalla_a['button'], $yalla_url, 'is-line is-sm', 'arrow-right' ) : '',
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
