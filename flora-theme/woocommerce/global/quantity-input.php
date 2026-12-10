<?php
/**
 * Quantity: a stepper (− and + around the number). Without JavaScript the
 * number field works on its own.
 *
 * @see     https://woocommerce.com/document/template-structure/
 * @package YallaFlora
 * @version 9.4.0
 */

defined( 'ABSPATH' ) || exit;

/* translators: %s: Quantity. */
$label    = ! empty( $args['product_name'] ) ? sprintf( esc_html__( '%s quantity', 'yalla-flora' ), wp_strip_all_tags( $args['product_name'] ) ) : esc_html__( 'Quantity', 'yalla-flora' );
$type     = isset( $type ) ? $type : 'number';
$readonly = isset( $readonly ) ? (bool) $readonly : false;
$stepper  = 'number' === $type && ! $readonly;
?>
<div class="quantity<?php echo $stepper ? ' yf-qty' : ''; ?>"<?php echo $stepper ? ' data-yf-qty' : ''; ?>>
	<?php do_action( 'woocommerce_before_quantity_input_field' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
	<?php if ( $stepper ) : ?>
		<button type="button" class="yf-qty__btn" data-yf-step="-1" aria-label="<?php esc_attr_e( 'One less', 'yalla-flora' ); ?>" tabindex="-1"><?php yf_e_icon( 'minus', 16 ); ?></button>
	<?php endif; ?>
	<label class="screen-reader-text" for="<?php echo esc_attr( $input_id ); ?>"><?php echo esc_html( $label ); ?></label>
	<input
		type="<?php echo esc_attr( $type ); ?>"
		<?php echo $readonly ? 'readonly="readonly"' : ''; ?>
		id="<?php echo esc_attr( $input_id ); ?>"
		class="<?php echo esc_attr( join( ' ', (array) $classes ) ); ?> yf-qty__input"
		name="<?php echo esc_attr( $input_name ); ?>"
		value="<?php echo esc_attr( $input_value ); ?>"
		aria-label="<?php esc_attr_e( 'Product quantity', 'yalla-flora' ); ?>"
		<?php if ( in_array( $type, array( 'text', 'search', 'tel', 'url', 'email', 'password' ), true ) ) : ?>
			size="4"
		<?php endif; ?>
		min="<?php echo esc_attr( $min_value ); ?>"
		max="<?php echo esc_attr( 0 < $max_value ? $max_value : '' ); ?>"
		<?php if ( ! $readonly ) : ?>
			step="<?php echo esc_attr( $step ); ?>"
			placeholder="<?php echo esc_attr( $placeholder ); ?>"
			inputmode="<?php echo esc_attr( $inputmode ); ?>"
			autocomplete="<?php echo esc_attr( isset( $autocomplete ) ? $autocomplete : 'on' ); ?>"
		<?php endif; ?>
	/>
	<?php if ( $stepper ) : ?>
		<button type="button" class="yf-qty__btn" data-yf-step="1" aria-label="<?php esc_attr_e( 'One more', 'yalla-flora' ); ?>" tabindex="-1"><?php yf_e_icon( 'plus', 16 ); ?></button>
	<?php endif; ?>
	<?php do_action( 'woocommerce_after_quantity_input_field' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
</div>
