<?php
/**
 * Ruban home: best sellers (docs/RUBAN.md §6.13): three hatbox pedestals
 * (2 · 1 · 3) and numbers 4–9 as a list with leaf thumbnails. The page
 * ribbon comes in again at the right of this section.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$rb_b = function_exists( 'yf_rb_best' ) ? yf_rb_best( 9 ) : array( 'items' => array() );
if ( count( $rb_b['items'] ) < 3 ) {
	return;
}
$rb_top  = array_slice( $rb_b['items'], 0, 3 );
$rb_rest = array_slice( $rb_b['items'], 3 );
$rb_img  = static function ( array $it, $big ) {
	$x   = (array) $it['rb'];
	$url = ! empty( $x['cut'] ) ? ( $big ? $x['cut']['big'] : $x['cut']['url'] ) : '';
	if ( '' !== $url ) {
		return '<img class="rb-ped__cut" src="' . esc_url( $url ) . '" alt="' . esc_attr( $it['name'] ) . '" loading="lazy" decoding="async"' . ( ! empty( $x['cut']['w'] ) ? ' width="' . (int) $x['cut']['w'] . '" height="' . (int) $x['cut']['h'] . '"' : '' ) . '>';
	}
	$tid = (int) get_post_thumbnail_id( (int) $it['id'] );
	return $tid ? wp_get_attachment_image( $tid, $big ? 'woocommerce_single' : 'woocommerce_thumbnail', false, array( 'class' => 'rb-ped__photo', 'loading' => 'lazy', 'alt' => $it['name'] ) ) : '';
};
$rb_price = static function ( array $it ) {
	$x = (array) $it['rb'];
	return '<b>' . esc_html( (string) ( $x['price'] ?? '' ) ) . '</b>' . ( ! empty( $x['old'] ) ? ' <s><span class="screen-reader-text">' . esc_html__( 'Was', 'yalla-flora' ) . ' </span>' . esc_html( $x['old'] ) . '</s>' : '' );
};
// Pedestal order on the stage: 2 · 1 · 3.
$rb_order = array( 1 => 0, 0 => 1, 2 => 2 );
?>
<section class="rb-sec rb-best" id="best" aria-labelledby="best-t" data-rb-best>
	<div class="rb-sec__in">
		<span class="rb-anchor rb-anchor--best0" data-rb-anchor="main:40" aria-hidden="true"></span>
		<span class="rb-anchor rb-anchor--best1" data-rb-anchor="main:42" aria-hidden="true"></span>
		<div class="rb-best__in">
			<div class="rb-best__stage">
				<p class="rb-kick"><i aria-hidden="true"></i><span>
					<?php
					/* translators: %s: number of best sellers */
					echo esc_html( sprintf( __( 'Best sellers · %s', 'yalla-flora' ), yf_num( (int) $rb_b['count'] ) ) );
					?>
				</span></p>
				<h2 class="rb-h2" id="best-t"><?php echo yf_rb_two_tone( __( 'The most {sent}', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h2>
				<ol class="rb-pod" data-rb-pod>
					<?php foreach ( $rb_order as $rb_pos => $rb_i ) : ?>
						<?php $rb_it = $rb_top[ $rb_i ]; ?>
						<li class="rb-ped rb-ped--<?php echo (int) ( $rb_i + 1 ); ?>" value="<?php echo (int) ( $rb_i + 1 ); ?>" style="<?php echo esc_attr( '--i:' . $rb_pos . ';' . ( ! empty( $rb_it['rb']['tint'] ) ? '--t1:' . $rb_it['rb']['tint'][0] . ';--t2:' . $rb_it['rb']['tint'][1] . ';' : '' ) ); ?>">
							<a class="rb-ped__p" href="<?php echo esc_url( $rb_it['url'] ); ?>" tabindex="-1" aria-hidden="true"><?php echo $rb_img( $rb_it, true ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></a>
							<span class="rb-ped__box" aria-hidden="true"><span class="rb-ped__lid"></span><span class="rb-ped__band"></span><span class="rb-ped__no"><?php echo esc_html( (string) ( $rb_i + 1 ) ); ?></span></span>
							<p class="rb-ped__lb"><a href="<?php echo esc_url( $rb_it['url'] ); ?>"><span class="screen-reader-text"><?php echo esc_html( sprintf( /* translators: %s: rank */ __( 'Number %s:', 'yalla-flora' ), (string) ( $rb_i + 1 ) ) ); ?> </span><?php echo esc_html( $rb_it['name'] ); ?></a><span class="rb-ped__pr"><?php echo $rb_price( $rb_it ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></span></p>
						</li>
					<?php endforeach; ?>
				</ol>
			</div>
			<?php if ( $rb_rest ) : ?>
				<ol class="rb-blist" start="4">
					<?php foreach ( $rb_rest as $rb_k => $rb_it ) : ?>
						<li class="rb-bl" style="<?php echo esc_attr( '--i:' . $rb_k . ';' . ( ! empty( $rb_it['rb']['tint'] ) ? '--t1:' . $rb_it['rb']['tint'][0] . ';--t2:' . $rb_it['rb']['tint'][1] . ';' : '' ) ); ?>">
							<span class="rb-bl__n" aria-hidden="true"><?php echo esc_html( (string) ( $rb_k + 4 ) ); ?></span>
							<a class="rb-bl__th" href="<?php echo esc_url( $rb_it['url'] ); ?>" tabindex="-1" aria-hidden="true"><?php echo $rb_img( $rb_it, false ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></a>
							<a class="rb-bl__t" href="<?php echo esc_url( $rb_it['url'] ); ?>"><?php echo esc_html( $rb_it['name'] ); ?></a>
							<span class="rb-bl__p"><?php echo $rb_price( $rb_it ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></span>
						</li>
					<?php endforeach; ?>
				</ol>
			<?php endif; ?>
		</div>
	</div>
</section>
