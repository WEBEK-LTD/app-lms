<?php
/**
 * Post head: centred title, intro, byline and the cover image.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_id  = get_queried_object_id();
$yalla_cat = get_the_category( $yalla_id );
$yalla_au  = (int) get_post_field( 'post_author', $yalla_id );
?>
<div class="yl-wrap yl-phead yl-posthead">
	<?php yalla_theme_crumbs( $args['crumbs'] ); ?>
	<div class="yl-posthead-c">
		<p><span class="yl-chip is-panel"><?php echo wp_kses( yalla_theme_bidi_join( array_filter( array( $yalla_cat ? $yalla_cat[0]->name : '', sprintf( /* translators: %d: minutes */ __( '%d min read', 'yalla' ), yalla_theme_reading_time( $yalla_id ) ) ) ) ), array( 'bdi' => array() ) ); ?></span></p>
		<h1 class="yl-h1"<?php yalla_theme_e_lang_attr( get_the_title( $yalla_id ) ); ?>><?php echo esc_html( get_the_title( $yalla_id ) ); ?></h1>
		<?php if ( has_excerpt( $yalla_id ) ) : ?>
		<p class="yl-lead"<?php yalla_theme_e_lang_attr( get_the_excerpt( $yalla_id ) ); ?>><?php echo esc_html( get_the_excerpt( $yalla_id ) ); ?></p>
		<?php endif; ?>
		<p class="yl-byline">
			<span class="yl-av sm" aria-hidden="true"><?php echo esc_html( yalla_theme_initials( get_the_author_meta( 'display_name', $yalla_au ) ) ); ?></span>
			<span><?php echo esc_html( sprintf( /* translators: %s: author */ __( 'By %s', 'yalla' ), get_the_author_meta( 'display_name', $yalla_au ) ) ); ?></span>
			<span><?php yalla_theme_e_icon( 'calendar', 14 ); ?><time datetime="<?php echo esc_attr( get_the_date( 'c', $yalla_id ) ); ?>"><?php echo esc_html( get_the_date( '', $yalla_id ) ); ?></time></span>
		</p>
	</div>
	<?php if ( has_post_thumbnail( $yalla_id ) ) : ?>
	<figure class="yl-cover">
		<?php the_post_thumbnail( 'yalla-wide', array( 'loading' => 'eager' ) ); ?>
		<?php
		$yalla_capt = wp_get_attachment_caption( get_post_thumbnail_id( $yalla_id ) );
		if ( $yalla_capt ) :
			?>
		<figcaption><?php echo esc_html( $yalla_capt ); ?></figcaption>
		<?php endif; ?>
	</figure>
	<?php endif; ?>
</div>
