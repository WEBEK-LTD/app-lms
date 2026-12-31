<?php
/**
 * Fluent, front page: the top part.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_media = yalla_theme_hero_media();
$yalla_img   = $yalla_media && has_post_thumbnail( $yalla_media ) ? get_post_thumbnail_id( $yalla_media ) : ( $yalla_media && wp_attachment_is_image( $yalla_media ) ? $yalla_media : 0 );
$yalla_words = yalla_fl_rows( 'words' );
$yalla_n     = yalla_theme_numbers();
$yalla_rate  = (string) yalla_fl_opt( 'rating' );
$yalla_rtxt  = (string) yalla_fl_opt( 'rating_txt' );
if ( '' === $yalla_rate && $yalla_n['reviews'] ) {
	$yalla_rate = yalla_theme_num( $yalla_n['rating'], 1 );
	/* translators: %s: number of reviews */
	$yalla_rtxt = sprintf( _n( 'From %s review', 'From %s reviews', $yalla_n['reviews'], 'yalla' ), yalla_theme_num( $yalla_n['reviews'] ) );
}
$yalla_stats = yalla_fl_rows( 'stats', 2 );
$yalla_stats = $yalla_stats ? $yalla_stats : yalla_theme_hero_stats();
$yalla_pct   = max( 0, min( 100, (int) yalla_fl_opt( 'ring_pct' ) ) );
$yalla_chip  = (string) yalla_fl_opt( 'chip' );
$yalla_tag   = (string) yalla_fl_opt( 'chip_tag' );
?>
<section class="fl-hero">
	<div class="fl-wrap">
		<div class="fl-hero-g">
			<div class="fl-hero-l">
				<?php if ( $yalla_chip ) : ?>
				<p class="fl-chip fl-rv"><?php echo $yalla_tag ? '<b>' . esc_html( $yalla_tag ) . '</b>' : ''; ?><span><?php echo esc_html( $yalla_chip ); ?></span></p>
				<?php endif; ?>
				<h1 class="fl-rv d1">
					<?php echo yalla_fl_hi( yalla_fl_opt( 'title_a' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
					<?php if ( $yalla_words ) : ?>
					<span class="fl-rot" data-fl-rot>
						<?php foreach ( $yalla_words as $yalla_i => $yalla_w ) : ?>
						<span<?php echo $yalla_i ? ' aria-hidden="true"' : ' class="on"'; ?><?php echo yalla_fl_lang( $yalla_w[0] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- fixed attributes. ?>><?php echo esc_html( $yalla_w[0] ); ?></span>
						<?php endforeach; ?>
					</span>
					<?php endif; ?>
					<span class="fl-l2"><?php echo yalla_fl_hi( yalla_fl_opt( 'title_b' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></span>
				</h1>
				<p class="fl-lead fl-rv d2"><?php echo esc_html( yalla_fl_opt( 'lead' ) ); ?></p>
				<div class="fl-cta fl-rv d3">
					<?php
					echo yalla_fl_btn( yalla_fl_opt( 'btn1' ), yalla_fl_url( 'btn1_url', 'test' ) ) . yalla_fl_btn( yalla_fl_opt( 'btn2' ), yalla_fl_url( 'btn2_url', 'courses' ), 'line', '' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
					?>
				</div>
				<?php if ( $yalla_rate ) : ?>
				<div class="fl-proof fl-rv d4">
					<span class="fl-stars" aria-hidden="true"><?php echo str_repeat( yalla_fl_icon( 'star', 18 ), 5 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?></span>
					<p><strong><?php echo esc_html( $yalla_rate ); ?></strong> <small><?php echo esc_html( $yalla_rtxt ); ?></small></p>
				</div>
				<?php endif; ?>
			</div>
			<div class="fl-art fl-rv d2" data-fl-art>
				<div class="fl-bubble<?php echo $yalla_img ? '' : ' t0'; ?>">
					<?php
					if ( $yalla_img ) {
						echo wp_get_attachment_image(
							$yalla_img,
							'yalla-wide',
							false,
							array(
								'alt'           => '',
								'sizes'         => '(max-width: 760px) 700px, 1000px',
								'loading'       => 'eager',
								'fetchpriority' => 'high',
							)
						);
					} else {
						yalla_fl_e_icon( 'translate', 150 );
					}
					?>
				</div>
				<?php if ( yalla_fl_opt( 'ring' ) ) : ?>
				<div class="fl-float fl-f-level">
					<svg class="fl-ring" viewBox="0 0 48 48" aria-hidden="true"><circle class="bg" cx="24" cy="24" r="20"/><circle class="fg" cx="24" cy="24" r="20" style="--to:<?php echo (float) round( 126 - 1.26 * $yalla_pct, 1 ); ?>"/></svg>
					<p><b><bdi><?php echo esc_html( yalla_fl_opt( 'ring' ) ); ?></bdi></b><small><?php echo esc_html( yalla_fl_opt( 'ring_txt' ) ); ?></small></p>
				</div>
				<?php endif; ?>
				<?php if ( yalla_fl_opt( 'live' ) ) : ?>
				<div class="fl-float fl-f-live">
					<i class="fl-dot" aria-hidden="true"></i>
					<p><b><?php echo esc_html( yalla_fl_opt( 'live' ) ); ?></b><small><?php echo esc_html( yalla_fl_opt( 'live_txt' ) ); ?></small></p>
					<?php if ( yalla_fl_opt( 'live_seat' ) ) : ?>
					<span class="fl-seat"><?php echo esc_html( yalla_fl_opt( 'live_seat' ) ); ?></span>
					<?php endif; ?>
				</div>
				<?php endif; ?>
				<?php if ( yalla_fl_opt( 'word' ) ) : ?>
				<div class="fl-float fl-f-word" dir="ltr">
					<p class="fl-f-t"><b<?php echo yalla_fl_lang( yalla_fl_opt( 'word' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- fixed attributes. ?>><?php echo esc_html( yalla_fl_opt( 'word' ) ); ?></b><span><?php echo esc_html( yalla_fl_opt( 'word_say' ) ); ?></span></p>
					<p class="fl-f-x"><?php echo esc_html( yalla_fl_opt( 'word_txt' ) ); ?></p>
					<div class="fl-f-row">
						<button type="button" class="fl-play" data-fl-say="<?php echo esc_attr( yalla_fl_opt( 'word' ) ); ?>" data-fl-audio="<?php echo esc_url( yalla_fl_opt( 'word_audio' ) ); ?>" aria-label="<?php esc_attr_e( 'Hear the word', 'yalla' ); ?>"><?php yalla_fl_e_icon( 'play_arrow' ); ?></button>
						<span class="fl-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>
						<span class="fl-f-tag" dir="auto"><?php esc_html_e( 'Word of the day', 'yalla' ); ?></span>
					</div>
				</div>
				<?php endif; ?>
			</div>
		</div>
		<?php if ( $yalla_stats ) : ?>
		<dl class="fl-stats fl-rv">
			<?php foreach ( array_slice( $yalla_stats, 0, 4 ) as $yalla_s ) : ?>
			<div><dt><?php echo esc_html( $yalla_s[1] ); ?></dt><dd data-fl-count dir="ltr"><?php echo esc_html( $yalla_s[0] ); ?></dd></div>
			<?php endforeach; ?>
		</dl>
		<?php endif; ?>
	</div>
</section>
