<?php
/**
 * Section: app download — heading, store buttons, the QR code of /app, the
 * perks and the phone screenshots. Plain semantic markup; templates restyle
 * it or replace it (template-parts/<template>/sections/app.php).
 *
 * @package YallaFlora
 * @var array $args id, s, ctx, uid, def.
 */

defined( 'ABSPATH' ) || exit;

if ( ! function_exists( 'yf_app_has_store' ) || ! yf_app_has_store() ) {
	if ( ! empty( $args['ctx']['edit'] ) ) {
		echo '<div class="yf-s-app-empty" role="note">' . esc_html__( 'The app section shows once an App Store, Google Play or AppGallery link is set in Flora Admin › App.', 'yalla-flora' ) . '</div>';
	}
	return;
}

$s      = $args['s'];
$name   = yf_app_name();
$icon   = (int) yf_opt( 'app.icon', 0 );
$perks  = ! empty( $s['show_perks'] ) ? yf_app_perks() : array();
$shots  = ! empty( $s['show_shots'] ) ? yf_app_shots() : array();
$rating = ! empty( $s['show_rating'] ) ? trim( (string) yf_opt_t( 'app.rating_text', '' ) ) : '';
$dls    = ! empty( $s['show_rating'] ) ? trim( (string) yf_opt_t( 'app.downloads_text', '' ) ) : '';
/* translators: %s: app name */
$qr = ! empty( $s['show_qr'] ) ? yf_app_qr_svg( yf_app_url(), array( 'label' => sprintf( __( 'QR code: scan it with your phone to get the %s app', 'yalla-flora' ), $name ), 'class' => 'yf-s-app__qr-svg' ) ) : '';

echo yf_sec_open( $args, 'yf-s-app' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
?>
<div class="yf-wrap yf-s-app__grid">
	<div class="yf-s-app__main">
		<p class="yf-s-app__name">
			<?php if ( $icon ) : ?>
				<?php echo wp_get_attachment_image( $icon, 'thumbnail', false, array( 'class' => 'yf-s-app__icon', 'alt' => '', 'loading' => 'lazy' ) ); ?>
			<?php endif; ?>
			<span><?php echo esc_html( $name ); ?></span>
		</p>
		<?php
		$heading = yf_sec_title( $s['title'], $args['uid'] . '-h', 'h2', 'yf-h2 yf-s-app__title' );
		echo '' !== $heading ? $heading : '<h2 id="' . esc_attr( $args['uid'] . '-h' ) . '" class="screen-reader-text">' . esc_html( $args['def']['title'] ) . '</h2>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		?>
		<?php if ( '' !== trim( (string) $s['lead'] ) ) : ?>
			<p class="yf-s-app__lead"><?php echo esc_html( $s['lead'] ); ?></p>
		<?php endif; ?>
		<?php if ( '' !== $rating || '' !== $dls ) : ?>
			<p class="yf-s-app__proof">
				<?php if ( '' !== $rating ) : ?>
					<span class="yf-s-app__rating"><?php yf_e_icon( 'star', 16 ); ?><?php echo esc_html( $rating ); ?></span>
				<?php endif; ?>
				<?php if ( '' !== $dls ) : ?>
					<span class="yf-s-app__downloads"><?php echo esc_html( $dls ); ?></span>
				<?php endif; ?>
			</p>
		<?php endif; ?>
		<?php echo yf_app_store_buttons( array( 'class' => 'yf-s-app__stores' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		<?php if ( '' !== $qr ) : ?>
			<figure class="yf-s-app__qr">
				<?php echo $qr; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built and escaped by yf_app_qr_svg(). ?>
				<figcaption><?php esc_html_e( 'Scan with your phone’s camera', 'yalla-flora' ); ?></figcaption>
			</figure>
		<?php endif; ?>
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
				<li><?php echo wp_get_attachment_image( $shot, 'medium_large', false, array( 'loading' => 'lazy', 'class' => 'yf-s-app__shot' ) ); ?></li>
			<?php endforeach; ?>
		</ul>
	<?php endif; ?>
</div>
</section>
