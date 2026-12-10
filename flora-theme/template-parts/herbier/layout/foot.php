<?php
/**
 * Herbier: the end of the page (footer, search, menu, scripts).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;
?>
</main>
<?php
/** This action is documented in footer.php */
do_action( 'yf_before_footer' );
yf_hb_part( 'layout/footer' );
yf_hb_part( 'layout/menu' );
yf_hb_part( 'layout/search' );
wp_footer();
?>
</body>
</html>
