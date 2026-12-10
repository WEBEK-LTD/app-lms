<?php
/**
 * The announcement bar: rotating messages, the delivery promise, the top
 * bar menu and the switchers.
 *
 * @package YallaFlora
 *
 * @var array $args { @type array $state Header state. }
 */

defined( 'ABSPATH' ) || exit;

$s    = isset( $args['state'] ) ? (array) $args['state'] : yf_layout_header_state();
$msgs = yf_layout_announcements();
if ( 'topbar' === $s['promise'] ) {
	$promise = yf_layout_promise_text();
	if ( '' !== $promise ) {
		array_unshift(
			$msgs,
			array(
				'html' => $promise,
				'link' => '',
			)
		);
	}
}
$menu  = yf_on( 'header.topbar_menu' ) ? yf_layout_menu_list( 'loc:secondary', 'yf-topbar__menu' ) : '';
$sw    = 'topbar' === yf_opt( 'header.switchers', 'topbar' ) ? yf_layout_switchers( 'topbar' ) : '';
$multi = count( $msgs ) > 1;
?>
<div class="yf-topbar" data-yf-topbar data-hash="<?php echo esc_attr( yf_layout_topbar_hash() ); ?>">
	<div class="yf-wrap yf-topbar__in">
		<div class="yf-topbar__side yf-show-lg"><?php echo $menu; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- menu markup. ?></div>
		<div class="yf-topbar__msgs"<?php echo $multi ? ' data-yf-rotator' : ''; ?>>
			<?php if ( $multi ) : ?>
				<button type="button" class="yf-topbar__nav" data-yf-rotate="-1" aria-label="<?php esc_attr_e( 'Previous message', 'yalla-flora' ); ?>"><?php yf_e_icon( 'f-chevron', 14, 'yf-rot-start' ); ?></button>
			<?php endif; ?>
			<div class="yf-topbar__track">
				<?php foreach ( $msgs as $i => $m ) : ?>
					<p class="yf-topbar__msg<?php echo 0 === $i ? ' is-on' : ''; ?>"<?php echo 0 === $i ? '' : ' aria-hidden="true"'; ?>>
						<?php
						$inner = isset( $m['html'] ) ? $m['html'] : esc_html( $m['text'] );
						if ( ! empty( $m['link'] ) ) {
							echo '<a href="' . esc_url( $m['link'] ) . '"' . ( 0 === $i ? '' : ' tabindex="-1"' ) . '>' . $inner . '</a>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped or kses'd above.
						} else {
							echo $inner; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped or kses'd above.
						}
						?>
					</p>
				<?php endforeach; ?>
			</div>
			<?php if ( $multi ) : ?>
				<button type="button" class="yf-topbar__nav" data-yf-rotate="1" aria-label="<?php esc_attr_e( 'Next message', 'yalla-flora' ); ?>"><?php yf_e_icon( 'f-chevron', 14, 'yf-rot-end' ); ?></button>
			<?php endif; ?>
		</div>
		<div class="yf-topbar__side yf-topbar__side--end">
			<span class="yf-show-lg"><?php echo $sw; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- from the i18n/currency modules. ?></span>
			<?php if ( yf_on( 'header.topbar_dismiss' ) ) : ?>
				<button type="button" class="yf-topbar__x" data-yf-topbar-close aria-label="<?php esc_attr_e( 'Close the announcement bar', 'yalla-flora' ); ?>"><?php yf_e_icon( 'f-close-line', 16 ); ?></button>
			<?php endif; ?>
		</div>
	</div>
</div>
