<?php
/**
 * Herbier: the full-screen index for phones and tablets.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$hb_tree = yf_hb_menu_tree( has_nav_menu( 'mobile' ) ? 'mobile' : 'primary' );
?>
<div class="hb-menu" id="hb-menu" role="dialog" aria-modal="true" aria-label="<?php esc_attr_e( 'Menu', 'yalla-flora' ); ?>" data-yf-layer hidden>
	<div class="hb-menu__in">
		<div class="hb-menu__top">
			<p class="hb-label"><?php esc_html_e( 'Index', 'yalla-flora' ); ?></p>
			<button type="button" class="hb-tool" data-yf-close><?php echo yf_hb_icon( 'close', 22 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><span class="hb-tool__t"><?php esc_html_e( 'Close', 'yalla-flora' ); ?></span></button>
		</div>
		<ol class="hb-menu__list">
			<?php
			$hb_n = 0;
			foreach ( $hb_tree as $hb_i ) :
				++$hb_n;
				?>
				<li>
					<?php if ( $hb_i['children'] ) : ?>
						<details class="hb-menu__group">
							<summary><span class="hb-mono"><?php echo esc_html( str_pad( (string) $hb_n, 2, '0', STR_PAD_LEFT ) ); ?></span><span><?php echo esc_html( $hb_i['title'] ); ?></span><?php echo yf_hb_icon( 'plus', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></summary>
							<ul>
								<li><a href="<?php echo esc_url( $hb_i['url'] ); ?>"><?php echo esc_html( $hb_i['title'] ); ?> →</a></li>
								<?php foreach ( $hb_i['children'] as $hb_c ) : ?>
									<li><a href="<?php echo esc_url( $hb_c['url'] ); ?>"><?php echo esc_html( $hb_c['title'] ); ?></a></li>
								<?php endforeach; ?>
							</ul>
						</details>
					<?php else : ?>
						<a class="hb-menu__link" href="<?php echo esc_url( $hb_i['url'] ); ?>"><span class="hb-mono"><?php echo esc_html( str_pad( (string) $hb_n, 2, '0', STR_PAD_LEFT ) ); ?></span><span><?php echo esc_html( $hb_i['title'] ); ?></span></a>
					<?php endif; ?>
				</li>
			<?php endforeach; ?>
		</ol>
		<div class="hb-menu__foot">
			<?php echo yf_hb_clock_html( 'menu' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			<?php echo yf_hb_langs(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		</div>
	</div>
</div>
