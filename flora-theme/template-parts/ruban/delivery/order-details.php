<?php
/**
 * Ruban: the delivery on the thank-you page and in the account's order
 * (replaces template-parts/delivery/order-details.php while Ruban draws
 * the page). The same details; every line the customer typed is isolated
 * so it keeps its own reading order on an Arabic page: phone numbers and
 * emails left to right, names and addresses in their own direction.
 *
 * @package YallaFlora
 *
 * @var array $args order (WC_Order), details (key => {label, value, url?}).
 */

defined( 'ABSPATH' ) || exit;

$rb_details = (array) $args['details'];
$rb_card    = isset( $rb_details['card'] ) ? $rb_details['card'] : null;
unset( $rb_details['card'] );
$rb_line = static function ( $line ) {
	$line = trim( (string) $line );
	if ( '' === $line ) {
		return '';
	}
	if ( is_email( $line ) || preg_match( '/^\+?[0-9][0-9\s().\-]{4,}$/', $line ) ) {
		return '<span dir="ltr">' . esc_html( $line ) . '</span>';
	}
	return '<bdi>' . esc_html( $line ) . '</bdi>';
};
?>
<section class="yf-dlv-order" aria-labelledby="yf-dlv-order-t">
	<h2 class="yf-h3 yf-dlv-order__title" id="yf-dlv-order-t"><?php echo yf_rb_two_tone( __( 'The {delivery}', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h2>
	<div class="yf-dlv-order__grid">
		<dl class="yf-dlv-order__list">
			<?php foreach ( $rb_details as $rb_d ) : ?>
				<div>
					<dt><?php echo esc_html( $rb_d['label'] ); ?></dt>
					<dd>
						<?php if ( isset( $rb_d['url'] ) ) : ?>
							<a href="<?php echo esc_url( $rb_d['url'] ); ?>" target="_blank" rel="noopener nofollow"><?php esc_html_e( 'Open the map', 'yalla-flora' ); ?></a>
						<?php else : ?>
							<?php echo implode( '<br>', array_filter( array_map( $rb_line, preg_split( '/\r\n|\r|\n/', (string) $rb_d['value'] ) ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- each line escaped above. ?>
						<?php endif; ?>
					</dd>
				</div>
			<?php endforeach; ?>
		</dl>
		<?php if ( $rb_card ) : ?>
			<figure class="yf-dlv-order__card">
				<div class="yf-tag yf-cardw__tag">
					<p class="yf-cardw__text" dir="auto"><?php echo nl2br( esc_html( $rb_card['value'] ) ); ?></p>
				</div>
				<figcaption class="yf-cardw__cap"><?php echo esc_html( $rb_card['label'] ); ?></figcaption>
			</figure>
		<?php endif; ?>
	</div>
</section>
