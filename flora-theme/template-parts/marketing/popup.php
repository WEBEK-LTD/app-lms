<?php
/**
 * A popup. marketing.js opens it on its trigger, keeps focus inside while it
 * is open (modal layouts), closes it with Esc, the × or the scrim, and
 * remembers how often it may show.
 *
 * Layouts: modal (centred card), side (panel from the inline end), editorial
 * (full screen, two halves), corner (small card) and bar (bottom bar); the
 * last two leave the page free. Without a photo the shop's own flowers stand
 * in it (popup-art.php). Styles and motion: assets/css/popups.css.
 *
 * @package YallaFlora
 *
 * @var array $args popup (normalised), preview (bool).
 */

defined( 'ABSPATH' ) || exit;

$yf_p       = $args['popup'];
$yf_preview = ! empty( $args['preview'] );
$yf_id      = 'yf-pop-' . sanitize_key( $yf_p['id'] );
$yf_type    = $yf_p['type'];
$yf_layout  = $yf_p['layout'];
$yf_modal   = yf_popup_is_modal( $yf_p );
$yf_kinds   = yf_popup_types();
$yf_eyebrow = yf_pick( $yf_p['eyebrow'] );
$yf_head    = yf_marketing_t( $yf_p['heading'], $yf_kinds[ $yf_type ][0] );
$yf_text    = yf_pick( $yf_p['text'] );
$yf_button  = yf_pick( $yf_p['button'] );
$yf_capture = yf_popup_captures( $yf_p );
$yf_cart    = 'exit_cart' === $yf_type ? yf_marketing_cart() : null;
if ( 'exit_cart' === $yf_type && ( ! $yf_cart || $yf_cart->is_empty() ) && ! $yf_preview ) {
	return;
}
$yf_img = $yf_p['image'] && ! in_array( $yf_type, array( 'sale', 'app', 'ad' ), true ) ? wp_get_attachment_image(
	$yf_p['image'],
	'large',
	false,
	array(
		'class'   => 'yf-mk-pop__img',
		'alt'     => '',
		'loading' => 'lazy',
	)
) : '';
$yf_art = '' === $yf_img ? yf_popup_art( $yf_p ) : '';
$yf_has = ( $yf_img ? ' has-media' : '' ) . ( '' !== $yf_art ? ' has-art' : '' );
?>
<div class="yf-mk-pop yf-mk-pop--<?php echo esc_attr( $yf_layout ); ?> yf-mk-pop--<?php echo esc_attr( str_replace( '_', '-', $yf_type ) ); ?><?php echo esc_attr( $yf_has ); ?>" id="<?php echo esc_attr( $yf_id ); ?>" data-yf-pop="<?php echo esc_attr( (string) wp_json_encode( yf_popup_config( $yf_p, $yf_preview ) ) ); ?>"<?php echo $yf_preview && 'coupon' === $yf_type ? ' data-yf-sample="' . esc_attr( yf_popup_sample_code( $yf_p ) ) . '"' : ''; ?> hidden>
	<?php if ( $yf_modal ) : ?>
		<div class="yf-mk-pop__scrim" data-yf-pop-close></div>
	<?php endif; ?>
	<div class="yf-mk-pop__box" role="dialog" aria-modal="<?php echo $yf_modal ? 'true' : 'false'; ?>" aria-labelledby="<?php echo esc_attr( $yf_id ); ?>-h" tabindex="-1">
		<?php if ( 'ad' === $yf_type ) : ?>
			<?php $yf_go = '' !== $yf_p['url'] ? $yf_p['url'] : ''; ?>
			<<?php echo $yf_go ? 'a href="' . esc_url( $yf_go ) . '" data-yf-pop-cta' : 'span'; ?> class="yf-mk-pop__ad">
				<picture>
					<?php $yf_src = $yf_p['image_m'] ? wp_get_attachment_image_src( $yf_p['image_m'], 'large' ) : false; ?>
					<?php if ( $yf_src ) : ?>
						<source media="(max-width:760px)" srcset="<?php echo esc_url( $yf_src[0] ); ?>" width="<?php echo (int) $yf_src[1]; ?>" height="<?php echo (int) $yf_src[2]; ?>">
					<?php endif; ?>
					<?php
					// Written by hand: WordPress's sizes="auto" would put the picture in a size containment and lose its own proportions.
					$yf_big = wp_get_attachment_image_src( $yf_p['image'], '1536x1536' );
					?>
					<?php if ( $yf_big ) : ?>
						<img src="<?php echo esc_url( $yf_big[0] ); ?>" width="<?php echo (int) $yf_big[1]; ?>" height="<?php echo (int) $yf_big[2]; ?>" alt="<?php echo esc_attr( trim( str_replace( array( '{', '}' ), '', $yf_head ) ) ); ?>" loading="lazy" decoding="async">
					<?php endif; ?>
				</picture>
			</<?php echo $yf_go ? 'a' : 'span'; ?>>
			<h2 class="yf-mk-sr" id="<?php echo esc_attr( $yf_id ); ?>-h"><?php echo esc_html( trim( str_replace( array( '{', '}' ), '', $yf_head ) ) ); ?></h2>
			<button class="yf-icon-btn yf-mk-pop__x" type="button" data-yf-pop-close aria-label="<?php esc_attr_e( 'Close', 'yalla-flora' ); ?>"><?php yf_e_icon( 'close', 20 ); ?></button>
	</div>
</div>
			<?php
			return;
		endif;
		?>
		<button class="yf-icon-btn yf-mk-pop__x" type="button" data-yf-pop-close aria-label="<?php esc_attr_e( 'Close', 'yalla-flora' ); ?>"><?php yf_e_icon( 'close', 20 ); ?></button>
		<?php if ( $yf_img || '' !== $yf_art ) : ?>
			<div class="yf-mk-pop__media"><?php echo '' !== $yf_art ? $yf_art : wp_kses_post( $yf_img ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built and escaped by yf_popup_art(). ?></div>
		<?php endif; ?>
		<div class="yf-mk-pop__body">
			<div class="yf-mk-pop__main" data-yf-pop-main>
				<?php if ( '' !== trim( $yf_eyebrow ) ) : ?>
					<p class="yf-eyebrow"><?php echo esc_html( $yf_eyebrow ); ?></p>
				<?php endif; ?>
				<h2 class="yf-mk-pop__h" id="<?php echo esc_attr( $yf_id ); ?>-h"><?php echo yf_accent( $yf_head ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- yf_accent escapes. ?></h2>
				<?php if ( '' !== trim( $yf_text ) ) : ?>
					<div class="yf-mk-pop__text"><?php echo wp_kses_post( wpautop( esc_html( $yf_text ) ) ); ?></div>
				<?php endif; ?>

				<?php if ( 'sale' === $yf_type ) : ?>
					<ul class="yf-mk-pop__picks" role="list">
						<?php foreach ( yf_popup_products( $yf_p ) as $yf_prod ) : ?>
							<li>
								<a class="yf-mk-pop__pick" href="<?php echo esc_url( $yf_prod->get_permalink() ); ?>" data-yf-pop-cta>
									<span class="yf-mk-pop__pick-img" aria-hidden="true"><?php echo wp_kses_post( yf_popup_flower_img( $yf_prod->get_id(), 'sm' ) ); ?></span>
									<span class="yf-mk-pop__pick-name"><?php echo esc_html( $yf_prod->get_name() ); ?></span>
									<span class="yf-price"><?php echo wp_kses_post( $yf_prod->get_price_html() ); ?></span>
								</a>
							</li>
						<?php endforeach; ?>
					</ul>
				<?php endif; ?>

				<?php if ( 'exit_cart' === $yf_type && $yf_cart && ! $yf_cart->is_empty() ) : ?>
					<div class="yf-mk-pop__basket">
						<ul class="yf-mk-pop__thumbs" role="list">
							<?php
							$yf_n = 0;
							foreach ( $yf_cart->get_cart() as $yf_item ) :
								if ( empty( $yf_item['data'] ) || ++$yf_n > 3 ) {
									continue;
								}
								?>
								<li><?php echo wp_kses_post( $yf_item['data']->get_image( 'thumbnail', array( 'alt' => $yf_item['data']->get_name() ) ) ); ?></li>
							<?php endforeach; ?>
						</ul>
						<p class="yf-mk-pop__basket-t">
							<?php
							$yf_count = (int) $yf_cart->get_cart_contents_count();
							/* translators: 1: number of items, 2: subtotal */
							echo wp_kses_post( sprintf( _n( '%1$s item waiting · %2$s', '%1$s items waiting · %2$s', $yf_count, 'yalla-flora' ), esc_html( yf_num( $yf_count ) ), $yf_cart->get_cart_subtotal() ) );
							?>
						</p>
					</div>
				<?php endif; ?>

				<?php if ( $yf_capture ) : ?>
					<?php
					$yf_mode    = 'newsletter' === $yf_type ? 'email' : $yf_p['capture'];
					$yf_consent = yf_popup_consent_text( $yf_p );
					?>
					<form class="yf-mk-pop__form" data-yf-lead novalidate>
						<?php if ( 'whatsapp' !== $yf_mode ) : ?>
							<div class="yf-field">
								<label class="yf-label" for="<?php echo esc_attr( $yf_id ); ?>-email"><?php esc_html_e( 'Email', 'yalla-flora' ); ?></label>
								<input class="yf-input" id="<?php echo esc_attr( $yf_id ); ?>-email" type="email" name="email" autocomplete="email" inputmode="email"<?php echo 'email' === $yf_mode ? ' required' : ''; ?> placeholder="<?php esc_attr_e( 'you@example.com', 'yalla-flora' ); ?>">
							</div>
						<?php endif; ?>
						<?php if ( 'either' === $yf_mode ) : ?>
							<p class="yf-mk-pop__or"><span><?php esc_html_e( 'or', 'yalla-flora' ); ?></span></p>
						<?php endif; ?>
						<?php if ( 'email' !== $yf_mode ) : ?>
							<div class="yf-field">
								<label class="yf-label" for="<?php echo esc_attr( $yf_id ); ?>-phone"><?php esc_html_e( 'WhatsApp number', 'yalla-flora' ); ?></label>
								<input class="yf-input" id="<?php echo esc_attr( $yf_id ); ?>-phone" type="tel" name="phone" autocomplete="tel" inputmode="tel" dir="ltr"<?php echo 'whatsapp' === $yf_mode ? ' required' : ''; ?> placeholder="+212 6 00 00 00 00">
							</div>
						<?php endif; ?>
						<div class="yf-mk-hp" aria-hidden="true"><label><?php esc_html_e( 'Website', 'yalla-flora' ); ?><input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
						<label class="yf-check yf-mk-pop__consent">
							<input type="checkbox" name="consent" value="1" required>
							<span><?php echo esc_html( $yf_consent ); ?></span>
						</label>
						<button class="yf-btn yf-btn--primary yf-btn--block" type="submit"><?php echo esc_html( '' !== trim( $yf_button ) ? $yf_button : ( 'coupon' === $yf_type ? __( 'Reveal my code', 'yalla-flora' ) : __( 'Keep me posted', 'yalla-flora' ) ) ); ?></button>
						<p class="yf-mk-pop__msg" role="status" aria-live="polite" data-yf-lead-msg></p>
					</form>
				<?php elseif ( 'exit_cart' === $yf_type ) : ?>
					<div class="yf-mk-pop__actions">
						<a class="yf-btn yf-btn--primary" href="<?php echo esc_url( function_exists( 'wc_get_checkout_url' ) ? wc_get_checkout_url() : home_url( '/' ) ); ?>" data-yf-pop-cta><?php echo esc_html( '' !== trim( $yf_button ) ? $yf_button : __( 'Finish my order', 'yalla-flora' ) ); ?></a>
						<a class="yf-btn yf-btn--link" href="<?php echo esc_url( function_exists( 'wc_get_cart_url' ) ? wc_get_cart_url() : home_url( '/' ) ); ?>" data-yf-pop-cta><?php esc_html_e( 'See my basket', 'yalla-flora' ); ?></a>
					</div>
				<?php elseif ( 'app' === $yf_type ) : ?>
					<div class="yf-mk-pop__actions yf-mk-pop__app">
						<?php if ( function_exists( 'yf_app_store_buttons' ) ) : ?>
							<?php echo yf_app_store_buttons( array( 'class' => 'yf-mk-pop__stores' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by yf_app_store_buttons(). ?>
						<?php endif; ?>
						<?php if ( function_exists( 'yf_app_qr_svg' ) && function_exists( 'yf_app_url' ) ) : ?>
							<span class="yf-mk-pop__qr" role="img" aria-label="<?php esc_attr_e( 'Scan with your phone’s camera', 'yalla-flora' ); ?>"><?php echo yf_app_qr_svg( yf_app_url() ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built and escaped by yf_app_qr_svg(). ?></span>
						<?php endif; ?>
					</div>
				<?php elseif ( '' !== trim( $yf_button ) && '' !== $yf_p['url'] ) : ?>
					<div class="yf-mk-pop__actions">
						<a class="yf-btn <?php echo 'bar' === $yf_layout ? 'yf-btn--primary yf-btn--sm' : 'yf-btn--primary'; ?>" href="<?php echo esc_url( $yf_p['url'] ); ?>" data-yf-pop-cta><?php echo esc_html( $yf_button ); ?></a>
					</div>
				<?php endif; ?>
			</div>

			<?php if ( $yf_capture ) : ?>
				<div class="yf-mk-pop__done" data-yf-pop-done hidden tabindex="-1">
					<p class="yf-eyebrow"><?php echo esc_html( $yf_kinds[ $yf_type ][0] ); ?></p>
					<h2 class="yf-mk-pop__h" data-yf-done-h><?php echo esc_html( yf_marketing_t( $yf_p['success'], 'coupon' === $yf_type ? __( 'Your code is ready', 'yalla-flora' ) : __( 'Thank you — you’re on the list', 'yalla-flora' ) ) ); ?></h2>
					<p class="yf-mk-pop__text" data-yf-done-t><?php echo esc_html( yf_marketing_t( $yf_p['success_text'], 'coupon' === $yf_type ? __( 'Copy it now and use it at checkout.', 'yalla-flora' ) : __( 'Expect a short letter when the peonies arrive.', 'yalla-flora' ) ) ); ?></p>
					<div class="yf-mk-ticket yf-mk-pop__code" data-yf-done-code hidden>
						<code data-yf-code></code>
						<button type="button" class="yf-btn yf-btn--dark yf-btn--sm" data-yf-copy=""><?php esc_html_e( 'Copy code', 'yalla-flora' ); ?></button>
					</div>
					<p class="yf-mk-sr" role="status" aria-live="polite" data-yf-copy-status></p>
				</div>
			<?php endif; ?>
		</div>
		<span class="yf-mk-pop__fx" aria-hidden="true"><i></i><i></i><i></i></span>
	</div>
</div>
