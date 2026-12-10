<?php
/**
 * Email footer: closes the theme's email design (see email-header.php).
 *
 * @package YallaFlora
 * @version 9.8.0
 */

defined( 'ABSPATH' ) || exit;

if ( function_exists( 'yf_mail_wc_footer' ) ) {
	yf_mail_wc_footer( isset( $email ) ? $email : null );
	return;
}
?>
</div>
</td></tr></table>
</td></tr></table>
</td></tr>
</table>
</td></tr>
<tr><td align="center" valign="top">
<table border="0" cellpadding="10" cellspacing="0" width="600" id="template_footer"><tr><td valign="top" id="credit">
<?php echo wp_kses_post( wpautop( wptexturize( apply_filters( 'woocommerce_email_footer_text', get_option( 'woocommerce_email_footer_text' ) ) ) ) ); ?>
</td></tr></table>
</td></tr>
</table>
</div>
</body>
</html>
