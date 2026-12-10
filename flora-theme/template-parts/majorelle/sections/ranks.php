<?php
/**
 * Stage section "ranks" (LIGHT-STAGE §6.6): the ten most sent. Ranked from
 * paid orders of this week, this month and all time, each with its move
 * against the period before (▲ / ▼, computed). With no orders yet, the
 * Best sellers category in the shop's own order, and no moves.
 *
 * @package YallaFlora
 * @var array $args s, uid.
 */

defined( 'ABSPATH' ) || exit;

$s       = $args['s'];
$uid     = $args['uid'];
$periods = array(
	'week'  => __( 'This week', 'yalla-flora' ),
	'month' => __( 'This month', 'yalla-flora' ),
	'all'   => __( 'All time', 'yalla-flora' ),
);
$lists   = array();
foreach ( array_keys( $periods ) as $p ) {
	$r = yf_mj_ranks( $p );
	if ( $r['rows'] ) {
		$lists[ $p ] = $r;
	}
	if ( 'category' === $r['source'] ) {
		break; // No orders: one list, the same for every period.
	}
}
if ( ! $lists ) {
	return;
}
$multi = count( $lists ) > 1;
$tabs  = '';
if ( $multi ) {
	$tabs = '<div class="mj-seg mj-glass" role="tablist" aria-label="' . esc_attr__( 'Period', 'yalla-flora' ) . '">';
	$i    = 0;
	foreach ( $lists as $p => $r ) {
		$tabs .= '<button type="button" role="tab" id="' . esc_attr( $uid . '-tab-' . $p ) . '" aria-controls="' . esc_attr( $uid . '-' . $p ) . '" aria-selected="' . ( 0 === $i ? 'true' : 'false' ) . '"' . ( 0 === $i ? '' : ' tabindex="-1"' ) . ' data-mj-tab="' . esc_attr( $p ) . '">' . esc_html( $periods[ $p ] ) . '</button>';
		++$i;
	}
	$tabs .= '</div>';
}
?>
<div class="mj-ranks" data-mj-ranks>
	<div class="mj-wrap">
		<?php echo yf_mj_head( $s, $uid, array( 'aside' => $tabs ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	</div>
	<?php $first = true; ?>
	<?php foreach ( $lists as $p => $r ) : ?>
		<div class="mj-ranks__panel" id="<?php echo esc_attr( $uid . '-' . $p ); ?>"<?php echo $multi ? ' role="tabpanel" aria-labelledby="' . esc_attr( $uid . '-tab-' . $p ) . '"' : ''; ?><?php echo $first ? '' : ' hidden'; ?>>
			<ol class="mj-ranks__rail" data-mj-rail-drag data-mj-cursor="drag">
				<?php foreach ( $r['rows'] as $row ) : ?>
					<?php
					$d = yf_mj_pdata( $row['id'] );
					if ( ! $d ) {
						continue;
					}
					?>
					<li class="mj-rank<?php echo 1 === $row['rank'] ? ' is-on' : ''; ?>">
						<span class="mj-rank__n mj-outline" aria-hidden="true"><?php echo esc_html( (string) $row['rank'] ); ?></span>
						<a class="mj-rank__obj" href="<?php echo esc_url( $d['link'] ); ?>" tabindex="-1" aria-hidden="true" draggable="false"><?php echo yf_mj_obj( $d, '', array( 'alt' => '', 'sizes' => '(min-width: 900px) 280px, 60vw' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></a>
						<div class="mj-rank__info mj-glass">
							<p class="mj-sr">
								<?php
								/* translators: %d: rank */
								echo esc_html( sprintf( __( 'Number %d', 'yalla-flora' ), $row['rank'] ) );
								?>
							</p>
							<h3 class="mj-rank__name"><a href="<?php echo esc_url( $d['link'] ); ?>" draggable="false"><?php echo esc_html( $d['name'] ); ?></a>
								<?php if ( null !== $row['move'] && 0 !== $row['move'] ) : ?>
									<span class="mj-move mj-move--<?php echo $row['move'] > 0 ? 'up' : 'down'; ?> mj-num">
										<?php
										/* translators: %d: places */
										echo '<span aria-hidden="true">' . ( $row['move'] > 0 ? '▲' : '▼' ) . ' ' . esc_html( (string) abs( $row['move'] ) ) . '</span><span class="mj-sr">' . esc_html( sprintf( $row['move'] > 0 ? __( 'up %d places', 'yalla-flora' ) : __( 'down %d places', 'yalla-flora' ), abs( $row['move'] ) ) ) . '</span>';
										?>
									</span>
								<?php elseif ( ! empty( $row['new'] ) ) : ?>
									<span class="mj-move mj-move--new mj-mono"><?php esc_html_e( 'New', 'yalla-flora' ); ?></span>
								<?php endif; ?>
							</h3>
							<p class="mj-num mj-rank__price"><?php echo '' !== $d['was'] ? '<s>' . esc_html( $d['was'] ) . '</s> ' : ''; ?><?php echo esc_html( $d['price'] ); ?></p>
							<?php echo yf_mj_add( $d ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
						</div>
					</li>
				<?php endforeach; ?>
			</ol>
		</div>
		<?php $first = false; ?>
	<?php endforeach; ?>
	<div class="mj-wrap mj-ranks__foot">
		<span class="mj-num">01</span>
		<span class="mj-ranks__track" aria-hidden="true"><i data-mj-rank-progress></i></span>
		<span class="mj-num">10</span>
		<div class="mj-arrows">
			<button type="button" class="mj-round mj-round--glass" data-mj-rank-prev aria-label="<?php esc_attr_e( 'Previous', 'yalla-flora' ); ?>"><?php echo yf_mj_arrow(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></button>
			<button type="button" class="mj-round" data-mj-rank-next aria-label="<?php esc_attr_e( 'Next', 'yalla-flora' ); ?>"><?php echo yf_mj_arrow(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></button>
		</div>
	</div>
</div>
