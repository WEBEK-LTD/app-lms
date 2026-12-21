<?php
/**
 * Ruban home: the reviews summary and the deck of note cards
 * (docs/RUBAN.md §6.16, §6.17). Real reviews only (inc/modules/ruban/
 * home-reviews.php); with none, only the shop's managers see a hint.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$rb_rv = function_exists( 'yf_rb_reviews' ) ? yf_rb_reviews() : null;
if ( ! $rb_rv ) {
	if ( function_exists( 'yf_rb_admin_hint' ) && function_exists( 'yf_admin_url' ) ) {
		echo yf_rb_admin_hint( __( 'Reviews section: shows once the first review is approved. Add reviews in Flora Admin › Reviews.', 'yalla-flora' ), yf_admin_url( 'reviews' ), __( 'Open Reviews', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
	}
	return;
}
$rb_cards = $rb_rv['items'];
$rb_n     = count( $rb_cards );
// Fan places: the front card, then one each side, then the outer pair.
$rb_fan = array( 0, -1, 1, -2, 2 );
$rb_g   = $rb_rv['google'];
?>
<section class="rb-sec rb-rev" id="reviews" aria-labelledby="reviews-t" data-rb-rev>
	<div class="rb-sec__in">
		<span class="rb-anchor rb-anchor--rev1" data-rb-anchor="rev:1" aria-hidden="true"></span>
		<span class="rb-anchor rb-anchor--rev2" data-rb-anchor="rev:2" aria-hidden="true"></span>
		<span class="rb-anchor rb-anchor--rev3" data-rb-anchor="rev:3" aria-hidden="true"></span>
		<div class="rb-rev__in">
			<div class="rb-rev__sum">
				<p class="rb-kick"><i aria-hidden="true"></i><span><?php esc_html_e( 'Reviews', 'yalla-flora' ); ?></span></p>
				<h2 class="rb-h2" id="reviews-t"><?php echo yf_rb_two_tone( __( 'Kind notes from {people who sent flowers}', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h2>
				<?php if ( $rb_rv['count'] > 0 ) : ?>
					<div class="rb-score">
						<span class="rb-score__big"><?php echo esc_html( yf_num( $rb_rv['average'], 1 ) ); ?></span>
						<div>
							<?php echo yf_rb_stars( $rb_rv['average'], 26 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- icons. ?>
							<small>
								<span class="screen-reader-text">
									<?php
									/* translators: %s: average rating, e.g. 4.8 */
									echo esc_html( sprintf( __( 'Rated %s out of 5', 'yalla-flora' ), yf_num( $rb_rv['average'], 1 ) ) );
									?>
								</span>
								<?php
								if ( $rb_rv['verified'] ) {
									esc_html_e( 'from verified orders', 'yalla-flora' );
								} else {
									/* translators: %s: number of rated reviews */
									echo esc_html( sprintf( _n( 'from %s review', 'from %s reviews', $rb_rv['count'], 'yalla-flora' ), yf_num( $rb_rv['count'] ) ) );
								}
								?>
							</small>
						</div>
					</div>
					<ul class="rb-bars" aria-label="<?php esc_attr_e( 'Ratings', 'yalla-flora' ); ?>">
						<?php foreach ( $rb_rv['bars'] as $rb_s => $rb_pc ) : ?>
							<li style="<?php echo esc_attr( '--w:' . (int) $rb_pc . '%' ); ?>">
								<span class="rb-bars__k"><?php echo esc_html( yf_num( $rb_s ) ); ?><span aria-hidden="true">★</span><span class="screen-reader-text"> <?php esc_html_e( 'stars', 'yalla-flora' ); ?></span></span>
								<i aria-hidden="true"><b></b></i>
								<span class="rb-bars__v"><?php echo esc_html( yf_num( $rb_pc ) . '%' ); ?></span>
							</li>
						<?php endforeach; ?>
					</ul>
				<?php endif; ?>
				<ul class="rb-src">
					<?php foreach ( $rb_rv['sources'] as $rb_k => $rb_src ) : ?>
						<li class="rb-src__c<?php echo 0 === $rb_k ? ' is-on' : ''; ?>"><?php yf_e_icon( 'woo' === $rb_src['key'] ? 'verified' : 'format_quote', 18 ); ?><span><?php echo esc_html( $rb_src['label'] ); ?></span><b><?php echo esc_html( yf_num( $rb_src['count'] ) ); ?></b></li>
					<?php endforeach; ?>
					<?php if ( $rb_g ) : ?>
						<li class="rb-src__c rb-src__c--g">
							<?php if ( '' !== $rb_g['url'] ) : ?><a href="<?php echo esc_url( $rb_g['url'] ); ?>" rel="noopener" target="_blank"><?php endif; ?>
							<?php yf_e_icon( 'travel_explore', 18 ); ?>
							<span>
								<?php
								/* translators: %s: the Google rating the shop typed, e.g. 4.8 */
								echo esc_html( sprintf( __( 'Google rating %s', 'yalla-flora' ), yf_num( $rb_g['rating'], 1 ) ) );
								?>
							</span>
							<?php if ( $rb_g['count'] ) : ?><b><?php echo esc_html( yf_num( $rb_g['count'] ) ); ?></b><?php endif; ?>
							<?php if ( '' !== $rb_g['url'] ) : ?></a><?php endif; ?>
						</li>
					<?php endif; ?>
				</ul>
			</div>
			<div class="rb-deck" data-rb-deck>
				<span class="rb-nc__knot" data-rb-anchor="rev:4" data-rb-bow="110" data-rb-rotate="-8" data-rb-after="rev" aria-hidden="true"></span>
				<ol class="rb-deck__cards" aria-label="<?php esc_attr_e( 'Notes from customers', 'yalla-flora' ); ?>">
					<?php foreach ( $rb_cards as $rb_i => $rb_c ) : ?>
						<?php
						$rb_k   = $rb_fan[ $rb_i ];
						$rb_who = $rb_c['author'] . ( '' !== $rb_c['city'] ? ' · ' . $rb_c['city'] : '' );
						$rb_t   = $rb_c['tint'] ? '--t1:' . $rb_c['tint'][0] . ';--t2:' . $rb_c['tint'][1] . ';' : '';
						?>
						<li class="rb-nc<?php echo 0 === $rb_i ? ' is-front' : ''; ?>" style="<?php echo esc_attr( '--k:' . $rb_k . ';--ak:' . abs( $rb_k ) . ';' . $rb_t ); ?>" data-rb-nc aria-hidden="<?php echo 0 === $rb_i ? 'false' : 'true'; ?>">
							<figure class="rb-nc__in">
								<?php if ( $rb_c['rating'] > 0 ) : ?>
									<?php echo yf_rb_stars( $rb_c['rating'], 20 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- icons. ?>
									<span class="screen-reader-text">
										<?php
										/* translators: %s: rating out of 5 */
										echo esc_html( sprintf( __( 'Rated %s out of 5', 'yalla-flora' ), yf_num( $rb_c['rating'], 0 ) ) );
										?>
									</span>
								<?php endif; ?>
								<blockquote class="rb-nc__q"<?php echo '' !== $rb_c['lang'] ? ' lang="' . esc_attr( $rb_c['lang'] ) . '"' : ''; ?>><p dir="auto"><?php echo esc_html( $rb_c['text'] ); ?></p></blockquote>
								<figcaption class="rb-nc__who">
									<?php if ( '' !== $rb_c['product'] ) : ?>
										<span class="rb-nc__th" aria-hidden="true">
											<?php if ( '' !== $rb_c['cut'] ) : ?>
												<img src="<?php echo esc_url( $rb_c['cut'] ); ?>" alt="" loading="lazy" decoding="async">
											<?php endif; ?>
										</span>
									<?php endif; ?>
									<span class="rb-nc__by">
										<b dir="auto"><?php echo esc_html( $rb_who ); ?></b>
										<?php if ( '' !== $rb_c['product'] ) : ?>
											<small>
												<?php
												/* translators: %s: product name */
												$rb_bought = sprintf( __( 'Bought %s', 'yalla-flora' ), $rb_c['product'] );
												if ( '' !== $rb_c['url'] ) {
													echo '<a href="' . esc_url( $rb_c['url'] ) . '" tabindex="' . ( 0 === $rb_i ? '0' : '-1' ) . '">' . esc_html( $rb_bought ) . '</a>';
												} else {
													echo esc_html( $rb_bought );
												}
												?>
											</small>
										<?php endif; ?>
									</span>
									<?php if ( $rb_c['verified'] ) : ?>
										<span class="rb-nc__vf"><?php yf_e_icon( 'verified', 15 ); ?><?php esc_html_e( 'Verified order', 'yalla-flora' ); ?></span>
									<?php endif; ?>
								</figcaption>
							</figure>
						</li>
					<?php endforeach; ?>
				</ol>
				<?php if ( $rb_n > 1 ) : ?>
					<div class="rb-deck__ctl">
						<button type="button" class="rb-deck__arr" data-rb-deck-prev aria-label="<?php esc_attr_e( 'Previous review', 'yalla-flora' ); ?>"><?php yf_e_icon( yf_rtl() ? 'arrow_forward' : 'arrow_back', 22 ); ?></button>
						<span class="rb-deck__dots" aria-hidden="true">
							<?php for ( $rb_d = 0; $rb_d < $rb_n; $rb_d++ ) : ?>
								<i<?php echo 0 === $rb_d ? ' class="is-on"' : ''; ?>></i>
							<?php endfor; ?>
						</span>
						<button type="button" class="rb-deck__arr rb-deck__arr--f" data-rb-deck-next aria-label="<?php esc_attr_e( 'Next review', 'yalla-flora' ); ?>"><?php yf_e_icon( yf_rtl() ? 'arrow_back' : 'arrow_forward', 22 ); ?></button>
						<span class="rb-deck__hint"><?php esc_html_e( 'Drag to shuffle', 'yalla-flora' ); ?></span>
						<span class="screen-reader-text" aria-live="polite" data-rb-deck-live></span>
					</div>
				<?php endif; ?>
			</div>
		</div>
	</div>
</section>
