<?php
/**
 * Ruban: the satin strip and the header (docs/RUBAN.md §6.1). The send chip
 * shows the visitor's answers and opens the sentence on any page.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$rb_st   = yf_rb_state();
$rb_s    = yf_rb_strip_data();
$rb_chip = yf_rb_chip_words( $rb_st );
?>
<div class="rb-strip" data-rb-strip>
	<p class="rb-strip__a">
		<?php if ( '' !== $rb_s['free'] ) : ?>
			<?php yf_e_icon( 'featured_seasonal_and_gifts', 18 ); ?><span><?php echo wp_kses( str_replace( array( '<em>', '</em>' ), array( '<b>', '</b>' ), yf_rb_two_tone( $rb_s['free'] ) ), array( 'b' => array() ) ); ?></span>
		<?php endif; ?>
	</p>
	<p class="rb-strip__m" data-rb-cutoff="<?php echo (int) $rb_s['cut']; ?>">
		<?php if ( $rb_s['cut'] ) : ?>
			<?php yf_e_icon( 'schedule', 18 ); ?>
			<span>
				<?php
				printf(
					/* translators: 1: time left ("3h 12m 40s"), 2: "today" */
					esc_html__( 'Order in the next %1$s for delivery %2$s', 'yalla-flora' ),
					'<span class="rb-strip__tk" data-rb-tick><bdi>' . esc_html( yf_rb_tick( $rb_s['cut'] - time() ) ) . '</bdi></span>',
					'<b>' . esc_html__( 'today', 'yalla-flora' ) . '</b>'
				);
				?>
			</span>
		<?php elseif ( $rb_st['on'] ) : ?>
			<?php yf_e_icon( 'schedule', 18 ); ?><span><?php esc_html_e( 'Order now for delivery from tomorrow.', 'yalla-flora' ); ?></span>
		<?php endif; ?>
	</p>
	<div class="rb-strip__r"><?php echo yf_rb_langs(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?><?php echo yf_rb_currency(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- the currency module's markup. ?></div>
</div>
<header class="rb-hdr" role="banner" data-rb-hdr data-yf-fx-header>
	<?php echo yf_rb_logo(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	<nav class="rb-nav" aria-label="<?php esc_attr_e( 'Main', 'yalla-flora' ); ?>">
		<ul>
			<?php foreach ( yf_rb_nav_items() as $rb_i => $rb_item ) : ?>
				<li><a href="<?php echo esc_url( $rb_item['url'] ); ?>"<?php echo 0 === $rb_i ? ' class="is-on"' : ''; ?>><?php echo esc_html( $rb_item['label'] ); ?></a></li>
			<?php endforeach; ?>
		</ul>
	</nav>
	<div class="rb-hdr__rt">
		<?php if ( $rb_st['on'] ) : ?>
			<button type="button" class="rb-chip" data-rb-chip aria-haspopup="dialog">
				<span class="rb-chip__bw"><?php yf_e_icon( 'redeem', 19 ); ?></span>
				<span class="rb-chip__t" data-rb-chip-t>
					<?php if ( '' !== $rb_chip['name'] ) : ?>
						<?php
						/* translators: %s: first name */
						echo wp_kses( sprintf( __( 'For %s', 'yalla-flora' ), '<b>' . esc_html( $rb_chip['name'] ) . '</b>' ), array( 'b' => array() ) );
						?>
						<em><?php echo esc_html( $rb_chip['rest'] ); ?></em>
					<?php else : ?>
						<?php esc_html_e( 'Who are the flowers for?', 'yalla-flora' ); ?>
					<?php endif; ?>
				</span>
			</button>
		<?php endif; ?>
		<details class="rb-find">
			<summary class="rb-ib" aria-label="<?php esc_attr_e( 'Search', 'yalla-flora' ); ?>"><?php yf_e_icon( 'search', 21 ); ?></summary>
			<form class="rb-find__f" role="search" method="get" action="<?php echo esc_url( home_url( '/' ) ); ?>">
				<label class="screen-reader-text" for="rb-q"><?php esc_html_e( 'Search the shop', 'yalla-flora' ); ?></label>
				<input id="rb-q" type="search" name="s" placeholder="<?php esc_attr_e( 'Roses, a vase, chocolates…', 'yalla-flora' ); ?>">
				<?php if ( yf_wc() ) : ?><input type="hidden" name="post_type" value="product"><?php endif; ?>
				<button type="submit" class="rb-ib rb-ib--ink" aria-label="<?php esc_attr_e( 'Search', 'yalla-flora' ); ?>"><?php yf_e_icon( yf_rtl() ? 'arrow_back' : 'arrow_forward', 20 ); ?></button>
			</form>
		</details>
		<?php if ( yf_wc() ) : ?>
			<a class="rb-ib rb-ib--acc" href="<?php echo esc_url( wc_get_page_permalink( 'myaccount' ) ); ?>" aria-label="<?php esc_attr_e( 'Your account', 'yalla-flora' ); ?>"><?php yf_e_icon( 'person', 21 ); ?></a>
			<?php if ( ! ( function_exists( 'yf_shop_catalog_mode' ) && yf_shop_catalog_mode() ) ) : ?>
				<a class="rb-ib rb-bag" href="<?php echo esc_url( wc_get_cart_url() ); ?>" data-yf-cart-open aria-controls="yf-minicart" aria-haspopup="dialog" data-rb-bag><?php yf_e_icon( 'local_mall', 21 ); ?><span class="screen-reader-text"><?php esc_html_e( 'Basket', 'yalla-flora' ); ?></span><?php echo yf_rb_bag_count_html(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></a>
			<?php endif; ?>
		<?php endif; ?>
		<button type="button" class="rb-ib rb-ib--menu" data-yf-open="yf-menu" aria-controls="yf-menu" aria-haspopup="dialog" aria-label="<?php esc_attr_e( 'Menu', 'yalla-flora' ); ?>"><span class="rb-burger" aria-hidden="true"></span></button>
	</div>
</header>
