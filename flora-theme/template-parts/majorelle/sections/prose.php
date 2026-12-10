<?php
/**
 * Section "prose": a long text. The heading stays at the start while the
 * text runs beside it; with toc, the headings of the text become a table of
 * contents.
 *
 * @package YallaFlora
 * @var array $args s, uid.
 */

defined( 'ABSPATH' ) || exit;

$s    = $args['s'];
$uid  = $args['uid'];
$body = yf_mj_rich( $s['body'] ?? '' );
if ( '' === $body ) {
	return;
}
$toc = '';
if ( ! empty( $s['toc'] ) ) {
	list( $body, $toc ) = yf_mj_toc( $body, $uid );
}
$title = yf_mj_t( $s['title'] ?? '' );
?>
<div class="mj-wrap mj-prose<?php echo '' === $title && '' === $toc ? ' mj-prose--solo' : ''; ?>">
	<?php if ( '' !== $title || '' !== $toc ) : ?>
		<div class="mj-prose__aside">
			<div class="mj-prose__stick">
				<?php echo yf_mj_head( $s, $uid, array( 'lead' => false, 'size' => 'mj-h3' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
				<?php echo $toc; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
			</div>
		</div>
	<?php endif; ?>
	<div class="mj-body mj-prose__body"><?php echo $body; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- kses'd by yf_mj_rich(). ?></div>
</div>
