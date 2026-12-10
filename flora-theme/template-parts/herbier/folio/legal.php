<?php
/**
 * Herbier section: legal text with its table of contents and the date it
 * was last changed.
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
$r       = yf_hb_toc( $body );
$updated = ! empty( $s['updated'] ) ? strtotime( (string) $s['updated'] . ' 12:00' ) : 0;
?>
<div class="hb-wrap hb-legal">
	<aside class="hb-legal__side">
		<?php if ( $updated ) : ?>
			<p class="hb-legal__date"><span class="hb-label"><?php esc_html_e( 'Last updated', 'yalla-flora' ); ?></span> <time class="hb-mono" datetime="<?php echo esc_attr( gmdate( 'Y-m-d', $updated ) ); ?>"><?php echo esc_html( date_i18n( get_option( 'date_format' ), $updated ) ); ?></time></p>
		<?php endif; ?>
		<?php if ( $r['toc'] && ( ! isset( $s['toc'] ) || $s['toc'] ) ) : ?>
			<?php yf_hb_part( 'content/toc', array( 'toc' => $r['toc'] ) ); ?>
		<?php endif; ?>
	</aside>
	<div class="hb-prose hb-prose--legal" data-hb-toc-scope><?php echo $r['html']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- cleaned by yf_hb_html(). ?></div>
</div>
