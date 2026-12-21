<?php
/**
 * Ruban, home: the hero (docs/RUBAN.md §6.2–6.5). The send sentence with
 * its trays, the result seal, and the stage with the hero product, its
 * satin band and bow, the petals, the typed card and the label.
 *
 * @package YallaFlora
 *
 * @var array $args state (yf_rb_state(), optional).
 */

defined( 'ABSPATH' ) || exit;

$rb_st   = isset( $args['state'] ) && is_array( $args['state'] ) ? $args['state'] : yf_rb_state();
$rb_res  = $rb_st['res'];
$rb_n    = (int) $rb_st['count'];
$rb_prod = (array) ( $rb_res['products'] ?? array() );
$rb_area = '' !== $rb_st['area'] ? $rb_st['area'] : $rb_st['city'];
$rb_dw   = '' !== $rb_st['date'] ? yf_rb_day_word( $rb_st['date'] ) : __( 'today', 'yalla-flora' );
$rb_open = ! empty( $rb_res['date']['open'] );
// The hero: the owner's choice, else flowers that can arrive for the answers (yf_rb_hero()).
$rb_hero = yf_rb_hero( $rb_st );
$rb_hx = $rb_hero ? yf_rb_product_extra( (int) $rb_hero['id'] ) : array();

// The card the stage types: the first suggested line for the moment.
$rb_line = '';
if ( '' !== $rb_st['intent']['occasion'] && function_exists( 'yf_send_suggestion_group' ) && function_exists( 'yf_delivery_suggestions' ) ) {
	$rb_g = yf_send_suggestion_group( $rb_st['intent']['occasion'] );
	$rb_s = yf_delivery_suggestions();
	if ( $rb_g >= 0 && ! empty( $rb_s[ $rb_g ]['messages'][0] ) ) {
		$rb_line = (string) $rb_s[ $rb_g ]['messages'][0];
	}
}
if ( '' === $rb_line && '' !== $rb_st['moment'] ) {
	$rb_line = $rb_st['moment'];
}

$rb_seal = sprintf( /* translators: 1: area, 2: day word */ __( 'Gifts can reach %1$s %2$s', 'yalla-flora' ), $rb_area, $rb_dw );
?>
<section class="rb-hero" id="send" aria-labelledby="rb-sent" data-yf-fx-hero>
	<span class="rb-glow rb-glow--a" aria-hidden="true"></span>
	<span class="rb-glow rb-glow--b" aria-hidden="true"></span>
	<div class="rb-hero__in">
		<div class="rb-hero__text">
			<p class="rb-kick rb-kick--live">
				<span class="rb-dot" aria-hidden="true"></span>
				<?php
				$rb_cut = $rb_st['cutoff'] && ! empty( $rb_st['on'] ) ? wp_date( 'H:i', (int) $rb_st['cutoff'] ) : ''; // No send search: no same-day promise.
				echo esc_html(
					implode(
						' · ',
						array_filter(
							array(
								__( 'Send flowers', 'yalla-flora' ),
								$rb_area,
								/* translators: %s: time ("15:00") */
								'' !== $rb_cut ? sprintf( __( 'same day until %s', 'yalla-flora' ), $rb_cut ) : '',
							)
						)
					)
				);
				?>
			</p>
			<?php if ( $rb_st['on'] ) : ?>
				<?php echo yf_rb_sentence_html(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
				<div class="rb-tray-home" data-rb-tray-home></div>
				<div class="rb-res">
					<div class="rb-seal" data-rb-seal>
						<svg viewBox="0 0 132 132" aria-hidden="true" focusable="false"><defs><path id="rb-seal-c" d="M66,66 m-56,0 a56,56 0 1,1 112,0 a56,56 0 1,1 -112,0"/></defs><text class="rb-seal__ring"><textPath href="#rb-seal-c" textLength="348" lengthAdjust="spacing" data-rb-seal-t><?php echo esc_html( mb_strtoupper( $rb_seal . ' · ' . $rb_seal . ' ·' ) ); ?></textPath></text></svg>
						<span class="rb-seal__n" aria-live="polite"><span class="rb-odo" data-rb-odo data-n="<?php echo esc_attr( (string) $rb_n ); ?>"><?php echo esc_html( yf_num( $rb_n ) ); ?></span><span class="screen-reader-text" data-rb-ignore> <?php echo esc_html( $rb_seal ); ?></span></span>
					</div>
					<a class="rb-btn rb-btn--ink rb-btn--mag" href="#today" data-rb-show-btn><span data-rb-show><?php echo esc_html( sprintf( /* translators: %s: number of gifts */ _n( 'Show me the %s gift', 'Show me the %s gifts', $rb_n, 'yalla-flora' ), yf_num( $rb_n ) ) ); ?></span><i><?php yf_e_icon( yf_rtl() ? 'arrow_back' : 'arrow_forward', 20 ); ?></i></a>
					<?php if ( yf_wc() && $rb_st['all'] ) : ?>
						<a class="rb-res__all" href="<?php echo esc_url( wc_get_page_permalink( 'shop' ) ); ?>"><?php echo esc_html( sprintf( /* translators: %s: number of products */ __( 'or browse all %s', 'yalla-flora' ), yf_num( (int) $rb_st['all'] ) ) ); ?></a>
					<?php endif; ?>
				</div>
				<p class="rb-fill"><?php yf_e_icon( 'edit_note', 20 ); ?><span><?php esc_html_e( 'Your answers fill in checkout for you:', 'yalla-flora' ); ?> <b><?php esc_html_e( 'recipient, area, time slot and the card.', 'yalla-flora' ); ?></b></span></p>
			<?php else : ?>
				<h1 class="rb-h1" id="rb-sent"><?php echo yf_rb_two_tone( __( 'Flowers, tied with a {ribbon}', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h1>
				<?php
				// Without the shop (WooCommerce off), the sentence still reads, as a picture of what the
				// visitor will be asked; the answers can't be searched, so it is inert, and the button
				// leads to the shop's own channel.
				$rb_wa = function_exists( 'yf_layout_whatsapp_url' ) ? yf_layout_whatsapp_url() : '';
				$rb_ct = get_page_by_path( 'contact' );
				?>
				<div class="rb-sentw is-static" inert><?php echo yf_rb_sentence_html( array( 'tag' => 'p', 'id' => 'rb-sent-static' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></div>
				<?php if ( '' !== $rb_wa ) : ?>
					<p class="rb-res"><a class="rb-btn rb-btn--ink" href="<?php echo esc_url( $rb_wa ); ?>" target="_blank" rel="noopener"><span><?php esc_html_e( 'Order on WhatsApp', 'yalla-flora' ); ?></span><i><?php yf_e_icon( yf_rtl() ? 'arrow_back' : 'arrow_forward', 20 ); ?></i></a></p>
				<?php elseif ( $rb_ct ) : ?>
					<p class="rb-res"><a class="rb-btn rb-btn--ink" href="<?php echo esc_url( get_permalink( $rb_ct ) ); ?>"><span><?php esc_html_e( 'Contact us', 'yalla-flora' ); ?></span><i><?php yf_e_icon( yf_rtl() ? 'arrow_back' : 'arrow_forward', 20 ); ?></i></a></p>
				<?php endif; ?>
			<?php endif; ?>
		</div>
		<?php if ( $rb_hero ) : ?>
			<div class="rb-stage" data-rb-stage>
				<span class="rb-anchor rb-anchor--gap" data-rb-anchor="main:2" aria-hidden="true"></span><span class="rb-anchor rb-anchor--gap2" data-rb-anchor="main:3" aria-hidden="true"></span><span class="rb-anchor rb-anchor--leafout" data-rb-anchor="main:4" aria-hidden="true"></span>
				<div class="rb-stage__leaf"<?php echo ! empty( $rb_hx['tint'] ) ? ' style="' . esc_attr( '--t1:' . $rb_hx['tint'][0] . ';--t2:' . $rb_hx['tint'][1] ) . '"' : ''; ?>></div>
				<a class="rb-stage__prod" href="<?php echo esc_url( (string) $rb_hero['url'] ); ?>" data-rb-stage-prod>
					<?php if ( ! empty( $rb_hx['cut']['big'] ) ) : ?>
						<img src="<?php echo esc_url( $rb_hx['cut']['big'] ); ?>" alt="<?php echo esc_attr( (string) $rb_hero['name'] ); ?>"<?php echo ! empty( $rb_hx['cut']['w'] ) ? ' width="' . (int) $rb_hx['cut']['w'] . '" height="' . (int) $rb_hx['cut']['h'] . '"' : ''; ?> fetchpriority="high" decoding="async">
					<?php elseif ( ! empty( $rb_hero['image']['url'] ) ) : ?>
						<img class="is-photo" src="<?php echo esc_url( $rb_hero['image']['url'] ); ?>" alt="<?php echo esc_attr( (string) $rb_hero['name'] ); ?>" fetchpriority="high">
					<?php endif; ?>
				</a>
				<span class="rb-band" aria-hidden="true"><svg viewBox="0 0 600 80" preserveAspectRatio="none" focusable="false"><defs><linearGradient id="rb-band-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC4A5"/><stop offset=".3" stop-color="#FF9466"/><stop offset=".65" stop-color="#EB6339"/><stop offset="1" stop-color="#FF9C72"/></linearGradient><linearGradient id="rb-band-s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".18" stop-color="#000" stop-opacity="0"/><stop offset=".82" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient></defs><path d="M0 4 Q300 34 600 4 L600 50 Q300 80 0 50Z" fill="url(#rb-band-g)"/><path d="M0 4 Q300 34 600 4 L600 50 Q300 80 0 50Z" fill="url(#rb-band-s)"/><path d="M0 8 Q300 38 600 8" stroke="#FFE3D4" stroke-width="2.5" fill="none" opacity=".7"/></svg><span class="rb-band__bow" data-rb-bow="210" data-rb-anchor="main:1" data-rb-at="0.5,0.5"></span></span>
				<?php for ( $rb_i = 1; $rb_i <= 5; $rb_i++ ) : ?>
					<span class="rb-petal rb-petal--<?php echo (int) $rb_i; ?>" aria-hidden="true" data-yf-fx-yield></span>
				<?php endfor; ?>
				<?php if ( '' !== $rb_st['intent']['name'] || '' !== $rb_line ) : ?>
					<div class="rb-gcard" data-rb-gcard aria-hidden="true">
						<p class="rb-gcard__to" data-rb-gcard-to><?php echo esc_html( '' !== $rb_st['intent']['name'] ? sprintf( /* translators: %s: first name */ __( 'A card for %s', 'yalla-flora' ), $rb_st['intent']['name'] ) : __( 'A card', 'yalla-flora' ) ); ?></p>
						<p class="rb-gcard__l" data-rb-type="<?php echo esc_attr( $rb_line ); ?>"><?php echo esc_html( $rb_line ); ?></p>
					</div>
				<?php endif; ?>
				<div class="rb-plab" data-rb-plab>
					<p class="rb-plab__t"><b><?php echo esc_html( (string) $rb_hero['name'] ); ?></b><span class="rb-plab__pr"><?php echo esc_html( (string) ( $rb_hx['price'] ?? '' ) ); ?><?php if ( ! empty( $rb_hx['old'] ) ) : ?> <s><?php echo esc_html( $rb_hx['old'] ); ?></s><?php endif; ?></span></p>
					<?php $rb_ha = yf_rb_arrival( $rb_hero['earliest'] ?? null ); $rb_hw = ! empty( $rb_ha['date'] ) ? yf_rb_when_text( $rb_ha['date'], $rb_ha['slot'] ?? null ) : ''; ?>
					<?php if ( '' !== $rb_hw ) : ?>
						<p class="rb-plab__m"><?php yf_e_icon( 'bolt', 17 ); ?><span><?php echo esc_html( sprintf( /* translators: %s: when ("Today 13–16") */ __( 'Arrives %s', 'yalla-flora' ), $rb_hw ) ); ?></span></p>
					<?php endif; ?>
				</div>
			</div>
		<?php endif; ?>
	</div>
</section>
