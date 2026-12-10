<?php
/**
 * Section "steps": numbered steps set like the lines of a ledger, the
 * number in large italics, the title and the text side by side.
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
$layout = in_array( $s['layout'] ?? 'ledger', array( 'ledger', 'sticky', 'columns' ), true ) ? ( $s['layout'] ?? 'ledger' ) : 'ledger';
if ( 'sticky' === $layout ) :
	?>
	<div class="mj-wrap mj-steps mj-steps--sticky" data-mj-sticky>
		<div class="mj-steps__pin" data-mj-pin>
			<?php echo yf_mj_head( $s, $uid ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
			<div class="mj-steps__big" aria-hidden="true">
				<?php foreach ( $items as $i => $it ) : ?>
					<span class="mj-steps__bign<?php echo 0 === $i ? ' is-on' : ''; ?>" data-mj-pinv><?php echo esc_html( sprintf( '%02d', $i + 1 ) ); ?></span>
				<?php endforeach; ?>
			</div>
		</div>
		<ol class="mj-steps__flow">
			<?php foreach ( $items as $i => $it ) : ?>
				<li class="mj-steps__card<?php echo 0 === $i ? ' is-now' : ''; ?>" data-mj-stepi="<?php echo (int) $i; ?>">
					<?php if ( ! empty( $it['icon'] ) ) : ?>
						<span class="mj-steps__ic" aria-hidden="true"><?php echo yf_mj_icon( (string) $it['icon'], 24 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
					<?php endif; ?>
					<span class="mj-sr"><?php echo esc_html( (string) ( $i + 1 ) ); ?></span>
					<h3 class="mj-h3"><?php echo yf_mj_title( $it['title'] ?? '' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped. ?></h3>
					<div class="mj-body"><?php echo yf_mj_rich( $it['body'] ?? '' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- kses'd. ?></div>
				</li>
			<?php endforeach; ?>
		</ol>
	</div>
	<?php
	return;
endif;
?>
<div class="mj-wrap mj-steps mj-steps--<?php echo esc_attr( $layout ); ?>">
	<?php echo yf_mj_head( $s, $uid ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	<ol class="mj-steps__list">
		<?php foreach ( $items as $i => $it ) : ?>
			<li class="mj-steps__item" data-mj-rise style="--mj-delay:<?php echo (int) ( $i % 4 ) * 80; ?>ms">
				<span class="mj-steps__no" aria-hidden="true"><?php echo esc_html( sprintf( '%02d', $i + 1 ) ); ?></span>
				<h3 class="mj-steps__title"><?php echo yf_mj_title( $it['title'] ?? '' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped. ?></h3>
				<div class="mj-steps__body"><?php echo yf_mj_rich( $it['body'] ?? '' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- kses'd. ?></div>
				<?php if ( ! empty( $it['icon'] ) ) : ?>
					<span class="mj-steps__ic" aria-hidden="true"><?php echo yf_mj_icon( (string) $it['icon'], 22 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?></span>
				<?php endif; ?>
			</li>
		<?php endforeach; ?>
	</ol>
</div>
