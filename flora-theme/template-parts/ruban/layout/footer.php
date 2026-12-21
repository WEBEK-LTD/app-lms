<?php
/**
 * Ruban's footer (docs/RUBAN.md §6 item 20): light, the ribbon's last bow
 * at the top centre, the site's name huge, the newsletter, WhatsApp, the
 * menu columns, the switchers, the payment methods and the copyright.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$rb_nl    = function_exists( 'yf_rb_footer_newsletter_on' ) && yf_rb_footer_newsletter_on() && function_exists( 'yf_newsletter_form' );
$rb_wa    = function_exists( 'yf_layout_whatsapp_url' ) ? yf_layout_whatsapp_url( (string) yf_opt_t( 'footer.wa_msg', '' ) ) : '';
$rb_cols  = function_exists( 'yf_layout_footer_columns' ) ? yf_layout_footer_columns() : '';
$rb_pay   = function_exists( 'yf_rb_footer_payments' ) ? yf_rb_footer_payments() : array();
$rb_sw    = function_exists( 'yf_layout_switchers' ) ? yf_layout_switchers( 'footer' ) : '';
$rb_legal = yf_on( 'footer.legal' ) && function_exists( 'yf_layout_menu_list' ) ? yf_layout_menu_list( 'loc:legal', 'rb-ft__legal' ) : '';
$rb_soc   = yf_on( 'footer.social' ) && function_exists( 'yf_layout_socials' ) ? yf_layout_socials( array( 'size' => 18 ) ) : '';
$rb_bow   = yf_on( 'ruban.ribbon' );
$rb_nlt   = trim( (string) yf_opt_t( 'footer.nl_title', '' ) );
$rb_nlx   = trim( (string) yf_opt_t( 'footer.nl_text', '' ) );
?>
<footer class="rb-ft" role="contentinfo"<?php echo $rb_bow ? ' data-rb-ribbon-root data-rb-runs="{}"' : ''; ?>>
	<?php if ( $rb_bow ) : ?>
		<span class="rb-ft__bow" data-rb-bow="150" aria-hidden="true"></span>
	<?php endif; ?>
	<div class="rb-ft__in">
		<p class="rb-ft__big" aria-hidden="true"><?php echo yf_rb_footer_name(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></p>
		<div class="rb-ft__cols">
			<?php if ( $rb_nl || '' !== $rb_wa || '' !== $rb_soc ) : ?>
				<div class="rb-ft__col rb-ft__col--nl">
					<?php if ( $rb_nl ) : ?>
						<h2 class="rb-ft__h"><?php echo esc_html( '' !== $rb_nlt ? wp_strip_all_tags( str_replace( array( '{', '}' ), '', $rb_nlt ) ) : __( 'Seasonal notes', 'yalla-flora' ) ); ?></h2>
						<?php if ( '' !== $rb_nlx ) : ?>
							<p class="rb-ft__p"><?php echo esc_html( $rb_nlx ); ?></p>
						<?php endif; ?>
						<?php
						echo yf_newsletter_form( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
							array(
								'source' => 'footer',
								'layout' => 'inline',
								'class'  => 'rb-ft__nl',
							)
						);
						?>
					<?php endif; ?>
					<?php if ( '' !== $rb_wa ) : ?>
						<a class="rb-ft__wa" href="<?php echo esc_url( $rb_wa ); ?>" target="_blank" rel="noopener"><?php yf_e_icon( 'f-whatsapp', 19 ); ?><span><?php esc_html_e( 'WhatsApp us', 'yalla-flora' ); ?></span></a>
					<?php endif; ?>
					<?php echo $rb_soc; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
				</div>
			<?php endif; ?>
			<?php echo $rb_cols; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		</div>
		<div class="rb-ft__row">
			<p class="rb-ft__copy"><?php echo function_exists( 'yf_layout_copyright' ) ? yf_layout_copyright() : esc_html( '© ' . gmdate( 'Y' ) . ' ' . get_bloginfo( 'name' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></p>
			<?php echo $rb_legal; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
			<?php echo $rb_sw; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- from the i18n/currency modules. ?>
			<?php if ( $rb_pay ) : ?>
				<ul class="rb-ft__pay" aria-label="<?php esc_attr_e( 'Payment methods', 'yalla-flora' ); ?>">
					<?php foreach ( $rb_pay as $rb_p ) : ?>
						<?php if ( in_array( $rb_p[0], array( 'visa', 'mastercard', 'apple-pay' ), true ) ) : ?>
							<li class="rb-ft__mark" title="<?php echo esc_attr( $rb_p[1] ); ?>"><?php yf_e_icon( 'f-' . $rb_p[0], 34 ); ?><span class="screen-reader-text"><?php echo esc_html( $rb_p[1] ); ?></span></li>
						<?php else : ?>
							<li><?php yf_e_icon( 'cash' === $rb_p[0] ? 'f-cash' : 'payments', 16 ); ?><span><?php echo esc_html( $rb_p[1] ); ?></span></li>
						<?php endif; ?>
					<?php endforeach; ?>
				</ul>
			<?php endif; ?>
		</div>
	</div>
</footer>
