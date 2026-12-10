<?php
/**
 * Herbier section: prose. The head stays at the start while the text is
 * read; with toc, the contents list sits there instead.
 *
 * @package YallaFlora
 *
 * @var array $args s, ctx.
 */

defined( 'ABSPATH' ) || exit;

$s    = $args['s'];
$body = yf_hb_html( $s['body'] ?? '' );
if ( '' === trim( $body ) ) {
	return;
}
$toc = array();
if ( ! empty( $s['toc'] ) ) {
	$r    = yf_hb_toc( $body );
	$body = $r['html'];
	$toc  = $r['toc'];
}
?>
<div class="hb-wrap hb-prose-sec<?php echo $toc ? ' has-toc' : ''; ?>">
	<div class="hb-prose-sec__side">
		<?php echo yf_hb_sec_head( $s ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<?php if ( $toc ) : ?>
			<?php yf_hb_part( 'content/toc', array( 'toc' => $toc ) ); ?>
		<?php endif; ?>
	</div>
	<div class="hb-prose"><?php echo $body; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- cleaned by yf_hb_html(). ?></div>
</div>
