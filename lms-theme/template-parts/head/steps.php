<?php
/**
 * Cart and checkout head: title and the three steps.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_step = (int) $args['step'];
?>
<div class="yl-wrap yl-phead yl-stephead">
	<div class="yl-row yl-between">
		<h1 class="yl-h1"<?php yalla_theme_e_lang_attr( $args['title'] ); ?>><?php echo esc_html( $args['title'] ); ?></h1>
		<?php yalla_theme_steps( $yalla_step ); ?>
	</div>
</div>
