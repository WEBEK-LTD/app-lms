<?php
/**
 * Product loop start.
 *
 * @see     https://woocommerce.com/document/template-structure/
 * @package YallaFlora
 * @version 3.3.0
 */

defined( 'ABSPATH' ) || exit;

$yf_cols = (int) wc_get_loop_prop( 'columns' );
$yf_cols = $yf_cols ? $yf_cols : yf_shop_columns();
?>
<ul class="yf-grid yf-grid--loop products columns-<?php echo esc_attr( $yf_cols ); ?>" style="--yf-cols:<?php echo (int) $yf_cols; ?>" data-yf-grid>
