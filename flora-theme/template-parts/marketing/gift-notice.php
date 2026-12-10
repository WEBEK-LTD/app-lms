<?php
/**
 * Product page: free gift notes on card tags.
 *
 * @package YallaFlora
 *
 * @var array $args notes (string[]).
 */

defined( 'ABSPATH' ) || exit;

if ( empty( $args['notes'] ) ) {
	return;
}
?>
<div class="yf-mk-giftnotes">
	<?php foreach ( (array) $args['notes'] as $yf_note ) : ?>
		<p class="yf-tag yf-mk-tag"><span class="yf-mk-tag__k"><?php esc_html_e( 'With love', 'yalla-flora' ); ?></span> <?php echo esc_html( $yf_note ); ?></p>
	<?php endforeach; ?>
</div>
