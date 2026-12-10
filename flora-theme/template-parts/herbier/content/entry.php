<?php
/**
 * Herbier: one journal entry in a register (journal, search, related).
 *
 * @package YallaFlora
 *
 * @var array $args post (WP_Post), n (position).
 */

defined( 'ABSPATH' ) || exit;

$hb_p = isset( $args['post'] ) ? get_post( $args['post'] ) : null;
if ( ! $hb_p ) {
	return;
}
$hb_n   = isset( $args['n'] ) ? (int) $args['n'] : 0;
$hb_cat = get_the_category( $hb_p->ID );
?>
<article class="hb-entry" data-hb-reveal>
	<a class="hb-entry__in" href="<?php echo esc_url( get_permalink( $hb_p ) ); ?>">
		<span class="hb-entry__no hb-mono"><?php echo esc_html( $hb_n ? str_pad( (string) $hb_n, 2, '0', STR_PAD_LEFT ) : '—' ); ?></span>
		<?php if ( 'post' === $hb_p->post_type ) : ?>
			<span class="hb-entry__meta hb-mono"><time datetime="<?php echo esc_attr( get_the_date( 'c', $hb_p ) ); ?>"><?php echo esc_html( get_the_date( 'Y.m.d', $hb_p ) ); ?></time><?php echo $hb_cat ? ' · ' . esc_html( $hb_cat[0]->name ) : ''; ?></span>
		<?php else : ?>
			<span class="hb-entry__meta hb-mono"><?php echo 'page' === $hb_p->post_type ? esc_html__( 'Page', 'yalla-flora' ) : esc_html( (string) get_post_type_object( $hb_p->post_type )->labels->singular_name ); ?></span>
		<?php endif; ?>
		<span class="hb-entry__t"><?php echo esc_html( get_the_title( $hb_p ) ); ?></span>
		<span class="hb-entry__x"><?php echo esc_html( wp_trim_words( get_the_excerpt( $hb_p ), 28 ) ); ?></span>
		<?php if ( has_post_thumbnail( $hb_p ) ) : ?>
			<span class="hb-entry__fig hb-petal"><?php echo get_the_post_thumbnail( $hb_p, 'medium_large', array( 'loading' => 'lazy', 'alt' => '' ) ); ?></span>
		<?php endif; ?>
	</a>
</article>
