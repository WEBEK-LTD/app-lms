<?php
/**
 * Email header: the theme's email design (Flora Admin › Emails › Design)
 * around every WooCommerce email. WooCommerce's content templates are kept,
 * so order details and the delivery block print as usual.
 *
 * @package YallaFlora
 * @version 9.8.0
 */

defined( 'ABSPATH' ) || exit;

$yf_email = isset( $email ) ? $email : null;

if ( function_exists( 'yf_mail_wc_header' ) ) {
	yf_mail_wc_header( isset( $email_heading ) ? $email_heading : '', $yf_email );
	return;
}
?>
<!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
<meta http-equiv="Content-Type" content="text/html; charset=<?php bloginfo( 'charset' ); ?>">
<meta content="width=device-width, initial-scale=1.0" name="viewport">
<title><?php echo esc_html( get_bloginfo( 'name', 'display' ) ); ?></title>
</head>
<body <?php echo is_rtl() ? 'rightmargin' : 'leftmargin'; ?>="0" marginwidth="0" topmargin="0" marginheight="0" offset="0">
<div id="wrapper" dir="<?php echo is_rtl() ? 'rtl' : 'ltr'; ?>">
<table border="0" cellpadding="0" cellspacing="0" height="100%" width="100%"><tr><td align="center" valign="top">
<table border="0" cellpadding="0" cellspacing="0" width="600" id="template_container">
<tr><td align="center" valign="top">
<table border="0" cellpadding="0" cellspacing="0" width="100%" id="template_header"><tr><td id="header_wrapper"><h1><?php echo esc_html( isset( $email_heading ) ? $email_heading : '' ); ?></h1></td></tr></table>
</td></tr>
<tr><td align="center" valign="top">
<table border="0" cellpadding="0" cellspacing="0" width="100%" id="template_body"><tr><td valign="top" id="body_content">
<table border="0" cellpadding="20" cellspacing="0" width="100%"><tr><td valign="top">
<div id="body_content_inner">
