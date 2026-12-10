<?php
/**
 * Section "faq": the head stays at the start, the questions open one at a
 * time beside it (native details/summary). Printed as FAQPage schema by
 * the SEO module (see yf_mj_collect_faq()).
 *
 * @package YallaFlora
 * @var array $args s, uid.
 */

defined( 'ABSPATH' ) || exit;

$s     = $args['s'];
$uid   = $args['uid'];
$items = array_values( array_filter( (array) ( $s['items'] ?? array() ), 'is_array' ) );
if ( ! $items ) {
	return;
}
if ( ! is_singular( 'page' ) && function_exists( 'yf_sections_faq_add' ) ) {
	$list = array();
	foreach ( $items as $it ) {
		$list[] = array(
			'q' => yf_mj_t( $it['q'] ?? '' ),
			'a' => wp_strip_all_tags( yf_mj_rich( $it['a'] ?? '' ) ),
		);
	}
	yf_sections_faq_add( $list );
}
?>
<div class="mj-wrap mj-faq">
	<div class="mj-faq__aside"><div class="mj-prose__stick"><?php echo yf_mj_head( $s, $uid ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></div></div>
	<div class="mj-faq__list" data-mj-faq>
		<?php foreach ( $items as $i => $it ) : ?>
			<details class="mj-faq__item"<?php echo 0 === $i ? ' open' : ''; ?>>
				<summary class="mj-faq__q"><span class="mj-faq__no" aria-hidden="true"><?php echo esc_html( sprintf( '%02d', $i + 1 ) ); ?></span><span class="mj-faq__qt"><?php echo esc_html( yf_mj_t( $it['q'] ?? '' ) ); ?></span><span class="mj-faq__pm" aria-hidden="true"></span></summary>
				<div class="mj-faq__a mj-body"><?php echo yf_mj_rich( $it['a'] ?? '' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- kses'd. ?></div>
			</details>
		<?php endforeach; ?>
	</div>
</div>
