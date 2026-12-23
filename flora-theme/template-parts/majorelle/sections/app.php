<?php
/**
 * Majorelle: the app, as the Light Stage plays it. The phone is the stage: it
 * lies on the floor under the light, and the shop's real gifts stand up from
 * its screen like the pages of a pop-up book. Every few seconds they fold
 * flat, the screen scrolls, and the next ones rise.
 *
 * Replaces template-parts/sections/app.php on this template, wherever the
 * registry's "app" section stands: the home (inc/modules/majorelle/home.php),
 * /app and the editors. Styled by assets/majorelle/css/mj-app.css, moved by
 * assets/majorelle/js/mj-app.js; without the script the first gifts stand.
 *
 * @package YallaFlora
 * @var array $args id, s, ctx, uid, def.
 */

defined( 'ABSPATH' ) || exit;

$edit  = ! empty( $args['ctx']['edit'] );
$state = function_exists( 'yf_app_state' ) ? yf_app_state( $edit ) : '';
if ( '' === $state || ! function_exists( 'yf_mj_pdata' ) ) {
	return;
}

$s     = $args['s'];
$uid   = $args['uid'];
$tag   = yf_app_heading_tag();
$eye   = (string) ( yf_mj_home_section( 'app' )['eyebrow'] ?? '' );
$proof = yf_app_proof( $s );
$perks = ! empty( $s['show_perks'] ) ? yf_app_perks() : array();
$shots = ! empty( $s['show_shots'] ) ? yf_app_shots() : array();
$qr    = ! empty( $s['show_qr'] ) ? yf_app_section_qr( array( 'class' => 'mj-app__qr-i', 'fg' => '#1C1418', 'bg' => 'transparent' ), $edit ) : '';

// Two spreads of three; the first gift of each stands tallest, at the back.
$gifts = array();
foreach ( yf_app_gifts( 6 ) as $g ) {
	$d = yf_mj_pdata( $g['id'] );
	if ( $d ) {
		$d['cut'] = $g['cut'] ? $g['cut'] : null;
		$gifts[]  = $d;
	}
}
$spreads = array_chunk( $gifts, 3 );
if ( count( $spreads ) > 1 && count( $spreads[1] ) < 3 ) {
	$spreads = array( $spreads[0] );
}
$img = static function ( array $d, $css_class ) {
	if ( $d['cut'] ) {
		return '<img class="' . esc_attr( $css_class ) . '" src="' . esc_url( $d['cut']['url'] ) . '" width="' . (int) $d['cut']['w'] . '" height="' . (int) $d['cut']['h'] . '" alt="" loading="lazy" decoding="async">';
	}
	return (string) wp_get_attachment_image( $d['att'], 'yf-card', false, array( 'class' => $css_class . ' is-photo', 'alt' => '', 'loading' => 'lazy' ) );
};
$places = array( 'a', 'b', 'c' );

$args['s']['tone'] = ''; // The stage keeps its own light: the editors' background tones are Atelier's papers.
echo yf_sec_open( $args, 'mj-app yf-app-is-' . $state ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
?>
<div class="mj-app__light" aria-hidden="true"><i class="mj-app__glow"></i><i class="mj-app__beam"></i></div>
<?php echo yf_app_preview_note(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
<div class="mj-wrap mj-app__in">
	<div class="mj-app__copy">
		<?php if ( (int) yf_opt( 'app.icon', 0 ) ) : ?>
			<?php echo wp_get_attachment_image( (int) yf_opt( 'app.icon', 0 ), 'thumbnail', false, array( 'class' => 'mj-app__icon', 'alt' => '', 'loading' => 'lazy' ) ); ?>
		<?php endif; ?>
		<?php echo '' !== $eye ? yf_mj_eyebrow( $eye ) : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<?php if ( '' !== trim( (string) $s['title'] ) ) : ?>
			<<?php echo tag_escape( $tag ); ?> class="mj-h2 mj-app__title" id="<?php echo esc_attr( $uid ); ?>-h" data-mj-split><?php echo yf_mj_title( $s['title'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></<?php echo tag_escape( $tag ); ?>>
		<?php else : ?>
			<<?php echo tag_escape( $tag ); ?> class="mj-sr" id="<?php echo esc_attr( $uid ); ?>-h"><?php echo esc_html( $args['def']['title'] ); ?></<?php echo tag_escape( $tag ); ?>>
		<?php endif; ?>
		<?php if ( '' !== trim( (string) $s['lead'] ) ) : ?>
			<p class="mj-lead mj-app__lead"><?php echo esc_html( $s['lead'] ); ?></p>
		<?php endif; ?>
		<?php if ( '' !== $proof['rating'] || '' !== $proof['downloads'] ) : ?>
			<p class="mj-app__proof">
				<?php if ( '' !== $proof['rating'] ) : ?>
					<span><?php yf_e_icon( 'star', 16 ); ?><?php echo esc_html( $proof['rating'] ); ?></span>
				<?php endif; ?>
				<?php if ( '' !== $proof['downloads'] ) : ?>
					<span><?php echo esc_html( $proof['downloads'] ); ?></span>
				<?php endif; ?>
			</p>
		<?php endif; ?>
		<?php echo yf_app_store_buttons( array( 'class' => 'mj-app__stores', 'icon' => true ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<?php if ( '' !== $qr ) : ?>
			<figure class="mj-app__qr mj-glass">
				<?php echo $qr; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built and escaped by yf_app_qr_svg(). ?>
				<figcaption><b><?php esc_html_e( 'Scan with your phone’s camera', 'yalla-flora' ); ?></b><span class="mj-mono" dir="ltr"><?php echo esc_html( yf_app_short_url() ); ?></span></figcaption>
			</figure>
		<?php endif; ?>
	</div>

	<div class="mj-app__stage" data-mj-app>
		<div class="mj-app__petals" aria-hidden="true">
			<i class="mj-petal mj-petal--d1" style="--x:4%;--y:16%;--s:26px;--r:-24deg;--i:1"></i>
			<i class="mj-petal mj-petal--d2" style="--x:88%;--y:9%;--s:18px;--r:38deg;--i:3"></i>
			<i class="mj-petal mj-petal--d2" style="--x:15%;--y:82%;--s:15px;--r:72deg;--i:4"></i>
			<i class="mj-petal mj-petal--d3" style="--x:91%;--y:87%;--s:30px;--r:-52deg;--i:2"></i>
		</div>
		<div class="mj-app__scene" data-yf-app-hold>
			<div class="mj-app__world">
				<i class="mj-app__cast" aria-hidden="true"></i>
				<div class="mj-app__float">
					<?php for ( $k = 6; $k > 0; $k-- ) : ?>
						<i class="mj-app__slab" style="--k:<?php echo (int) $k; ?>" aria-hidden="true"></i>
					<?php endfor; ?>
					<div class="mj-app__face" aria-hidden="true">
						<div class="mj-app__screen">
							<div class="mj-app__track">
								<?php foreach ( $spreads ? $spreads : array( array() ) as $i => $set ) : ?>
									<?php $word = $set ? yf_mj_giant_word( $set[0] ) : __( 'Flowers', 'yalla-flora' ); ?>
									<div class="mj-app__page" style="--p:<?php echo (int) $i; ?>">
										<p class="mj-app__word" style="--n:<?php echo max( 4, (int) mb_strlen( $word ) ); ?>"><span><?php echo esc_html( $word ); ?></span></p>
										<?php foreach ( $places as $k => $pl ) : ?>
											<?php $d = $set[ $k ] ?? null; ?>
											<div class="mj-app__tile mj-app__tile--<?php echo esc_attr( $pl ); ?>"<?php echo $d ? ' style="' . esc_attr( yf_mj_tint( $d['rgb'] ) ) . '"' : ''; ?>>
												<?php if ( $d ) : ?>
													<?php echo $img( $d, 'mj-app__shade' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
													<?php echo $img( $d, 'mj-app__flat' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
												<?php endif; ?>
											</div>
										<?php endforeach; ?>
									</div>
								<?php endforeach; ?>
							</div>
							<div class="mj-app__top"><?php echo yf_mj_wordmark( 'app' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?><span><?php yf_e_icon( 'bag', 20 ); ?></span></div>
							<div class="mj-app__tabs"><?php yf_e_icon( 'home', 20 ); ?><?php yf_e_icon( 'search', 20 ); ?><?php yf_e_icon( 'heart', 20 ); ?><?php yf_e_icon( 'user', 20 ); ?></div>
							<i class="mj-app__sheen"></i>
						</div>
						<i class="mj-app__island"></i>
					</div>
					<?php foreach ( $spreads as $i => $set ) : ?>
						<?php foreach ( $set as $k => $d ) : ?>
							<a class="mj-app__stand mj-app__stand--<?php echo esc_attr( $places[ $k ] ); ?><?php echo 0 === $i ? ' is-up' : ''; ?>" href="<?php echo esc_url( $d['link'] ); ?>" data-s="<?php echo (int) $i; ?>">
								<span class="mj-app__fold">
									<?php echo $img( $d, 'mj-app__img' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
									<span class="mj-app__tag">
										<?php if ( '' !== $d['no'] ) : ?>
											<?php /* translators: %s: catalogue number */ ?>
											<small><?php echo esc_html( sprintf( __( 'No. %s', 'yalla-flora' ), $d['no'] ) ); ?></small>
										<?php endif; ?>
										<b><?php echo esc_html( $d['name'] ); ?></b>
										<em><?php echo esc_html( $d['price'] ); ?></em>
									</span>
								</span>
							</a>
						<?php endforeach; ?>
					<?php endforeach; ?>
				</div>
			</div>
		</div>
		<?php if ( count( $spreads ) > 1 ) : ?>
			<div class="mj-app__ctl">
				<?php echo yf_app_pause_button( 'mj-app__pause' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
				<button type="button" class="mj-app__next" data-mj-app-next aria-label="<?php esc_attr_e( 'Next', 'yalla-flora' ); ?>"><?php yf_e_icon( yf_rtl() ? 'arrow_back' : 'arrow_forward', 18 ); ?></button>
			</div>
		<?php endif; ?>
	</div>

	<?php if ( $perks ) : ?>
		<ul class="mj-app__perks">
			<?php foreach ( $perks as $perk ) : ?>
				<li class="mj-glass">
					<?php echo '' !== $perk['icon'] ? yf_icon( $perk['icon'], 22, 'mj-app__perk-i' ) : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
					<div>
						<?php if ( '' !== $perk['title'] ) : ?>
							<h3><?php echo esc_html( $perk['title'] ); ?></h3>
						<?php endif; ?>
						<?php if ( '' !== $perk['text'] ) : ?>
							<p><?php echo esc_html( $perk['text'] ); ?></p>
						<?php endif; ?>
					</div>
				</li>
			<?php endforeach; ?>
		</ul>
	<?php endif; ?>
	<?php if ( $shots ) : ?>
		<ul class="mj-app__shots" aria-label="<?php esc_attr_e( 'Screenshots', 'yalla-flora' ); ?>">
			<?php foreach ( $shots as $shot ) : ?>
				<li><?php echo wp_get_attachment_image( $shot, 'medium_large', false, array( 'loading' => 'lazy' ) ); ?></li>
			<?php endforeach; ?>
		</ul>
	<?php endif; ?>
</div>
</section>
