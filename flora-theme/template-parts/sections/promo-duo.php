<?php
/**
 * Section: two editorial banners — like facing magazine pages: a tall arch
 * on one side, a wider frame set lower on the other, each with eyebrow,
 * serif heading and an underlined link.
 *
 * @package YallaFlora
 * @var array $args id, s, ctx, uid, def.
 */

defined( 'ABSPATH' ) || exit;

$s     = $args['s'];
$items = array_slice(
	array_values(
		array_filter(
			(array) $s['items'],
			function ( $r ) {
				return '' !== trim( $r['title'] ) || ! empty( $r['image'] );
			}
		)
	),
	0,
	2
);
if ( ! $items ) {
	echo yf_sec_note( __( 'Add two banners to show them here.', 'yalla-flora' ), $args['ctx'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	return;
}

echo yf_sec_open( $args, 'yf-s-duo' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
?>
<h2 id="<?php echo esc_attr( $args['uid'] . '-h' ); ?>" class="screen-reader-text"><?php echo esc_html( wp_strip_all_tags( str_replace( array( '{', '}' ), '', $items[0]['title'] ) ) ); ?></h2>
<div class="yf-wrap yf-s-duo__grid">
	<?php foreach ( $items as $i => $it ) : ?>
		<?php list( $href, $attrs ) = yf_sec_href( $it['url'], yf_sec_shop_url() ); ?>
		<article class="yf-s-duo__item yf-s-duo__item--<?php echo 0 === $i ? 'a' : 'b'; ?>"<?php echo yf_sec_reveal( $i ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
			<a class="yf-s-duo__media<?php echo 0 === $i ? ' yf-arch' : ''; ?>" href="<?php echo esc_url( $href ); ?>"<?php echo $attrs; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?> tabindex="-1" aria-hidden="true">
				<?php
				echo yf_sec_img( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
					yf_sections_image_or_fallback( $it['image'], 3 + $i ),
					array(
						'size'  => 0 === $i ? 'yf-arch' : 'yf-wide',
						'sizes' => '(min-width: 1024px) ' . ( 0 === $i ? '40vw' : '50vw' ) . ', 92vw',
						'w'     => 0 === $i ? 720 : 1600,
						'h'     => 0 === $i ? 960 : 1200,
						'alt'   => '',
						'art'   => 0 === $i ? 'peony' : 'eucalyptus',
					)
				);
				?>
			</a>
			<div class="yf-s-duo__text">
				<?php echo yf_sec_eyebrow( $it['eyebrow'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				<?php echo yf_sec_title( $it['title'], '', 'h3', 'yf-h3 yf-s-duo__title' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				<?php echo yf_sec_btn( '' !== trim( $it['label'] ) ? $it['label'] : __( 'Discover', 'yalla-flora' ), $it['url'], yf_sec_shop_url(), 'link', 'yf-s-duo__link' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			</div>
		</article>
	<?php endforeach; ?>
</div>
</section>
