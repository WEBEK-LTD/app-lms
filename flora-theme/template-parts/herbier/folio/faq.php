<?php
/**
 * Herbier section: questions and answers (printed as FAQPage data too).
 *
 * @package YallaFlora
 *
 * @var array $args s, ctx.
 */

defined( 'ABSPATH' ) || exit;

$s     = $args['s'];
$items = isset( $s['items'] ) && is_array( $s['items'] ) ? $s['items'] : array();
if ( ! $items ) {
	return;
}
$schema = array();
?>
<div class="hb-wrap hb-faq">
	<?php echo yf_hb_sec_head( $s, array( 'class' => 'hb-faq__head' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	<div class="hb-faq__list">
		<?php
		foreach ( $items as $k => $it ) :
			$q = yf_hb_plain( $it['q'] ?? '' );
			$a = yf_hb_html( $it['a'] ?? '' );
			if ( '' === $q ) {
				continue;
			}
			$schema[] = array(
				'@type'          => 'Question',
				'name'           => $q,
				'acceptedAnswer' => array(
					'@type' => 'Answer',
					'text'  => wp_strip_all_tags( $a ),
				),
			);
			?>
			<details class="hb-qa">
				<summary><span class="hb-mono hb-qa__no"><?php echo esc_html( str_pad( (string) ( $k + 1 ), 2, '0', STR_PAD_LEFT ) ); ?></span><span class="hb-qa__q"><?php echo esc_html( $q ); ?></span><span class="hb-qa__pm" aria-hidden="true"></span></summary>
				<div class="hb-qa__a hb-prose"><?php echo wpautop( $a ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- cleaned by yf_hb_html(). ?></div>
			</details>
		<?php endforeach; ?>
	</div>
</div>
<?php
if ( $schema && ! ( function_exists( 'yf_seo_off' ) && yf_seo_off() ) ) {
	echo '<script type="application/ld+json">' . wp_json_encode(
		array(
			'@context'   => 'https://schema.org',
			'@type'      => 'FAQPage',
			'mainEntity' => $schema,
		),
		JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG
	) . '</script>';
}
