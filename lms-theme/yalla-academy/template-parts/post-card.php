<?php
/**
 * Article card.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_ac_p   = isset( $args['post'] ) ? get_post( $args['post'] ) : get_post();
$yalla_ac_cat = yalla_ac_primary_category( $yalla_ac_p->ID );
?>
<article class="yac-card yac-pcard">
	<a class="yac-pcard__media" href="<?php echo esc_url( get_permalink( $yalla_ac_p ) ); ?>" tabindex="-1" aria-hidden="true">
		<?php
		if ( has_post_thumbnail( $yalla_ac_p ) ) {
			echo get_the_post_thumbnail( $yalla_ac_p, 'yac-card', array( 'loading' => 'lazy' ) );
		} else {
			yalla_ac_placeholder();
		}
		if ( $yalla_ac_cat ) {
			echo '<span class="yac-tag yac-tag--white">' . esc_html( $yalla_ac_cat->name ) . '</span>';
		}
		?>
	</a>
	<div class="yac-pcard__body">
		<p class="yac-pcard__meta"><time datetime="<?php echo esc_attr( get_the_date( 'c', $yalla_ac_p ) ); ?>"><?php echo esc_html( get_the_date( '', $yalla_ac_p ) ); ?></time> · <?php echo esc_html( sprintf( /* translators: %d: minutes */ __( '%d min read', 'yalla' ), yalla_ac_reading_time( $yalla_ac_p ) ) ); ?></p>
		<h3 class="yac-pcard__title"><a href="<?php echo esc_url( get_permalink( $yalla_ac_p ) ); ?>"><?php echo esc_html( get_the_title( $yalla_ac_p ) ); ?></a></h3>
		<p class="yac-pcard__ex"><?php echo esc_html( wp_trim_words( get_the_excerpt( $yalla_ac_p ), 18 ) ); ?></p>
		<span class="yac-pcard__more" aria-hidden="true"><?php esc_html_e( 'Read article', 'yalla' ); ?> <?php echo yalla_ac_icon( 'arrow', 16 ); // phpcs:ignore WordPress.Security.EscapeOutput ?></span>
	</div>
</article>
