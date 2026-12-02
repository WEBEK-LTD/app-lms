<?php
/**
 * Product card in loops (theme override).
 *
 * @package Yalla
 * @version 3.6.0
 */

defined( 'ABSPATH' ) || exit;

global $product;

if ( empty( $product ) || ! $product->is_visible() ) {
	return;
}
?>
<li <?php wc_product_class( 'yac-prod-li', $product ); ?>>
	<?php yalla_ac_product_card( $product ); ?>
</li>
