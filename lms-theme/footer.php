<?php
/**
 * Site footer: Academy draws a closing panel with a call to action, Noir a
 * quiet column footer with the newsletter.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

// The Yalla Academy look has its own footer.
if ( function_exists( 'yalla_ac_active' ) && yalla_ac_active() && is_readable( YALLA_AC_DIR . '/footer.php' ) ) {
	require YALLA_AC_DIR . '/footer.php';
	return;
}
// So does Fluent.
if ( function_exists( 'yalla_fl_active' ) && yalla_fl_active() ) {
	require YALLA_FL_DIR . '/footer.php';
	return;
}

$yalla_cols  = yalla_theme_footer_columns();
$yalla_langs = yalla_theme_languages();
$yalla_noir  = 'noir' === yalla_theme_base_style();
$yalla_copy  = get_theme_mod( 'yalla_copyright', '' );
$yalla_copy  = $yalla_copy ? $yalla_copy : '© ' . gmdate( 'Y' ) . ' ' . get_bloginfo( 'name' );
?>
</main>
<footer class="yl-foot" role="contentinfo">
	<div class="yl-wrap">
	<?php if ( ! $yalla_noir && get_theme_mod( 'yalla_cta_show', true ) ) : ?>
		<div class="yl-foot-cta">
			<div>
				<span class="yl-crest lg" aria-hidden="true"><?php echo esc_html( mb_strtoupper( mb_substr( get_bloginfo( 'name' ), 0, 1 ) ) ); ?></span>
				<p class="yl-h1 yl-foot-title"<?php yalla_theme_e_lang_attr( yalla_theme_copy( 'cta_title' ) ); ?>><?php echo yalla_theme_accent( yalla_theme_copy( 'cta_title' ), 'yl-hi' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by yalla_theme_accent(). ?></p>
			</div>
			<div class="yl-row">
				<?php
				if ( yalla_theme_courses_url() ) {
					echo yalla_theme_button( yalla_theme_copy( 'cta_btn1' ), yalla_theme_courses_url(), 'is-cta' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
				}
				$yalla_contact = get_theme_mod( 'yalla_cta_btn2_url', '' );
				$yalla_contact = $yalla_contact ? $yalla_contact : yalla_theme_template_url( 'page-templates/contact.php' );
				if ( $yalla_contact ) {
					echo yalla_theme_button( yalla_theme_copy( 'cta_btn2' ), $yalla_contact, 'is-ghost' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
				}
				?>
			</div>
		</div>
	<?php endif; ?>
		<div class="yl-foot-cols">
			<div class="yl-foot-about">
				<?php yalla_theme_logo( 'footer' ); ?>
				<p><?php echo esc_html( yalla_theme_copy( 'footer_about' ) ); ?></p>
				<?php yalla_theme_footer_contact(); ?>
				<?php yalla_theme_social_links(); ?>
				<?php yalla_theme_app_badges(); ?>
			</div>
			<?php foreach ( $yalla_cols as $yalla_col ) : ?>
			<div class="yl-foot-col">
				<h2 class="yl-foot-h"><?php echo esc_html( $yalla_col['title'] ); ?></h2>
				<ul>
					<?php foreach ( $yalla_col['links'] as $yalla_link ) : ?>
					<li><a href="<?php echo esc_url( $yalla_link[1] ); ?>"><?php echo esc_html( $yalla_link[0] ); ?></a></li>
					<?php endforeach; ?>
				</ul>
			</div>
			<?php endforeach; ?>
			<?php
			if ( $yalla_noir ) {
				ob_start();
				$yalla_news = yalla_theme_newsletter_form( __( 'Newsletter', 'yalla' ) );
				$yalla_html = ob_get_clean();
				if ( $yalla_news ) {
					echo '<div class="yl-foot-col yl-foot-news">' . $yalla_html . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built from escaped parts by yalla_theme_newsletter_form().
				}
			}
			?>
		</div>
		<?php if ( $yalla_langs && count( $yalla_langs ) > 1 ) : ?>
		<div class="yl-foot-langs">
			<?php yalla_theme_e_icon( 'globe', 16 ); ?><span><?php esc_html_e( 'Language', 'yalla' ); ?></span>
			<?php foreach ( $yalla_langs as $yalla_l ) : ?>
			<a class="yl-chip<?php echo $yalla_l['active'] ? ' on' : ''; ?>" href="<?php echo esc_url( $yalla_l['url'] ); ?>"<?php echo $yalla_l['active'] ? ' aria-current="true"' : ''; ?> lang="<?php echo esc_attr( strtolower( $yalla_l['code'] ) ); ?>"><?php echo esc_html( $yalla_l['name'] ); ?></a>
			<?php endforeach; ?>
		</div>
		<?php endif; ?>
		<div class="yl-foot-legal">
			<span><?php echo esc_html( $yalla_copy ); ?></span>
			<?php
			if ( has_nav_menu( 'legal' ) ) {
				wp_nav_menu(
					array(
						'theme_location' => 'legal',
						'container'      => false,
						'menu_class'     => 'yl-legal-menu',
						'depth'          => 1,
					)
				);
			} else {
				yalla_theme_legal_fallback();
			}
			?>
		</div>
	</div>
</footer>
</div><!-- .yl-site -->
<?php wp_footer(); ?>
</body>
</html>
