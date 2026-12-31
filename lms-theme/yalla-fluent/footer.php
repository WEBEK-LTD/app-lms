<?php
/**
 * Fluent: the closing part and the footer.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_copy  = get_theme_mod( 'yalla_copyright', '' );
$yalla_copy  = $yalla_copy ? $yalla_copy : '© ' . gmdate( 'Y' ) . ' ' . get_bloginfo( 'name' );
$yalla_langs = yalla_theme_languages();
$yalla_nets  = array();
foreach ( yalla_theme_social_networks() as $yalla_net => $yalla_name ) {
	$yalla_url = (string) get_theme_mod( 'yalla_social_' . $yalla_net, '' );
	if ( $yalla_url ) {
		$yalla_nets[ $yalla_net ] = array( $yalla_name, $yalla_url );
	}
}
$yalla_wa = preg_replace( '/[^0-9]/', '', (string) get_theme_mod( 'yalla_whatsapp', '' ) );
if ( $yalla_wa ) {
	$yalla_nets['whatsapp'] = array( __( 'WhatsApp', 'yalla' ), 'https://wa.me/' . $yalla_wa );
}
$yalla_pays = array_filter( array_map( 'yalla_fl_mark', array_map( 'trim', explode( ',', strtolower( (string) yalla_fl_opt( 'pays' ) ) ) ) ) );
$yalla_end  = yalla_fl_opt( 'end_on' ) && ! ( function_exists( 'is_checkout' ) && ( is_checkout() || is_cart() ) );
?>
</main>
<?php if ( $yalla_end ) : ?>
<section class="fl-end">
	<div class="fl-wrap fl-end-g">
		<h2 class="fl-rv"><?php echo yalla_fl_hi( yalla_fl_opt( 'end_title' ), 'fl-blue' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h2>
		<div class="fl-rv d1">
			<p><?php echo esc_html( yalla_fl_opt( 'end_lead' ) ); ?></p>
			<?php echo yalla_fl_btn( yalla_fl_opt( 'end_btn' ), yalla_fl_url( 'end_url', 'test' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		</div>
	</div>
	<?php
	yalla_fl_marquee(
		array_map(
			function ( $r ) {
				return '<span' . yalla_fl_lang( $r[0] ) . '>' . esc_html( $r[0] ) . '</span>';
			},
			yalla_fl_rows( 'hellos' )
		),
		'fl-hellos'
	);
	?>
</section>
<?php endif; ?>
<footer class="fl-foot">
	<div class="fl-wrap">
		<div class="fl-foot-g">
			<div class="fl-foot-about">
				<?php yalla_theme_logo( 'footer' ); ?>
				<p><?php echo esc_html( yalla_theme_copy( 'footer_about' ) ); ?></p>
				<?php yalla_theme_footer_contact(); ?>
				<?php if ( $yalla_nets ) : ?>
				<ul class="fl-social" aria-label="<?php esc_attr_e( 'Follow us', 'yalla' ); ?>">
					<?php foreach ( $yalla_nets as $yalla_net => $yalla_n ) : ?>
					<li><a href="<?php echo esc_url( $yalla_n[1] ); ?>" rel="noopener me" target="_blank" aria-label="<?php echo esc_attr( $yalla_n[0] ); ?>"><?php echo yalla_fl_mark( $yalla_net ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?></a></li>
					<?php endforeach; ?>
				</ul>
				<?php endif; ?>
				<?php yalla_theme_app_badges(); ?>
			</div>
			<?php foreach ( yalla_theme_footer_columns() as $yalla_col ) : ?>
			<div class="fl-foot-col">
				<h2><?php echo esc_html( $yalla_col['title'] ); ?></h2>
				<ul>
					<?php foreach ( $yalla_col['links'] as $yalla_link ) : ?>
					<li><a href="<?php echo esc_url( $yalla_link[1] ); ?>"><?php echo esc_html( $yalla_link[0] ); ?></a></li>
					<?php endforeach; ?>
				</ul>
			</div>
			<?php endforeach; ?>
			<?php
			ob_start();
			$yalla_news = yalla_theme_newsletter_form();
			$yalla_form = ob_get_clean();
			if ( $yalla_news ) :
				?>
			<div class="fl-foot-news">
				<h2><?php echo esc_html( yalla_fl_opt( 'news' ) ); ?></h2>
				<?php echo $yalla_form; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built from escaped parts by yalla_theme_newsletter_form(). ?>
				<p><?php echo esc_html( yalla_fl_opt( 'news_txt' ) ); ?></p>
			</div>
			<?php endif; ?>
		</div>
		<?php if ( $yalla_langs && count( $yalla_langs ) > 1 ) : ?>
		<nav class="fl-foot-langs" aria-label="<?php esc_attr_e( 'Language', 'yalla' ); ?>">
			<?php yalla_fl_e_icon( 'language', 18 ); ?>
			<?php foreach ( $yalla_langs as $yalla_l ) : ?>
			<a href="<?php echo esc_url( $yalla_l['url'] ); ?>"<?php echo $yalla_l['active'] ? ' aria-current="true"' : ''; ?> lang="<?php echo esc_attr( strtolower( $yalla_l['code'] ) ); ?>"><?php echo esc_html( $yalla_l['name'] ); ?></a>
			<?php endforeach; ?>
		</nav>
		<?php endif; ?>
		<div class="fl-foot-b">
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
			if ( $yalla_pays ) {
				echo '<ul class="fl-pays" aria-label="' . esc_attr__( 'Ways to pay', 'yalla' ) . '"><li>' . implode( '</li><li>', $yalla_pays ) . '</li></ul>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVGs.
			}
			?>
		</div>
	</div>
</footer>
</div><!-- .yl-site -->
<?php wp_footer(); ?>
</body>
</html>
