<?php
/**
 * Language switcher.
 *
 * Contexts ($args['context']):
 * - header : globe pill "EN ▾" + floating list (desktop).
 * - mobile : round "EN" button in the header bar (opens the mobile menu at the language grid).
 * - grid   : 4 × 2 grid inside the mobile menu.
 * - footer : "Language" chips in the footer.
 *
 * Every choice is a real link with hreflang + lang, so crawlers find each translation.
 * Nothing renders unless the Yalla LMS language engine returns two or more languages.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_ac_items = yalla_ac_switcher_items();
if ( ! $yalla_ac_items ) {
	return;
}
$yalla_ac_ctx = isset( $args['context'] ) ? $args['context'] : 'header';
$yalla_ac_cur = yalla_ac_switcher_current();

/* Globe icon (same stroke style as yalla_ac_icon()). */
$yalla_ac_globe = static function ( $size ) {
	return '<svg class="yac-ico yac-ico--globe" width="' . (int) $size . '" height="' . (int) $size . '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3.6 9h16.8M3.6 15h16.8M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/></svg>';
};

/*
 * Shared link attributes: href, hreflang, lang, aria-current. The row keeps the page
 * direction (so every row lines up); only the native name carries dir="rtl".
 */
$yalla_ac_link_attrs = static function ( $it ) {
	$out = ' href="' . esc_url( $it['url'] ) . '" hreflang="' . esc_attr( $it['hreflang'] ) . '" lang="' . esc_attr( $it['hreflang'] ) . '"';
	if ( $it['current'] ) {
		$out .= ' aria-current="true"';
	}
	return $out;
};

/* Native name, isolated so mixed-direction lists stay in order. */
$yalla_ac_native = static function ( $it, $css_class ) {
	return '<span class="' . esc_attr( $css_class ) . '" lang="' . esc_attr( $it['hreflang'] ) . '" dir="' . esc_attr( $it['dir'] ) . '">' . esc_html( $it['native'] ) . '</span>';
};

if ( 'header' === $yalla_ac_ctx ) :
	/* translators: %s: current language name, e.g. English. */
	$yalla_ac_btn_label = sprintf( __( 'Language: %s. Change language', 'yalla' ), $yalla_ac_cur['english'] );
	?>
	<div class="yac-lsw" data-yac-lsw>
		<button type="button" class="yac-lsw__btn" aria-haspopup="true" aria-expanded="false" aria-controls="yac-lsw-menu" aria-label="<?php echo esc_attr( $yalla_ac_btn_label ); ?>">
			<?php echo $yalla_ac_globe( 18 ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
			<span class="yac-lsw__code" aria-hidden="true"><?php echo esc_html( yalla_ac_lang_badge( $yalla_ac_cur['code'] ) ); ?></span>
			<svg class="yac-lsw__chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6"/></svg>
		</button>
		<div class="yac-lsw__panel" id="yac-lsw-menu" hidden>
			<p class="yac-lsw__title" id="yac-lsw-title"><?php esc_html_e( 'Language', 'yalla' ); ?></p>
			<ul class="yac-lsw__list" role="menu" aria-labelledby="yac-lsw-title">
				<?php foreach ( $yalla_ac_items as $yalla_ac_it ) : ?>
					<li role="none">
						<a role="menuitem" tabindex="-1" class="yac-lsw__item<?php echo $yalla_ac_it['current'] ? ' is-current' : ''; ?>"<?php echo $yalla_ac_link_attrs( $yalla_ac_it ); // phpcs:ignore WordPress.Security.EscapeOutput ?>>
							<span class="yac-lsw__badge" dir="ltr" aria-hidden="true"><?php echo esc_html( yalla_ac_lang_badge( $yalla_ac_it['code'] ) ); ?></span>
							<span class="yac-lsw__names">
								<?php echo $yalla_ac_native( $yalla_ac_it, 'yac-lsw__native' ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
								<span class="yac-lsw__en" lang="en" dir="ltr"><?php echo esc_html( $yalla_ac_it['english'] ); ?>
								<?php
								if ( 'rtl' === $yalla_ac_it['dir'] ) :
									?>
									<span class="yac-lsw__rtl" title="<?php esc_attr_e( 'Right to left', 'yalla' ); ?>"><?php echo esc_html_x( 'RTL', 'tag for right-to-left languages', 'yalla' ); ?></span><?php endif; ?></span>
							</span>
							<?php if ( $yalla_ac_it['current'] ) : ?>
								<?php echo yalla_ac_icon( 'check', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
							<?php endif; ?>
						</a>
					</li>
				<?php endforeach; ?>
			</ul>
		</div>
	</div>
	<?php
elseif ( 'mobile' === $yalla_ac_ctx ) :
	/* translators: %s: current language name, e.g. English. */
	$yalla_ac_btn_label = sprintf( __( 'Language: %s. Change language', 'yalla' ), $yalla_ac_cur['english'] );
	?>
	<button type="button" class="yac-iconbtn yac-lsw-mbtn" aria-controls="yac-nav" aria-expanded="false" data-yac-lang-open aria-label="<?php echo esc_attr( $yalla_ac_btn_label ); ?>">
		<span aria-hidden="true"><?php echo esc_html( yalla_ac_lang_badge( $yalla_ac_cur['code'] ) ); ?></span>
	</button>
	<?php
elseif ( 'grid' === $yalla_ac_ctx ) :
	?>
	<div class="yac-nav__langs" id="yac-nav-langs">
		<p class="yac-nav__langs-title" id="yac-nav-langs-title"><?php echo $yalla_ac_globe( 14 ); // phpcs:ignore WordPress.Security.EscapeOutput ?><?php esc_html_e( 'Language', 'yalla' ); ?></p>
		<ul class="yac-nav__langs-grid" aria-labelledby="yac-nav-langs-title">
			<?php foreach ( $yalla_ac_items as $yalla_ac_it ) : ?>
				<li>
					<a class="yac-langtile<?php echo $yalla_ac_it['current'] ? ' is-current' : ''; ?>"<?php echo $yalla_ac_link_attrs( $yalla_ac_it ); // phpcs:ignore WordPress.Security.EscapeOutput ?>>
						<?php echo $yalla_ac_native( $yalla_ac_it, 'yac-langtile__native' ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
						<span class="yac-langtile__code" dir="ltr" aria-hidden="true"><?php echo esc_html( yalla_ac_lang_badge( $yalla_ac_it['code'] ) ); ?></span>
					</a>
				</li>
			<?php endforeach; ?>
		</ul>
	</div>
	<?php
else :
	?>
	<nav class="wrap yac-footer__langs" aria-label="<?php esc_attr_e( 'Language', 'yalla' ); ?>">
		<span class="yac-footer__langlabel"><?php echo $yalla_ac_globe( 16 ); // phpcs:ignore WordPress.Security.EscapeOutput ?><?php esc_html_e( 'Language', 'yalla' ); ?></span>
		<ul class="yac-footer__langlist">
			<?php foreach ( $yalla_ac_items as $yalla_ac_it ) : ?>
				<li>
					<a class="yac-langchip<?php echo $yalla_ac_it['current'] ? ' is-current' : ''; ?>"<?php echo $yalla_ac_link_attrs( $yalla_ac_it ); // phpcs:ignore WordPress.Security.EscapeOutput ?>><?php echo $yalla_ac_native( $yalla_ac_it, 'yac-langchip__native' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></a>
				</li>
			<?php endforeach; ?>
		</ul>
	</nav>
	<?php
endif;
