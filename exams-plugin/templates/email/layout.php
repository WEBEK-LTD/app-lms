<?php
/**
 * Email layout. Tables and inline styles so it holds up in common mail
 * apps; right-to-left when the text is Arabic.
 *
 * @var string     $title     Heading.
 * @var string     $preheader Preview text.
 * @var string     $body      Body HTML (already safe).
 * @var array|null $button    label, url.
 * @var string     $note      HTML under the button.
 * @var string     $dir       ltr | rtl.
 * @var string     $brand     Brand colour.
 * @var string     $ink       Text colour on the brand colour.
 * @var string     $logo      Logo URL or ''.
 * @var string     $site      Site name.
 *
 * @package YallaExams
 */

defined( 'ABSPATH' ) || exit;

$al   = 'rtl' === $dir ? 'right' : 'left';
$font = 'rtl' === $dir ? "Tahoma,'Segoe UI',Arial,sans-serif" : "-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
?>
<div dir="<?php echo esc_attr( $dir ); ?>" style="margin:0;padding:0;background:#f4f4f5;width:100%">
<?php if ( '' !== $preheader ) : ?>
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent"><?php echo esc_html( $preheader ); ?></div>
<?php endif; ?>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f4f4f5;border-collapse:collapse">
<tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;border-collapse:separate">
	<?php if ( '' !== $logo ) : ?>
	<tr><td style="padding:0 4px 18px;text-align:<?php echo esc_attr( $al ); ?>"><img src="<?php echo esc_url( $logo ); ?>" alt="<?php echo esc_attr( $site ); ?>" style="max-height:40px;max-width:200px;height:auto;width:auto;border:0;display:inline-block"></td></tr>
	<?php endif; ?>
	<tr><td style="background:#ffffff;border:1px solid #e4e4e7;border-radius:16px;padding:0;overflow:hidden">
		<div style="height:4px;background:<?php echo esc_attr( $brand ); ?>;border-radius:16px 16px 0 0;font-size:0;line-height:0">&nbsp;</div>
		<div style="padding:28px 28px 30px;font-family:<?php echo esc_attr( $font ); ?>;font-size:15px;line-height:1.65;color:#18181b;text-align:<?php echo esc_attr( $al ); ?>">
			<?php if ( '' !== $title ) : ?>
			<h1 style="margin:0 0 14px;font-size:22px;line-height:1.3;font-weight:700;color:#0b0b0c"><?php echo esc_html( $title ); ?></h1>
			<?php endif; ?>
			<?php echo $body; // phpcs:ignore WordPress.Security.EscapeOutput -- built and escaped by the mailer. ?>
			<?php if ( ! empty( $button['url'] ) ) : ?>
			<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:22px 0 6px"><tr><td style="border-radius:10px;background:<?php echo esc_attr( $brand ); ?>"><a href="<?php echo esc_url( $button['url'] ); ?>" style="display:inline-block;padding:12px 22px;font-family:<?php echo esc_attr( $font ); ?>;font-size:15px;font-weight:700;color:<?php echo esc_attr( $ink ); ?>;text-decoration:none;border-radius:10px"><?php echo esc_html( $button['label'] ); ?></a></td></tr></table>
			<?php endif; ?>
			<?php if ( '' !== $note ) : ?>
			<div style="margin-top:16px;font-size:13px;color:#71717a"><?php echo $note; // phpcs:ignore WordPress.Security.EscapeOutput -- built and escaped by the mailer. ?></div>
			<?php endif; ?>
		</div>
	</td></tr>
	<tr><td style="padding:16px 8px 0;font-family:<?php echo esc_attr( $font ); ?>;font-size:12px;line-height:1.5;color:#a1a1aa;text-align:center"><?php echo esc_html( $site ); ?> · <a href="<?php echo esc_url( home_url( '/' ) ); ?>" style="color:#a1a1aa"><?php echo esc_html( wp_parse_url( home_url(), PHP_URL_HOST ) ); ?></a></td></tr>
</table>
</td></tr>
</table>
</div>
