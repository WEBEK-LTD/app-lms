<?php
/**
 * Section "gallery": photographs in a mosaic of varied sizes, or a rail.
 *
 * @package YallaFlora
 * @var array $args s, uid.
 */

defined( 'ABSPATH' ) || exit;

$s      = $args['s'];
$uid    = $args['uid'];
$layout = 'rail' === ( $s['layout'] ?? 'mosaic' ) ? 'rail' : 'mosaic';
$imgs   = array();
foreach ( (array) ( $s['images'] ?? array() ) as $i => $ref ) {
	$h = yf_mj_img( $ref, 'large', array( 'alt' => '', 'sizes' => '(min-width: 900px) 33vw, 70vw' ) );
	if ( '' !== $h ) {
		$imgs[] = $h;
	}
}
if ( ! $imgs ) {
	return;
}
?>
<div class="mj-wrap mj-gallery mj-gallery--<?php echo esc_attr( $layout ); ?>"<?php echo 'rail' === $layout ? ' data-mj-rail' : ''; ?>>
	<?php echo yf_mj_head( $s, $uid ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	<ul class="<?php echo 'rail' === $layout ? 'mj-rail__track' : 'mj-gallery__grid'; ?>">
		<?php foreach ( $imgs as $i => $h ) : ?>
			<li class="mj-gallery__item"><span class="mj-obj" data-mj-reveal><?php echo $h; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- wp_get_attachment_image(). ?></span></li>
		<?php endforeach; ?>
	</ul>
</div>
