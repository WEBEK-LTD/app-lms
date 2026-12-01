<?php
/**
 * Cart → Checkout → Done pill steps.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_ac_step  = isset( $args['step'] ) ? (int) $args['step'] : 1;
$yalla_ac_steps = array(
	1 => array( __( 'Cart', 'yalla' ), function_exists( 'wc_get_cart_url' ) ? wc_get_cart_url() : '' ),
	2 => array( __( 'Checkout', 'yalla' ), '' ),
	3 => array( __( 'Done', 'yalla' ), '' ),
);
?>
<ol class="yac-steps" aria-label="<?php esc_attr_e( 'Checkout progress', 'yalla' ); ?>">
	<?php foreach ( $yalla_ac_steps as $yalla_ac_n => $yalla_ac_s ) : ?>
		<li class="<?php echo $yalla_ac_n === $yalla_ac_step ? 'is-current' : ''; ?>"<?php echo $yalla_ac_n === $yalla_ac_step ? ' aria-current="step"' : ''; ?>>
			<?php if ( $yalla_ac_s[1] && $yalla_ac_n < $yalla_ac_step ) : ?>
				<a href="<?php echo esc_url( $yalla_ac_s[1] ); ?>"><?php echo (int) $yalla_ac_n . ' · ' . esc_html( $yalla_ac_s[0] ); ?></a>
			<?php else : ?>
				<?php echo (int) $yalla_ac_n . ' · ' . esc_html( $yalla_ac_s[0] ); ?>
			<?php endif; ?>
		</li>
	<?php endforeach; ?>
</ol>
