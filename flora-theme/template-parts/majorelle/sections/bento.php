<?php
/**
 * Stage section "bento" (LIGHT-STAGE §6.3): the kinds of gift as lit tiles
 * on a 12-column grid (the first one large), each with its giant outline
 * count, its lowest price and its best product standing out of the top of
 * the tile; on hover the tile tilts and three of its products fan out.
 * Then a moving line of the other categories with their counts.
 *
 * @package YallaFlora
 * @var array $args s, uid.
 */

defined( 'ABSPATH' ) || exit;

$s    = $args['s'];
$uid  = $args['uid'];
$cats = yf_mj_cats();
if ( ! $cats ) {
	return;
}
$tiles = array_slice( $cats, 0, 10 );
$rest  = array_slice( $cats, 10 );
if ( ! $rest ) {
	$rest = $cats;
}
$nav = '<div class="mj-arrows"><button type="button" class="mj-round mj-round--glass" data-mj-bento-prev aria-label="' . esc_attr__( 'Previous', 'yalla-flora' ) . '">' . yf_mj_arrow() . '</button><button type="button" class="mj-round" data-mj-bento-next aria-label="' . esc_attr__( 'Next', 'yalla-flora' ) . '">' . yf_mj_arrow() . '</button></div>';
?>
<div class="mj-wrap mj-bento">
	<?php echo yf_mj_head( $s, $uid, array( 'aside' => $nav ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	<ul class="mj-bento__grid" data-mj-bento>
		<?php foreach ( $tiles as $i => $c ) : ?>
			<?php
			$ds = array();
			foreach ( $c['ids'] as $pid ) {
				$d = yf_mj_pdata( $pid );
				if ( $d ) {
					$ds[] = $d;
				}
			}
			if ( ! $ds ) {
				continue;
			}
			$lead = $ds[0];
			foreach ( $ds as $d ) {
				if ( $d['cut'] ) {
					$lead = $d;
					break;
				}
			}
			$fan = array_slice( array_values( array_filter( $ds, function ( $d ) use ( $lead ) { return $d['id'] !== $lead['id']; } ) ), 0, 3 );
			?>
			<li class="mj-tile mj-tile--<?php echo (int) $i; ?>" style="<?php echo esc_attr( yf_mj_tint( $lead['rgb'] ) ); ?>" data-mj-tilt data-mj-reveal>
				<a class="mj-tile__in" href="<?php echo esc_url( $c['link'] ); ?>" data-mj-cursor="open">
					<span class="mj-tile__num mj-outline" aria-hidden="true" data-mj-count="<?php echo (int) $c['count']; ?>"><?php echo esc_html( (string) $c['count'] ); ?></span>
					<span class="mj-tile__obj"><?php echo yf_mj_obj( $lead, '', array( 'alt' => '', 'sizes' => 0 === $i ? '(min-width: 900px) 34vw, 70vw' : '(min-width: 900px) 16vw, 40vw' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></span>
					<?php if ( $fan ) : ?>
						<span class="mj-tile__fan" aria-hidden="true">
							<?php foreach ( $fan as $k => $d ) : ?>
								<span class="mj-tile__card" style="--k:<?php echo (int) $k; ?>"><?php echo yf_mj_obj( $d, '', array( 'alt' => '', 'small' => true ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
							<?php endforeach; ?>
						</span>
					<?php endif; ?>
					<?php if ( $c['from'] > 0 ) : ?>
						<span class="mj-tile__from mj-glass mj-mono">
							<?php
							/* translators: %s: lowest price */
							echo esc_html( sprintf( __( 'From %s', 'yalla-flora' ), yf_mj_money( $c['from'] ) ) );
							?>
						</span>
					<?php endif; ?>
					<span class="mj-tile__lab">
						<?php if ( 0 === $i ) : ?>
							<span class="mj-mono mj-tile__k"><span class="mj-num"><?php echo esc_html( sprintf( '%02d', $i + 1 ) ); ?></span> · <?php esc_html_e( 'Collection', 'yalla-flora' ); ?></span>
						<?php endif; ?>
						<b><?php echo esc_html( $c['name'] ); ?></b>
						<?php if ( 0 === $i ) : ?>
							<span class="mj-mono mj-tile__meta">
								<?php
								/* translators: %s: number of products */
								echo esc_html( sprintf( _n( '%s gift', '%s gifts', $c['count'], 'yalla-flora' ), $c['count'] ) );
								if ( $c['from'] > 0 ) {
									/* translators: %s: lowest price */
									echo ' · ' . esc_html( sprintf( __( 'From %s', 'yalla-flora' ), yf_mj_money( $c['from'] ) ) );
								}
								?>
							</span>
						<?php endif; ?>
					</span>
					<?php if ( 0 === $i ) : ?>
						<span class="mj-round mj-round--glass mj-tile__go" aria-hidden="true"><?php echo yf_mj_arrow(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?></span>
					<?php endif; ?>
				</a>
			</li>
		<?php endforeach; ?>
	</ul>
</div>
<div class="mj-loop mj-bento__line" data-mj-loop aria-label="<?php esc_attr_e( 'More collections', 'yalla-flora' ); ?>">
	<ul class="mj-loop__track">
		<?php foreach ( array( 0, 1 ) as $copy ) : ?>
			<?php foreach ( $rest as $k => $c ) : ?>
				<li class="mj-loop__item<?php echo $k % 2 ? ' is-outline' : ''; ?>"<?php echo $copy ? ' aria-hidden="true"' : ''; ?>>
					<a href="<?php echo esc_url( $c['link'] ); ?>"<?php echo $copy ? ' tabindex="-1"' : ''; ?>><span><?php echo esc_html( $c['name'] ); ?></span><sup class="mj-num"><?php echo esc_html( (string) $c['count'] ); ?></sup></a>
					<i class="mj-star" aria-hidden="true">✶</i>
				</li>
			<?php endforeach; ?>
		<?php endforeach; ?>
	</ul>
</div>
