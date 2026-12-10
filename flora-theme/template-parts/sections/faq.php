<?php
/**
 * Section: questions — the heading, intro and a WhatsApp button stay at the
 * start (sticky on large screens); the questions open one by one at the end.
 * Native <details>, so they work without the script. The questions go into
 * the page's FAQPage structured data (see inc/modules/sections/faq.php).
 *
 * @package YallaFlora
 * @var array $args id, s, ctx, uid, def.
 */

defined( 'ABSPATH' ) || exit;

$s     = $args['s'];
$items = array_values(
	array_filter(
		(array) $s['items'],
		function ( $r ) {
			return '' !== trim( $r['q'] ) && '' !== trim( wp_strip_all_tags( $r['a'] ) );
		}
	)
);
if ( ! $items ) {
	echo yf_sec_note( __( 'Add questions to show them here.', 'yalla-flora' ), $args['ctx'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	return;
}
if ( $s['schema'] ) {
	yf_sections_faq_add(
		array_map(
			function ( $r ) {
				return array(
					'q' => $r['q'],
					'a' => wp_kses_post( $r['a'] ),
				);
			},
			$items
		)
	);
}

echo yf_sec_open( $args, 'yf-s-faq' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
?>
<div class="yf-wrap yf-s-faq__grid">
	<div class="yf-s-faq__intro">
		<?php echo yf_sec_eyebrow( $s['eyebrow'], $s['no'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		<?php echo yf_sec_title( $s['title'], $args['uid'] . '-h', 'h2', 'yf-h2' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		<?php if ( '' !== trim( $s['lead'] ) ) : ?>
			<p class="yf-lead"><?php echo esc_html( $s['lead'] ); ?></p>
		<?php endif; ?>
		<?php echo yf_sec_btn( $s['btn'], $s['btn_url'], yf_sections_whatsapp_url(), 'ghost', 'yf-s-faq__btn' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		<?php echo yf_sec_art( 'eucalyptus', 'yf-s-faq__art' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
	</div>
	<div class="yf-s-faq__list"<?php echo $s['single'] ? ' data-yf-single' : ''; ?>>
		<?php foreach ( $items as $i => $it ) : ?>
			<details class="yf-s-faq__item"<?php echo 0 === $i && $s['first'] ? ' open' : ''; ?>>
				<summary class="yf-s-faq__q">
					<span class="yf-s-faq__no" aria-hidden="true"><?php echo esc_html( str_pad( (string) ( $i + 1 ), 2, '0', STR_PAD_LEFT ) ); ?></span>
					<span class="yf-s-faq__qt"><?php echo esc_html( $it['q'] ); ?></span>
					<span class="yf-s-faq__pm" aria-hidden="true"></span>
				</summary>
				<div class="yf-s-faq__a yf-s-prose"><?php echo yf_sec_rich( $it['a'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- wp_kses_post. ?></div>
			</details>
		<?php endforeach; ?>
	</div>
</div>
</section>
