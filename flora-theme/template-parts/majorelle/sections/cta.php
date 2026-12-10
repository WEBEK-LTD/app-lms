<?php
/**
 * Section "cta": a band that asks for one thing — title, a line, buttons,
 * and a photograph in an arch breaking out of the band.
 *
 * @package YallaFlora
 * @var array $args s, uid.
 */

defined( 'ABSPATH' ) || exit;

$s    = $args['s'];
$uid  = $args['uid'];
$img  = yf_mj_img( $s['image'] ?? '', 'yf-arch', array( 'alt' => '', 'sizes' => '(min-width: 900px) 28vw, 70vw' ) );
$body = yf_mj_t( $s['body'] ?? '' );
?>
<div class="mj-wrap mj-cta<?php echo '' === $img ? ' mj-cta--solo' : ''; ?>">
	<div class="mj-cta__text">
		<?php echo yf_mj_head( $s, $uid, array( 'lead' => false ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<?php if ( '' !== $body ) : ?>
			<div class="mj-lead mj-cta__body"><?php echo yf_mj_rich( $body ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- kses'd. ?></div>
		<?php endif; ?>
		<?php echo yf_mj_buttons( $s['cta'] ?? array() ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	</div>
	<?php if ( '' !== $img ) : ?>
		<span class="mj-obj mj-obj--arch mj-cta__media" data-mj-reveal><?php echo $img; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- wp_get_attachment_image(). ?></span>
	<?php endif; ?>
</div>
