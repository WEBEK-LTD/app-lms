<?php
/**
 * Product page: short offer lines (card tags, banner lines or small chips).
 *
 * @package YallaFlora
 *
 * @var array $args tags: each label, text, end, style (tag|banner|chip).
 */

defined( 'ABSPATH' ) || exit;

if ( empty( $args['tags'] ) ) {
	return;
}
?>
<div class="yf-mk-offers">
	<?php foreach ( (array) $args['tags'] as $yf_t ) : ?>
		<?php
		$yf_cls = 'tag' === $yf_t['style'] ? 'yf-tag yf-mk-tag' : ( 'banner' === $yf_t['style'] ? 'yf-mk-offerline' : 'yf-mk-chip' );
		?>
		<div class="<?php echo esc_attr( $yf_cls ); ?>">
			<span class="yf-mk-tag__k"><?php echo esc_html( $yf_t['label'] ); ?></span>
			<span class="yf-mk-tag__v"><?php echo esc_html( $yf_t['text'] ); ?></span>
			<?php
			if ( ! empty( $yf_t['end'] ) && $yf_t['end'] > time() && $yf_t['end'] - time() < 3 * DAY_IN_SECONDS ) {
				yf_part(
					'marketing/countdown',
					array(
						'end'   => $yf_t['end'],
						'size'  => 'sm',
						'label' => __( 'Ends in', 'yalla-flora' ),
					)
				);
			}
			?>
		</div>
	<?php endforeach; ?>
</div>
