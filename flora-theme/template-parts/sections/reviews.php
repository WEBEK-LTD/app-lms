<?php
/**
 * Section: reviews — the plain, semantic default every template can
 * replace (template-parts/<dir>/sections/reviews.php). Draws nothing while
 * there is no real review.
 *
 * @package YallaFlora
 * @var array $args id, s, ctx, uid, def.
 */

defined( 'ABSPATH' ) || exit;

if ( ! function_exists( 'yf_reviews_for_section' ) ) {
	return;
}
$s    = $args['s'];
$data = yf_reviews_for_section( $s );
if ( ! $data['items'] ) {
	echo yf_sec_note( __( 'No reviews to show yet, so visitors don’t see this section. Product reviews from your website and the ones you add in Flora Admin › Reviews appear here.', 'yalla-flora' ), $args['ctx'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	return;
}
$sum    = $data['summary'];
$google = $data['google'];
wp_enqueue_style( 'yf-reviews', YF_URI . 'assets/css/reviews.css', array(), YF_VERSION );

echo yf_sec_open( $args, 'yf-s-reviews' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
?>
<div class="yf-wrap">
	<?php echo yf_sec_head( $args ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>

	<?php if ( ( $sum && $sum['count'] ) || $google ) : ?>
		<div class="yf-rv-sum">
			<?php if ( $sum && $sum['count'] ) : ?>
				<p class="yf-rv-sum__avg">
					<?php echo yf_reviews_stars( $sum['average'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
					<span>
						<?php
						echo esc_html(
							sprintf(
								/* translators: 1: average rating, e.g. 4.8, 2: number of reviews */
								_n( '%1$s out of 5, from %2$s review', '%1$s out of 5, from %2$s reviews', $sum['count'], 'yalla-flora' ),
								yf_num( $sum['average'], 1 ),
								yf_num( $sum['count'] )
							)
						);
						?>
					</span>
				</p>
			<?php endif; ?>
			<?php if ( $google ) : ?>
				<p class="yf-rv-sum__google">
					<?php echo yf_reviews_stars( $google['rating'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
					<?php
					$gtext = $google['count']
						? sprintf(
							/* translators: 1: source name (Google), 2: rating, e.g. 4.7, 3: number of reviews */
							_n( '%1$s: %2$s out of 5 (%3$s review)', '%1$s: %2$s out of 5 (%3$s reviews)', $google['count'], 'yalla-flora' ),
							$google['label'],
							yf_num( $google['rating'], 1 ),
							yf_num( $google['count'] )
						)
						: sprintf(
							/* translators: 1: source name (Google), 2: rating, e.g. 4.7 */
							__( '%1$s: %2$s out of 5', 'yalla-flora' ),
							$google['label'],
							yf_num( $google['rating'], 1 )
						);
					?>
					<?php if ( '' !== $google['url'] ) : ?>
						<a href="<?php echo esc_url( $google['url'] ); ?>" target="_blank" rel="noopener"><?php echo esc_html( $gtext ); ?></a>
					<?php else : ?>
						<span><?php echo esc_html( $gtext ); ?></span>
					<?php endif; ?>
				</p>
			<?php endif; ?>
		</div>
	<?php endif; ?>

	<ul class="yf-rv-list" role="list">
		<?php foreach ( $data['items'] as $r ) : ?>
			<li class="yf-rv yf-rv--<?php echo esc_attr( $r['source'] ); ?>">
				<figure class="yf-rv__fig">
					<?php echo yf_reviews_stars( $r['rating'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
					<blockquote class="yf-rv__text"<?php echo '' !== $r['lang'] && $r['lang'] !== yf_lang() ? ' lang="' . esc_attr( $r['lang'] ) . '"' : ''; ?>>
						<?php echo wpautop( esc_html( $r['text'] ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped, then paragraphs. ?>
					</blockquote>
					<figcaption class="yf-rv__who">
						<span class="yf-rv__name"><?php echo esc_html( $r['author'] ); ?></span>
						<?php if ( '' !== $r['city'] ) : ?>
							<span class="yf-rv__city"><?php echo esc_html( $r['city'] ); ?></span>
						<?php endif; ?>
						<?php if ( $r['verified'] ) : ?>
							<span class="yf-rv__verified"><?php esc_html_e( 'Verified buyer', 'yalla-flora' ); ?></span>
						<?php endif; ?>
						<span class="yf-rv__source">
							<?php if ( '' !== $r['url'] ) : ?>
								<a href="<?php echo esc_url( $r['url'] ); ?>" target="_blank" rel="noopener nofollow"><?php echo esc_html( $r['source_label'] ); ?></a>
							<?php else : ?>
								<?php echo esc_html( $r['source_label'] ); ?>
							<?php endif; ?>
						</span>
						<?php if ( ! empty( $s['show_product'] ) && '' !== $r['product_name'] ) : ?>
							<a class="yf-rv__product" href="<?php echo esc_url( $r['product_url'] ); ?>"><?php echo esc_html( $r['product_name'] ); ?></a>
						<?php endif; ?>
						<?php if ( ! empty( $s['show_date'] ) ) : ?>
							<time class="yf-rv__date" datetime="<?php echo esc_attr( $r['date'] ); ?>"><?php echo esc_html( $r['date_label'] ); ?></time>
						<?php endif; ?>
					</figcaption>
				</figure>
			</li>
		<?php endforeach; ?>
	</ul>
</div>
</section>
