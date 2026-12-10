<?php
/**
 * Section: how it works — three steps, each with a botanical line drawing
 * and a large italic numeral, and the handwritten card tag hanging beside
 * them as a preview of the gift message.
 *
 * @package YallaFlora
 * @var array $args id, s, ctx, uid, def.
 */

defined( 'ABSPATH' ) || exit;

$s     = $args['s'];
$steps = array_values(
	array_filter(
		(array) $s['steps'],
		function ( $r ) {
			return '' !== trim( $r['title'] );
		}
	)
);
if ( ! $steps ) {
	echo yf_sec_note( __( 'Add steps to show them here.', 'yalla-flora' ), $args['ctx'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	return;
}

echo yf_sec_open( $args, 'yf-s-how' . ( $s['tag'] ? ' yf-s-how--tag' : '' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
?>
<div class="yf-wrap">
	<?php echo yf_sec_head( $args, array( 'lead' => '' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
	<div class="yf-s-how__body">
		<ol class="yf-s-how__steps" style="--yf-n:<?php echo (int) count( $steps ); ?>">
			<?php foreach ( $steps as $i => $st ) : ?>
				<li class="yf-s-how__step"<?php echo yf_sec_reveal( $i ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
					<span class="yf-s-how__art"><?php echo yf_sec_art( '' !== $st['art'] ? $st['art'] : 'bouquet' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
					<span class="yf-s-how__no" aria-hidden="true"><?php echo esc_html( str_pad( (string) ( $i + 1 ), 2, '0', STR_PAD_LEFT ) ); ?></span>
					<h3 class="yf-h4 yf-s-how__title"><?php echo esc_html( $st['title'] ); ?></h3>
					<?php if ( '' !== trim( $st['text'] ) ) : ?>
						<p class="yf-s-how__text"><?php echo esc_html( $st['text'] ); ?></p>
					<?php endif; ?>
				</li>
			<?php endforeach; ?>
		</ol>
		<?php if ( $s['tag'] && '' !== trim( $s['tag_text'] ) ) : ?>
			<figure class="yf-s-how__tag"<?php echo yf_sec_reveal( 3 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
				<span class="yf-s-how__string" aria-hidden="true"></span>
				<div class="yf-s-cardtag">
					<span class="yf-s-cardtag__hole" aria-hidden="true"></span>
					<blockquote class="yf-s-cardtag__msg"><p><?php echo esc_html( $s['tag_text'] ); ?></p></blockquote>
					<?php if ( '' !== trim( $s['tag_sign'] ) ) : ?>
						<p class="yf-s-cardtag__sign"><?php echo esc_html( $s['tag_sign'] ); ?></p>
					<?php endif; ?>
				</div>
				<figcaption class="yf-s-how__cap"><?php esc_html_e( 'Your words, written by hand', 'yalla-flora' ); ?></figcaption>
			</figure>
		<?php endif; ?>
	</div>
	<?php $btn = yf_sec_btn( $s['btn'], $s['btn_url'], yf_sec_shop_url(), 'dark', 'yf-s-how__btn' ); ?>
	<?php if ( '' !== $btn ) : ?>
		<div class="yf-s-how__foot"><?php echo yf_sec_stem( 'yf-s-how__stem' ) . $btn; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></div>
	<?php endif; ?>
</div>
</section>
