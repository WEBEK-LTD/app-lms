<?php
/**
 * Section: atelier story — two arched photographs overlapping, the story,
 * a handwritten-style signature and a few numbers set on hairlines.
 *
 * @package YallaFlora
 * @var array $args id, s, ctx, uid, def.
 */

defined( 'ABSPATH' ) || exit;

$s     = $args['s'];
$big   = yf_sections_image_or_fallback( $s['image'], 1 );
$small = yf_sections_image_or_fallback( $s['image2'], 2 );
$stats = array_values(
	array_filter(
		(array) $s['stats'],
		function ( $r ) {
			return '' !== trim( $r['value'] );
		}
	)
);

echo yf_sec_open( $args, 'yf-s-story' . ( $s['reverse'] ? ' yf-s-story--rev' : '' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
?>
<div class="yf-wrap yf-s-story__grid">
	<div class="yf-s-story__media"<?php echo yf_sec_reveal(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
		<figure class="yf-arch yf-s-story__big">
			<?php
			echo yf_sec_img( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
				$big,
				array(
					'size'  => 'yf-arch',
					'sizes' => '(min-width: 1024px) 34vw, 72vw',
					'art'   => 'rose',
				)
			);
			?>
		</figure>
		<figure class="yf-arch yf-s-story__small">
			<?php
			echo yf_sec_img( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
				$small,
				array(
					'size'  => 'yf-card',
					'sizes' => '(min-width: 1024px) 16vw, 40vw',
					'w'     => 640,
					'h'     => 800,
					'art'   => 'ranunculus',
				)
			);
			?>
		</figure>
		<?php echo yf_sec_art( 'sprig', 'yf-s-story__art' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
	</div>
	<div class="yf-s-story__text">
		<?php echo yf_sec_eyebrow( $s['eyebrow'], $s['no'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		<?php echo yf_sec_title( $s['title'], $args['uid'] . '-h', 'h2', 'yf-h2 yf-s-story__title' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		<?php if ( '' !== trim( wp_strip_all_tags( $s['body'] ) ) ) : ?>
			<div class="yf-s-story__body yf-s-prose"><?php echo yf_sec_rich( $s['body'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- wp_kses_post. ?></div>
		<?php endif; ?>
		<?php if ( '' !== trim( $s['signature'] ) ) : ?>
			<p class="yf-s-story__sign">
				<span class="yf-s-story__sig"><?php echo esc_html( $s['signature'] ); ?></span>
				<?php if ( '' !== trim( $s['role'] ) ) : ?>
					<span class="yf-s-story__role"><?php echo esc_html( $s['role'] ); ?></span>
				<?php endif; ?>
			</p>
		<?php endif; ?>
		<?php if ( $stats ) : ?>
			<dl class="yf-s-story__stats">
				<?php foreach ( $stats as $i => $st ) : ?>
					<div class="yf-s-story__stat"<?php echo yf_sec_reveal( $i ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
						<dt><?php echo esc_html( $st['label'] ); ?></dt>
						<dd><?php echo esc_html( $st['value'] ); ?></dd>
					</div>
				<?php endforeach; ?>
			</dl>
		<?php endif; ?>
		<?php echo yf_sec_btn( $s['btn'], $s['btn_url'], '', 'link', 'yf-s-story__btn' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
	</div>
</div>
</section>
