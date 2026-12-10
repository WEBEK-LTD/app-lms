<?php
/**
 * Email styles: inlined by WooCommerce into its emails. The frame itself
 * carries inline styles (inc/modules/mail/render.php); these rules dress
 * WooCommerce's own content (order table, addresses, notes) and the blocks
 * other modules print through WooCommerce's email hooks (.yf-email-box).
 *
 * @package YallaFlora
 * @version 9.8.0
 */

defined( 'ABSPATH' ) || exit;

if ( function_exists( 'yf_mail_design' ) ) {
	$yf_d = yf_mail_design( function_exists( 'yf_mail_wc_lang' ) ? yf_mail_wc_lang() : yf_lang() );
} else {
	$yf_d = array(
		'brand' => '#8e2c48',
		'ink'   => '#1f1a17',
		'ink2'  => '#5b524c',
		'ink3'  => '#8d847d',
		'line'  => '#e3d8c9',
		'soft'  => '#ebe1d3',
		'card'  => '#faf6f0',
		'bg'    => '#f3ece2',
		'head'  => "Georgia,'Times New Roman',serif",
		'body'  => 'Helvetica,Arial,sans-serif',
		'start' => is_rtl() ? 'right' : 'left',
		'end'   => is_rtl() ? 'left' : 'right',
		'rtl'   => is_rtl(),
	);
}
$yf_s = $yf_d['start'];
$yf_e = $yf_d['end'];
// phpcs:disable WordPress.Security.EscapeOutput.OutputNotEscaped -- CSS built from sanitised colours and fixed font stacks.
?>
#wrapper{background-color:<?php echo $yf_d['bg']; ?>;margin:0;padding:0;-webkit-text-size-adjust:none!important;width:100%}
#body_content_inner{color:<?php echo $yf_d['ink']; ?>;font-family:<?php echo $yf_d['body']; ?>;font-size:15px;line-height:<?php echo $yf_d['rtl'] ? '185' : '165'; ?>%;text-align:<?php echo $yf_s; ?>}
#body_content_inner p{margin:0 0 16px}
#body_content_inner ul{margin:0 0 16px;padding-<?php echo $yf_s; ?>:20px}
h1{font-family:<?php echo $yf_d['head']; ?>;font-weight:400}
h2{color:<?php echo $yf_d['ink']; ?>;display:block;font-family:<?php echo $yf_d['head']; ?>;font-size:21px;font-weight:400;line-height:130%;margin:30px 0 14px;text-align:<?php echo $yf_s; ?>}
h2 a{color:<?php echo $yf_d['ink']; ?>;text-decoration:none}
h3{color:<?php echo $yf_d['ink']; ?>;display:block;font-family:<?php echo $yf_d['head']; ?>;font-size:17px;font-weight:400;line-height:130%;margin:18px 0 8px;text-align:<?php echo $yf_s; ?>}
a{color:<?php echo $yf_d['brand']; ?>;font-weight:normal;text-decoration:underline}
.link{color:<?php echo $yf_d['brand']; ?>}
img{border:none;display:inline-block;font-size:14px;font-weight:bold;height:auto;outline:none;text-decoration:none;text-transform:capitalize;vertical-align:middle;margin-<?php echo $yf_e; ?>:10px;max-width:100%}
.text{color:<?php echo $yf_d['ink']; ?>;font-family:<?php echo $yf_d['body']; ?>}
.td{color:<?php echo $yf_d['ink2']; ?>;border:1px solid <?php echo $yf_d['line']; ?>;vertical-align:middle;font-family:<?php echo $yf_d['body']; ?>}
table.td{border-collapse:collapse;width:100%}
.td th,th.td{color:<?php echo $yf_d['ink']; ?>;font-weight:600;text-align:<?php echo $yf_s; ?>;padding:12px;border:1px solid <?php echo $yf_d['line']; ?>}
.td td,td.td{padding:12px;text-align:<?php echo $yf_s; ?>;border:1px solid <?php echo $yf_d['line']; ?>}
tfoot th.td,tfoot td.td{background-color:<?php echo $yf_d['card']; ?>}
tfoot tr:last-child th.td,tfoot tr:last-child td.td{color:<?php echo $yf_d['ink']; ?>;font-size:16px}
.order_item td{vertical-align:middle}
.order_item img{border-radius:4px}
.wc-item-meta,.wc-item-meta-label{font-size:13px;color:<?php echo $yf_d['ink2']; ?>}
.wc-item-meta{margin:6px 0 0;padding:0;list-style:none}
.wc-item-meta li{margin:0 0 2px}
.wc-item-meta p{margin:0}
.address{padding:14px 16px;color:<?php echo $yf_d['ink2']; ?>;border:1px solid <?php echo $yf_d['line']; ?>;background:<?php echo $yf_d['card']; ?>;border-radius:6px;font-style:normal;line-height:160%}
#addresses td{vertical-align:top}
.email-order-details,.email-additional-content{margin-top:12px}
.email-additional-content p{color:<?php echo $yf_d['ink2']; ?>}
.yf-email-box{margin:22px 0;padding:16px 18px;border:1px solid <?php echo $yf_d['line']; ?>;background:<?php echo $yf_d['soft']; ?>;border-radius:6px;color:<?php echo $yf_d['ink']; ?>;text-align:<?php echo $yf_s; ?>}
.yf-email-box h2,.yf-email-box h3{margin-top:0}
.yf-email-box p{margin:0 0 6px}
.yf-email-note{font-family:<?php echo $yf_d['head']; ?>;font-style:<?php echo $yf_d['rtl'] ? 'normal' : 'italic'; ?>;font-size:17px;color:<?php echo $yf_d['ink']; ?>}
#credit{color:<?php echo $yf_d['ink3']; ?>;font-size:12.5px;line-height:170%;text-align:center}
#credit p{margin:0 0 10px}
<?php
// phpcs:enable
