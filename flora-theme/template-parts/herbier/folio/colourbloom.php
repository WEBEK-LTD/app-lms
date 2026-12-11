<?php
/**
 * Herbier section: the Colour Bloom and the colour families
 * (docs/GREENHOUSE.md §6.5–6.6).
 *
 * Every product is one petal: its colour read from its own photograph, its
 * length 120 + 250 × its log-scaled price, sorted by hue around the circle
 * (whites and neutrals last). The petals are drawn here as SVG, so the bloom
 * is there before any script; assets/js/herbier-home.js turns it (drag, the
 * wheel, the arrow keys, with inertia and a snap to a petal) and the glass
 * lens reads the product under the notch. The families list gives the real
 * counts; hovering one dims the other petals, choosing one keeps only that
 * colour and links to the shop filtered by it.
 *
 * @package YallaFlora
 *
 * @var array $args { s: section, ctx: context }
 */

defined( 'ABSPATH' ) || exit;

$s    = isset( $args['s'] ) ? (array) $args['s'] : array();
$rows = yf_hb_rows();
if ( ! $rows ) {
	return;
}
$n    = count( $rows );
$fams = yf_hb_family_counts();
$lab  = yf_hb_family_labels();

// Sorted by hue; neutrals (no hue) at the end, lightest first.
usort(
	$rows,
	function ( $a, $b ) {
		$ha = $a['h'] < 0 ? 1000 : $a['h'];
		$hb = $b['h'] < 0 ? 1000 : $b['h'];
		return $ha <=> $hb ?: $a['no'] <=> $b['no'];
	}
);
$prices = array_filter( wp_list_pluck( $rows, 'p' ) );
$lo     = $prices ? log( max( 1, min( $prices ) ) ) : 0;
$hi     = $prices ? log( max( 2, max( $prices ) ) ) : 1;
$span   = max( 0.0001, $hi - $lo );
$r0     = 165;
$wd     = ( 2 * M_PI / $n ) * 0.62;
$paths  = '';
foreach ( $rows as $i => $r ) {
	$a   = ( $i / $n ) * 2 * M_PI - M_PI / 2;
	$len = 120 + 250 * ( ( log( max( 1, $r['p'] ) ) - $lo ) / $span );
	$x0  = cos( $a ) * $r0;
	$y0  = sin( $a ) * $r0;
	$x1  = cos( $a ) * ( $r0 + $len );
	$y1  = sin( $a ) * ( $r0 + $len );
	$c1x = cos( $a - $wd * 3 ) * ( $r0 + $len * 0.6 );
	$c1y = sin( $a - $wd * 3 ) * ( $r0 + $len * 0.6 );
	$c2x = cos( $a + $wd * 3 ) * ( $r0 + $len * 0.6 );
	$c2y = sin( $a + $wd * 3 ) * ( $r0 + $len * 0.6 );
	$d   = sprintf( 'M%.1f,%.1fQ%.1f,%.1f %.1f,%.1fQ%.1f,%.1f %.1f,%.1fZ', $x0, $y0, $c1x, $c1y, $x1, $y1, $c2x, $c2y, $x0, $y0 );
	$paths .= '<path d="' . esc_attr( $d ) . '" fill="' . esc_attr( $r['hx'] ) . '" data-id="' . (int) $r['id'] . '" data-f="' . esc_attr( $r['f'] ) . '" style="--i:' . (int) $i . '"/>';
}
// The bloom opens on the best-selling bouquet of the largest family.
$start = yf_hb_bloom_start();
$at    = 0;
foreach ( $rows as $i => $r ) {
	if ( (int) $r['id'] === $start ) {
		$at = $i;
		break;
	}
}
$first = $rows[ $at ];
$theta = -$at * 360 / $n;
$title = isset( $s['title'] ) && '' !== yf_hb_t( $s['title'] ) ? yf_hb_t( $s['title'] ) : __( 'Every flower, one {bloom.}', 'yalla-flora' );
$lead  = isset( $s['lead'] ) && '' !== yf_hb_t( $s['lead'] ) ? yf_hb_t( $s['lead'] ) : __( 'Each petal is one product, in the colour read from its own photo, its length set by its price. Turn the bloom with a finger or the wheel; the petal under the lens tells you what it is.', 'yalla-flora' );
/* translators: %s: number of products */
$kick = isset( $s['eyebrow'] ) && '' !== yf_hb_t( $s['eyebrow'] ) ? yf_hb_t( $s['eyebrow'] ) : sprintf( __( 'All %s · read from their photos', 'yalla-flora' ), number_format_i18n( $n ) );
$shop = yf_wc() ? wc_get_page_permalink( 'shop' ) : home_url( '/' );
?>
<div class="hb-cb" id="hb-bloom" data-hb-bloom data-shop="<?php echo esc_url( $shop ); ?>">
	<div class="hb-wrap hb-cb__in">
		<header class="hb-cb__t">
			<p class="hb-kick"><?php echo esc_html( $kick ); ?></p>
			<h2 class="hb-h2"><?php echo yf_hb_title( $title ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h2>
			<p class="hb-lead"><?php echo esc_html( $lead ); ?></p>
		</header>

		<?php if ( $fams ) : ?>
			<div class="hb-cb__fam" role="group" aria-label="<?php esc_attr_e( 'Colour families', 'yalla-flora' ); ?>" data-hb-fams>
				<?php foreach ( $fams as $f ) : ?>
					<button type="button" class="hb-fam-b<?php echo $f['key'] === $first['f'] ? ' is-cur' : ''; ?>" data-hb-fam="<?php echo esc_attr( $f['key'] ); ?>" aria-pressed="false">
						<i style="background:<?php echo esc_attr( $f['swatch'] ); ?>" aria-hidden="true"></i><span class="hb-fam-b__l"><?php echo esc_html( $f['label'] ); ?></span> <span class="hb-m"><?php echo esc_html( number_format_i18n( $f['n'] ) ); ?></span>
					</button>
				<?php endforeach; ?>
				<a class="hb-cb__go hb-btn hb-btn--s" href="<?php echo esc_url( $shop ); ?>" data-hb-fam-go hidden><span data-hb-fam-go-t></span><span class="hb-btn__arrow" aria-hidden="true"><?php echo yf_hb_icon( 'arrow_forward', 16 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span></a>
			</div>
		<?php endif; ?>

		<div class="hb-cb__wheel" data-hb-wheel tabindex="0" role="group" aria-roledescription="<?php esc_attr_e( 'colour bloom', 'yalla-flora' ); ?>" aria-label="<?php esc_attr_e( 'Every product as a petal. Arrow keys turn the bloom; Enter opens the product under the lens.', 'yalla-flora' ); ?>">
			<svg class="hb-cb__svg" viewBox="-500 -500 1000 1000" aria-hidden="true" focusable="false">
				<circle r="470" fill="none" stroke="currentColor" stroke-opacity=".12" stroke-dasharray="2 6"/>
				<g class="hb-cb__petals" data-hb-petals transform="rotate(<?php echo esc_attr( round( $theta, 3 ) ); ?>)" data-theta="<?php echo esc_attr( round( $theta, 3 ) ); ?>"><?php echo $paths; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above. ?></g>
				<path class="hb-cb__notch" d="M-9,-492L9,-492L0,-474Z"/>
			</svg>
			<a class="hb-cb__lens hb-glass" href="<?php echo esc_url( $first['u'] ); ?>" data-hb-lens aria-live="polite">
				<span class="hb-cb__lens-img" data-hb-lens-img><?php echo yf_hb_cut_img( $first['id'], 'lg', array( 'alt' => '' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></span>
				<b class="hb-cb__lens-n" data-hb-lens-n><?php echo esc_html( $first['n'] ); ?></b>
				<span class="hb-m hb-cb__lens-m" data-hb-lens-m><?php echo esc_html( ( isset( $lab[ $first['f'] ] ) ? $lab[ $first['f'] ][0] . ' · ' : '' ) . $first['pt'] ); ?></span>
			</a>
		</div>
		<a class="hb-cb__bar hb-glass" href="<?php echo esc_url( $first['u'] ); ?>" data-hb-lens-bar>
			<span><b class="hb-cb__bar-n" data-hb-lens-n><?php echo esc_html( $first['n'] ); ?></b><span class="hb-m" data-hb-lens-m><?php echo esc_html( ( isset( $lab[ $first['f'] ] ) ? $lab[ $first['f'] ][0] . ' · ' : '' ) . $first['pt'] ); ?></span></span>
			<span class="hb-cb__bar-go" aria-hidden="true"><?php echo yf_hb_icon( 'arrow_forward', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
		</a>
		<p class="hb-cb__hint hb-m" aria-hidden="true"><?php esc_html_e( 'Turn with your thumb', 'yalla-flora' ); ?></p>
	</div>
	<?php echo yf_hb_rows_print(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- JSON, escaped for a script tag. ?>
</div>
