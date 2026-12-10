<?php
/**
 * Section: kind words — one quote at a time in large italic display serif,
 * stars in pollen gold, the name and area under a hairline. Arrows and a
 * counter; swipe on phones; never moves by itself.
 *
 * @package YallaFlora
 * @var array $args id, s, ctx, uid, def.
 */

defined( 'ABSPATH' ) || exit;

$s     = $args['s'];
$uid   = $args['uid'];
$items = array_values(
	array_filter(
		(array) $s['items'],
		function ( $r ) {
			return '' !== trim( $r['quote'] );
		}
	)
);
if ( ! $items ) {
	echo yf_sec_note( __( 'Add a few words from clients to show them here.', 'yalla-flora' ), $args['ctx'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	return;
}
$n = count( $items );

echo yf_sec_open( $args, 'yf-s-quotes' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
?>
<div class="yf-wrap yf-s-quotes__grid">
	<div class="yf-s-quotes__head">
		<?php echo yf_sec_eyebrow( $s['eyebrow'], $s['no'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		<?php
		$heading = yf_sec_title( $s['title'], $uid . '-h', 'h2', 'yf-h3 yf-s-quotes__title' );
		echo '' !== $heading ? $heading : '<h2 id="' . esc_attr( $uid . '-h' ) . '" class="screen-reader-text">' . esc_html( $args['def']['title'] ) . '</h2>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		?>
		<span class="yf-s-quotes__mark" aria-hidden="true">&ldquo;</span>
	</div>
	<div class="yf-s-quotes__stage" data-yf-quotes aria-roledescription="carousel" aria-labelledby="<?php echo esc_attr( $uid . '-h' ); ?>">
		<div class="yf-s-quotes__slides" aria-live="polite">
			<?php foreach ( $items as $i => $q ) : ?>
				<figure class="yf-s-quotes__slide<?php echo 0 === $i ? ' is-on' : ''; ?>" data-yf-slide role="group" aria-roledescription="slide" aria-label="<?php echo esc_attr( sprintf( /* translators: 1: quote number, 2: number of quotes */ __( '%1$s of %2$s', 'yalla-flora' ), $i + 1, $n ) ); ?>"<?php echo 0 === $i ? '' : ' hidden'; ?>>
					<?php if ( ! empty( $q['image'] ) ) : ?>
						<span class="yf-arch yf-s-quotes__img">
							<?php
							echo yf_sec_img( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
								$q['image'],
								array(
									'size'  => 'yf-card',
									'sizes' => '120px',
									'w'     => 240,
									'h'     => 300,
									'alt'   => '',
									'art'   => '',
								)
							);
							?>
						</span>
					<?php endif; ?>
					<?php if ( $s['stars'] ) : ?>
						<?php echo yf_sec_stars( $q['rating'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
					<?php endif; ?>
					<blockquote class="yf-s-quotes__text"><p><?php echo esc_html( $q['quote'] ); ?></p></blockquote>
					<figcaption class="yf-s-quotes__who">
						<span class="yf-s-quotes__name"><?php echo esc_html( $q['name'] ); ?></span>
						<?php if ( '' !== trim( $q['place'] ) ) : ?>
							<span class="yf-s-quotes__place"><?php echo esc_html( $q['place'] ); ?></span>
						<?php endif; ?>
					</figcaption>
				</figure>
			<?php endforeach; ?>
		</div>
		<?php if ( $n > 1 ) : ?>
			<div class="yf-s-quotes__ctrl">
				<button type="button" class="yf-icon-btn yf-s-nav__btn" data-yf-prev aria-label="<?php esc_attr_e( 'Previous words', 'yalla-flora' ); ?>"><svg class="yf-flip" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7"/></svg></button>
				<span class="yf-s-quotes__count" aria-hidden="true"><b data-yf-now>01</b> / <?php echo esc_html( str_pad( (string) $n, 2, '0', STR_PAD_LEFT ) ); ?></span>
				<button type="button" class="yf-icon-btn yf-s-nav__btn" data-yf-next aria-label="<?php esc_attr_e( 'Next words', 'yalla-flora' ); ?>"><svg class="yf-flip" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M9 5l7 7-7 7"/></svg></button>
			</div>
		<?php endif; ?>
	</div>
</div>
</section>
