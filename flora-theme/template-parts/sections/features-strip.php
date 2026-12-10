<?php
/**
 * Section: promises strip — three or four promises in one row, separated by
 * hairlines, each with a small florist line icon (no circles around them).
 * Two by two on phones.
 *
 * @package YallaFlora
 * @var array $args id, s, ctx, uid, def.
 */

defined( 'ABSPATH' ) || exit;

$s     = $args['s'];
$items = array_values(
	array_filter(
		(array) $s['items'],
		function ( $r ) {
			return '' !== trim( $r['title'] );
		}
	)
);
if ( ! $items ) {
	echo yf_sec_note( __( 'Add promises to show them here.', 'yalla-flora' ), $args['ctx'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	return;
}

echo yf_sec_open( $args, 'yf-s-promise' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
?>
<div class="yf-wrap">
	<?php
	$heading = yf_sec_title( $s['title'], $args['uid'] . '-h', 'h2', 'yf-h4 yf-s-promise__title' );
	echo '' !== $heading ? $heading : '<h2 id="' . esc_attr( $args['uid'] . '-h' ) . '" class="screen-reader-text">' . esc_html__( 'Our promises', 'yalla-flora' ) . '</h2>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	?>
	<ul class="yf-s-promise__list" role="list" style="--yf-n:<?php echo (int) min( 4, count( $items ) ); ?>">
		<?php foreach ( $items as $i => $it ) : ?>
			<li class="yf-s-promise__item"<?php echo yf_sec_reveal( $i ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
				<span class="yf-s-promise__ic"><?php echo yf_sec_icon( $it['icon'], 30 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
				<span class="yf-s-promise__txt">
					<b class="yf-s-promise__name"><?php echo esc_html( $it['title'] ); ?></b>
					<?php if ( '' !== trim( $it['text'] ) ) : ?>
						<span class="yf-s-promise__detail"><?php echo esc_html( $it['text'] ); ?></span>
					<?php endif; ?>
				</span>
			</li>
		<?php endforeach; ?>
	</ul>
</div>
</section>
