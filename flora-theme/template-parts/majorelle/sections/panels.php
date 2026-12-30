<?php
/**
 * Stage section "panels" (LIGHT-STAGE §6.11): the occasions as tilted
 * pastel panels, each with its number, its real count and its best
 * bouquet; hover or focus opens one: it straightens and its bouquet rises.
 *
 * The occasions are the shop's occasion tags (counts are their products);
 * a section may list its own items (title, link, image) instead.
 *
 * @package YallaFlora
 * @var array $args s, uid.
 */

defined( 'ABSPATH' ) || exit;

$s     = $args['s'];
$uid   = $args['uid'];
$items = array();
foreach ( yf_mj_occasions() as $o ) {
	$d = $o['id'] ? yf_mj_pdata( $o['id'] ) : null;
	if ( $d ) {
		$items[] = array(
			'name'  => $o['name'],
			'link'  => $o['link'],
			'count' => $o['count'],
			'd'     => $d,
		);
	}
}
$items = array_slice( $items, 0, 6 );
if ( count( $items ) < 3 ) {
	return;
}
$tints = array( '#FFF1C9', '#FFD6E2', '#FFE0C7', '#F8D9EE', '#E4ECE2', '#E2E7F6' );
?>
<div class="mj-wrap mj-panelsec">
	<?php echo yf_mj_head( $s, $uid ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	<ul class="mj-panels" data-mj-panels>
		<?php foreach ( $items as $k => $it ) : ?>
			<li class="mj-pan<?php echo 1 === $k ? ' is-open' : ''; ?>" style="--bg:<?php echo esc_attr( $tints[ $k % count( $tints ) ] ); ?>;--k:<?php echo (int) $k; ?>">
				<a href="<?php echo esc_url( $it['link'] ); ?>" class="mj-pan__in" data-mj-cursor="open">
					<span class="mj-pan__top mj-mono"><span class="mj-num"><?php echo esc_html( sprintf( '%02d', $k + 1 ) ); ?></span><span class="mj-num">
						<?php
						/* translators: %d: number of gifts */
						echo esc_html( sprintf( _n( '%d gift', '%d gifts', $it['count'], 'yalla-flora' ), $it['count'] ) );
						?>
					</span></span>
					<span class="mj-pan__obj"><?php echo yf_mj_obj( $it['d'], '', array( 'alt' => '', 'sizes' => '(min-width: 900px) 320px, 60vw' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
					<span class="mj-pan__name" style="--long:<?php echo (int) max( array_map( 'mb_strlen', preg_split( '/[\s\-]+/u', (string) $it['name'] ) ?: array( '' ) ) ); ?>"><?php echo esc_html( $it['name'] ); ?></span>
					<span class="mj-round mj-round--rose mj-pan__go" aria-hidden="true"><?php echo yf_mj_arrow(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
				</a>
			</li>
		<?php endforeach; ?>
	</ul>
</div>
