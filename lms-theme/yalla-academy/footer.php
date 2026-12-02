<?php
/**
 * Site footer.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;
?>
</main>
<?php
if ( function_exists( 'elementor_theme_do_location' ) && elementor_theme_do_location( 'footer' ) ) {
	wp_footer();
	echo '</body></html>';
	return;
}
yalla_ac_part( 'template-parts/footer' );
wp_footer();
?>
</body>
</html>
