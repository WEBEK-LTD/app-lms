<?php
/**
 * Herbier: the footer, set like the back pages of a catalogue: the
 * shop's name across the page, a letter form, the index of the site in
 * numbered columns, the delivery hours as a table and the colophon.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$hb_about  = (string) yf_opt_t( 'footer.about', '' );
$hb_hours  = array_filter( array_map( 'trim', explode( "\n", (string) yf_opt_t( 'footer.hours', '' ) ) ) );
$hb_cities = array_filter( array_map( 'trim', explode( "\n", (string) yf_opt_t( 'footer.cities', '' ) ) ) );
$hb_cols   = yf_hb_menu_tree( 'footer' );
$hb_legal  = yf_hb_menu_flat( 'legal' );
$hb_copy   = (string) yf_opt_t( 'footer.copyright', '© {year} {site}' );
$hb_copy   = function_exists( 'yf_layout_vars' ) ? yf_layout_vars( $hb_copy ) : str_replace( array( '{year}', '{site}' ), array( gmdate( 'Y' ), get_bloginfo( 'name' ) ), $hb_copy );
$hb_nl     = yf_on( 'footer.newsletter' ) && function_exists( 'yf_newsletter_form' ) && ! is_404();
$hb_nlt    = (string) yf_opt_t( 'footer.nl_title', '' );
?>
<footer class="hb-footer" role="contentinfo">
	<div class="hb-wrap">
		<?php if ( $hb_nl ) : ?>
			<section class="hb-footer__letter" aria-labelledby="hb-letter-t">
				<p class="hb-label"><span class="hb-mono">§</span> <?php esc_html_e( 'The letter', 'yalla-flora' ); ?></p>
				<h2 class="hb-footer__letter-t" id="hb-letter-t"><?php echo yf_hb_title( '' !== $hb_nlt ? $hb_nlt : __( 'Letters from the {herbarium}', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h2>
				<?php if ( '' !== (string) yf_opt_t( 'footer.nl_text', '' ) ) : ?>
					<p class="hb-footer__letter-p"><?php echo esc_html( (string) yf_opt_t( 'footer.nl_text', '' ) ); ?></p>
				<?php endif; ?>
				<div class="hb-footer__form">
					<?php
					echo yf_newsletter_form( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
						array(
							'source' => 'footer',
							'layout' => 'band',
						)
					);
					?>
				</div>
			</section>
		<?php endif; ?>

		<div class="hb-footer__grid">
			<div class="hb-footer__about">
				<p class="hb-label"><?php esc_html_e( 'Colophon', 'yalla-flora' ); ?></p>
				<?php if ( '' !== $hb_about ) : ?>
					<p><?php echo esc_html( $hb_about ); ?></p>
				<?php endif; ?>
				<?php if ( function_exists( 'yf_layout_contact' ) ) : ?>
					<div class="hb-footer__contact"><?php echo yf_layout_contact( array( 'icons' => false ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></div>
				<?php endif; ?>
			</div>
			<?php
			$hb_flat = true;
			foreach ( $hb_cols as $hb_col ) {
				if ( $hb_col['children'] ) {
					$hb_flat = false;
					break;
				}
			}
			if ( $hb_cols && $hb_flat ) :
				?>
				<nav class="hb-footer__index" aria-label="<?php esc_attr_e( 'Index', 'yalla-flora' ); ?>">
					<p class="hb-label"><?php esc_html_e( 'Index', 'yalla-flora' ); ?></p>
					<ol>
						<?php foreach ( $hb_cols as $hb_k => $hb_l ) : ?>
							<li><a href="<?php echo esc_url( $hb_l['url'] ); ?>"><span class="hb-mono"><?php echo esc_html( str_pad( (string) ( $hb_k + 1 ), 2, '0', STR_PAD_LEFT ) ); ?></span><span><?php echo esc_html( $hb_l['title'] ); ?></span></a></li>
						<?php endforeach; ?>
					</ol>
				</nav>
				<?php
			else :
				$hb_n = 0;
				foreach ( $hb_cols as $hb_col ) :
					++$hb_n;
					?>
					<nav class="hb-footer__col" aria-label="<?php echo esc_attr( $hb_col['title'] ); ?>">
						<p class="hb-label"><span class="hb-mono"><?php echo esc_html( str_pad( (string) $hb_n, 2, '0', STR_PAD_LEFT ) ); ?></span> <?php echo esc_html( $hb_col['title'] ); ?></p>
						<ul>
							<?php foreach ( $hb_col['children'] ? $hb_col['children'] : array( $hb_col ) as $hb_l ) : ?>
								<li><a href="<?php echo esc_url( $hb_l['url'] ); ?>"><?php echo esc_html( $hb_l['title'] ); ?></a></li>
							<?php endforeach; ?>
						</ul>
					</nav>
					<?php
				endforeach;
			endif;
			?>
			<?php if ( $hb_hours ) : ?>
				<div class="hb-footer__hours">
					<p class="hb-label"><?php esc_html_e( 'Hours', 'yalla-flora' ); ?></p>
					<table class="hb-footer__table">
						<?php
						foreach ( $hb_hours as $hb_row ) :
							$hb_cells = preg_split( '/\s{2,}|\t/u', $hb_row, 2 );
							?>
							<tr><th scope="row"><?php echo esc_html( $hb_cells[0] ); ?></th><td class="hb-mono"><?php echo esc_html( isset( $hb_cells[1] ) ? $hb_cells[1] : '' ); ?></td></tr>
						<?php endforeach; ?>
					</table>
					<?php if ( $hb_cities ) : ?>
						<p class="hb-label hb-footer__cities-t"><?php esc_html_e( 'Delivered to', 'yalla-flora' ); ?></p>
						<p class="hb-footer__cities"><?php echo esc_html( implode( ' · ', $hb_cities ) ); ?></p>
					<?php endif; ?>
				</div>
			<?php endif; ?>
		</div>

		<p class="hb-footer__word" aria-hidden="true"><?php echo esc_html( yf_hb_shop_name() ); ?></p>

		<div class="hb-footer__base">
			<p class="hb-footer__copy"><?php echo esc_html( $hb_copy ); ?></p>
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
				<div class="hb-tod" role="group" aria-label="<?php esc_attr_e( 'Light', 'yalla-flora' ); ?>" data-hb-tod-switch>
					<?php
					foreach ( array(
						'auto'  => __( 'Shop’s clock', 'yalla-flora' ),
						'dawn'  => __( 'Dawn', 'yalla-flora' ),
						'day'   => __( 'Day', 'yalla-flora' ),
						'dusk'  => __( 'Dusk', 'yalla-flora' ),
						'night' => __( 'Night', 'yalla-flora' ),
					) as $hb_k => $hb_l ) :
						if ( 'night' === $hb_k && ! yf_hb_night_on() ) {
							continue;
						}
						?>
						<button type="button" data-hb-tod-set="<?php echo esc_attr( $hb_k ); ?>" aria-pressed="false"><?php echo esc_html( $hb_l ); ?></button>
					<?php endforeach; ?>
				</div>
			<?php endif; ?>
			<p class="hb-footer__coord hb-mono" dir="ltr">31.63° N · 8.01° W</p>
		</div>
	</div>
</footer>
