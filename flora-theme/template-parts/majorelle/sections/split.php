<?php
/**
 * Section "split": a story beside a photograph. The photograph sits in a
 * paper frame with a thin Moorish arch drawn a little off it.
 *
 * @package YallaFlora
 * @var array $args s, uid, index.
 */

defined( 'ABSPATH' ) || exit;

$s    = $args['s'];
$uid  = $args['uid'];
$body = yf_mj_rich( $s['body'] ?? '' );
$img  = yf_mj_img(
	$s['image'] ?? '',
	'large',
	array(
		'alt'   => '',
		'sizes' => '(min-width: 900px) 44vw, 92vw',
	)
);
$flip = ! empty( $s['flip'] );
?>
<div class="mj-wrap mj-split<?php echo $flip ? ' mj-split--flip' : ''; ?><?php echo '' === $img ? ' mj-split--text' : ''; ?>">
	<?php if ( '' !== $img ) : ?>
		<figure class="mj-split__media">
			<?php echo yf_mj_ornament( 'arch', 'mj-split__arch' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
			<span class="mj-obj mj-split__frame" data-mj-reveal><?php echo $img; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- wp_get_attachment_image(). ?></span>
		</figure>
	<?php endif; ?>
	<div class="mj-split__text">
		<?php echo yf_mj_head( $s, $uid, array( 'lead' => false ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<?php if ( '' !== $body ) : ?>
			<div class="mj-body" data-mj-rise><?php echo $body; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- kses'd. ?></div>
		<?php endif; ?>
		<?php echo yf_mj_buttons( $s['cta'] ?? array() ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	</div>
</div>
