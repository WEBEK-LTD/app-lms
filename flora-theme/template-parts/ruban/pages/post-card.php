<?php
/**
 * Ruban: a story in the journal list. The photograph in a leaf, the date
 * and reading time, the serif title and the first lines.
 *
 * @package YallaFlora
 *
 * @var array $args post (WP_Post), k (int, its place in the list).
 */

defined( 'ABSPATH' ) || exit;

$rb_p = get_post( $args['post'] ?? null );
if ( ! $rb_p ) {
	return;
}
$rb_k   = (int) ( $args['k'] ?? 0 );
$rb_cat = get_the_category( $rb_p->ID );
$rb_min = yf_rb_pg_read_minutes( $rb_p->ID );
?>
<article class="rb-post<?php echo has_post_thumbnail( $rb_p ) ? '' : ' is-plain rb-paper'; ?>" style="--k:<?php echo (int) $rb_k; ?>">
	<?php if ( has_post_thumbnail( $rb_p ) ) : ?>
		<a class="rb-post__img" href="<?php echo esc_url( get_permalink( $rb_p ) ); ?>" tabindex="-1" aria-hidden="true">
			<?php echo get_the_post_thumbnail( $rb_p, 'large', array( 'loading' => $rb_k > 2 ? 'lazy' : 'eager', 'alt' => '' ) ); ?>
		</a>
	<?php else : ?>
		<span class="rb-punch" aria-hidden="true"></span>
	<?php endif; ?>
	<?php if ( 'post' === $rb_p->post_type ) : ?>
	<p class="rb-post__m">
		<?php if ( $rb_cat ) : ?>
			<span><?php echo esc_html( $rb_cat[0]->name ); ?></span> ·
		<?php endif; ?>
		<time datetime="<?php echo esc_attr( get_the_date( 'c', $rb_p ) ); ?>"><?php echo esc_html( get_the_date( '', $rb_p ) ); ?></time> ·
		<span><?php echo esc_html( sprintf( /* translators: %s: minutes */ _n( '%s min read', '%s min read', $rb_min, 'yalla-flora' ), yf_num( $rb_min ) ) ); ?></span>
	</p>
	<?php endif; ?>
	<h2 class="rb-post__t"><a href="<?php echo esc_url( get_permalink( $rb_p ) ); ?>"><?php echo esc_html( wp_strip_all_tags( get_the_title( $rb_p ) ) ); ?></a></h2>
	<p class="rb-post__x"><?php echo esc_html( wp_trim_words( wp_strip_all_tags( get_the_excerpt( $rb_p ) ), 24 ) ); ?></p>
</article>
