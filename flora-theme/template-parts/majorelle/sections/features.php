<?php
/**
 * Section "features": short promises in one line, divided by hairlines,
 * each with its small brass mark.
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
?>
<div class="mj-wrap mj-features">
	<?php echo yf_mj_head( $s, $uid, array( 'size' => 'mj-h3' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	<ul class="mj-features__list" style="--mj-n:<?php echo (int) min( 5, count( $items ) ); ?>">
		<?php foreach ( $items as $i => $it ) : ?>
			<li class="mj-features__item" data-mj-rise style="--mj-delay:<?php echo (int) ( $i % 5 ) * 70; ?>ms">
				<span class="mj-features__ic" aria-hidden="true"><?php echo yf_mj_icon( (string) ( $it['icon'] ?? 'star' ), 22 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?></span>
				<h3 class="mj-features__title"><?php echo yf_mj_title( $it['title'] ?? '' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped. ?></h3>
				<?php if ( '' !== yf_mj_t( $it['body'] ?? '' ) ) : ?>
					<?php $body = esc_html( wp_strip_all_tags( yf_mj_t( $it['body'] ) ) ); ?>
					<p class="mj-features__body"><?php echo function_exists( 'yf_store_tags' ) ? yf_store_tags( $body ) : $body; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped, then the shop's details (escaped by yf_store_tags()). ?></p>
				<?php endif; ?>
			</li>
		<?php endforeach; ?>
	</ul>
</div>
