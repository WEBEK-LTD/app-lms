<?php
/**
 * The site header: top bar and header bar in the chosen layout.
 *
 * @package YallaFlora
 *
 * @var array $args { @type array $state yf_layout_header_state(). }
 */

defined( 'ABSPATH' ) || exit;

$s       = isset( $args['state'] ) ? (array) $args['state'] : yf_layout_header_state();
$layout  = $s['layout'];
$classes = array( 'yf-site-header', 'yf-site-header--' . $layout );
if ( $s['over'] ) {
	$classes[] = 'is-over';
}
if ( $s['sticky'] ) {
	$classes[] = 'is-sticky';
}
if ( $s['shrink'] ) {
	$classes[] = 'can-shrink';
}
if ( $s['topbar'] ) {
	$classes[] = 'has-topbar';
}
$nav_label = __( 'Main menu', 'yalla-flora' );
?>
<div class="<?php echo esc_attr( implode( ' ', $classes ) ); ?>" data-yf-header>
	<?php
	if ( $s['topbar'] ) {
		yf_part( 'layout/topbar', array( 'state' => $s ) );
	}
	?>
	<header class="yf-header" role="banner">
		<div class="yf-wrap yf-header__in">
			<?php if ( 'maison' === $layout ) : ?>
				<div class="yf-header__start">
					<?php echo yf_layout_burger( 'yf-hide-lg' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
					<nav class="yf-nav yf-nav--split yf-show-lg" aria-label="<?php echo esc_attr( $nav_label ); ?>">
						<?php echo yf_layout_nav( 'primary', array( 'part' => 1 ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- menu markup. ?>
					</nav>
				</div>
				<div class="yf-header__brand"><?php echo yf_layout_logo( 'header' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></div>
				<div class="yf-header__end">
					<nav class="yf-nav yf-nav--split yf-show-lg" aria-label="<?php esc_attr_e( 'More of the menu', 'yalla-flora' ); ?>">
						<?php echo yf_layout_nav( 'primary', array( 'part' => 2 ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
					</nav>
					<?php echo yf_layout_tools(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				</div>
			<?php elseif ( 'boutique' === $layout ) : ?>
				<div class="yf-header__start">
					<?php echo yf_layout_burger( 'yf-hide-lg' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
					<div class="yf-header__brand"><?php echo yf_layout_logo( 'header' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></div>
				</div>
				<div class="yf-header__search yf-show-lg" data-yf-suggest-scope>
					<?php echo yf_layout_search_form( array( 'id' => 'yf-hs', 'class' => 'yf-searchform--bar', 'suggest' => true ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
					<div class="yf-suggest yf-suggest--drop" id="yf-hs-list" role="listbox" data-yf-suggest hidden></div>
				</div>
				<div class="yf-header__end"><?php echo yf_layout_tools(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></div>
			<?php elseif ( 'minimal' === $layout ) : ?>
				<div class="yf-header__start">
					<div class="yf-header__brand"><?php echo yf_layout_logo( 'header' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></div>
				</div>
				<div class="yf-header__end">
					<?php echo yf_layout_tools(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
					<?php echo yf_layout_burger( 'yf-burger--labelled' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				</div>
			<?php else : ?>
				<div class="yf-header__start">
					<?php echo yf_layout_burger( 'yf-hide-lg' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
					<div class="yf-header__brand"><?php echo yf_layout_logo( 'header' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></div>
				</div>
				<nav class="yf-nav yf-show-lg" aria-label="<?php echo esc_attr( $nav_label ); ?>">
					<?php echo yf_layout_nav( 'primary' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				</nav>
				<div class="yf-header__end"><?php echo yf_layout_tools(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></div>
			<?php endif; ?>
		</div>
		<?php if ( 'boutique' === $layout ) : ?>
			<nav class="yf-header__row yf-show-lg" aria-label="<?php echo esc_attr( $nav_label ); ?>">
				<div class="yf-wrap yf-nav"><?php echo yf_layout_nav( 'primary' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></div>
			</nav>
		<?php endif; ?>
	</header>
</div>
