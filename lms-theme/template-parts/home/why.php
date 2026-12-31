<?php
/**
 * Front page: why us. Academy pairs a photo with two tiles; Noir draws a
 * bento of the platform's features. $args (from the Elementor widget) can set
 * the texts, the layout ('photo' or 'bento'), the image and the feature tiles.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_a     = wp_parse_args(
	isset( $args ) ? (array) $args : array(),
	array(
		'layout'     => '',
		'eyebrow'    => yalla_theme_copy( 'why_eyebrow' ),
		'title'      => yalla_theme_copy( 'why_title' ),
		'lead'       => yalla_theme_copy( 'why_lead' ),
		'image'      => 0,
		'note_title' => __( 'Real projects, real feedback', 'yalla' ),
		'note_text'  => __( 'Every course ends with something you make, reviewed by your instructor.', 'yalla' ),
		'items'      => null,
		'quiz'       => true,
		'hid'        => 'yl-h-why',
	)
);
$yalla_items = is_array( $yalla_a['items'] ) ? array_values( $yalla_a['items'] ) : null;
// As the theme style, unless the tiles given are too few for the bento.
$yalla_bento = 'bento' === $yalla_a['layout'] || ( '' === $yalla_a['layout'] && 'noir' === yalla_theme_base_style() && ( null === $yalla_items || count( $yalla_items ) > 2 ) );
$yalla_items = null === $yalla_items ? yalla_theme_why_items( $yalla_bento ) : $yalla_items;
$yalla_img   = (int) $yalla_a['image'];
$yalla_img   = $yalla_img ? $yalla_img : (int) get_theme_mod( 'yalla_why_image', 0 );
if ( ! $yalla_img && ! $yalla_bento ) {
	foreach ( array_reverse( yalla_theme_popular_courses( 4 ) ) as $yalla_cid ) {
		if ( has_post_thumbnail( $yalla_cid ) ) {
			$yalla_img = get_post_thumbnail_id( $yalla_cid );
			break;
		}
	}
}
$yalla_tile = function ( $i ) use ( $yalla_items ) {
	$it = isset( $yalla_items[ $i ] ) ? (array) $yalla_items[ $i ] : array();
	return array(
		isset( $it[0] ) ? (string) $it[0] : 'check',
		isset( $it[1] ) ? (string) $it[1] : '',
		isset( $it[2] ) ? (string) $it[2] : '',
	);
};
?>
<section class="yl-sec yl-wrap yl-home-why" aria-labelledby="<?php echo esc_attr( $yalla_a['hid'] ); ?>">
	<?php
	yalla_theme_section_head(
		array(
			'id'      => $yalla_a['hid'],
			'eyebrow' => $yalla_a['eyebrow'],
			'title'   => $yalla_a['title'],
			'lead'    => $yalla_a['lead'],
		)
	);
	if ( ! $yalla_bento ) :
		?>
	<div class="yl-why">
		<div class="yl-why-ph">
			<?php
			if ( $yalla_img ) {
				echo '<div class="yl-media">' . wp_get_attachment_image( $yalla_img, 'yalla-wide', false, array( 'alt' => '' ) ) . '</div>';
			} else {
				echo yalla_theme_tone_art( 't2' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
			}
			?>
			<?php if ( $yalla_a['note_title'] || $yalla_a['note_text'] ) : ?>
			<div class="yl-float yl-why-note"><div><b><?php echo esc_html( $yalla_a['note_title'] ); ?></b><span><?php echo esc_html( $yalla_a['note_text'] ); ?></span></div></div>
			<?php endif; ?>
		</div>
		<div class="yl-why-r">
			<?php
			foreach ( array( 'is-dark', 'is-soft' ) as $yalla_i => $yalla_tone ) :
				$yalla_t = $yalla_tile( $yalla_i );
				if ( '' === $yalla_t[1] && '' === $yalla_t[2] ) {
					continue;
				}
				?>
			<div class="yl-why-b <?php echo esc_attr( $yalla_tone ); ?>"><span class="yl-ib"><?php yalla_theme_e_icon( $yalla_t[0], 20 ); ?></span><h3><?php echo esc_html( $yalla_t[1] ); ?></h3><p><?php echo esc_html( $yalla_t[2] ); ?></p></div>
			<?php endforeach; ?>
		</div>
	</div>
	<?php else : ?>
	<div class="yl-bento">
		<?php $yalla_t = $yalla_tile( 0 ); ?>
		<div class="yl-tile yl-bento-b is-exam">
			<div><span class="yl-ib"><?php yalla_theme_e_icon( $yalla_t[0], 22 ); ?></span><h3><?php echo esc_html( $yalla_t[1] ); ?></h3><p><?php echo esc_html( $yalla_t[2] ); ?></p></div>
			<?php if ( $yalla_a['quiz'] ) : ?>
			<div class="yl-miniq" aria-hidden="true">
				<p class="yl-mut yl-sm"><?php esc_html_e( 'Sample question', 'yalla' ); ?></p>
				<span class="on"><i></i><?php esc_html_e( 'The answer you are sure about', 'yalla' ); ?></span>
				<span><i></i><?php esc_html_e( 'The answer that looks right', 'yalla' ); ?></span>
				<span><i></i><?php esc_html_e( 'The answer that is close', 'yalla' ); ?></span>
			</div>
			<?php endif; ?>
		</div>
		<?php
		$yalla_n = min( 5, count( $yalla_items ) );
		for ( $yalla_i = 1; $yalla_i < $yalla_n; $yalla_i++ ) :
			$yalla_t = $yalla_tile( $yalla_i );
			?>
		<div class="yl-tile yl-bento-b"><span class="yl-ib"><?php yalla_theme_e_icon( $yalla_t[0], 22 ); ?></span><div><h3><?php echo esc_html( $yalla_t[1] ); ?></h3><p><?php echo esc_html( $yalla_t[2] ); ?></p></div></div>
		<?php endfor; ?>
	</div>
	<?php endif; ?>
</section>
