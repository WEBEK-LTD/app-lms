<?php
/**
 * The home page drawn from the sections (used only when the theme has no
 * front-page.php and the home page has no builder content).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

get_header();
?>
<main id="main" class="yf-main yf-main--home" tabindex="-1">
	<?php
	// The hero's headline is the page's h1; without a hero the page still needs one.
	$yf_has_hero = false;
	foreach ( yf_sections_home_rows() as $yf_row ) {
		$yf_has_hero = $yf_has_hero || ( $yf_row['on'] && 'hero-atelier' === $yf_row['id'] );
	}
	if ( ! $yf_has_hero ) {
		echo '<h1 class="screen-reader-text">' . esc_html( get_bloginfo( 'name' ) ) . '</h1>';
	}
	yf_sections_home();
	?>
</main>
<?php
get_footer();
