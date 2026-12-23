<?php
/**
 * Section: the app. The theme's own drawing of it (Atelier's), which any
 * template replaces with template-parts/<template>/sections/app.php.
 *
 * From your phone to our bench: a gift is ordered on the phone, its order
 * slip prints out of it, the slip lands on the bench and the gift stands
 * there, ready; then the next one. The gifts are the shop's best sellers,
 * the slip's blanks are the visitor's to fill. Scripted by
 * assets/js/app-section.js; without it the scene rests on one order.
 *
 * What shows follows yf_app_state(): open stores, coming stores, or a
 * manager's preview.
 *
 * @package YallaFlora
 * @var array $args id, s, ctx, uid, def.
 */

defined( 'ABSPATH' ) || exit;

$edit  = ! empty( $args['ctx']['edit'] );
$state = function_exists( 'yf_app_state' ) ? yf_app_state( $edit ) : '';
if ( '' === $state ) {
	return;
}

$s     = $args['s'];
$name  = yf_app_name();
$shop  = yf_app_shop_name();
$proof = yf_app_proof( $s );
$perks = ! empty( $s['show_perks'] ) ? yf_app_perks() : array();
$shots = ! empty( $s['show_shots'] ) ? yf_app_shots() : array();
$qr    = ! empty( $s['show_qr'] ) ? yf_app_section_qr( array( 'class' => 'yf-s-app__qr', 'bg' => 'none' ), $edit ) : '';
$gifts = yf_app_gifts( 4 );
$n     = count( $gifts );
// At rest the phone shows the second gift with its slip out, and the first stands on the bench.
$now  = $n > 1 ? 1 : 0;
$slip = static function ( $gift, $css_class ) use ( $shop ) {
	?>
	<div class="yf-s-app__slip <?php echo esc_attr( $css_class ); ?>">
		<div class="yf-s-app__paper">
			<p class="yf-s-app__slip-shop"><?php echo esc_html( $shop ); ?></p>
			<p class="yf-s-app__slip-meta"><span><?php esc_html_e( 'Your order', 'yalla-flora' ); ?></span><span><?php echo esc_html( wp_date( 'j M' ) ); ?></span></p>
			<?php if ( $gift ) : ?>
				<p class="yf-s-app__slip-gift"><b><?php echo esc_html( $gift['name'] ); ?></b><span><?php echo esc_html( $gift['price'] ); ?></span></p>
			<?php endif; ?>
			<p class="yf-s-app__slip-line"><span><?php esc_html_e( 'To', 'yalla-flora' ); ?></span><i></i></p>
			<p class="yf-s-app__slip-line"><span><?php esc_html_e( 'Card', 'yalla-flora' ); ?></span><i></i></p>
		</div>
	</div>
	<?php
};

echo yf_sec_open( $args, 'yf-s-app yf-app-is-' . $state ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
echo yf_app_preview_note(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
?>
<div class="yf-wrap yf-s-app__in">
	<div class="yf-s-app__copy">
		<p class="yf-eyebrow yf-s-app__name">
			<?php if ( (int) yf_opt( 'app.icon', 0 ) ) : ?>
				<?php echo wp_get_attachment_image( (int) yf_opt( 'app.icon', 0 ), 'thumbnail', false, array( 'class' => 'yf-s-app__icon', 'alt' => '', 'loading' => 'lazy' ) ); ?>
			<?php endif; ?>
			<span><?php echo esc_html( sprintf( /* translators: %s: the app's name */ __( 'The %s app', 'yalla-flora' ), $name ) ); ?></span>
		</p>
		<?php
		$tag     = yf_app_heading_tag();
		$heading = yf_sec_title( $s['title'], $args['uid'] . '-h', $tag, 'yf-h2 yf-s-app__title' );
		echo '' !== $heading ? $heading : '<' . $tag . ' id="' . esc_attr( $args['uid'] . '-h' ) . '" class="screen-reader-text">' . esc_html( $args['def']['title'] ) . '</' . $tag . '>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		?>
		<?php if ( '' !== trim( (string) $s['lead'] ) ) : ?>
			<p class="yf-lead yf-s-app__lead"><?php echo esc_html( $s['lead'] ); ?></p>
		<?php endif; ?>
		<?php if ( '' !== $proof['rating'] || '' !== $proof['downloads'] ) : ?>
			<p class="yf-s-app__proof">
				<?php if ( '' !== $proof['rating'] ) : ?>
					<span><?php yf_e_icon( 'star', 16 ); ?><?php echo esc_html( $proof['rating'] ); ?></span>
				<?php endif; ?>
				<?php if ( '' !== $proof['downloads'] ) : ?>
					<span><?php echo esc_html( $proof['downloads'] ); ?></span>
				<?php endif; ?>
			</p>
		<?php endif; ?>
		<?php echo yf_app_store_buttons( array( 'class' => 'yf-s-app__stores', 'icon' => true ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<?php if ( '' !== $qr ) : ?>
			<figure class="yf-s-app__ticket">
				<div class="yf-s-app__ticket-qr"><?php echo $qr; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built and escaped by yf_app_qr_svg(). ?></div>
				<figcaption><b><?php esc_html_e( 'Scan with your phone’s camera', 'yalla-flora' ); ?></b><small dir="ltr"><?php echo esc_html( yf_app_short_url() ); ?></small></figcaption>
			</figure>
		<?php endif; ?>
	</div>

	<div class="yf-s-app__stage" data-yf-app-bench>
		<div class="yf-s-app__scene" aria-hidden="true">
			<span class="yf-s-app__sheet yf-s-app__sheet--1"></span>
			<span class="yf-s-app__sheet yf-s-app__sheet--2"></span>
			<span class="yf-s-app__sprig"><?php echo function_exists( 'yf_sec_art' ) ? yf_sec_art( 'sprig' ) : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?></span>

			<?php // The gifts, ready on the bench. ?>
			<div class="yf-s-app__gifts">
				<?php foreach ( $gifts as $i => $gift ) : ?>
					<div class="yf-s-app__gift<?php echo 0 === $i ? ' is-on' : ''; ?>" data-yf-gift><?php echo yf_app_gift_img( $gift, 'yf-s-app__gift-i' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></div>
				<?php endforeach; ?>
				<?php if ( ! $gifts && function_exists( 'yf_sec_art' ) ) : ?>
					<div class="yf-s-app__gift is-on is-art"><?php echo yf_sec_art( 'peony' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?></div>
				<?php endif; ?>
			</div>

			<?php // The slips that have landed beside them. ?>
			<div class="yf-s-app__pile">
				<?php foreach ( $gifts ? $gifts : array( null ) as $i => $gift ) : ?>
					<?php $slip( $gift, 'yf-s-app__landed' . ( 0 === $i && $n > 1 ? ' is-on' : '' ) ); ?>
				<?php endforeach; ?>
			</div>

			<?php // The phone, and the slip printing out of it. ?>
			<div class="yf-s-app__ph">
				<div class="yf-s-app__slot">
					<?php foreach ( $gifts ? $gifts : array( null ) as $i => $gift ) : ?>
						<?php $slip( $gift, 'yf-s-app__print' . ( $i === $now ? ' is-out' : '' ) ); ?>
					<?php endforeach; ?>
				</div>
				<div class="yf-s-app__body">
					<div class="yf-s-app__screen">
						<div class="yf-s-app__bar"><b><?php echo esc_html( $shop ); ?></b><span class="yf-s-app__bag"><?php yf_e_icon( 'bag', 17 ); ?></span></div>
						<div class="yf-s-app__track" data-yf-track-app style="--i:<?php echo (int) $now; ?>">
							<?php foreach ( $gifts as $i => $gift ) : ?>
								<div class="yf-s-app__page">
									<div class="yf-s-app__photo"><?php echo wp_get_attachment_image( $gift['att'], 'medium_large', false, array( 'alt' => '', 'loading' => 'lazy' ) ); ?></div>
									<p class="yf-s-app__pn"><?php echo esc_html( $gift['name'] ); ?></p>
									<p class="yf-s-app__pp"><?php echo esc_html( $gift['price'] ); ?></p>
								</div>
							<?php endforeach; ?>
							<?php if ( ! $gifts ) : ?>
								<div class="yf-s-app__page is-blank"><div class="yf-s-app__photo"><?php echo function_exists( 'yf_sec_art' ) ? yf_sec_art( 'rose' ) : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?></div><i></i><i></i></div>
							<?php endif; ?>
						</div>
						<div class="yf-s-app__buy"><span><?php esc_html_e( 'Add to basket', 'yalla-flora' ); ?></span><?php yf_e_icon( 'check', 20 ); ?><i class="yf-s-app__tap"></i></div>
						<span class="yf-s-app__home"></span>
					</div>
					<span class="yf-s-app__island"></span>
				</div>
			</div>
		</div>
		<?php echo $n > 1 ? yf_app_pause_button( 'yf-s-app__pause' ) : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	</div>

	<?php if ( $perks ) : ?>
		<ul class="yf-s-app__perks">
			<?php foreach ( $perks as $perk ) : ?>
				<li class="yf-s-app__perk">
					<?php echo '' !== $perk['icon'] ? yf_icon( $perk['icon'], 24, 'yf-s-app__perk-i' ) : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
					<?php if ( '' !== $perk['title'] ) : ?>
						<h3 class="yf-s-app__perk-t"><?php echo esc_html( $perk['title'] ); ?></h3>
					<?php endif; ?>
					<?php if ( '' !== $perk['text'] ) : ?>
						<p class="yf-s-app__perk-p"><?php echo esc_html( $perk['text'] ); ?></p>
					<?php endif; ?>
				</li>
			<?php endforeach; ?>
		</ul>
	<?php endif; ?>
	<?php if ( $shots ) : ?>
		<ul class="yf-s-app__shots" aria-label="<?php esc_attr_e( 'Screenshots', 'yalla-flora' ); ?>">
			<?php foreach ( $shots as $shot ) : ?>
				<li><?php echo wp_get_attachment_image( $shot, 'medium_large', false, array( 'loading' => 'lazy' ) ); ?></li>
			<?php endforeach; ?>
		</ul>
	<?php endif; ?>
</div>
</section>
