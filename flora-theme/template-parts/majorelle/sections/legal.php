<?php
/**
 * Section "legal": a policy. Its date, a table of contents that follows the
 * reading, and the text in a comfortable measure.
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
if ( ! isset( $s['toc'] ) || ! empty( $s['toc'] ) ) {
	list( $body, $toc ) = yf_mj_toc( $body, $uid );
}
$date = '';
if ( ! empty( $s['updated'] ) && strtotime( (string) $s['updated'] ) ) {
	$date = wp_date( get_option( 'date_format' ), strtotime( (string) $s['updated'] . ' 12:00:00' ) );
}
?>
<div class="mj-wrap mj-prose mj-legal-text">
	<div class="mj-prose__aside">
		<div class="mj-prose__stick">
			<?php if ( '' !== $date ) : ?>
				<p class="mj-legal-text__date"><span><?php esc_html_e( 'Last updated', 'yalla-flora' ); ?></span> <time datetime="<?php echo esc_attr( (string) $s['updated'] ); ?>"><?php echo esc_html( $date ); ?></time></p>
			<?php endif; ?>
			<?php echo $toc; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		</div>
	</div>
	<div class="mj-body mj-prose__body"><?php echo $body; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- kses'd by yf_mj_rich(). ?></div>
</div>
