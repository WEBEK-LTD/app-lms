<?php
/**
 * Majorelle header (Light Stage §6.1): a floating glass bar, 64 px high and
 * 20 px from the top — navigation at the start, the wordmark in the middle,
 * then the live same-day clock, language, account and the basket. On phones
 * it is a glass pill (menu, wordmark, basket) and the navigation moves to a
 * glass tab bar at the bottom of the screen (§7).
 *
 * @package YallaFlora
 *
 * @var array $args { @type array $state Header state. }
 */

defined( 'ABSPATH' ) || exit;

$s       = isset( $args['state'] ) ? (array) $args['state'] : yf_layout_header_state();
$classes = array( 'yf-site-header', 'mj-header-wrap' );
if ( $s['sticky'] ) {
	$classes[] = 'is-sticky';
}
$nav   = yf_mj_nav( 'primary' );
$clock = yf_mj_clock();
?>
<div class="<?php echo esc_attr( implode( ' ', $classes ) ); ?>" data-yf-header data-mj-header>
	<?php
	if ( $s['topbar'] ) {
		yf_part( 'layout/topbar', array( 'state' => $s ) );
	}
	?>
	<header class="mj-header mj-glass" role="banner">
		<div class="mj-header__start">
			<button type="button" class="mj-tool mj-burger" data-yf-open="yf-menu" aria-controls="yf-menu" aria-haspopup="dialog" aria-expanded="false" aria-label="<?php esc_attr_e( 'Menu', 'yalla-flora' ); ?>">
				<span class="mj-burger__lines" aria-hidden="true"><i></i><i></i></span>
			</button>
			<?php if ( '' !== $nav ) : ?>
				<nav class="mj-nav yf-nav" aria-label="<?php esc_attr_e( 'Main menu', 'yalla-flora' ); ?>"><?php echo $nav; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- menu markup. ?></nav>
			<?php endif; ?>
		</div>
		<div class="mj-header__brand"><?php echo yf_mj_wordmark( 'header' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></div>
		<div class="mj-header__end">
			<?php if ( $clock['on'] || $clock['next'] ) : ?>
				<p class="mj-clock mj-mono" data-mj-clock data-until="<?php echo esc_attr( (string) ( $clock['until'] * 1000 ) ); ?>" data-next="<?php echo $clock['next'] ? '1' : '0'; ?>">
					<i aria-hidden="true"></i>
					<span data-mj-clock-text><?php
					if ( $clock['on'] ) {
						/* translators: %s: time left, e.g. "2h 28m". */
						printf( esc_html__( 'Same-day · %s left', 'yalla-flora' ), "\u{2068}" . esc_html( yf_mj_clock_left( $clock['until'] ) ) . "\u{2069}" );
					} else {
						esc_html_e( 'Next-day delivery', 'yalla-flora' );
					}
					?></span>
				</p>
			<?php endif; ?>
			<?php if ( yf_on( 'header.search' ) ) : ?>
				<button type="button" class="mj-tool mj-tool--search" data-yf-open="yf-search" aria-controls="yf-search" aria-haspopup="dialog" aria-expanded="false" aria-label="<?php esc_attr_e( 'Search', 'yalla-flora' ); ?>"><?php echo yf_icon( 'search', 22 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?></button>
			<?php endif; ?>
			<div class="mj-header__switch"><?php echo function_exists( 'yf_layout_switchers' ) ? yf_layout_switchers( 'tools' ) : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- from the i18n/currency modules. ?></div>
			<?php
			if ( yf_on( 'header.account' ) ) {
				yf_layout_tool_account();
			}
			yf_layout_tool_cart();
			?>
		</div>
	</header>
</div>
<?php if ( yf_wc() ) : ?>
	<nav class="mj-tabbar mj-glass" aria-label="<?php esc_attr_e( 'Shortcuts', 'yalla-flora' ); ?>">
		<?php
		$tabs = array(
			array( 'home', __( 'Home', 'yalla-flora' ), home_url( '/' ), is_front_page() ),
			array( 'store', __( 'Shop', 'yalla-flora' ), wc_get_page_permalink( 'shop' ), function_exists( 'is_woocommerce' ) && ( is_shop() || is_product_taxonomy() ) ),
			array( 'search', __( 'Search', 'yalla-flora' ), '', false ),
			array( 'heart', __( 'Saved', 'yalla-flora' ), function_exists( 'yf_wishlist_url' ) ? (string) yf_layout_capture( 'yf_wishlist_url' ) : '', false ),
		);
		foreach ( $tabs as $t ) {
			if ( 'search' === $t[0] ) {
				printf( '<button type="button" class="mj-tab" data-yf-open="yf-search" aria-controls="yf-search" aria-haspopup="dialog">%s<span>%s</span></button>', yf_icon( 'search', 22 ), esc_html( $t[1] ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG.
				continue;
			}
			if ( '' === $t[2] ) {
				continue;
			}
			printf( '<a class="mj-tab%s" href="%s"%s>%s<span>%s</span></a>', $t[3] ? ' is-on' : '', esc_url( $t[2] ), $t[3] ? ' aria-current="page"' : '', yf_icon( $t[0], 22 ), esc_html( $t[1] ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG.
		}
		?>
		<?php
		if ( function_exists( 'yf_mini_cart_button' ) ) {
			yf_mini_cart_button( array( 'class' => 'mj-tab mj-tab--bag' ) );
		}
		?>
	</nav>
<?php endif; ?>
