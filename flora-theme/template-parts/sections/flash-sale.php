<?php
/**
 * Section: flash sale — a deep wine band with the heading, a countdown in
 * large figures and a seal, and the sale's bouquets on a paper shelf pulled
 * up into the band. Shows nothing once the sale is over (a note in the
 * builders).
 *
 * @package YallaFlora
 * @var array $args id, s, ctx, uid, def.
 */

defined( 'ABSPATH' ) || exit;

$s   = $args['s'];
$ctx = $args['ctx'];
$ids = array();
$end = null;

if ( 'campaign' === $s['source'] && function_exists( 'yf_flash_sale_products' ) ) {
	foreach ( (array) yf_flash_sale_products( (int) $s['campaign'] ) as $p ) {
		$pid = is_object( $p ) && method_exists( $p, 'get_id' ) ? (int) $p->get_id() : absint( $p );
		if ( $pid ) {
			$ids[] = $pid;
		}
	}
	$ids = array_slice( array_values( array_unique( $ids ) ), 0, max( 1, (int) $s['q_limit'] ) );
	// The sale ends when its first product's sale ends.
	if ( function_exists( 'yf_flash_sale_end' ) ) {
		foreach ( $ids as $pid ) {
			$e = yf_flash_sale_end( function_exists( 'wc_get_product' ) ? wc_get_product( $pid ) : $pid );
			if ( $e instanceof DateTimeInterface ) {
				$ts = $e->getTimestamp();
			} elseif ( is_numeric( $e ) ) {
				$ts = (int) $e;
			} elseif ( is_string( $e ) && '' !== $e ) {
				$ts = strtotime( $e );
			} else {
				$ts = 0;
			}
			if ( $ts && ( null === $end || $ts < $end ) ) {
				$end = $ts;
			}
		}
	}
} elseif ( 'campaign' === $s['source'] && function_exists( 'yf_marketing_flash_band' ) ) {
	// The marketing module draws its own band.
	$band = yf_marketing_flash_band(
		array(
			'title'   => $s['title'],
			'eyebrow' => $s['eyebrow'],
			'limit'   => (int) $s['q_limit'],
		)
	);
	if ( is_string( $band ) && '' !== trim( $band ) ) {
		echo yf_sec_open( $args, 'yf-s-flash yf-s-flash--band' ) . '<h2 id="' . esc_attr( $args['uid'] . '-h' ) . '" class="screen-reader-text">' . esc_html( $args['def']['title'] ) . '</h2>' . $band . '</section>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- the marketing module's markup.
	} else {
		echo yf_sec_note( __( 'No flash sale is running. This band appears by itself when one starts.', 'yalla-flora' ), $ctx ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	}
	return;
} elseif ( 'manual' === $s['source'] ) {
	$ids = yf_sections_product_ids( $s, 'q' );
	if ( '' !== trim( $s['end'] ) ) {
		try {
			$dt  = new DateTimeImmutable( trim( $s['end'] ), wp_timezone() );
			$end = $dt->getTimestamp();
		} catch ( Exception $e ) {
			$end = null;
		}
	}
}

if ( ! $ids || ( null !== $end && $end <= time() ) ) {
	echo yf_sec_note( __( 'No flash sale is running. This band appears by itself when one starts.', 'yalla-flora' ), $ctx ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	return;
}

$html = yf_sections_products_html(
	$ids,
	array(
		'layout'  => 'carousel',
		'context' => 'flash',
		'label'   => wp_strip_all_tags( str_replace( array( '{', '}' ), '', $s['title'] ) ),
	)
);
if ( '' === $html ) {
	return;
}
$units = array(
	'd' => _x( 'days', 'sale clock', 'yalla-flora' ),
	'h' => _x( 'hours', 'sale clock', 'yalla-flora' ),
	'm' => _x( 'min', 'sale clock', 'yalla-flora' ),
	's' => _x( 'sec', 'sale clock', 'yalla-flora' ),
);
$left  = null !== $end ? max( 0, $end - time() ) : 0;
$parts = array(
	'd' => (int) floor( $left / DAY_IN_SECONDS ),
	'h' => (int) floor( ( $left % DAY_IN_SECONDS ) / HOUR_IN_SECONDS ),
	'm' => (int) floor( ( $left % HOUR_IN_SECONDS ) / MINUTE_IN_SECONDS ),
	's' => (int) ( $left % MINUTE_IN_SECONDS ),
);

echo yf_sec_open( $args, 'yf-s-flash' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
?>
<div class="yf-s-flash__band">
	<?php echo yf_sec_art( 'peony', 'yf-s-flash__art' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
	<div class="yf-wrap yf-s-flash__grid">
		<div class="yf-s-flash__text">
			<?php echo yf_sec_eyebrow( $s['eyebrow'], $s['no'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			<?php echo yf_sec_title( $s['title'], $args['uid'] . '-h', 'h2', 'yf-h2 yf-s-flash__title' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			<?php if ( '' !== trim( $s['lead'] ) ) : ?>
				<p class="yf-s-flash__lead"><?php echo esc_html( $s['lead'] ); ?></p>
			<?php endif; ?>
		</div>
		<div class="yf-s-flash__clock">
			<?php if ( null !== $end ) : ?>
				<div class="yf-s-count" data-yf-end="<?php echo esc_attr( gmdate( 'c', $end ) ); ?>" role="timer" aria-label="<?php esc_attr_e( 'Time left in the sale', 'yalla-flora' ); ?>">
					<?php foreach ( $units as $u => $word ) : ?>
						<span class="yf-s-count__cell<?php echo 'd' === $u && ! $parts['d'] ? ' is-zero' : ''; ?>" data-cell="<?php echo esc_attr( $u ); ?>">
							<b data-u="<?php echo esc_attr( $u ); ?>"><?php echo esc_html( str_pad( (string) $parts[ $u ], 2, '0', STR_PAD_LEFT ) ); ?></b>
							<small><?php echo esc_html( $word ); ?></small>
						</span>
					<?php endforeach; ?>
				</div>
			<?php endif; ?>
			<?php echo yf_sec_btn( $s['btn'], $s['btn_url'], yf_sec_shop_url(), 'light', 'yf-s-flash__btn' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		</div>
		<?php echo yf_sec_seal( __( 'Flash sale · while stems last', 'yalla-flora' ), 'yf-s-flash__seal', '' !== trim( $s['badge'] ) ? trim( $s['badge'] ) : 'flower' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
	</div>
</div>
<div class="yf-s-flash__shelf" data-yf-carousel>
	<?php echo $html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- product cards. ?>
	<div class="yf-s-nav yf-s-flash__nav">
		<button type="button" class="yf-icon-btn yf-s-nav__btn" data-yf-prev aria-label="<?php esc_attr_e( 'Previous bouquets', 'yalla-flora' ); ?>"><svg class="yf-flip" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7"/></svg></button>
		<button type="button" class="yf-icon-btn yf-s-nav__btn" data-yf-next aria-label="<?php esc_attr_e( 'More bouquets', 'yalla-flora' ); ?>"><svg class="yf-flip" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M9 5l7 7-7 7"/></svg></button>
	</div>
</div>
</section>
