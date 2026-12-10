<?php
/**
 * Majorelle product story: the piece's description set as an editorial
 * spread beside its photograph, then how it reaches the door, in four
 * numbered lines (from the delivery settings).
 *
 * @package YallaFlora
 * @var array $args product.
 */

defined( 'ABSPATH' ) || exit;

$p = isset( $args['product'] ) ? $args['product'] : null;
if ( ! $p instanceof WC_Product ) {
	return;
}
$desc = trim( (string) apply_filters( 'the_content', get_post_field( 'post_content', $p->get_id() ) ) ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- core hook.
$gal  = $p->get_gallery_image_ids();
$img  = yf_mj_img( $gal ? (int) end( $gal ) : (int) $p->get_image_id(), 'large', array( 'alt' => '', 'sizes' => '(min-width: 900px) 40vw, 90vw' ) );
$cut  = (string) yf_opt( 'delivery.cutoff', '15:00' );
$card = (int) yf_opt( 'delivery.card_max', 250 );
$steps = array(
	array( __( 'Chosen and cut', 'yalla-flora' ), __( 'A florist reads your order, chooses each stem and cuts it the day it leaves.', 'yalla-flora' ) ),
	/* translators: %d: characters */
	array( __( 'Your card, in ink', 'yalla-flora' ), sprintf( __( 'Up to %d characters, written by hand, signed as you wish or left anonymous.', 'yalla-flora' ), $card ) ),
	/* translators: %s: time */
	array( __( 'Carried by hand', 'yalla-flora' ), sprintf( __( 'Ordered before %s, delivered the same day in Marrakech by our own drivers.', 'yalla-flora' ), $cut ) ),
	array( __( 'Fresh, or replaced', 'yalla-flora' ), __( 'Something not right? Send us a photo within 24 hours and we make it right.', 'yalla-flora' ) ),
);
?>
<section class="mj-story" aria-labelledby="mj-story-t">
	<div class="mj-wrap mj-story__in">
		<?php if ( '' !== $img ) : ?>
			<figure class="mj-story__media">
				<?php echo yf_mj_ornament( 'arch', 'mj-story__arch' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
				<span class="mj-obj mj-obj--arch mj-obj--ivory" data-mj-reveal><?php echo $img; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- wp_get_attachment_image(). ?></span>
			</figure>
		<?php endif; ?>
		<div class="mj-story__text">
			<p class="mj-eyebrow"><span class="mj-eyebrow__no">No. 01</span><span class="mj-eyebrow__rule" aria-hidden="true"></span><span><?php esc_html_e( 'The piece', 'yalla-flora' ); ?></span></p>
			<h2 class="mj-h2" id="mj-story-t"><?php echo esc_html( $p->get_name() ); ?></h2>
			<?php if ( '' !== wp_strip_all_tags( $desc ) ) : ?>
				<div class="mj-body mj-story__body"><?php echo wp_kses_post( $desc ); ?></div>
			<?php endif; ?>
			<ol class="mj-story__steps">
				<?php foreach ( $steps as $i => $st ) : ?>
					<li><span class="mj-story__no" aria-hidden="true"><?php echo esc_html( sprintf( '%02d', $i + 1 ) ); ?></span><strong><?php echo esc_html( $st[0] ); ?></strong><span><?php echo esc_html( $st[1] ); ?></span></li>
				<?php endforeach; ?>
			</ol>
		</div>
	</div>
</section>
