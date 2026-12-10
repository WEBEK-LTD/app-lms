<?php
/**
 * Section: Instagram gallery — a mosaic of the atelier's photographs (one
 * large, the rest small) with the account name as a link. No connection
 * to Instagram: the photographs come from the media library.
 *
 * @package YallaFlora
 * @var array $args id, s, ctx, uid, def.
 */

defined( 'ABSPATH' ) || exit;

$s      = $args['s'];
$images = array_slice( (array) $s['images'], 0, 7 );
if ( ! $images ) {
	for ( $i = 0; $i < 6; $i++ ) {
		$img = yf_sections_fallback_image( $i );
		if ( ! $img ) {
			break;
		}
		$images[] = $img;
	}
	// Fewer product photographs than tiles: keep each once.
	$seen   = array();
	$images = array_values(
		array_filter(
			$images,
			function ( $m ) use ( &$seen ) {
				$k = $m['id'] . '|' . $m['url'];
				if ( isset( $seen[ $k ] ) ) {
					return false;
				}
				$seen[ $k ] = true;
				return true;
			}
		)
	);
}
if ( ! $images ) {
	echo yf_sec_note( __( 'Choose photographs to show them here.', 'yalla-flora' ), $args['ctx'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	return;
}
$profile = yf_sec_href( $s['url'], (string) yf_opt( 'social.instagram', '' ) );
$handle  = trim( (string) $s['handle'] );
if ( '' === $profile[0] && '' !== $handle ) {
	$profile[0] = 'https://www.instagram.com/' . rawurlencode( ltrim( $handle, '@' ) ) . '/';
}
$ext = '' !== $profile[0] && 0 !== strpos( $profile[0], home_url() ) ? ' target="_blank" rel="noopener"' : '';
$ig  = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true" focusable="false"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".8" fill="currentColor" stroke="none"/></svg>';

echo yf_sec_open( $args, 'yf-s-insta yf-s-insta--n' . count( $images ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
?>
<div class="yf-wrap">
	<div class="yf-s-insta__top">
		<?php echo yf_sec_head( $args, array( 'link_label' => '' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		<?php if ( '' !== $profile[0] && '' !== $handle ) : ?>
			<a class="yf-s-insta__handle" href="<?php echo esc_url( $profile[0] ); ?>"<?php echo $ext ? $ext : $profile[1]; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>><?php echo $ig; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><span><?php echo esc_html( $handle ); ?></span></a>
		<?php endif; ?>
	</div>
	<ul class="yf-s-insta__grid" role="list">
		<?php foreach ( $images as $i => $m ) : ?>
			<li class="yf-s-insta__tile<?php echo 0 === $i ? ' yf-s-insta__tile--big' : ''; ?>"<?php echo yf_sec_reveal( $i % 4 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
				<?php
				$img = yf_sec_img(
					$m,
					array(
						'size'  => 0 === $i ? 'yf-arch' : 'yf-card',
						'sizes' => 0 === $i ? '(min-width: 1024px) 40vw, 92vw' : '(min-width: 1024px) 20vw, 46vw',
						'w'     => 640,
						'h'     => 800,
						'art'   => '',
					)
				);
				if ( '' !== $profile[0] ) {
					/* translators: %s: Instagram account name */
					echo '<a href="' . esc_url( $profile[0] ) . '"' . ( $ext ? $ext : $profile[1] ) . ' aria-label="' . esc_attr( sprintf( __( 'See this on Instagram, %s', 'yalla-flora' ), '' !== $handle ? $handle : 'Instagram' ) ) . '">' . $img . '<span class="yf-s-insta__veil" aria-hidden="true">' . $ig . '</span></a>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
				} else {
					echo $img; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
				}
				?>
			</li>
		<?php endforeach; ?>
	</ul>
</div>
</section>
