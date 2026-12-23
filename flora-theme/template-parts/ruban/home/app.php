<?php
/**
 * Ruban home: the app (docs/RUBAN.md §6.18–6.19). A light panel with the
 * owner's heading, lead and perks, the store buttons (or the coming stores),
 * the QR for the /app smart link on computers, and a phone showing the
 * sentence with the visitor's answers, wrapped in ribbon and tied with a bow.
 * With nothing set only the shop's managers see it, under a note that says so.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

if ( ! function_exists( 'yf_rb_app_on' ) || ! yf_rb_app_on() ) {
	return;
}
$rb_a    = yf_rb_app_data();
$rb_tag  = yf_app_heading_tag();
$rb_st   = isset( $args['state'] ) && is_array( $args['state'] ) ? $args['state'] : yf_rb_state();
$rb_hero = yf_rb_hero( $rb_st );
$rb_hx   = $rb_hero ? yf_rb_product_extra( (int) $rb_hero['id'] ) : array();
$rb_chip = yf_rb_chip_words( $rb_st );
$rb_n    = (int) $rb_st['count'];
$rb_logo = trim( (string) yf_opt_t( 'general.shop_name', get_bloginfo( 'name' ) ) );
$rb_logo = '' !== $rb_logo ? $rb_logo : (string) get_bloginfo( 'name' );
$rb_lw   = preg_split( '/\s+/u', $rb_logo );
$rb_ll   = count( $rb_lw ) > 1 ? array_pop( $rb_lw ) : '';
$rb_tint = ! empty( $rb_hx['tint'] ) ? '--t1:' . $rb_hx['tint'][0] . ';--t2:' . $rb_hx['tint'][1] . ';' : '';
?>
<section class="rb-sec rb-app" id="app" aria-labelledby="app-t" data-rb-app>
	<div class="rb-app__bg" aria-hidden="true"></div>
	<span class="rb-anchor rb-app-a rb-app-a--1" data-rb-anchor="app:1" aria-hidden="true"></span>
	<span class="rb-anchor rb-app-a rb-app-a--2" data-rb-anchor="app:2" aria-hidden="true"></span>
	<span class="rb-anchor rb-app-a rb-app-a--3" data-rb-anchor="app:3" aria-hidden="true"></span>
	<span class="rb-anchor rb-app-end" data-rb-anchor="app:4" data-rb-at="0.5,1" aria-hidden="true"></span>
	<?php echo yf_app_preview_note(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	<div class="rb-app__in">
		<div class="rb-app__text<?php echo '' === $rb_a['lead'] && ! $rb_a['perks'] ? ' rb-app__text--bare' : ''; ?>">
			<p class="rb-kick"><i aria-hidden="true"></i><span><?php echo esc_html( sprintf( /* translators: %s: the app's name */ __( 'The %s app', 'yalla-flora' ), $rb_a['name'] ) ); ?></span></p>
			<<?php echo tag_escape( $rb_tag ); ?> class="rb-h2 rb-app__t" id="app-t"><?php echo yf_rb_two_tone( $rb_a['title'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></<?php echo tag_escape( $rb_tag ); ?>>
			<?php if ( '' !== $rb_a['lead'] ) : ?>
				<p class="rb-app__lead"><?php echo esc_html( $rb_a['lead'] ); ?></p>
			<?php endif; ?>
			<?php if ( $rb_a['perks'] ) : ?>
				<ul class="rb-app__perks">
					<?php foreach ( $rb_a['perks'] as $rb_p ) : ?>
						<?php $rb_ic = '' !== $rb_p['icon'] ? yf_icon( $rb_p['icon'], 21 ) : ''; ?>
						<li>
							<span class="rb-app__pi" aria-hidden="true"><?php echo '' !== $rb_ic ? $rb_ic : yf_icon( 'check', 21 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?></span>
							<span><?php if ( '' !== $rb_p['title'] ) : ?><b><?php echo esc_html( $rb_p['title'] ); ?></b><?php endif; ?><?php if ( '' !== $rb_p['text'] ) : ?> <small><?php echo esc_html( $rb_p['text'] ); ?></small><?php endif; ?></span>
						</li>
					<?php endforeach; ?>
				</ul>
			<?php endif; ?>
			<?php if ( '' !== $rb_a['rating'] || '' !== $rb_a['downloads'] ) : ?>
				<p class="rb-app__proof">
					<?php if ( '' !== $rb_a['rating'] ) : ?>
						<span><?php yf_e_icon( 'star', 17 ); ?><?php echo esc_html( $rb_a['rating'] ); ?></span>
					<?php endif; ?>
					<?php if ( '' !== $rb_a['downloads'] ) : ?>
						<span><?php echo esc_html( $rb_a['downloads'] ); ?></span>
					<?php endif; ?>
				</p>
			<?php endif; ?>
			<div class="rb-app__stores"><?php echo yf_app_store_buttons( array( 'class' => 'rb-app__sl' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></div>
		</div>
		<div class="rb-app__stage">
			<div class="rb-app__phw" data-rb-ribbon-root data-rb-runs="<?php echo esc_attr( wp_json_encode( array( 'phone' => array( 'layer' => 'front', 'width' => 44, 'notch' => 'both', 'rate' => 0.00105 ) ) ) ); ?>">
				<span class="rb-anchor rb-ph-a rb-ph-a--1" data-rb-anchor="phone:1" aria-hidden="true"></span>
				<span class="rb-anchor rb-ph-a rb-ph-a--2" data-rb-anchor="phone:2" aria-hidden="true"></span>
				<span class="rb-anchor rb-ph-a rb-ph-a--3" data-rb-anchor="phone:3" aria-hidden="true"></span>
				<span class="rb-anchor rb-ph-a rb-ph-a--4" data-rb-anchor="phone:4" aria-hidden="true"></span>
				<div class="rb-ph" aria-hidden="true" data-rb-ignore>
					<div class="rb-ph__sc">
						<span class="rb-ph__isl"></span>
						<div class="rb-ph__top"><span class="rb-ph__lg"><?php echo esc_html( implode( ' ', $rb_lw ) ); ?><?php if ( '' !== $rb_ll ) : ?> <i><?php echo esc_html( $rb_ll ); ?></i><?php endif; ?></span><?php yf_e_icon( 'menu', 20 ); ?></div>
						<p class="rb-ph__sent" data-rb-ph-sent>
							<?php foreach ( yf_rb_app_sentence( $rb_st ) as $rb_l ) : ?>
								<span class="rb-ph__l"><?php echo '' !== $rb_l['before'] ? esc_html( $rb_l['before'] ) . ' ' : ''; ?><span class="rb-ph__ans<?php echo $rb_l['empty'] ? ' is-empty' : ''; ?>" data-rb-ph="<?php echo esc_attr( $rb_l['key'] ); ?>"><?php echo esc_html( $rb_l['value'] ); ?></span><?php echo esc_html( $rb_l['after'] ); ?></span>
							<?php endforeach; ?>
						</p>
						<?php if ( ! empty( $rb_hx['cut']['url'] ) ) : ?>
							<div class="rb-ph__leaf" style="<?php echo esc_attr( $rb_tint ); ?>"><img src="<?php echo esc_url( $rb_hx['cut']['url'] ); ?>" alt="" loading="lazy" decoding="async"<?php echo ! empty( $rb_hx['cut']['w'] ) ? ' width="' . (int) $rb_hx['cut']['w'] . '" height="' . (int) $rb_hx['cut']['h'] . '"' : ''; ?>></div>
						<?php endif; ?>
						<div class="rb-ph__bar">
							<span><small data-rb-ph-who><?php echo esc_html( '' !== $rb_chip['name'] ? sprintf( /* translators: %s: first name */ __( 'For %s', 'yalla-flora' ), $rb_chip['name'] ) . ' ' . $rb_chip['rest'] : __( 'Who are the flowers for?', 'yalla-flora' ) ); ?></small><?php if ( ! empty( $rb_st['on'] ) ) : ?><b data-rb-ph-n><?php echo esc_html( sprintf( /* translators: %s: number of gifts */ _n( '%s gift can make it', '%s gifts can make it', $rb_n, 'yalla-flora' ), yf_num( $rb_n ) ) ); ?></b><?php endif; ?></span>
							<i><?php yf_e_icon( yf_rtl() ? 'arrow_back' : 'arrow_forward', 18 ); ?></i>
						</div>
					</div>
				</div>
				<span class="rb-ph__bow" data-rb-bow="120" data-rb-rotate="-10" data-rb-after="phone" aria-hidden="true"></span>
				<?php if ( '' !== $rb_a['note'] ) : ?>
					<div class="rb-ph__note" aria-hidden="true" data-rb-ignore>
						<span class="rb-ph__ap"><?php yf_e_icon( 'local_florist', 20 ); ?></span>
						<span><b><?php echo esc_html( sprintf( /* translators: %s: the app's name, in a phone notification ("Kech Flora · now") */ __( '%s · now', 'yalla-flora' ), $rb_a['name'] ) ); ?></b><small><?php echo esc_html( $rb_a['note'] ); ?></small></span>
					</div>
				<?php endif; ?>
			</div>
			<?php if ( '' !== $rb_a['qr'] ) : ?>
				<div class="rb-qr">
					<?php echo $rb_a['qr']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- the module's own SVG, escaped inside. ?>
					<b><?php esc_html_e( 'Scan with your camera', 'yalla-flora' ); ?></b>
					<small dir="ltr"><?php echo esc_html( $rb_a['short'] ); ?></small>
				</div>
			<?php endif; ?>
		</div>
		<?php if ( $rb_a['shots'] ) : ?>
			<ul class="rb-app__shots" aria-label="<?php esc_attr_e( 'Screenshots', 'yalla-flora' ); ?>">
				<?php foreach ( $rb_a['shots'] as $rb_shot ) : ?>
					<li><?php echo wp_get_attachment_image( $rb_shot, 'medium_large', false, array( 'loading' => 'lazy' ) ); ?></li>
				<?php endforeach; ?>
			</ul>
		<?php endif; ?>
	</div>
</section>
