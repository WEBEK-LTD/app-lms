<?php
/**
 * Herbier: the footer, a sage band. The letter (newsletter) and the link
 * columns above, the shop's hours, the cities it delivers to and its
 * contact details from the settings (placeholder emails are never shown),
 * then the giant outlined wordmark and the legal row with © year, the
 * policy links, the visitor's own sky and the languages.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$hb_hours  = array_filter( array_map( 'trim', explode( "\n", (string) yf_opt_t( 'footer.hours', '' ) ) ) );
$hb_cities = array_filter( array_map( 'trim', explode( "\n", (string) yf_opt_t( 'footer.cities', '' ) ) ) );
$hb_cols   = yf_hb_menu_tree( 'footer' );
$hb_legal  = yf_hb_menu_flat( 'legal' );
$hb_copy   = (string) yf_opt_t( 'footer.copyright', '© {year} {site}' );
$hb_copy   = function_exists( 'yf_layout_vars' ) ? yf_layout_vars( $hb_copy ) : str_replace( array( '{year}', '{site}' ), array( gmdate( 'Y' ), get_bloginfo( 'name' ) ), $hb_copy );
$hb_nl     = yf_on( 'footer.newsletter' ) && function_exists( 'yf_newsletter_form' ) && ! is_404();
$hb_nlt    = (string) yf_opt_t( 'footer.nl_title', '' );
$hb_nlp    = (string) yf_opt_t( 'footer.nl_text', '' );
$hb_about  = (string) yf_opt_t( 'footer.about', '' );

// Flat footer menus become one column; menus with children give one column each.
$hb_groups = array();
foreach ( $hb_cols as $hb_col ) {
	if ( $hb_col['children'] ) {
		$hb_groups[] = array(
			'title' => $hb_col['title'],
			'links' => $hb_col['children'],
		);
	} else {
		if ( ! $hb_groups || '' !== $hb_groups[ count( $hb_groups ) - 1 ]['title'] ) {
			$hb_groups[] = array(
				'title' => '',
				'links' => array(),
			);
		}
		$hb_groups[ count( $hb_groups ) - 1 ]['links'][] = $hb_col;
	}
}
?>
<footer class="hb-footer" role="contentinfo">
	<div class="hb-wrap">
		<div class="hb-footer__top">
			<?php if ( $hb_nl ) : ?>
				<section class="hb-footer__letter" aria-labelledby="hb-letter-t">
					<p class="hb-kick"><?php esc_html_e( 'The letter', 'yalla-flora' ); ?></p>
					<h2 class="hb-footer__letter-t" id="hb-letter-t"><?php echo yf_hb_title( '' !== $hb_nlt ? $hb_nlt : __( 'News from the {greenhouse.}', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h2>
					<?php if ( '' !== $hb_nlp ) : ?>
						<p class="hb-footer__letter-p"><?php echo esc_html( $hb_nlp ); ?></p>
					<?php endif; ?>
					<?php
					echo yf_newsletter_form( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
						array(
							'source' => 'footer',
							'layout' => 'band',
						)
					);
					?>
				</section>
			<?php elseif ( '' !== $hb_about ) : ?>
				<section class="hb-footer__letter">
					<p class="hb-footer__letter-p"><?php echo esc_html( $hb_about ); ?></p>
				</section>
			<?php endif; ?>

			<?php foreach ( array_slice( $hb_groups, 0, 2 ) as $hb_k => $hb_g ) : ?>
				<nav class="hb-footer__col<?php echo count( $hb_g['links'] ) > 7 ? ' hb-footer__col--links' : ''; ?>" aria-label="<?php echo esc_attr( '' !== $hb_g['title'] ? $hb_g['title'] : __( 'Site', 'yalla-flora' ) ); ?>">
					<p class="hb-kick"><?php echo esc_html( '' !== $hb_g['title'] ? $hb_g['title'] : __( 'The shop', 'yalla-flora' ) ); ?></p>
					<ul>
						<?php foreach ( $hb_g['links'] as $hb_l ) : ?>
							<li><a href="<?php echo esc_url( $hb_l['url'] ); ?>"><?php echo esc_html( $hb_l['title'] ); ?></a></li>
						<?php endforeach; ?>
					</ul>
				</nav>
			<?php endforeach; ?>

			<div class="hb-footer__col">
				<?php if ( $hb_hours ) : ?>
					<p class="hb-kick"><?php esc_html_e( 'Hours', 'yalla-flora' ); ?></p>
					<ul class="hb-footer__facts">
						<?php
						foreach ( $hb_hours as $hb_row ) :
							$hb_cells = preg_split( '/\s{2,}|\t/u', $hb_row, 2 );
							?>
							<li><span><?php echo esc_html( $hb_cells[0] ); ?></span><b dir="ltr"><?php echo esc_html( isset( $hb_cells[1] ) ? $hb_cells[1] : '' ); ?></b></li>
						<?php endforeach; ?>
					</ul>
				<?php endif; ?>
				<?php if ( $hb_cities ) : ?>
					<p class="hb-kick" style="margin-top:22px"><?php esc_html_e( 'Delivered to', 'yalla-flora' ); ?></p>
					<p class="hb-footer__cities"><?php echo esc_html( implode( ' · ', $hb_cities ) ); ?></p>
				<?php endif; ?>
				<?php if ( function_exists( 'yf_layout_contact' ) ) : ?>
					<div class="hb-footer__contact"><?php echo yf_layout_contact( array( 'icons' => false ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside; placeholder emails are left out there. ?></div>
				<?php endif; ?>
			</div>
		</div>

		<svg class="hb-vh" width="0" height="0" aria-hidden="true" focusable="false"><filter id="hb-line" x="-2%" y="-5%" width="104%" height="110%"><feMorphology in="SourceAlpha" operator="erode" radius="1.4" result="in"/><feComposite in="SourceGraphic" in2="in" operator="out"/></filter><filter id="hb-line-soft" x="-2%" y="-5%" width="104%" height="110%"><feMorphology in="SourceAlpha" operator="erode" radius="1.4" result="in"/><feComposite in="SourceGraphic" in2="in" operator="out" result="o"/><feColorMatrix in="o" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 .25 0"/></filter></svg>
		<?php echo yf_hb_wordmark( 'p', 'hb-footer__word' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>

		<div class="hb-footer__base hb-m">
			<p class="hb-footer__copy" style="margin:0"><?php echo esc_html( $hb_copy ); ?></p>
			<?php if ( $hb_legal ) : ?>
				<nav class="hb-footer__legal" aria-label="<?php esc_attr_e( 'Legal', 'yalla-flora' ); ?>">
					<ul>
						<?php foreach ( $hb_legal as $hb_l ) : ?>
							<li><a href="<?php echo esc_url( $hb_l['url'] ); ?>"><?php echo esc_html( $hb_l['title'] ); ?></a></li>
						<?php endforeach; ?>
					</ul>
				</nav>
			<?php endif; ?>
			<?php if ( 'auto' === (string) yf_opt( 'herbier.tod', 'auto' ) ) : ?>
				<div class="hb-tod" role="group" aria-label="<?php esc_attr_e( 'Sky', 'yalla-flora' ); ?>" data-hb-tod-switch>
					<?php
					foreach ( array(
						'auto'  => __( 'Shop’s clock', 'yalla-flora' ),
						'dawn'  => __( 'Dawn', 'yalla-flora' ),
						'day'   => __( 'Day', 'yalla-flora' ),
						'dusk'  => __( 'Dusk', 'yalla-flora' ),
						'night' => __( 'Night', 'yalla-flora' ),
					) as $hb_k => $hb_l ) :
						?>
						<button type="button" data-hb-tod-set="<?php echo esc_attr( $hb_k ); ?>" aria-pressed="false"><?php echo esc_html( $hb_l ); ?></button>
					<?php endforeach; ?>
				</div>
			<?php endif; ?>
			<?php if ( function_exists( 'yf_i18n_switcher_items' ) && function_exists( 'yf_i18n_codes' ) && count( yf_i18n_codes() ) > 1 ) : ?>
				<nav class="hb-footer__langs" aria-label="<?php esc_attr_e( 'Language', 'yalla-flora' ); ?>">
					<ul>
						<?php foreach ( yf_i18n_switcher_items( 'code' ) as $hb_l ) : ?>
							<li><a href="<?php echo esc_url( $hb_l['url'] ); ?>" hreflang="<?php echo esc_attr( $hb_l['hreflang'] ); ?>" lang="<?php echo esc_attr( $hb_l['lang'] ); ?>"<?php echo $hb_l['active'] ? ' aria-current="true"' : ''; ?>><?php echo esc_html( 'ar' === substr( $hb_l['lang'], 0, 2 ) ? 'العربية' : strtoupper( substr( $hb_l['lang'], 0, 2 ) ) ); ?></a></li>
						<?php endforeach; ?>
					</ul>
				</nav>
			<?php endif; ?>
		</div>
	</div>
</footer>
