<?php
/**
 * Section: seasonal banner — a full-width photograph with a paper (or wine)
 * text panel resting on it, and an optional wax seal.
 *
 * @package YallaFlora
 * @var array $args id, s, ctx, uid, def.
 */

defined( 'ABSPATH' ) || exit;

$s     = $args['s'];
$image = yf_sections_image_or_fallback( $s['image'], 4 );
$pos   = 'end' === $s['panel'] ? 'end' : 'start';
$tone  = 'wine' === $s['panel_tone'] ? 'wine' : 'paper';

echo yf_sec_open( $args, 'yf-s-banner yf-s-banner--' . $pos . ' yf-s-banner--' . $tone ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
?>
<div class="yf-s-banner__photo">
	<?php
	echo yf_sec_img( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		$image,
		array(
			'size'  => 'yf-wide',
			'sizes' => '100vw',
			'w'     => 1920,
			'h'     => 1080,
			'art'   => 'rose',
		)
	);
	?>
</div>
<div class="yf-wrap yf-s-banner__wrap">
	<div class="yf-s-banner__panel"<?php echo yf_sec_reveal(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
		<?php echo yf_sec_eyebrow( $s['eyebrow'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		<?php
		$heading = yf_sec_title( $s['title'], $args['uid'] . '-h', 'h2', 'yf-h2 yf-s-banner__title' );
		echo '' !== $heading ? $heading : '<h2 id="' . esc_attr( $args['uid'] . '-h' ) . '" class="screen-reader-text">' . esc_html( $args['def']['title'] ) . '</h2>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		?>
		<?php if ( '' !== trim( $s['lead'] ) ) : ?>
			<p class="yf-s-banner__lead"><?php echo esc_html( $s['lead'] ); ?></p>
		<?php endif; ?>
		<?php echo yf_sec_btn( $s['btn'], $s['btn_url'], yf_sec_shop_url(), 'wine' === $tone ? 'light' : 'primary' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		<?php echo $s['seal'] ? yf_sec_seal( $s['seal_text'], 'yf-s-banner__seal' ) : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
	</div>
</div>
</section>
