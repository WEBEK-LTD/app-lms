<?php
/**
 * Herbier section: the letter.
 *
 * @package YallaFlora
 *
 * @var array $args s, ctx.
 */

defined( 'ABSPATH' ) || exit;

if ( ! function_exists( 'yf_newsletter_form' ) ) {
	return;
}
add_filter( 'yf_footer_newsletter', '__return_false' );
$s = $args['s'];
?>
<div class="hb-wrap hb-letter">
	<?php echo yf_hb_sec_head( $s ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	<div class="hb-letter__form">
		<?php
		echo yf_newsletter_form( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
			array(
				'source' => 'section',
				'layout' => 'band',
			)
		);
		?>
	</div>
</div>
