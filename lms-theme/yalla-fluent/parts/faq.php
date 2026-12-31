<?php
/**
 * Fluent: the first questions of the Questions page.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_page = (int) get_theme_mod( 'yalla_faq_page', 0 );
$yalla_page = $yalla_page ? $yalla_page : yalla_theme_template_page( 'page-templates/faq.php' );
$yalla_all  = array();
foreach ( $yalla_page ? yalla_theme_faq_groups( $yalla_page ) : array() as $yalla_g ) {
	$yalla_all = array_merge( $yalla_all, $yalla_g['items'] );
}
if ( ! $yalla_all ) {
	return;
}
?>
<section class="fl-sec fl-faq">
	<div class="fl-wrap fl-two is-faq">
		<div class="fl-rv">
			<p class="fl-eb"><?php echo esc_html( yalla_fl_opt( 'faq_eb' ) ); ?></p>
			<h2><?php echo yalla_fl_hi( yalla_fl_opt( 'faq_title' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h2>
			<p class="fl-lead"><?php echo esc_html( yalla_fl_opt( 'faq_lead' ) ); ?></p>
			<?php echo yalla_fl_btn( __( 'All questions', 'yalla' ), get_permalink( $yalla_page ), 'line' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		</div>
		<div class="fl-rv d1">
			<?php foreach ( array_slice( $yalla_all, 0, 5 ) as $yalla_i => $yalla_q ) : ?>
			<details class="fl-q"<?php echo $yalla_i ? '' : ' open'; ?>>
				<summary><span><?php echo esc_html( $yalla_q['q'] ); ?></span><?php yalla_fl_e_icon( 'add' ); ?></summary>
				<div><?php echo wp_kses_post( $yalla_q['a'] ); ?></div>
			</details>
			<?php endforeach; ?>
		</div>
	</div>
</section>
