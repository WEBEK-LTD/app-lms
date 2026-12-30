<?php
/**
 * Herbier: the menu, a glass sheet under the sky: search, the site's
 * index in Syne, the account and saved links, languages and the sun line.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$hb_tree = yf_hb_menu_tree( has_nav_menu( 'primary' ) ? 'primary' : 'mobile' );
?>
<div class="hb-menu" id="hb-menu" role="dialog" aria-modal="true" aria-label="<?php esc_attr_e( 'Menu', 'yalla-flora' ); ?>" data-yf-layer hidden>
	<div class="hb-menu__in" data-yf-suggest-scope>
		<div class="hb-menu__top">
			<?php echo yf_hb_wordmark(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
			<button type="button" class="hb-pill hb-glass" data-yf-close><?php esc_html_e( 'Close', 'yalla-flora' ); ?><?php echo yf_hb_icon( 'close', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></button>
		</div>
		<form class="hb-menu__search hb-glass" role="search" method="get" action="<?php echo esc_url( home_url( '/' ) ); ?>">
			<?php echo yf_hb_icon( 'search', 20 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			<label class="hb-vh" for="hb-menu-s"><?php esc_html_e( 'Search the shop', 'yalla-flora' ); ?></label>
			<input id="hb-menu-s" type="search" name="s" placeholder="<?php esc_attr_e( 'A flower, a colour, a name…', 'yalla-flora' ); ?>" autocomplete="off" data-yf-suggest-input aria-controls="hb-menu-found" aria-autocomplete="list">
			<?php if ( yf_wc() ) : ?>
				<input type="hidden" name="post_type" value="product">
			<?php endif; ?>
			<button type="submit" class="hb-bag" aria-label="<?php esc_attr_e( 'Search', 'yalla-flora' ); ?>"><?php echo yf_hb_icon( 'arrow_forward', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></button>
		</form>
		<div class="hb-menu__found" id="hb-menu-found" role="listbox" aria-label="<?php esc_attr_e( 'Suggestions', 'yalla-flora' ); ?>" data-yf-suggest hidden></div>
		<nav aria-label="<?php esc_attr_e( 'Main menu', 'yalla-flora' ); ?>" data-yf-suggest-idle>
			<ol class="hb-menu__list">
				<?php
				$hb_n = 0;
				foreach ( $hb_tree as $hb_i ) :
					++$hb_n;
					$hb_no = '<span class="hb-m">' . esc_html( str_pad( (string) $hb_n, 2, '0', STR_PAD_LEFT ) ) . '</span>';
					?>
					<li>
						<?php if ( $hb_i['children'] ) : ?>
							<details class="hb-menu__group">
								<summary><?php echo $hb_no; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built above. ?><span><?php echo esc_html( $hb_i['title'] ); ?></span><?php echo yf_hb_icon( 'add', 22 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></summary>
								<ul>
									<li><a href="<?php echo esc_url( $hb_i['url'] ); ?>"><?php echo esc_html( $hb_i['title'] ); ?></a></li>
									<?php foreach ( $hb_i['children'] as $hb_c ) : ?>
										<li><a href="<?php echo esc_url( $hb_c['url'] ); ?>"><?php echo esc_html( $hb_c['title'] ); ?></a></li>
									<?php endforeach; ?>
								</ul>
							</details>
						<?php else : ?>
							<a class="hb-menu__link" href="<?php echo esc_url( $hb_i['url'] ); ?>"<?php echo $hb_i['current'] ? ' aria-current="page"' : ''; ?>><?php echo $hb_no; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built above. ?><span><?php echo esc_html( $hb_i['title'] ); ?></span></a>
						<?php endif; ?>
					</li>
				<?php endforeach; ?>
			</ol>
		</nav>
		<div class="hb-menu__tools">
			<?php if ( yf_wc() ) : ?>
				<?php $hb_in = is_user_logged_in(); ?>
				<a class="hb-pill hb-glass" href="<?php echo esc_url( wc_get_page_permalink( 'myaccount' ) ); ?>"<?php echo $hb_in ? '' : ' data-yf-auth-open aria-haspopup="dialog"'; ?>><?php echo yf_hb_icon( 'person', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><?php echo $hb_in ? esc_html__( 'Account', 'yalla-flora' ) : esc_html__( 'Sign in', 'yalla-flora' ); ?></a>
				<?php if ( function_exists( 'yf_wishlist_url' ) && yf_wishlist_url() ) : ?>
					<a class="hb-pill hb-glass" href="<?php echo esc_url( yf_wishlist_url() ); ?>"><?php echo yf_hb_icon( 'favorite', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><?php esc_html_e( 'Saved', 'yalla-flora' ); ?></a>
				<?php endif; ?>
				<a class="hb-pill hb-glass" href="<?php echo esc_url( wc_get_cart_url() ); ?>" data-yf-cart-open><?php echo yf_hb_icon( 'shopping_bag', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><?php esc_html_e( 'Basket', 'yalla-flora' ); ?></a>
			<?php endif; ?>
		</div>
		<div class="hb-menu__foot">
			<?php echo yf_hb_sunclock_html( 'line' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			<?php if ( function_exists( 'yf_i18n_switcher_items' ) && function_exists( 'yf_i18n_codes' ) && count( yf_i18n_codes() ) > 1 ) : ?>
				<nav class="hb-menu__langs" aria-label="<?php esc_attr_e( 'Language', 'yalla-flora' ); ?>">
					<?php foreach ( yf_i18n_switcher_items( 'code' ) as $hb_l ) : ?>
						<a class="hb-pill hb-glass" href="<?php echo esc_url( $hb_l['url'] ); ?>" hreflang="<?php echo esc_attr( $hb_l['hreflang'] ); ?>" lang="<?php echo esc_attr( $hb_l['lang'] ); ?>"<?php echo $hb_l['active'] ? ' aria-current="true"' : ''; ?>><?php echo esc_html( $hb_l['label'] ); ?></a>
					<?php endforeach; ?>
				</nav>
			<?php endif; ?>
		</div>
	</div>
</div>
