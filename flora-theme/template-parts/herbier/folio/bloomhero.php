<?php
/**
 * Herbier section: the BLOOM hero (docs/GREENHOUSE.md §6.3–6.4).
 *
 * The giant word (BLOOM, or the admin's word for the language) with its O's
 * outlined so the sky shows through; nine glass petals that open from a bud
 * as the page scrolls; the bouquet cut-out rising out of them; the stem
 * slider of up to five products (the admin's hero products, else the best
 * sellers that have a cut-out); the glass tag; the lede with the real count.
 *
 * @package YallaFlora
 *
 * @var array $args { s: section, ctx: context }
 */

defined( 'ABSPATH' ) || exit;

$s     = isset( $args['s'] ) ? (array) $args['s'] : array();
$ids   = isset( $s['products'] ) ? array_filter( array_map( 'intval', (array) $s['products'] ) ) : array();
$rows  = yf_hb_hero_rows( $ids );
$count = count( yf_hb_rows() );
$fam   = yf_hb_family_labels();
$place = yf_hb_clock_place();

// The word: the section's own, else the admin's for this language, else BLOOM.
$word = isset( $s['word'] ) ? trim( (string) yf_hb_t( $s['word'] ) ) : '';
if ( '' === $word ) {
	$word = trim( (string) yf_opt_t( 'herbier.word', 'BLOOM' ) );
}
$word  = '' !== $word ? $word : 'BLOOM';
$chars = preg_split( '//u', $word, -1, PREG_SPLIT_NO_EMPTY );
$wordh = '';
$run   = '';
foreach ( (array) $chars as $c ) {
	if ( in_array( $c, array( 'O', 'o', '0' ), true ) ) {
		$run .= $c;
		continue;
	}
	if ( '' !== $run ) {
		$wordh .= '<span class="hb-bh__o">' . esc_html( $run ) . '</span>';
		$run    = '';
	}
	$wordh .= esc_html( $c );
}
if ( '' !== $run ) {
	$wordh .= '<span class="hb-bh__o">' . esc_html( $run ) . '</span>';
}

$lede = isset( $s['lead'] ) ? trim( (string) yf_hb_t( $s['lead'] ) ) : '';
$cta  = isset( $s['cta'] ) && is_array( $s['cta'] ) ? $s['cta'] : array();
$shop = yf_wc() ? wc_get_page_permalink( 'shop' ) : home_url( '/' );
?>
<div class="hb-bh" data-hb-hero data-yf-fx-hero data-auto="<?php echo esc_attr( count( $rows ) > 1 ? '6000' : '0' ); ?>">
	<div class="hb-bh__line"><?php echo yf_hb_sunclock_html( 'line' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></div>
	<p class="hb-bh__word" aria-hidden="true" data-hb-hero-word data-hb-fit="shrink"><?php echo $wordh; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above. ?></p>

	<?php if ( $rows ) : ?>
		<div class="hb-bh__stage" data-hb-hero-stage data-yf-fx-floor>
			<div class="hb-bh__bloom" aria-hidden="true">
				<?php
				for ( $i = 0; $i < 9; $i++ ) {
					$a  = -100 + $i * 25;
					$sc = 0.85 + 0.25 * abs( cos( $i ) );
					$op = 0.45 + 0.3 * abs( sin( $i * 1.3 ) );
					echo '<i class="hb-bh__pt" style="--a:' . (int) $a . 'deg;--s:' . esc_attr( round( $sc, 2 ) ) . ';--o:' . esc_attr( round( $op, 2 ) ) . ';--i:' . (int) $i . '"></i>';
				}
				?>
			</div>
			<?php foreach ( $rows as $k => $r ) : ?>
				<a class="hb-bh__flower<?php echo 0 === $k ? ' is-on' : ''; ?>" href="<?php echo esc_url( $r['u'] ); ?>" data-hb-hero-img tabindex="-1"<?php echo 0 === $k ? '' : ' aria-hidden="true"'; ?>>
					<?php if ( '' !== $r['cl'] ) : ?>
						<img class="hb-cut" src="<?php echo esc_url( $r['cl'] ); ?>" width="<?php echo (int) $r['cw']; ?>" height="<?php echo (int) $r['ch']; ?>" alt="<?php echo esc_attr( $r['n'] ); ?>"<?php echo 0 === $k ? ' fetchpriority="high"' : ' loading="lazy"'; ?> decoding="async">
					<?php else : ?>
						<?php echo yf_hb_cut_img( $r['id'], 'lg', array( 'loading' => 0 === $k ? 'eager' : 'lazy' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
					<?php endif; ?>
				</a>
			<?php endforeach; ?>
		</div>

		<?php if ( count( $rows ) > 1 ) : ?>
			<div class="hb-bh__stem" role="tablist" aria-label="<?php esc_attr_e( 'Featured bouquets', 'yalla-flora' ); ?>">
				<span class="hb-bh__ln" aria-hidden="true"></span>
				<span class="hb-bh__leaf" aria-hidden="true"></span><span class="hb-bh__leaf hb-bh__leaf--b" aria-hidden="true"></span>
				<?php foreach ( $rows as $k => $r ) : ?>
					<button type="button" class="hb-bud<?php echo 0 === $k ? ' is-on' : ''; ?>" role="tab" aria-selected="<?php echo 0 === $k ? 'true' : 'false'; ?>" data-hb-bud="<?php echo (int) $k; ?>"
						data-no="<?php echo esc_attr( yf_hb_no( $r['no'] ) ); ?>" data-n="<?php echo esc_attr( $r['n'] ); ?>" data-u="<?php echo esc_url( $r['u'] ); ?>"
						data-fam="<?php echo esc_attr( isset( $fam[ $r['f'] ] ) ? $fam[ $r['f'] ][0] : '' ); ?>" data-pt="<?php echo esc_attr( $r['pt'] ); ?>" data-rt="<?php echo esc_attr( $r['rt'] ); ?>" data-sd="<?php echo $r['sd'] ? '1' : '0'; ?>">
						<span class="hb-bud__img"><?php echo yf_hb_cut_img( $r['id'], 'sm', array( 'alt' => '' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></span>
						<span class="hb-bud__n hb-m"><span><?php echo esc_html( str_pad( (string) ( $k + 1 ), 2, '0', STR_PAD_LEFT ) ); ?></span><span class="hb-bud__name"> · <?php echo esc_html( $r['n'] ); ?></span></span>
						<span class="hb-vh"><?php echo esc_html( $r['n'] ); ?></span>
					</button>
				<?php endforeach; ?>
			</div>
		<?php endif; ?>

		<?php $r = $rows[0]; ?>
		<a data-yf-fx-keep-clear class="hb-bh__tag hb-glass" href="<?php echo esc_url( $r['u'] ); ?>" data-hb-hero-tag aria-live="polite">
			<span class="hb-bh__tag-top hb-m"><span><?php esc_html_e( 'No.', 'yalla-flora' ); ?> <span data-t="no"><?php echo esc_html( yf_hb_no( $r['no'] ) ); ?></span></span><span class="hb-bh__sd" data-t="sd"<?php echo $r['sd'] ? '' : ' hidden'; ?>><?php esc_html_e( 'Same-day', 'yalla-flora' ); ?></span></span>
			<b class="hb-bh__tag-n" data-t="n"><?php echo esc_html( $r['n'] ); ?></b>
			<span class="hb-bh__r"><span><?php esc_html_e( 'Family', 'yalla-flora' ); ?></span><b data-t="fam"><?php echo esc_html( isset( $fam[ $r['f'] ] ) ? $fam[ $r['f'] ][0] : '—' ); ?></b></span>
			<span class="hb-bh__r"><span><?php esc_html_e( 'Price', 'yalla-flora' ); ?></span><b><s data-t="rt"><?php echo esc_html( $r['rt'] ); ?></s> <span data-t="pt"><?php echo esc_html( $r['pt'] ); ?></span></b></span>
		</a>
	<?php endif; ?>

	<div class="hb-bh__lede" data-yf-fx-keep-clear>
		<h1 class="hb-bh__p">
			<?php
			if ( '' !== $lede ) {
				echo yf_hb_title( $lede ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
			} elseif ( '' !== $place ) {
				/* translators: 1: number of products, 2: a city */
				echo wp_kses( sprintf( __( '<b>%1$s flowers</b>, read by colour and tied by hand, at the door in %2$s today.', 'yalla-flora' ), esc_html( number_format_i18n( $count ) ), esc_html( $place ) ), array( 'b' => array() ) );
			} else {
				/* translators: %s: number of products */
				echo wp_kses( sprintf( __( '<b>%s flowers</b>, read by colour and tied by hand, at the door today.', 'yalla-flora' ), esc_html( number_format_i18n( $count ) ) ), array( 'b' => array() ) );
			}
			?>
		</h1>
		<?php if ( $cta ) : ?>
			<?php echo yf_hb_ctas( $cta ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<?php else : ?>
			<a class="hb-btn" href="<?php echo esc_url( $shop ); ?>" data-hb-magnet><?php esc_html_e( 'Open the greenhouse', 'yalla-flora' ); ?><span class="hb-btn__arrow" aria-hidden="true"><?php echo yf_hb_icon( 'arrow_forward', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span></a>
		<?php endif; ?>
	</div>

	<p class="hb-bh__scroll hb-m" aria-hidden="true"><span><?php esc_html_e( 'Scroll · it opens', 'yalla-flora' ); ?></span><i></i></p>
</div>
