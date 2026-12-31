<?php
/**
 * Front page hero with numbers.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_a     = isset( $args ) ? (array) $args : array();
$yalla_v     = function ( $key ) use ( $yalla_a ) {
	return isset( $yalla_a[ $key ] ) ? (string) $yalla_a[ $key ] : yalla_theme_copy( 'hero_' . $key );
};
$yalla_noir  = 'noir' === yalla_theme_base_style();
$yalla_media = isset( $yalla_a['media'] ) ? (int) $yalla_a['media'] : 0;
$yalla_stats = ! isset( $yalla_a['stats'] ) || $yalla_a['stats'] ? yalla_theme_hero_stats() : array();
$yalla_b1    = ! empty( $yalla_a['btn1_url'] ) ? $yalla_a['btn1_url'] : get_theme_mod( 'yalla_hero_btn1_url', '' );
$yalla_b1    = $yalla_b1 ? $yalla_b1 : yalla_theme_courses_url();
$yalla_b2    = ! empty( $yalla_a['btn2_url'] ) ? $yalla_a['btn2_url'] : get_theme_mod( 'yalla_hero_btn2_url', '' );
$yalla_b2    = $yalla_b2 ? $yalla_b2 : yalla_theme_template_url( 'page-templates/free-lessons.php' );
$yalla_tag   = $yalla_v( 'chip_tag' );
$yalla_chip  = $yalla_v( 'chip' );
?>
<div class="yl-wrap yl-hero">
	<div class="yl-hero-g">
		<div class="yl-hero-main">
			<?php if ( $yalla_chip ) : ?>
			<p class="yl-chip is-panel yl-hero-chip"><?php echo $yalla_tag ? '<b>' . esc_html( $yalla_tag ) . '</b>' : ''; ?><span><?php echo esc_html( $yalla_chip ); ?></span></p>
			<?php endif; ?>
			<h1 class="yl-h1 yl-hero-title" dir="auto"><?php echo yalla_theme_accent( $yalla_v( 'title' ), 'yl-hi' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by yalla_theme_accent(). ?></h1>
			<p class="yl-lead" dir="auto"><?php echo esc_html( $yalla_v( 'lead' ) ); ?></p>
			<div class="yl-row yl-hero-btns">
				<?php
				if ( $yalla_b1 && $yalla_v( 'btn1' ) ) {
					echo yalla_theme_button( $yalla_v( 'btn1' ), $yalla_b1, $yalla_noir ? 'is-pri is-lg' : 'is-cta', $yalla_noir ? '' : 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
				}
				if ( $yalla_b2 && $yalla_v( 'btn2' ) ) {
					echo '<a class="yl-btn is-ghost' . ( $yalla_noir ? ' is-lg' : '' ) . '" href="' . esc_url( $yalla_b2 ) . '">' . ( $yalla_noir ? yalla_theme_icon( 'play', 16 ) : '' ) . esc_html( $yalla_v( 'btn2' ) ) . '</a>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- icon markup.
				}
				?>
			</div>
			<?php if ( $yalla_stats && ! $yalla_noir ) : ?>
			<dl class="yl-stats">
				<?php foreach ( $yalla_stats as $yalla_s ) : ?>
				<div><dt><?php echo esc_html( $yalla_s[1] ); ?></dt><dd><?php echo esc_html( $yalla_s[0] ); ?></dd></div>
				<?php endforeach; ?>
			</dl>
			<?php endif; ?>
		</div>
		<?php if ( ! $yalla_noir ) : ?>
		<div class="yl-hero-shot">
			<?php
			$yalla_img = $yalla_media && has_post_thumbnail( $yalla_media ) ? get_post_thumbnail_id( $yalla_media ) : ( $yalla_media && wp_attachment_is_image( $yalla_media ) ? $yalla_media : 0 );
			if ( $yalla_img ) {
				echo '<div class="yl-media">' . wp_get_attachment_image(
					$yalla_img,
					'yalla-portrait',
					false,
					array(
						'alt'           => '',
						'loading'       => 'eager',
						'fetchpriority' => 'high',
					)
				) . '</div>';
			} else {
				echo yalla_theme_tone_art( 't1' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
			}
			?>
			<div class="yl-float yl-float-a"><span class="yl-float-i"><?php yalla_theme_e_icon( 'monitor-play', 17 ); ?></span><div><b><?php esc_html_e( 'Online courses', 'yalla' ); ?></b><span><?php esc_html_e( 'Learn at your own pace', 'yalla' ); ?></span></div></div>
			<div class="yl-float yl-float-b"><span class="yl-float-i is-brand"><?php yalla_theme_e_icon( 'award', 17 ); ?></span><div><b><?php esc_html_e( 'Verified certificates', 'yalla' ); ?></b><span><?php esc_html_e( 'Anyone can check them', 'yalla' ); ?></span></div></div>
		</div>
		<?php endif; ?>
	</div>
	<?php if ( $yalla_stats && $yalla_noir ) : ?>
	<dl class="yl-stats is-tiles">
		<?php foreach ( $yalla_stats as $yalla_s ) : ?>
		<div class="yl-tile"><dt><?php echo esc_html( $yalla_s[1] ); ?></dt><dd><?php echo esc_html( $yalla_s[0] ); ?></dd></div>
		<?php endforeach; ?>
	</dl>
	<?php endif; ?>
</div>
