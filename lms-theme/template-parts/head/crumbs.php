<?php
/**
 * Slim head: breadcrumbs and a share button (product pages).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;
?>
<div class="yl-wrap yl-phead yl-slimhead">
	<div class="yl-row yl-between">
		<?php yalla_theme_crumbs( $args['crumbs'] ); ?>
		<?php if ( ! empty( $args['share'] ) ) : ?>
		<button class="yl-act" type="button" data-yl-copy="<?php echo esc_url( $args['share'] ); ?>"><?php yalla_theme_e_icon( 'share', 16 ); ?><span><?php esc_html_e( 'Share', 'yalla' ); ?></span></button>
		<?php endif; ?>
	</div>
</div>
