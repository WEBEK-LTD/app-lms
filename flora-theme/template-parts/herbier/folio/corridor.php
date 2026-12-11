<?php
/**
 * Herbier section: the Greenhouse corridor (docs/GREENHOUSE.md §6.7).
 *
 * The shop's collections stand as glass panes on both walls of a corridor
 * (CSS perspective, translate3d, rotateY ±52°), each with its number, its
 * real count, the cut-out of its best product and its name. On wide screens
 * the section is pinned and the scroll walks you down it (Design › Herbier
 * can unpin it); at the end the lit arched door is the same-day collection,
 * with its real count. On phones, and for visitors who ask for less motion,
 * the panes are a horizontal swipe at a gentle angle.
 *
 * @package YallaFlora
 *
 * @var array $args { s: section, ctx: context }
 */

defined( 'ABSPATH' ) || exit;

$s    = isset( $args['s'] ) ? (array) $args['s'] : array();
$max  = isset( $s['count'] ) ? max( 4, min( 14, (int) $s['count'] ) ) : 10;
$data = yf_hb_corridor_data( $max );
if ( ! $data['panes'] ) {
	return;
}
$pin   = isset( $s['pin'] ) ? (bool) $s['pin'] : yf_on( 'herbier.pin' );
$title = isset( $s['title'] ) && '' !== yf_hb_t( $s['title'] ) ? yf_hb_t( $s['title'] ) : __( 'Walk the {greenhouse.}', 'yalla-flora' );
/* translators: %s: number of collections */
$kick  = isset( $s['eyebrow'] ) && '' !== yf_hb_t( $s['eyebrow'] ) ? yf_hb_t( $s['eyebrow'] ) : sprintf( _n( '%s collection', '%s collections', $data['total'], 'yalla-flora' ), number_format_i18n( $data['total'] ) );
$rows  = (int) ceil( count( $data['panes'] ) / 2 );
?>
<div class="hb-gh<?php echo $pin ? ' is-pinned' : ''; ?>" id="hb-corridor" data-hb-corridor style="--rows:<?php echo (int) $rows; ?>">
	<div class="hb-gh__stage" data-hb-corridor-stage>
		<header class="hb-gh__t hb-wrap">
			<p class="hb-kick"><?php echo esc_html( $kick ); ?></p>
			<h2 class="hb-h2"><?php echo yf_hb_title( $title ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h2>
		</header>

		<?php if ( $data['door'] ) : ?>
			<a class="hb-gh__room" href="<?php echo esc_url( $data['door']['u'] ); ?>">
				<span class="hb-m"><?php esc_html_e( 'Same-day room', 'yalla-flora' ); ?></span>
				<?php /* translators: %s: number of products */ ?>
				<b><?php echo esc_html( sprintf( _n( '%s ready today', '%s ready today', $data['door']['n'], 'yalla-flora' ), number_format_i18n( $data['door']['n'] ) ) ); ?></b>
			</a>
		<?php endif; ?>

		<div class="hb-gh__corr" data-hb-corr>
			<div class="hb-gh__world" data-hb-world>
				<?php if ( $data['door'] ) : ?>
					<a class="hb-gh__door" href="<?php echo esc_url( $data['door']['u'] ); ?>" style="--z:<?php echo (int) ( -( $rows ) * 430 - 120 ); ?>px" data-hb-door tabindex="-1" aria-hidden="true"></a>
				<?php endif; ?>
				<ol class="hb-gh__panes">
					<?php
					foreach ( $data['panes'] as $i => $p ) :
						$side = $i % 2 ? 1 : -1;
						$k    = intdiv( $i, 2 );
						?>
						<li class="hb-gh__li" style="--x:<?php echo (int) ( $side * 470 ); ?>px;--z:<?php echo (int) ( -$k * 430 + 60 ); ?>px;--ry:<?php echo (int) ( -$side * 52 ); ?>deg;--tint:<?php echo esc_attr( $p['tint'] ); ?>;--k:<?php echo (int) $k; ?>" data-hb-pane>
							<a class="hb-pane" href="<?php echo esc_url( $p['u'] ); ?>">
								<span class="hb-pane__gl" aria-hidden="true"></span>
								<span class="hb-pane__lb hb-m"><span><?php echo esc_html( str_pad( (string) ( $i + 1 ), 2, '0', STR_PAD_LEFT ) ); ?></span><?php /* translators: %s: number of products */ ?><span><?php echo esc_html( sprintf( _n( '%s gift', '%s gifts', $p['n'], 'yalla-flora' ), number_format_i18n( $p['n'] ) ) ); ?></span></span>
								<span class="hb-pane__img"><?php echo yf_hb_cut_img( $p['row']['id'], 'sm', array( 'alt' => '' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></span>
								<span class="hb-pane__nm"><?php echo esc_html( $p['name'] ); ?></span>
							</a>
						</li>
					<?php endforeach; ?>
					<?php if ( $data['door'] ) : ?>
						<li class="hb-gh__li hb-gh__li--door">
							<a class="hb-pane hb-pane--door" href="<?php echo esc_url( $data['door']['u'] ); ?>">
								<span class="hb-pane__arch" aria-hidden="true"></span>
								<span class="hb-m"><?php esc_html_e( 'Same-day room', 'yalla-flora' ); ?></span>
								<?php /* translators: %s: number of products */ ?>
								<span class="hb-pane__nm"><?php echo esc_html( sprintf( _n( '%s ready today', '%s ready today', $data['door']['n'], 'yalla-flora' ), number_format_i18n( $data['door']['n'] ) ) ); ?></span>
							</a>
						</li>
					<?php endif; ?>
				</ol>
			</div>
			<span class="hb-gh__floor" aria-hidden="true"></span>
		</div>

		<div class="hb-gh__hint">
			<button type="button" class="hb-gh__arr hb-glass" data-hb-walk="-1" aria-label="<?php esc_attr_e( 'Step back', 'yalla-flora' ); ?>"><?php echo yf_hb_icon( 'arrow_back', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></button>
			<span class="hb-m"><span class="hb-gh__h-d"><?php esc_html_e( 'Scroll to walk · tap a pane to enter', 'yalla-flora' ); ?></span><span class="hb-gh__h-m"><?php esc_html_e( 'Swipe the panes · tap one to enter', 'yalla-flora' ); ?></span></span>
			<button type="button" class="hb-gh__arr hb-gh__arr--go" data-hb-walk="1" aria-label="<?php esc_attr_e( 'Step forward', 'yalla-flora' ); ?>"><?php echo yf_hb_icon( 'arrow_forward', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></button>
		</div>
	</div>
</div>
