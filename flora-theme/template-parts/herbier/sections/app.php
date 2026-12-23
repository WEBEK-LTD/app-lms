<?php
/**
 * Herbier: the app, as the Greenhouse shows it. A wall of the greenhouse in
 * frosted glass, the shop's flowers standing behind it as soft colour. A phone
 * walks along the wall and stops at each: through its screen that flower is
 * sharp, with its number, name and price.
 *
 * The blurred row and the sharp one inside the phone are the same row at the
 * same place; the phone moves one way and its row the other, so they always
 * line up. On phones the phone stays and the wall moves; a swipe turns it.
 *
 * Replaces template-parts/sections/app.php on this template, wherever the
 * registry's "app" section stands: the home, /app and the editors. Styled by
 * assets/css/herbier-app.css, walked by assets/js/herbier-app.js; without the
 * script the phone stands at the second flower.
 *
 * @package YallaFlora
 * @var array $args id, s, ctx, uid, def.
 */

defined( 'ABSPATH' ) || exit;

$edit  = ! empty( $args['ctx']['edit'] );
$state = function_exists( 'yf_app_state' ) ? yf_app_state( $edit ) : '';
if ( '' === $state || ! function_exists( 'yf_hb_title' ) ) {
	return;
}

$s     = $args['s'];
$uid   = $args['uid'];
$tag   = yf_app_heading_tag();
$name  = yf_app_name();
$proof = yf_app_proof( $s );
$perks = ! empty( $s['show_perks'] ) ? yf_app_perks() : array();
$shots = ! empty( $s['show_shots'] ) ? yf_app_shots() : array();
$qr    = ! empty( $s['show_qr'] ) ? yf_app_section_qr( array( 'class' => 'hb-app__qr-i', 'fg' => '#15201a', 'bg' => 'transparent' ), $edit ) : '';
$gifts = yf_app_gifts( 5 );
$n     = count( $gifts );
$at    = $n > 2 ? 1 : 0;
$nos   = array();
foreach ( function_exists( 'yf_hb_rows' ) ? yf_hb_rows() : array() as $r ) {
	$nos[ $r['id'] ] = array( yf_hb_no( $r['no'] ), $r['hx'] );
}
// The wall keeps its own light: the editors' background tones are Atelier's papers.
$cls = 'yf-section hb-app yf-app-is-' . $state . ( '' !== $qr ? ' has-qr' : '' ) . ( in_array( $s['space'] ?? '', array( 'compact', 'flush' ), true ) ? ' is-' . $s['space'] : '' );
?>
<section class="<?php echo esc_attr( $cls ); ?>" data-yf-section="app" aria-labelledby="<?php echo esc_attr( $uid ); ?>-h"<?php echo ! empty( $args['ctx']['el'] ) ? ' data-yf-el="' . esc_attr( $args['ctx']['el'] ) . '"' : ''; ?>>
	<?php echo yf_app_preview_note(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	<div class="hb-wrap hb-app__head">
		<div class="hb-app__t">
			<p class="hb-kick<?php echo (int) yf_opt( 'app.icon', 0 ) ? ' has-icon' : ''; ?>">
				<?php if ( (int) yf_opt( 'app.icon', 0 ) ) : ?>
					<?php echo wp_get_attachment_image( (int) yf_opt( 'app.icon', 0 ), 'thumbnail', false, array( 'class' => 'hb-app__icon', 'alt' => '', 'loading' => 'lazy' ) ); ?>
				<?php endif; ?>
				<span><?php echo esc_html( sprintf( /* translators: %s: the app's name */ __( 'The %s app', 'yalla-flora' ), $name ) ); ?></span>
			</p>
			<<?php echo tag_escape( $tag ); ?> class="<?php echo '' !== trim( (string) $s['title'] ) ? 'hb-h2' : 'hb-vh'; ?>" id="<?php echo esc_attr( $uid ); ?>-h"><?php echo '' !== trim( (string) $s['title'] ) ? yf_hb_title( $s['title'] ) : esc_html( $args['def']['title'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></<?php echo tag_escape( $tag ); ?>>
		</div>
		<div class="hb-app__side">
			<?php if ( '' !== trim( (string) $s['lead'] ) ) : ?>
				<p class="hb-lead"><?php echo esc_html( $s['lead'] ); ?></p>
			<?php endif; ?>
			<?php if ( '' !== $proof['rating'] || '' !== $proof['downloads'] ) : ?>
				<p class="hb-app__proof">
					<?php if ( '' !== $proof['rating'] ) : ?>
						<span><?php yf_e_icon( 'star', 16 ); ?><?php echo esc_html( $proof['rating'] ); ?></span>
					<?php endif; ?>
					<?php if ( '' !== $proof['downloads'] ) : ?>
						<span><?php echo esc_html( $proof['downloads'] ); ?></span>
					<?php endif; ?>
				</p>
			<?php endif; ?>
			<?php echo yf_app_store_buttons( array( 'class' => 'hb-app__stores', 'icon' => true ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		</div>
	</div>

	<div class="hb-app__wall" data-hb-app style="--m:<?php echo max( 1, (int) $n ); ?>;--x:<?php echo (int) $at; ?>">
		<div class="hb-app__house" aria-hidden="true"><i class="hb-app__sun"></i><i class="hb-app__bush hb-app__bush--1"></i><i class="hb-app__bush hb-app__bush--2"></i><i class="hb-app__bush hb-app__bush--3"></i></div>
		<ul class="hb-app__row" data-yf-app-hold>
			<?php foreach ( $gifts as $i => $gift ) : ?>
				<li class="hb-app__bay"><a href="<?php echo esc_url( $gift['url'] ); ?>" data-k="<?php echo (int) $i; ?>"><?php echo yf_app_gift_img( $gift, 'hb-app__fl' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?><span class="hb-vh"><?php echo esc_html( $gift['name'] . ( '' !== $gift['price'] ? yf_list_sep() . $gift['price'] : '' ) ); ?></span></a></li>
			<?php endforeach; ?>
		</ul>
		<div class="hb-app__glass" aria-hidden="true">
			<i class="hb-app__sheen"></i>
			<?php
			// Condensation: a few drops, some of them running down.
			foreach ( array( array( 6, 18, 9, 0 ), array( 13, 62, 6, 0 ), array( 21, 34, 12, 1 ), array( 29, 74, 7, 0 ), array( 37, 12, 8, 0 ), array( 44, 48, 11, 1 ), array( 52, 28, 6, 0 ), array( 58, 70, 9, 0 ), array( 66, 20, 12, 1 ), array( 73, 56, 7, 0 ), array( 81, 38, 9, 1 ), array( 90, 66, 6, 0 ), array( 95, 24, 10, 0 ) ) as $i => $drop ) {
				echo '<i class="hb-app__dew' . ( $drop[3] ? ' is-run' : '' ) . '" style="--l:' . (int) $drop[0] . '%;--t:' . (int) $drop[1] . '%;--s:' . (int) $drop[2] . 'px;--i:' . (int) $i . '"></i>';
			}
			?>
		</div>

		<div class="hb-app__ph" aria-hidden="true">
			<div class="hb-app__screen">
				<div class="hb-app__lens">
					<?php foreach ( $gifts as $i => $gift ) : ?>
						<span class="hb-app__bay<?php echo $i === $at ? ' is-on' : ''; ?>" style="--c:<?php echo esc_attr( sanitize_hex_color( $nos[ $gift['id'] ][1] ?? '' ) ? $nos[ $gift['id'] ][1] : '#ff4d2e' ); ?>"><b class="hb-app__no" style="--len:<?php echo max( 3, strlen( $nos[ $gift['id'] ][0] ?? '' ) ); ?>"><?php echo esc_html( $nos[ $gift['id'] ][0] ?? '' ); ?></b><?php echo yf_app_gift_img( $gift, 'hb-app__fl' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></span>
					<?php endforeach; ?>
				</div>
				<?php if ( $n ) : ?>
					<div class="hb-app__top"><b><?php echo esc_html( yf_app_shop_name() ); ?></b><span><?php yf_e_icon( 'bag', 17 ); ?></span></div>
				<?php else : ?>
					<div class="hb-app__none"><b><?php echo esc_html( yf_app_shop_name() ); ?></b></div>
				<?php endif; ?>
				<?php foreach ( $gifts as $i => $gift ) : ?>
					<div class="hb-app__card<?php echo $i === $at ? ' is-on' : ''; ?>">
						<?php if ( ! empty( $nos[ $gift['id'] ][0] ) ) : ?>
							<?php /* translators: %s: catalogue number */ ?>
							<small><?php echo esc_html( sprintf( __( 'No. %s', 'yalla-flora' ), $nos[ $gift['id'] ][0] ) ); ?></small>
						<?php endif; ?>
						<b><?php echo esc_html( $gift['name'] ); ?></b>
						<span><?php echo esc_html( $gift['price'] ); ?></span>
						<i><?php yf_e_icon( 'add', 20 ); ?></i>
					</div>
				<?php endforeach; ?>
			</div>
			<i class="hb-app__island"></i>
		</div>

		<?php if ( '' !== $qr ) : ?>
			<figure class="hb-app__qr">
				<?php echo $qr; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built and escaped by yf_app_qr_svg(). ?>
				<figcaption><?php esc_html_e( 'Scan with your phone’s camera', 'yalla-flora' ); ?><span dir="ltr"><?php echo esc_html( yf_app_short_url() ); ?></span></figcaption>
			</figure>
		<?php endif; ?>
		<?php echo $n > 1 ? yf_app_pause_button( 'hb-app__pause' ) : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	</div>

	<?php if ( $perks || $shots ) : ?>
		<div class="hb-wrap hb-app__more">
			<?php if ( $perks ) : ?>
				<ul class="hb-app__perks">
					<?php foreach ( $perks as $perk ) : ?>
						<li>
							<?php echo '' !== $perk['icon'] ? yf_icon( $perk['icon'], 24, 'hb-app__perk-i' ) : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
							<?php if ( '' !== $perk['title'] ) : ?>
								<h3><?php echo esc_html( $perk['title'] ); ?></h3>
							<?php endif; ?>
							<?php if ( '' !== $perk['text'] ) : ?>
								<p><?php echo esc_html( $perk['text'] ); ?></p>
							<?php endif; ?>
						</li>
					<?php endforeach; ?>
				</ul>
			<?php endif; ?>
			<?php if ( $shots ) : ?>
				<ul class="hb-app__shots" aria-label="<?php esc_attr_e( 'Screenshots', 'yalla-flora' ); ?>">
					<?php foreach ( $shots as $shot ) : ?>
						<li><?php echo wp_get_attachment_image( $shot, 'medium_large', false, array( 'loading' => 'lazy' ) ); ?></li>
					<?php endforeach; ?>
				</ul>
			<?php endif; ?>
		</div>
	<?php endif; ?>
</section>
