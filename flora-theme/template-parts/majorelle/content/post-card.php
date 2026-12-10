<?php
/**
 * Majorelle journal card.
 *
 * @package YallaFlora
 * @var array $args post, big (bool), heading.
 */

defined( 'ABSPATH' ) || exit;

$p = isset( $args['post'] ) ? get_post( $args['post'] ) : get_post();
if ( ! $p ) {
	return;
}
$big   = ! empty( $args['big'] );
$tag   = isset( $args['heading'] ) && 'h2' === $args['heading'] ? 'h2' : 'h3';
$link  = get_permalink( $p );
$thumb = has_post_thumbnail( $p ) ? get_the_post_thumbnail(
	$p,
	$big ? 'large' : 'yf-card',
	array(
		'sizes' => $big ? '(min-width: 900px) 50vw, 92vw' : '(min-width: 900px) 25vw, 92vw',
		'alt'   => '',
	)
) : '';
$cats  = get_the_category( $p->ID );
$min   = function_exists( 'yf_layout_reading_time' ) ? (int) yf_layout_reading_time( $p ) : 0;
?>
<article class="mj-post<?php echo $big ? ' mj-post--big' : ''; ?>" data-mj-rise>
	<a class="mj-obj mj-post__media" href="<?php echo esc_url( $link ); ?>" tabindex="-1" aria-hidden="true"><?php echo $thumb ? $thumb : yf_mj_ornament( 'khatam', 'mj-post__orn' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></a>
	<div class="mj-post__body">
		<p class="mj-post__meta">
			<?php if ( $cats ) : ?>
				<span><?php echo esc_html( $cats[0]->name ); ?></span>
			<?php endif; ?>
			<time datetime="<?php echo esc_attr( get_the_date( 'c', $p ) ); ?>"><?php echo esc_html( get_the_date( '', $p ) ); ?></time>
			<?php if ( $min ) : ?>
				<span><?php echo esc_html( sprintf( /* translators: %d: minutes */ _n( '%d min read', '%d min read', $min, 'yalla-flora' ), $min ) ); ?></span>
			<?php endif; ?>
		</p>
		<<?php echo esc_html( $tag ); ?> class="mj-post__title <?php echo $big ? 'mj-h2' : 'mj-h4'; ?>"><a href="<?php echo esc_url( $link ); ?>"><?php echo yf_layout_title_html( $p ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by yf_accent(). ?></a></<?php echo esc_html( $tag ); ?>>
		<?php if ( $big || has_excerpt( $p ) ) : ?>
			<p class="mj-post__excerpt"><?php echo esc_html( wp_trim_words( wp_strip_all_tags( get_the_excerpt( $p ) ), $big ? 34 : 18 ) ); ?></p>
		<?php endif; ?>
	</div>
</article>
