<?php
/**
 * Herbier section: the shop-by-colour strip on its own (an editor
 * section; the home hero carries it too).
 *
 * @package YallaFlora
 *
 * @var array $args s, ctx.
 */

defined( 'ABSPATH' ) || exit;

$s     = $args['s'];
$strip = yf_hb_strip_html( array( 'context' => 'home' ) );
if ( '' === $strip ) {
	return;
}
?>
<div class="hb-wrap">
	<?php echo yf_hb_sec_head( $s ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	<?php echo $strip; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
</div>
