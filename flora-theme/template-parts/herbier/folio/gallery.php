<?php
/**
 * Herbier section: a gallery of figures (mosaic or rail).
 *
 * @package YallaFlora
 *
 * @var array $args s, ctx.
 */

defined( 'ABSPATH' ) || exit;

$s    = $args['s'];
$imgs = array();
foreach ( (array) ( $s['images'] ?? array() ) as $im ) {
	$id = yf_hb_image_id( $im );
	if ( $id ) {
		$imgs[] = $id;
	}
}
if ( ! $imgs ) {
	return;
}
$layout = isset( $s['layout'] ) && 'rail' === $s['layout'] ? 'rail' : 'mosaic';
?>
<div class="hb-wrap">
	<?php echo yf_hb_sec_head( $s ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	<div class="hb-gallery hb-gallery--<?php echo esc_attr( $layout ); ?>">
		<?php foreach ( $imgs as $k => $id ) : ?>
			<figure class="hb-gallery__fig" data-hb-reveal style="--i:<?php echo (int) $k; ?>">
				<span class="hb-petal"><?php echo wp_get_attachment_image( $id, 'large', false, array( 'loading' => 'lazy' ) ); ?></span>
				<figcaption class="hb-mono">Fig. <?php echo (int) yf_hb_fig_no(); ?></figcaption>
			</figure>
		<?php endforeach; ?>
	</div>
</div>
