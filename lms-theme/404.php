<?php
/**
 * Page not found.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

get_header( null, array( 'head' => '404' ) );
?>
<div class="yl-wrap yl-sec-sm">
	<?php get_template_part( 'template-parts/quick-links', null, array( 'title' => __( 'Or start from one of these', 'yalla' ) ) ); ?>
</div>
<?php
get_footer();
