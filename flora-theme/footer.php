<?php
/**
 * Site footer: the footer builder (Flora Admin › Footer).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;
?>
</main>
<?php
/**
 * Before the site footer.
 */
do_action( 'yf_before_footer' );

/**
 * Show the newsletter band above the footer on this page? (False when the
 * page already has a newsletter section.)
 *
 * @param bool $show Show.
 */
if ( apply_filters( 'yf_footer_newsletter', yf_on( 'footer.newsletter' ) && ! is_404() && ! yf_layout_is_wc_page() ) ) {
	yf_part( 'layout/newsletter-band' );
}
yf_part( 'layout/footer' );
yf_part( 'layout/drawer' );
if ( yf_on( 'header.search' ) ) {
	yf_part( 'layout/search' );
}

wp_footer();
?>
</body>
</html>
