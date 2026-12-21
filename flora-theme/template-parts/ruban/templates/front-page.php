<?php
/**
 * Ruban: the home page (docs/RUBAN.md §6). Stage 1: the send sentence with
 * its trays, the result seal, the stage with the hero product, and what
 * can reach the recipient on the chosen day. Later stages add moments,
 * tags, the flash band, best sellers, the shop, reviews, the app and the
 * footer.
 *
 * Without JavaScript the sentence still shows the visitor's answers and the
 * page lists what can arrive; the script makes every blank live.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

get_header();

$rb_st   = yf_rb_state();
$rb_res  = $rb_st['res'];
$rb_n    = (int) $rb_st['count'];
$rb_prod = (array) ( $rb_res['products'] ?? array() );
$rb_area = '' !== $rb_st['area'] ? $rb_st['area'] : $rb_st['city'];
$rb_dw   = '' !== $rb_st['date'] ? yf_rb_day_word( $rb_st['date'] ) : __( 'today', 'yalla-flora' );
$rb_open = ! empty( $rb_res['date']['open'] );

// The hero: the owner's choice, else the first gift that can arrive (best seller first) with a cut-out.
$rb_hero = null;
$rb_hid  = (int) yf_opt( 'ruban.hero', 0 );
if ( $rb_hid ) {
	foreach ( $rb_prod as $p ) {
		if ( (int) $p['id'] === $rb_hid ) {
			$rb_hero = $p;
		}
	}
	if ( ! $rb_hero && yf_wc() && wc_get_product( $rb_hid ) ) {
		$rb_hero = array(
			'id'       => $rb_hid,
			'name'     => (string) ( function_exists( 'yf_tr_post' ) && yf_tr_post( $rb_hid, 'title' ) ? yf_tr_post( $rb_hid, 'title' ) : get_the_title( $rb_hid ) ),
			'url'      => (string) get_permalink( $rb_hid ),
			'earliest' => null,
		);
	}
}
if ( ! $rb_hero ) {
	foreach ( $rb_prod as $p ) {
		$x = yf_rb_product_extra( (int) $p['id'] );
		if ( ! empty( $x['cut'] ) ) {
			$rb_hero = $p;
			break;
		}
	}
}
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

// Title of the rail.
if ( ! $rb_open || ! $rb_n ) {
	/* translators: 1: area or city, 2: day word */
	$rb_title = sprintf( __( 'Nothing can reach %1$s {%2$s}', 'yalla-flora' ), $rb_area, $rb_dw );
} elseif ( '' !== $rb_st['intent']['name'] ) {
	/* translators: 1: number, 2: first name, 3: day word */
	$rb_title = sprintf( __( '%1$s can reach %2$s {%3$s}', 'yalla-flora' ), yf_num( $rb_n ), $rb_st['intent']['name'], $rb_dw );
} else {
	/* translators: 1: number, 2: day word, 3: area or city */
	$rb_title = sprintf( __( '%1$s can arrive {%2$s} in %3$s', 'yalla-flora' ), yf_num( $rb_n ), $rb_dw, $rb_area );
}
$rb_kick   = array_filter(
	array(
		/* translators: %s: day ("Today", "Tomorrow", "Tuesday 22 December") */
		$rb_open ? sprintf( __( 'Arrives %s', 'yalla-flora' ), yf_rb_day_in_text( (string) ( $rb_res['date']['date'] ?? '' ), (string) ( $rb_res['date']['label'] ?? '' ) ) ) : '',
		$rb_area,
		$rb_st['slot'] ? (string) $rb_st['slot']['label'] : '',
	)
);
$rb_seal = sprintf( /* translators: 1: area, 2: day word */ __( 'Gifts can reach %1$s %2$s', 'yalla-flora' ), $rb_area, $rb_dw );
?>
<div class="rb-home" data-rb-home data-rb-ribbon-root<?php echo yf_rb_runs_attr(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>>
	<section class="rb-hero" id="send" aria-labelledby="rb-sent" data-yf-fx-hero>
		<span class="rb-glow rb-glow--a" aria-hidden="true"></span>
		<span class="rb-glow rb-glow--b" aria-hidden="true"></span>
		<div class="rb-hero__in">
			<div class="rb-hero__text">
				<p class="rb-kick rb-kick--live">
					<span class="rb-dot" aria-hidden="true"></span>
					<?php
					$rb_cut = $rb_st['cutoff'] ? wp_date( 'H:i', (int) $rb_st['cutoff'] ) : '';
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
							<span class="rb-seal__n" aria-live="polite"><span class="rb-odo" data-rb-odo data-n="<?php echo esc_attr( (string) $rb_n ); ?>"><?php echo esc_html( yf_num( $rb_n ) ); ?></span><span class="screen-reader-text"> <?php echo esc_html( $rb_seal ); ?></span></span>
						</div>
						<a class="rb-btn rb-btn--ink rb-btn--mag" href="#today" data-rb-show-btn><span data-rb-show><?php echo esc_html( sprintf( /* translators: %s: number of gifts */ __( 'Show me the %s gifts', 'yalla-flora' ), yf_num( $rb_n ) ) ); ?></span><i><?php yf_e_icon( yf_rtl() ? 'arrow_back' : 'arrow_forward', 20 ); ?></i></a>
						<?php if ( yf_wc() && $rb_st['all'] ) : ?>
							<a class="rb-res__all" href="<?php echo esc_url( wc_get_page_permalink( 'shop' ) ); ?>"><?php echo esc_html( sprintf( /* translators: %s: number of products */ __( 'or browse all %s', 'yalla-flora' ), yf_num( (int) $rb_st['all'] ) ) ); ?></a>
						<?php endif; ?>
					</div>
					<p class="rb-fill"><?php yf_e_icon( 'edit_note', 20 ); ?><span><?php esc_html_e( 'Your answers fill in checkout for you:', 'yalla-flora' ); ?> <b><?php esc_html_e( 'recipient, area, time slot and the card.', 'yalla-flora' ); ?></b></span></p>
				<?php else : ?>
					<h1 class="rb-h1"><?php echo yf_rb_two_tone( __( 'Flowers, tied with a {ribbon}', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h1>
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
						<span class="rb-petal rb-petal--<?php echo (int) $rb_i; ?>" aria-hidden="true"></span>
					<?php endfor; ?>
					<?php if ( '' !== $rb_st['intent']['name'] || '' !== $rb_line ) : ?>
						<div class="rb-gcard" data-rb-gcard aria-hidden="true">
							<p class="rb-gcard__to" data-rb-gcard-to><?php echo esc_html( '' !== $rb_st['intent']['name'] ? sprintf( /* translators: %s: first name */ __( 'A card for %s', 'yalla-flora' ), $rb_st['intent']['name'] ) : __( 'A card', 'yalla-flora' ) ); ?></p>
							<p class="rb-gcard__l" data-rb-type="<?php echo esc_attr( $rb_line ); ?>"><?php echo esc_html( $rb_line ); ?></p>
						</div>
					<?php endif; ?>
					<div class="rb-plab" data-rb-plab>
						<p class="rb-plab__t"><b><?php echo esc_html( (string) $rb_hero['name'] ); ?></b><span class="rb-plab__pr"><?php echo esc_html( (string) ( $rb_hx['price'] ?? '' ) ); ?><?php if ( ! empty( $rb_hx['old'] ) ) : ?> <s><?php echo esc_html( $rb_hx['old'] ); ?></s><?php endif; ?></span></p>
						<?php $rb_hw = ! empty( $rb_hero['earliest']['date'] ) ? yf_rb_when_text( $rb_hero['earliest']['date'], $rb_hero['earliest']['slot'] ?? null ) : ''; ?>
						<?php if ( '' !== $rb_hw ) : ?>
							<p class="rb-plab__m"><?php yf_e_icon( 'bolt', 17 ); ?><span><?php echo esc_html( sprintf( /* translators: %s: when ("Today 13–16") */ __( 'Arrives %s', 'yalla-flora' ), $rb_hw ) ); ?></span></p>
						<?php endif; ?>
					</div>
				</div>
			<?php endif; ?>
		</div>
	</section>

	<?php if ( $rb_st['on'] ) : ?>
		<section class="rb-today" id="today" aria-labelledby="rb-today-t" data-rb-today>
			<div class="rb-sh">
				<div>
					<p class="rb-kick" data-rb-today-k><i aria-hidden="true"></i><span><?php echo esc_html( implode( ' · ', $rb_kick ) ); ?></span></p>
					<h2 class="rb-h2" id="rb-today-t" data-rb-today-t data-rb-anchor="main:6" data-rb-at="0,0.55" data-rb-dx="-44"><?php echo yf_rb_two_tone( $rb_title ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h2>
				</div>
				<div class="rb-cd">
					<div class="rb-cd__box" data-rb-cd<?php echo $rb_st['cutoff'] ? '' : ' hidden'; ?>><small><?php esc_html_e( 'Same-day orders close in', 'yalla-flora' ); ?></small><span class="rb-cd__n" data-rb-cd-n data-rb-cutoff="<?php echo (int) $rb_st['cutoff']; ?>"><bdi>00:00:00</bdi></span></div>
					<button type="button" class="rb-arr" data-rb-rail-prev aria-label="<?php esc_attr_e( 'Previous', 'yalla-flora' ); ?>"><?php yf_e_icon( yf_rtl() ? 'arrow_forward' : 'arrow_back', 22 ); ?></button>
					<button type="button" class="rb-arr rb-arr--ink" data-rb-rail-next aria-label="<?php esc_attr_e( 'Next', 'yalla-flora' ); ?>"><?php yf_e_icon( yf_rtl() ? 'arrow_back' : 'arrow_forward', 22 ); ?></button>
				</div>
			</div>
			<div class="rb-rail" data-rb-rail tabindex="0" aria-label="<?php esc_attr_e( 'Gifts that can arrive', 'yalla-flora' ); ?>">
				<?php foreach ( $rb_prod as $rb_k => $rb_p ) : ?>
					<?php echo yf_rb_card_html( $rb_p, array( 'lazy' => $rb_k > 4 ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
				<?php endforeach; ?>
			</div>
			<p class="rb-today__next" data-rb-next<?php echo empty( $rb_res['next_open'] ) ? ' hidden' : ''; ?>>
				<?php
				if ( ! empty( $rb_res['next_open'] ) ) {
					/* translators: %s: day */
					echo esc_html( sprintf( __( 'The next day we can deliver: %s.', 'yalla-flora' ), (string) $rb_res['next_open']['label'] ) );
				}
				?>
			</p>
			<span class="rb-anchor rb-anchor--gut1" data-rb-anchor="main:5" aria-hidden="true"></span><span class="rb-anchor rb-anchor--gut2" data-rb-anchor="main:7" aria-hidden="true"></span><span class="rb-anchor rb-anchor--gut3" data-rb-anchor="main:8" aria-hidden="true"></span>
		</section>
	<?php endif; ?>
</div>
<?php
get_footer();
