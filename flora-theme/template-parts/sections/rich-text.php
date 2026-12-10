<?php
/**
 * Section: text — a heading and prose in the theme's editorial style:
 * a narrow reading column, or the heading set beside the text; optional
 * drop cap and stem divider.
 *
 * @package YallaFlora
 * @var array $args id, s, ctx, uid, def.
 */

defined( 'ABSPATH' ) || exit;

$s    = $args['s'];
$body = trim( (string) $s['body'] );
if ( '' === trim( wp_strip_all_tags( $body ) ) && '' === trim( $s['title'] ) ) {
	echo yf_sec_note( __( 'Write some text to show it here.', 'yalla-flora' ), $args['ctx'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	return;
}
$split = 'split' === $s['width'];

echo yf_sec_open( $args, 'yf-s-text' . ( $split ? ' yf-s-text--split' : '' ) . ( $s['dropcap'] ? ' yf-s-text--dropcap' : '' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
?>
<div class="<?php echo $split ? 'yf-wrap' : 'yf-wrap yf-wrap--narrow'; ?> yf-s-text__grid">
	<div class="yf-s-text__head">
		<?php echo yf_sec_eyebrow( $s['eyebrow'], $s['no'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		<?php
		$heading = yf_sec_title( $s['title'], $args['uid'] . '-h', 'h2', 'yf-h2' );
		echo '' !== $heading ? $heading : '<h2 id="' . esc_attr( $args['uid'] . '-h' ) . '" class="screen-reader-text">' . esc_html( $args['def']['title'] ) . '</h2>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		?>
	</div>
	<div class="yf-s-text__body yf-s-prose">
		<?php echo yf_sec_rich( $body ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- wp_kses_post. ?>
		<?php echo $s['stem'] ? yf_sec_stem( 'yf-s-text__stem' ) : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
	</div>
</div>
</section>
