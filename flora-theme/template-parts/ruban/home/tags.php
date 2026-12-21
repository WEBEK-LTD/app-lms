<?php
/**
 * Ruban: collections as gift tags (docs/RUBAN.md §6.10). Paper tags hang
 * from the page ribbon on two-strand strings (the engine's hangers,
 * data-rb-hang); on phones and without the ribbon a satin line and CSS
 * strings take its place.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$rb_tags = function_exists( 'yf_rb_tags' ) ? yf_rb_tags() : array();
if ( ! $rb_tags ) {
	return;
}
$rb_cols = count( yf_rb_collections() );
?>
<section class="rb-sec rb-tags" id="collections" aria-labelledby="rb-tags-t" data-rb-tags>
	<div class="rb-tags__in">
		<span class="rb-anchor rb-tags__a1" data-rb-anchor="main:20" aria-hidden="true"></span>
		<header class="rb-tags__hd">
			<p class="rb-kick rb-kick--c"><?php echo esc_html( sprintf( /* translators: %s: number of collections */ _n( '%s collection', '%s collections', $rb_cols, 'yalla-flora' ), yf_num( $rb_cols ) ) ); ?></p>
			<h2 class="rb-h2" id="rb-tags-t"><?php echo yf_rb_two_tone( __( 'Choose by {what’s inside}', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h2>
			<p class="rb-tags__lead"><?php esc_html_e( 'Tied on one ribbon. Tap a tag to open its collection.', 'yalla-flora' ); ?></p>
		</header>
		<div class="rb-tags__row">
			<span class="rb-tags__line" aria-hidden="true"></span>
			<span class="rb-anchor rb-tags__a2" data-rb-anchor="main:21" aria-hidden="true"></span>
			<span class="rb-anchor rb-tags__l1" data-rb-anchor="main:22" aria-hidden="true"></span>
			<span class="rb-anchor rb-tags__l2" data-rb-anchor="main:23" aria-hidden="true"></span>
			<span class="rb-anchor rb-tags__l3" data-rb-anchor="main:24" aria-hidden="true"></span>
			<span class="rb-anchor rb-tags__l4" data-rb-anchor="main:25" aria-hidden="true"></span>
			<span class="rb-anchor rb-tags__l5" data-rb-anchor="main:26" aria-hidden="true"></span>
			<span class="rb-anchor rb-tags__l6" data-rb-anchor="main:27" aria-hidden="true"></span>
			<ul class="rb-tags__list">
				<?php
				foreach ( $rb_tags as $rb_i => $rb_t ) :
					$rb_x    = $rb_t['product'] ? yf_rb_product_extra( $rb_t['product'] ) : array();
					$rb_tint = ! empty( $rb_x['tint'] ) ? '--t1:' . $rb_x['tint'][0] . ';--t2:' . $rb_x['tint'][1] . ';' : '';
					?>
					<li class="rb-tagw" style="<?php echo esc_attr( $rb_tint . '--i:' . $rb_i ); ?>">
						<a class="rb-tag" href="<?php echo esc_url( $rb_t['url'] ); ?>" data-rb-hang="main" data-rb-hole="0.5,0.09" data-rb-tag>
							<span class="rb-tag__sh" aria-hidden="true"></span>
							<span class="rb-tag__bd" aria-hidden="true"></span>
							<span class="rb-tag__hole" aria-hidden="true"></span>
							<span class="rb-tag__str" aria-hidden="true"></span>
							<span class="rb-tag__im" aria-hidden="true">
								<?php if ( ! empty( $rb_t['thumb'] ) ) : ?>
									<?php echo wp_get_attachment_image( (int) $rb_t['thumb'], 'woocommerce_thumbnail', false, array( 'class' => 'is-photo', 'alt' => '', 'loading' => 'lazy' ) ); ?>
								<?php elseif ( ! empty( $rb_x['cut']['url'] ) ) : ?>
									<img src="<?php echo esc_url( $rb_x['cut']['url'] ); ?>" alt="" loading="lazy" decoding="async"<?php echo ! empty( $rb_x['cut']['w'] ) ? ' width="' . (int) $rb_x['cut']['w'] . '" height="' . (int) $rb_x['cut']['h'] . '"' : ''; ?>>
								<?php elseif ( $rb_t['product'] && has_post_thumbnail( $rb_t['product'] ) ) : ?>
									<?php echo get_the_post_thumbnail( $rb_t['product'], 'woocommerce_thumbnail', array( 'class' => 'is-photo', 'alt' => '', 'loading' => 'lazy' ) ); ?>
								<?php endif; ?>
							</span>
							<b class="rb-tag__n"><?php echo esc_html( $rb_t['name'] ); ?></b>
							<small class="rb-tag__c"><?php echo esc_html( sprintf( /* translators: %s: number of gifts */ _n( '%s gift', '%s gifts', $rb_t['count'], 'yalla-flora' ), yf_num( $rb_t['count'] ) ) ); ?></small>
						</a>
					</li>
				<?php endforeach; ?>
			</ul>
		</div>
	</div>
</section>
