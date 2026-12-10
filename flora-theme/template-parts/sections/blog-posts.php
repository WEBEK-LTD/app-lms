<?php
/**
 * Section: journal — the latest posts as editorial cards: the first large
 * with its excerpt, the others listed beside it with small photographs.
 *
 * @package YallaFlora
 * @var array $args id, s, ctx, uid, def.
 */

defined( 'ABSPATH' ) || exit;

$s     = $args['s'];
$query = array(
	'post_type'           => 'post',
	'post_status'         => 'publish',
	'numberposts'         => max( 1, min( 9, (int) $s['limit'] ) ),
	'ignore_sticky_posts' => true,
	'suppress_filters'    => false,
);
if ( '' !== trim( $s['cat'] ) ) {
	$query['category_name'] = sanitize_title( $s['cat'] );
}
// Never list the page being shown.
if ( is_singular( 'post' ) ) {
	$query['exclude'] = array( (int) get_queried_object_id() );
}
$entries = get_posts( $query );
if ( ! $entries ) {
	echo yf_sec_note( __( 'Write a first journal post to show it here.', 'yalla-flora' ), $args['ctx'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	return;
}
$posts_page = (int) get_option( 'page_for_posts' );
$all        = $posts_page ? get_permalink( $posts_page ) : home_url( '/' );

echo yf_sec_open( $args, 'yf-s-journal' . ( 1 === count( $entries ) ? ' yf-s-journal--one' : '' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
?>
<div class="yf-wrap">
	<?php echo yf_sec_head( $args, array( 'link_fallback' => $all ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
	<div class="yf-s-journal__grid">
		<?php foreach ( $entries as $i => $entry ) : ?>
			<?php
			$url   = get_permalink( $entry );
			$cats  = get_the_category( $entry->ID );
			$thumb = (int) get_post_thumbnail_id( $entry );
			$lead  = 0 === $i;
			?>
			<?php echo 1 === $i ? '<div class="yf-s-journal__rest">' : ''; ?>
			<article class="yf-s-journal__card<?php echo $lead ? ' yf-s-journal__card--lead' : ''; ?>"<?php echo yf_sec_reveal( $i ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
				<a class="yf-s-journal__media<?php echo $lead ? ' yf-arch' : ''; ?>" href="<?php echo esc_url( $url ); ?>" tabindex="-1" aria-hidden="true">
					<?php
					echo yf_sec_img( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
						$thumb ? array(
							'id'  => $thumb,
							'url' => '',
							'alt' => '',
						) : array(),
						array(
							'size'  => $lead ? 'yf-arch' : 'yf-card',
							'sizes' => $lead ? '(min-width: 1024px) 44vw, 92vw' : '(min-width: 1024px) 14vw, 30vw',
							'alt'   => '',
							'art'   => $lead ? 'peony' : 'sprig',
						)
					);
					?>
				</a>
				<div class="yf-s-journal__body">
					<p class="yf-s-journal__meta">
						<?php if ( $cats ) : ?>
							<span class="yf-s-journal__cat"><?php echo esc_html( $cats[0]->name ); ?></span>
						<?php endif; ?>
						<time datetime="<?php echo esc_attr( get_the_date( 'c', $entry ) ); ?>"><?php echo esc_html( get_the_date( '', $entry ) ); ?></time>
					</p>
					<h3 class="<?php echo $lead ? 'yf-h3' : 'yf-h4'; ?> yf-s-journal__title"><a href="<?php echo esc_url( $url ); ?>"><?php echo esc_html( get_the_title( $entry ) ); ?></a></h3>
					<?php if ( $lead ) : ?>
						<p class="yf-s-journal__excerpt"><?php echo esc_html( wp_trim_words( wp_strip_all_tags( get_the_excerpt( $entry ) ), 32 ) ); ?></p>
						<a class="yf-btn yf-btn--link yf-s-journal__more" href="<?php echo esc_url( $url ); ?>"><span><?php esc_html_e( 'Read the story', 'yalla-flora' ); ?></span><span class="screen-reader-text"><?php echo esc_html( ': ' . get_the_title( $entry ) ); ?></span><?php echo yf_sec_arrow(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></a>
					<?php endif; ?>
				</div>
			</article>
		<?php endforeach; ?>
		<?php echo count( $entries ) > 1 ? '</div>' : ''; ?>
	</div>
</div>
</section>
