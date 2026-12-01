<?php
/**
 * Noir catalogue hero: headline, search, numbers and a featured course.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_n    = yalla_theme_numbers();
$yalla_feat = ! empty( $args['featured'] ) ? yalla_theme_course( (int) $args['featured'] ) : null;
?>
<div class="yl-wrap yl-chero yl-cathero">
	<div class="yl-chero-g">
		<div class="yl-chero-main">
			<p class="yl-chero-tags"><b class="yl-brand-t"><?php echo esc_html( sprintf( /* translators: %s: number */ _n( '%s course', '%s courses', $yalla_n['courses'], 'yalla' ), yalla_theme_num( $yalla_n['courses'] ) ) ); ?></b>
			<?php
			if ( $yalla_n['instructors'] ) :
				?>
				<span><?php echo esc_html( sprintf( /* translators: %d: instructors */ _n( 'Taught by %d instructor', 'Taught by %d instructors', $yalla_n['instructors'], 'yalla' ), $yalla_n['instructors'] ) ); ?></span><?php endif; ?></p>
			<h1 class="yl-h1"<?php yalla_theme_e_lang_attr( $args['title'] ); ?>><?php echo esc_html( $args['title'] ); ?></h1>
			<p class="yl-lead"<?php yalla_theme_e_lang_attr( $args['lead'] ); ?>><?php echo esc_html( $args['lead'] ); ?></p>
			<?php echo $args['search']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- the theme's search form. ?>
			<dl class="yl-stats is-plain">
				<?php foreach ( array_slice( yalla_theme_hero_stats(), 0, 3 ) as $yalla_s ) : ?>
				<div><dt><?php echo esc_html( $yalla_s[1] ); ?></dt><dd><?php echo esc_html( $yalla_s[0] ); ?></dd></div>
				<?php endforeach; ?>
			</dl>
		</div>
		<?php if ( $yalla_feat ) : ?>
		<aside class="yl-feat yl-card" aria-label="<?php esc_attr_e( 'Featured course', 'yalla' ); ?>">
			<?php yalla_theme_media( $yalla_feat['id'], 'yalla-card', 'yl-feat-media' ); ?>
			<div class="yl-feat-body">
				<p class="yl-row yl-between"><span class="yl-tag is-brand"><?php esc_html_e( 'Featured', 'yalla' ); ?></span>
				<?php
				if ( $yalla_feat['cat'] ) :
					?>
					<span class="yl-mut yl-sm"><?php echo esc_html( $yalla_feat['cat'] ); ?></span><?php endif; ?></p>
				<h2 class="yl-h3"><a class="yl-stretch" href="<?php echo esc_url( $yalla_feat['url'] ); ?>"><?php echo esc_html( $yalla_feat['title'] ); ?></a></h2>
				<p class="yl-mut yl-sm"><?php echo wp_kses( yalla_theme_bidi_join( array_filter( array( $yalla_feat['instructor'], $yalla_feat['lessons'] ? sprintf( /* translators: %d: lessons */ _n( '%d lesson', '%d lessons', $yalla_feat['lessons'], 'yalla' ), $yalla_feat['lessons'] ) : '', yalla_theme_runtime( $yalla_feat['runtime'] ) ) ) ), array( 'bdi' => array() ) ); ?></p>
				<p class="yl-row yl-between yl-feat-ft"><b class="yl-bigprice"><?php echo esc_html( $yalla_feat['price_label'] ); ?></b><span class="yl-btn is-pri is-sm"><?php esc_html_e( 'View course', 'yalla' ); ?></span></p>
			</div>
		</aside>
		<?php endif; ?>
	</div>
</div>
