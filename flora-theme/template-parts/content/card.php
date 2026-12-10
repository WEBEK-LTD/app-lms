<?php
/**
 * A story card in the journal: the large first story or a regular one.
 *
 * @package YallaFlora
 *
 * @var array $args { @type WP_Post $post Post. @type string $variant lead | std. @type string $heading h2 | h3. }
 */

defined( 'ABSPATH' ) || exit;

$p       = isset( $args['post'] ) ? get_post( $args['post'] ) : get_post();
$variant = isset( $args['variant'] ) && 'lead' === $args['variant'] ? 'lead' : 'std';
$tag     = isset( $args['heading'] ) && 'h2' === $args['heading'] ? 'h2' : 'h3';
if ( ! $p ) {
	return;
}
$link  = get_permalink( $p );
$thumb = has_post_thumbnail( $p ) ? get_the_post_thumbnail(
	$p,
	'lead' === $variant ? 'yf-arch' : 'yf-card',
	array(
		'loading' => 'lead' === $variant ? 'eager' : 'lazy',
		'sizes'   => 'lead' === $variant ? '(min-width: 900px) 45vw, 92vw' : '(min-width: 900px) 30vw, (min-width: 600px) 45vw, 92vw',
		'alt'     => '',
	)
) : '';
?>
<article <?php post_class( 'yf-post yf-post--' . $variant, $p ); ?> data-yf-reveal>
	<a class="yf-post__media<?php echo 'lead' === $variant ? ' yf-arch' : ''; ?><?php echo $thumb ? '' : ' yf-post__media--empty'; ?>" href="<?php echo esc_url( $link ); ?>" tabindex="-1" aria-hidden="true">
		<?php
		if ( $thumb ) {
			echo $thumb; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- core image markup.
		} else {
			echo yf_botanical( 'lead' === $variant ? 'peony' : 'eucalyptus', array( 'opacity' => .35 ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		}
		?>
	</a>
	<div class="yf-post__body">
		<?php echo yf_layout_post_eyebrow( $p ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<<?php echo esc_html( $tag ); ?> class="yf-post__title <?php echo 'lead' === $variant ? 'yf-h1' : 'yf-h3'; ?>"><a href="<?php echo esc_url( $link ); ?>"><?php echo yf_layout_title_html( $p ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by yf_accent(). ?></a></<?php echo esc_html( $tag ); ?>>
		<?php if ( 'lead' === $variant || has_excerpt( $p ) ) : ?>
			<p class="yf-post__excerpt"><?php echo esc_html( wp_strip_all_tags( get_the_excerpt( $p ) ) ); ?></p>
		<?php endif; ?>
		<?php echo yf_layout_post_meta( $p ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<?php if ( 'lead' === $variant ) : ?>
			<a class="yf-btn yf-btn--link" href="<?php echo esc_url( $link ); ?>"><?php esc_html_e( 'Read the story', 'yalla-flora' ); ?><?php yf_e_icon( 'f-arrow', 18, 'yf-flip' ); ?></a>
		<?php endif; ?>
	</div>
</article>
