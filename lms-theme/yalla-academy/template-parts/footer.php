<?php
/**
 * Footer block: banner, columns, app badges, bottom bar.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_ac_fcols = array(
	'footer_program' => yalla_ac_opt( 'footer_col1' ),
	'footer_academy' => yalla_ac_opt( 'footer_col2' ),
	'footer_support' => yalla_ac_opt( 'footer_col3' ),
);
$yalla_ac_copy  = str_replace( '{year}', gmdate( 'Y' ), yalla_ac_opt( 'footer_copyright' ) );
$yalla_ac_btn1  = yalla_ac_opt( 'footer_btn1_url' ) ? yalla_ac_opt( 'footer_btn1_url' ) : yalla_theme_courses_url();
$yalla_ac_btn2  = yalla_ac_opt( 'footer_btn2_url' ) ? yalla_ac_opt( 'footer_btn2_url' ) : yalla_ac_contact_page_url();
?>
<footer class="yac-footer" role="contentinfo">
	<div class="yac-footer__box">
		<?php if ( yalla_ac_opt( 'footer_show_cta' ) ) : ?>
			<div class="wrap yac-footer__cta">
				<div class="yac-footer__cta-text">
					<img class="yac-footer__crest" src="<?php echo esc_url( YALLA_AC_URI . '/assets/img/emblem.svg' ); ?>" alt="" width="64" height="64" loading="lazy">
					<p class="yac-footer__title"><?php echo esc_html( yalla_ac_opt( 'footer_cta_title' ) ); ?> <span class="yac-hl"><?php echo esc_html( yalla_ac_opt( 'footer_cta_highlight' ) ); ?></span></p>
				</div>
				<div class="yac-btnrow">
					<?php if ( yalla_ac_opt( 'footer_btn1_label' ) ) : ?>
						<a class="yac-btn yac-btn--red yac-btn--lg" href="<?php echo esc_url( $yalla_ac_btn1 ); ?>"><?php echo esc_html( yalla_ac_opt( 'footer_btn1_label' ) ); ?></a>
					<?php endif; ?>
					<?php if ( yalla_ac_opt( 'footer_btn2_label' ) ) : ?>
						<a class="yac-btn yac-btn--ghost-light yac-btn--lg" href="<?php echo esc_url( $yalla_ac_btn2 ); ?>"><?php echo esc_html( yalla_ac_opt( 'footer_btn2_label' ) ); ?></a>
					<?php endif; ?>
				</div>
			</div>
		<?php endif; ?>

		<div class="wrap yac-footer__cols">
			<div class="yac-footer__about">
				<?php yalla_ac_brand( 'footer' ); ?>
				<?php $yalla_ac_about = yalla_ac_opt( 'footer_about' ); ?>
				<?php if ( $yalla_ac_about ) : ?>
					<p><?php echo wp_kses_post( $yalla_ac_about ); ?></p>
				<?php endif; ?>
				<?php if ( yalla_ac_opt( 'footer_contact' ) ) : ?>
					<address class="yac-footer__contact"><?php echo nl2br( esc_html( yalla_ac_opt( 'footer_contact' ) ) ); ?></address>
				<?php endif; ?>
				<?php yalla_ac_part( 'template-parts/app-badges' ); ?>
			</div>
			<?php foreach ( $yalla_ac_fcols as $yalla_ac_loc => $yalla_ac_title ) : ?>
				<?php if ( has_nav_menu( $yalla_ac_loc ) ) : ?>
					<nav class="yac-footer__col" aria-label="<?php echo esc_attr( $yalla_ac_title ); ?>">
						<p class="yac-footer__h"><?php echo esc_html( $yalla_ac_title ); ?></p>
						<?php
						wp_nav_menu(
							array(
								'theme_location' => $yalla_ac_loc,
								'container'      => false,
								'depth'          => 1,
								'menu_class'     => 'yac-footer__list',
							)
						);
						?>
					</nav>
				<?php endif; ?>
			<?php endforeach; ?>
		</div>

		<?php
		if ( yalla_ac_switcher_enabled( 'footer' ) ) {
			yalla_ac_part( 'template-parts/lang-switcher', null, array( 'context' => 'footer' ) );
		}
		?>
		<div class="wrap yac-footer__bar">
			<span><?php echo esc_html( $yalla_ac_copy ); ?></span>
			<?php
			if ( has_nav_menu( 'footer_legal' ) ) {
				wp_nav_menu(
					array(
						'theme_location' => 'footer_legal',
						'container'      => false,
						'depth'          => 1,
						'menu_class'     => 'yac-footer__legal',
					)
				);
			} elseif ( yalla_ac_opt( 'footer_note' ) ) {
				echo '<span>' . esc_html( yalla_ac_opt( 'footer_note' ) ) . '</span>';
			}
			?>
		</div>
	</div>
</footer>
