<?php
/**
 * Majorelle header: the announcement line, then a maison masthead — search
 * and switchers at the start, the wordmark in the middle, account, wishlist
 * and basket at the end — over a centred navigation with the image mega
 * menu. On scroll it folds into one slim line. On phones: menu, wordmark,
 * search and basket.
 *
 * @package YallaFlora
 *
 * @var array $args { @type array $state Header state. }
 */

defined( 'ABSPATH' ) || exit;

$s       = isset( $args['state'] ) ? (array) $args['state'] : yf_layout_header_state();
$classes = array( 'yf-site-header', 'mj-header-wrap' );
if ( $s['over'] ) {
	$classes[] = 'is-over';
}
if ( $s['sticky'] ) {
	$classes[] = 'is-sticky';
}
if ( $s['topbar'] ) {
	$classes[] = 'has-topbar';
}
$nav = yf_mj_nav( 'primary' );
?>
<div class="<?php echo esc_attr( implode( ' ', $classes ) ); ?>" data-yf-header data-mj-header>
	<?php
	if ( $s['topbar'] ) {
		yf_part( 'layout/topbar', array( 'state' => $s ) );
	}
	?>
	<header class="mj-header" role="banner">
		<div class="mj-wrap mj-header__bar">
			<div class="mj-header__start">
				<button type="button" class="mj-tool mj-burger" data-yf-open="yf-menu" aria-controls="yf-menu" aria-haspopup="dialog" aria-expanded="false">
					<span class="mj-burger__lines" aria-hidden="true"><i></i><i></i></span>
					<span class="mj-tool__label"><?php esc_html_e( 'Menu', 'yalla-flora' ); ?></span>
				</button>
				<?php if ( yf_on( 'header.search' ) ) : ?>
					<button type="button" class="mj-tool mj-tool--search" data-yf-open="yf-search" aria-controls="yf-search" aria-haspopup="dialog" aria-expanded="false">
						<?php yf_e_icon( 'f-search-line', 20 ); ?>
						<span class="mj-tool__label"><?php esc_html_e( 'Search', 'yalla-flora' ); ?></span>
					</button>
				<?php endif; ?>
				<div class="mj-header__switch"><?php echo function_exists( 'yf_layout_switchers' ) ? yf_layout_switchers( 'tools' ) : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- from the i18n/currency modules. ?></div>
			</div>
			<div class="mj-header__brand"><?php echo yf_layout_logo( 'header' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></div>
			<div class="mj-header__end">
				<?php
				if ( yf_on( 'header.account' ) ) {
					yf_layout_tool_account();
				}
				if ( yf_on( 'header.wishlist' ) ) {
					yf_layout_tool_wishlist();
				}
				if ( yf_on( 'header.search' ) ) {
					echo '<button type="button" class="mj-tool mj-tool--search-m" data-yf-open="yf-search" aria-controls="yf-search" aria-haspopup="dialog" aria-label="' . esc_attr__( 'Search', 'yalla-flora' ) . '">' . yf_icon( 'f-search-line', 20 ) . '</button>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped.
				}
				yf_layout_tool_cart();
				?>
			</div>
		</div>
		<?php if ( '' !== $nav ) : ?>
			<nav class="mj-nav yf-nav" aria-label="<?php esc_attr_e( 'Main menu', 'yalla-flora' ); ?>">
				<div class="mj-wrap mj-nav__in"><?php echo $nav; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- menu markup. ?></div>
			</nav>
		<?php endif; ?>
	</header>
</div>
