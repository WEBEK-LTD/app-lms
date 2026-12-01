<?php
/**
 * Journal head with the featured story.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_feat = (int) $args['featured'];
?>
<div class="yl-wrap yl-phead yl-bloghead">
	<div class="yl-bloghead-t">
		<p class="yl-eb is-hi"><?php echo esc_html( $args['eyebrow'] ); ?></p>
		<div class="yl-row yl-between yl-bloghead-r">
			<h1 class="yl-h1"<?php yalla_theme_e_lang_attr( $args['title'] ); ?>><?php echo yalla_theme_accent( $args['title'], 'yl-hi' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by yalla_theme_accent(). ?></h1>
			<?php if ( $args['lead'] ) : ?>
			<p class="yl-lead"<?php yalla_theme_e_lang_attr( $args['lead'] ); ?>><?php echo esc_html( $args['lead'] ); ?></p>
			<?php endif; ?>
		</div>
	</div>
	<?php
	if ( $yalla_feat ) :
		$yalla_cat = get_the_category( $yalla_feat );
		$yalla_au  = (int) get_post_field( 'post_author', $yalla_feat );
		?>
	<article class="yl-feature">
		<?php yalla_theme_media( $yalla_feat, 'yalla-wide', 'yl-feature-media', '<span class="yl-tag is-brand">' . esc_html__( 'Featured', 'yalla' ) . '</span>' ); ?>
		<div class="yl-feature-body">
			<?php if ( $yalla_cat ) : ?>
			<span class="yl-chip is-panel"><?php echo esc_html( $yalla_cat[0]->name . ' · ' . sprintf( /* translators: %d: minutes */ __( '%d min read', 'yalla' ), yalla_theme_reading_time( $yalla_feat ) ) ); ?></span>
			<?php endif; ?>
			<h2 class="yl-h2"<?php yalla_theme_e_lang_attr( get_the_title( $yalla_feat ) ); ?>><a href="<?php echo esc_url( get_permalink( $yalla_feat ) ); ?>"><?php echo esc_html( get_the_title( $yalla_feat ) ); ?></a></h2>
			<p class="yl-on-mut"><?php echo esc_html( wp_trim_words( get_the_excerpt( $yalla_feat ), 30 ) ); ?></p>
			<div class="yl-row yl-between">
				<span class="yl-row"><span class="yl-av" aria-hidden="true"><?php echo esc_html( yalla_theme_initials( get_the_author_meta( 'display_name', $yalla_au ) ) ); ?></span><span><b><?php echo esc_html( get_the_author_meta( 'display_name', $yalla_au ) ); ?></b><span class="yl-on-mut yl-sm"><?php echo esc_html( get_the_date( '', $yalla_feat ) ); ?></span></span></span>
				<?php echo yalla_theme_button( __( 'Read the article', 'yalla' ), get_permalink( $yalla_feat ), 'is-cta is-sm', 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
			</div>
		</div>
	</article>
	<?php endif; ?>
</div>
