<?php
/**
 * Stage section "spectrum" (LIGHT-STAGE §6.8): one light per product in the
 * colour read from its own photograph, sorted along the spectrum. A lens
 * follows the pointer (or finger), magnifies the lights under it and names
 * their colour family with its count; a tap opens the shop on that colour.
 * Without script, the families are plain links.
 *
 * @package YallaFlora
 * @var array $args s, uid.
 */

defined( 'ABSPATH' ) || exit;

$s    = $args['s'];
$uid  = $args['uid'];
$all  = yf_mj_spectrum();
if ( count( $all ) < 6 ) {
	return;
}
$names  = yf_img_hue_groups();
$counts = array_count_values( wp_list_pluck( $all, 'group' ) );
$shop   = function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/' );
$labels = array();
foreach ( $counts as $g => $n ) {
	/* translators: 1: colour family, 2: number of products */
	$labels[ $g ] = sprintf( _n( '%1$s · %2$d bouquet', '%1$s · %2$d bouquets', $n, 'yalla-flora' ), $names[ $g ] ?? $g, $n );
}
?>
<div class="mj-spec">
	<div class="mj-wrap"><?php echo yf_mj_head( $s, $uid ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></div>
	<div class="mj-tubes" data-mj-tubes data-mj-cursor="open" data-shop="<?php echo esc_url( $shop ); ?>" data-labels="<?php echo esc_attr( wp_json_encode( $labels ) ); ?>">
		<div class="mj-tubes__row" aria-hidden="true">
			<?php foreach ( $all as $k => $t ) : ?>
				<?php $h = 40 + (int) round( ( 1 - abs( $t['l'] - 0.5 ) * 1.6 ) * 45 ) + ( ( $t['id'] * 7 ) % 15 ); ?>
				<i style="--c:<?php echo esc_attr( $t['rgb'] ); ?>;--h:<?php echo (int) min( 100, $h ); ?>%;--k:<?php echo (int) $k; ?>" data-g="<?php echo esc_attr( $t['group'] ); ?>"></i>
			<?php endforeach; ?>
		</div>
		<div class="mj-lens" aria-hidden="true" data-mj-lens><div class="mj-lens__in"></div><span class="mj-lens__lab mj-mono" data-mj-lens-lab></span></div>
	</div>
	<ul class="mj-wrap mj-spec__groups">
		<?php foreach ( $names as $g => $label ) : ?>
			<?php
			if ( empty( $counts[ $g ] ) ) {
				continue;
			}
			?>
			<li><a href="<?php echo esc_url( add_query_arg( 'mj_colour', $g, $shop ) ); ?>" class="mj-chip"><i style="--c:<?php echo esc_attr( (string) ( wp_list_filter( $all, array( 'group' => $g ) ) ? array_values( wp_list_filter( $all, array( 'group' => $g ) ) )[ (int) floor( $counts[ $g ] / 2 ) ]['rgb'] : '' ) ); ?>"></i><?php echo esc_html( $label ); ?> <span class="mj-num"><?php echo (int) $counts[ $g ]; ?></span></a></li>
		<?php endforeach; ?>
	</ul>
</div>
