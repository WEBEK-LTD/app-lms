<?php
/**
 * Questions page body: topic tabs, and per topic a side note and an
 * accordion. $args: groups (from yalla_theme_faq_groups() or the Elementor
 * widget) and uid (keeps ids unique when the block appears twice).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_a      = wp_parse_args(
	isset( $args ) ? (array) $args : array(),
	array(
		'groups' => array(),
		'uid'    => '',
	)
);
$yalla_groups = array_values( (array) $yalla_a['groups'] );
if ( ! $yalla_groups ) {
	return;
}
$yalla_u    = sanitize_key( $yalla_a['uid'] );
$yalla_tabs = count( $yalla_groups ) > 1;
?>
<div class="yl-wrap yl-sec-sm yl-faqpage">
	<?php if ( $yalla_tabs ) : ?>
	<div class="yl-center" data-yl-tabs>
		<div class="yl-pills is-light" role="tablist" aria-label="<?php esc_attr_e( 'Topics', 'yalla' ); ?>">
			<?php foreach ( $yalla_groups as $yalla_i => $yalla_g ) : ?>
			<button type="button" role="tab" id="yl-ft-<?php echo esc_attr( $yalla_u ) . (int) $yalla_i; ?>" aria-controls="yl-fp-<?php echo esc_attr( $yalla_u ) . (int) $yalla_i; ?>" aria-selected="<?php echo 0 === $yalla_i ? 'true' : 'false'; ?>"<?php echo 0 === $yalla_i ? '' : ' tabindex="-1"'; ?> data-yl-tab><?php echo esc_html( $yalla_g['title'] ? $yalla_g['title'] : __( 'General', 'yalla' ) ); ?> <small><?php echo (int) count( $yalla_g['items'] ); ?></small></button>
			<?php endforeach; ?>
		</div>
	<?php endif; ?>
	<?php foreach ( $yalla_groups as $yalla_i => $yalla_g ) : ?>
	<div class="yl-faqg" role="tabpanel" id="yl-fp-<?php echo esc_attr( $yalla_u ) . (int) $yalla_i; ?>" aria-labelledby="yl-ft-<?php echo esc_attr( $yalla_u ) . (int) $yalla_i; ?>"<?php echo 0 === $yalla_i || ! $yalla_tabs ? '' : ' hidden'; ?>>
		<div class="yl-faqg-side">
			<span class="yl-ib is-dark"><?php yalla_theme_e_icon( 'question', 18 ); ?></span>
			<p class="yl-eb"><?php echo esc_html( $yalla_g['title'] ? $yalla_g['title'] : __( 'General', 'yalla' ) ); ?></p>
			<h2 class="yl-h3"><?php echo esc_html( sprintf( /* translators: %d: questions */ _n( '%d question', '%d questions', count( $yalla_g['items'] ), 'yalla' ), count( $yalla_g['items'] ) ) ); ?></h2>
		</div>
		<div class="yl-faq">
			<?php foreach ( $yalla_g['items'] as $yalla_n => $yalla_q ) : ?>
			<details class="yl-q yl-card"<?php echo 0 === $yalla_n ? ' open' : ''; ?>>
				<summary><span><?php echo esc_html( $yalla_q['q'] ); ?></span><?php yalla_theme_e_icon( 'plus', 18, 'yl-q-i' ); ?></summary>
				<div class="yl-prose"><?php echo wp_kses_post( $yalla_q['a'] ); ?></div>
			</details>
			<?php endforeach; ?>
		</div>
	</div>
	<?php endforeach; ?>
	<?php if ( $yalla_tabs ) : ?>
	</div>
	<?php endif; ?>
</div>
