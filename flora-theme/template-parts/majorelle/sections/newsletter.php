<?php
/**
 * Section "newsletter": the letter form inside a page.
 *
 * @package YallaFlora
 * @var array $args s, uid.
 */

defined( 'ABSPATH' ) || exit;

$s   = $args['s'];
$uid = $args['uid'];
add_filter( 'yf_footer_newsletter', '__return_false' );
?>
<div class="mj-wrap mj-nl">
	<?php echo yf_mj_ornament( 'khatam', 'mj-nl__orn' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
	<?php echo yf_mj_head( $s, $uid ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	<div class="mj-nl__form mj-letter__form">
		<?php
		if ( function_exists( 'yf_newsletter_form' ) ) {
			echo yf_newsletter_form( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
				array(
					'source' => 'page',
					'layout' => 'band',
				)
			);
		}
		?>
	</div>
</div>
