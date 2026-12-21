<?php
/**
 * Stage section "flash" (LIGHT-STAGE §6.4): only while a flash sale of
 * Marketing › Flash sales runs. A rose ticker band, the title with the
 * outline percentage, a flip-digit countdown to the real end, the sale's
 * products as a deck you swipe, a turning seal, then the other running
 * offers (free gift over an amount, a set, …) as tiles. When the countdown
 * ends the section folds away and the prices go back.
 *
 * @package YallaFlora
 * @var array $args s, uid.
 */

defined( 'ABSPATH' ) || exit;

$s     = $args['s'];
$uid   = $args['uid'];
$f     = yf_mj_flash();
$tiles = yf_mj_offer_tiles();
if ( ! $f ) {
	return;
}
$title = yf_mj_t( $s['title'] ?? '' );
if ( '' === $title ) {
	$words = '' !== $f['heading'] ? $f['heading'] : $f['name'];
	$title = false !== strpos( $words, '{' ) ? $words : preg_replace( '/^(.*\S)\s+(\S+)$/u', '$1 {$2}', $words );
}
$lead  = yf_mj_t( $s['lead'] ?? '' );
$cards = array();
foreach ( $f['ids'] as $pid ) {
	$d = yf_mj_pdata( $pid );
	if ( $d ) {
		$cards[] = $d;
	}
}
$end   = $f['end'];
$left  = max( 0, $end - time() );
$ends  = $end ? wp_date( 'D H:i', $end ) : '';
$tick  = array( __( 'Flash sale', 'yalla-flora' ), trim( $f['off'] . ' · ' . $f['name'] ), $ends ? sprintf( /* translators: %s: day and time */ __( 'Ends %s', 'yalla-flora' ), $ends ) : '' );
$tick  = array_values( array_filter( $tick ) );
$seal  = __( 'Flash sale', 'yalla-flora' ) . ' · ' . $f['name'] . ' · ';
$seal  = function_exists( 'mb_strtoupper' ) ? mb_strtoupper( $seal ) : strtoupper( $seal );
$seal  = ( function_exists( 'mb_strlen' ) ? mb_strlen( $seal ) : strlen( $seal ) ) > 22 ? $seal : $seal . $seal;
$pct   = '' !== $f['pct'] ? '−' . rtrim( rtrim( number_format( (float) $f['pct'], 1, '.', '' ), '0' ), '.' ) . '%' : $f['off'];
?>
<div class="mj-flash" data-mj-flash data-mj-end="<?php echo esc_attr( (string) ( $end * 1000 ) ); ?>">
	<div class="mj-ticker" aria-hidden="true">
		<div class="mj-ticker__track">
			<?php for ( $k = 0; $k < 6; $k++ ) : ?>
				<?php foreach ( $tick as $t ) : ?>
					<span><?php echo esc_html( $t ); ?></span><i>✶</i>
				<?php endforeach; ?>
			<?php endfor; ?>
		</div>
	</div>
	<div class="mj-wrap mj-flash__in">
		<div class="mj-flash__text">
			<?php echo yf_mj_eyebrow( yf_mj_t( $s['eyebrow'] ?? '' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
			<h2 class="mj-flash__title" id="<?php echo esc_attr( $uid ); ?>-t" data-mj-split><?php echo yf_mj_title( $title ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h2>
			<p class="mj-flash__pct mj-num" aria-hidden="true"><?php echo esc_html( $pct ); ?></p>
			<div class="mj-flip" data-mj-flip role="timer" aria-label="<?php esc_attr_e( 'Time left in the sale', 'yalla-flora' ); ?>">
				<?php
				$dd    = (int) floor( $left / 86400 );
				$h     = (int) floor( ( $left % 86400 ) / 3600 );
				$m     = (int) floor( ( $left % 3600 ) / 60 );
				$sec   = $left % 60;
				$parts = array(
					'd' => array( sprintf( '%02d', min( 99, $dd ) ), _x( 'days', 'sale clock', 'yalla-flora' ) ),
					'h' => array( sprintf( '%02d', $h ), _x( 'hours', 'sale clock', 'yalla-flora' ) ),
					'm' => array( sprintf( '%02d', $m ), _x( 'min', 'sale clock', 'yalla-flora' ) ),
					's' => array( sprintf( '%02d', $sec ), _x( 'sec', 'sale clock', 'yalla-flora' ) ),
				);
				if ( ! $dd ) {
					unset( $parts['d'] );
				}
				$first = true;
				foreach ( $parts as $k => $p ) :
					if ( ! $first ) {
						echo '<span class="mj-flip__sep" aria-hidden="true">:</span>';
					}
					$first = false;
					?>
					<span class="mj-flip__grp" data-mj-unit="<?php echo esc_attr( $k ); ?>">
						<span class="mj-flip__digits">
							<?php foreach ( str_split( $p[0] ) as $dgt ) : ?>
								<span class="mj-flip__d mj-num" data-v="<?php echo esc_attr( $dgt ); ?>"><b><?php echo esc_html( $dgt ); ?></b></span>
							<?php endforeach; ?>
						</span>
						<span class="mj-mono mj-flip__u"><?php echo esc_html( $p[1] ); ?></span>
					</span>
				<?php endforeach; ?>
			</div>
			<div class="mj-actions">
				<a class="mj-btn" href="<?php echo esc_url( add_query_arg( 'mj_sale', '1', wc_get_page_permalink( 'shop' ) ) ); ?>"><span><?php esc_html_e( 'Shop the sale', 'yalla-flora' ); ?></span><?php echo yf_mj_arrow(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></a>
			</div>
			<?php if ( '' !== $lead ) : ?>
				<p class="mj-flash__note"><?php echo esc_html( $lead ); ?></p>
			<?php endif; ?>
		</div>
		<?php if ( $cards ) : ?>
			<div class="mj-deck" data-mj-deck data-mj-cursor="drag" aria-roledescription="<?php esc_attr_e( 'deck', 'yalla-flora' ); ?>">
				<div class="mj-seal" aria-hidden="true">
					<svg viewBox="0 0 130 130"><defs><path id="<?php echo esc_attr( $uid ); ?>-c" d="M65,65 m-52,0 a52,52 0 1,1 104,0 a52,52 0 1,1 -104,0"/></defs><text textLength="322" lengthAdjust="spacingAndGlyphs"><textPath href="#<?php echo esc_attr( $uid ); ?>-c" textLength="322" lengthAdjust="spacingAndGlyphs"><?php echo esc_html( $seal ); ?></textPath></text></svg>
					<span class="mj-seal__core mj-num"><?php echo esc_html( $pct ); ?></span>
				</div>
				<?php foreach ( $cards as $k => $d ) : ?>
					<article class="mj-deck__card" style="--k:<?php echo (int) $k; ?>;<?php echo esc_attr( yf_mj_tint( $d['rgb'] ) ); ?>" data-k="<?php echo (int) $k; ?>">
						<p class="mj-mono mj-deck__top">No. <span class="mj-num"><?php echo esc_html( $d['no'] ); ?></span><?php echo $d['today'] ? ' · ' . esc_html__( 'Same-day', 'yalla-flora' ) : ''; ?></p>
						<a class="mj-deck__obj" href="<?php echo esc_url( $d['link'] ); ?>" tabindex="-1" aria-hidden="true" draggable="false"><?php echo yf_mj_obj( $d, '', array( 'alt' => '', 'sizes' => '(min-width: 900px) 260px, 60vw' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></a>
						<h3 class="mj-deck__name"><a href="<?php echo esc_url( $d['link'] ); ?>" draggable="false"><?php echo esc_html( $d['name'] ); ?></a></h3>
						<p class="mj-deck__price mj-num" data-mj-price data-was="<?php echo esc_attr( $d['was'] ); ?>" data-now="<?php echo esc_attr( $d['price'] ); ?>"><?php echo '' !== $d['was'] ? '<s>' . esc_html( $d['was'] ) . '</s> ' : ''; ?><span><?php echo esc_html( $d['price'] ); ?></span></p>
						<?php echo yf_mj_add( $d ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
					</article>
				<?php endforeach; ?>
				<p class="mj-deck__hint mj-mono" aria-hidden="true"><?php esc_html_e( 'Swipe the deck', 'yalla-flora' ); ?></p>
			</div>
		<?php endif; ?>
	</div>
	<?php if ( $tiles ) : ?>
		<ul class="mj-wrap mj-offers">
			<?php foreach ( $tiles as $t ) : ?>
				<?php $d = $t['image'] ? yf_mj_pdata( $t['image'] ) : null; ?>
				<li class="mj-offer mj-glass" data-mj-reveal>
					<?php if ( $d ) : ?>
						<span class="mj-offer__obj"><?php echo yf_mj_obj( $d, '', array( 'alt' => '', 'small' => true ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
					<?php endif; ?>
					<div>
						<p class="mj-mono mj-rose"><?php echo esc_html( $t['label'] ); ?></p>
						<h3 class="mj-offer__t"><?php echo '' !== $t['link'] ? '<a href="' . esc_url( $t['link'] ) . '">' . esc_html( $t['title'] ) . '</a>' : esc_html( $t['title'] ); ?></h3>
						<p class="mj-offer__x"><?php echo esc_html( $t['text'] ); ?></p>
					</div>
				</li>
			<?php endforeach; ?>
		</ul>
	<?php endif; ?>
</div>
