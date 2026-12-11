<?php
/**
 * Herbier section: the Index of every product (docs/GREENHOUSE.md §6.9–6.10).
 *
 * Every product by name in one giant list: No., the name in Syne, stems, a
 * colour dot, the price (struck and new) and a round "+". Filter tabs with
 * real counts (All, Best sellers, On offer, the collections). The first rows
 * are drawn here; assets/js/herbier-home.js adds the rest from the page's
 * product table as the list scrolls, floats the cut-out beside the pointer
 * with the offer stamp, and adds to the basket in place.
 *
 * @package YallaFlora
 *
 * @var array $args { s: section, ctx: context }
 */

defined( 'ABSPATH' ) || exit;

$s     = isset( $args['s'] ) ? (array) $args['s'] : array();
$rows  = yf_hb_rows_sorted( isset( $s['sort'] ) ? sanitize_key( (string) $s['sort'] ) : '' );
if ( ! $rows ) {
	return;
}
$n     = count( $rows );
$first = isset( $s['first'] ) ? max( 6, min( 40, (int) $s['first'] ) ) : 10;
$tabs  = yf_hb_index_tabs();
/* translators: %s: number of products */
$title = isset( $s['title'] ) && '' !== yf_hb_t( $s['title'] ) ? yf_hb_t( $s['title'] ) : sprintf( __( 'All %s, by {name.}', 'yalla-flora' ), number_format_i18n( $n ) );
$kick  = isset( $s['eyebrow'] ) && '' !== yf_hb_t( $s['eyebrow'] ) ? yf_hb_t( $s['eyebrow'] ) : __( 'The index · every product, no exception', 'yalla-flora' );
$shop  = yf_wc() ? wc_get_page_permalink( 'shop' ) : home_url( '/' );
$fam   = yf_hb_family_labels();
?>
<div class="hb-ix" id="hb-index" data-hb-index data-first="<?php echo (int) $first; ?>" data-sort="<?php echo esc_attr( isset( $s['sort'] ) ? (string) $s['sort'] : '' ); ?>">
	<div class="hb-wrap">
		<div class="hb-ix__head">
			<header>
				<p class="hb-kick"><?php echo esc_html( $kick ); ?></p>
				<h2 class="hb-h2"><?php echo yf_hb_title( $title ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h2>
			</header>
			<nav class="hb-ix__views" aria-label="<?php esc_attr_e( 'Ways to look', 'yalla-flora' ); ?>">
				<a class="hb-tab is-on" href="#hb-index" aria-current="true"><?php esc_html_e( 'List', 'yalla-flora' ); ?></a>
				<a class="hb-tab" href="#hb-bloom"><?php esc_html_e( 'Bloom', 'yalla-flora' ); ?></a>
				<a class="hb-tab" href="#hb-corridor"><?php esc_html_e( 'Greenhouse', 'yalla-flora' ); ?></a>
			</nav>
		</div>

		<div class="hb-ix__tabs" role="group" aria-label="<?php esc_attr_e( 'Filter the index', 'yalla-flora' ); ?>" data-hb-ix-tabs>
			<?php foreach ( $tabs as $k => $t ) : ?>
				<button type="button" class="hb-tab<?php echo 0 === $k ? ' is-on' : ''; ?>" data-hb-ix-tab="<?php echo esc_attr( $t['key'] ); ?>" aria-pressed="<?php echo 0 === $k ? 'true' : 'false'; ?>"><?php echo esc_html( $t['label'] ); ?><sup class="hb-mono"><?php echo esc_html( number_format_i18n( $t['n'] ) ); ?></sup></button>
			<?php endforeach; ?>
		</div>

		<ol class="hb-ix__rows" data-hb-ix-rows>
			<?php
			foreach ( array_slice( $rows, 0, $first ) as $r ) {
				echo yf_hb_index_row_html( $r ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
			}
			?>
		</ol>
		<?php /* translators: %s: number of products in the list */ ?>
		<button type="button" class="hb-btn hb-btn--line hb-ix__all" data-hb-ix-all data-tpl="<?php esc_attr_e( 'Show all %s', 'yalla-flora' ); ?>" hidden><?php echo esc_html( sprintf( __( 'Show all %s', 'yalla-flora' ), number_format_i18n( $n ) ) ); ?></button>
		<div class="hb-ix__more">
			<?php /* translators: 1: rows shown, 2: all rows */ ?>
			<p class="hb-m hb-dim" data-hb-ix-count data-tpl-short="<?php esc_attr_e( '%1$s of %2$s', 'yalla-flora' ); ?>" data-tpl="<?php esc_attr_e( '%1$s of %2$s · the list keeps going as you scroll', 'yalla-flora' ); ?>" data-tpl-end="<?php esc_attr_e( '%1$s of %2$s · that is all of them', 'yalla-flora' ); ?>"><?php echo esc_html( sprintf( __( '%1$s of %2$s · the list keeps going as you scroll', 'yalla-flora' ), number_format_i18n( min( $first, $n ) ), number_format_i18n( $n ) ) ); ?></p>
			<?php /* translators: %s: number of products */ ?>
			<a class="hb-btn" href="<?php echo esc_url( $shop ); ?>" data-hb-magnet><span class="hb-ix__go-all"><?php echo esc_html( sprintf( __( 'All %s', 'yalla-flora' ), number_format_i18n( $n ) ) ); ?></span><span class="hb-ix__go-shop"><?php esc_html_e( 'The whole shop', 'yalla-flora' ); ?></span><span class="hb-btn__arrow" aria-hidden="true"><?php echo yf_hb_icon( 'arrow_forward', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span></a>
		</div>
		<span class="hb-ix__sentinel" data-hb-ix-more aria-hidden="true"></span>
	</div>
	<div class="hb-ix__float" data-hb-float aria-hidden="true"><span class="hb-ix__float-img"></span><span class="hb-ix__stamp"></span></div>
	<?php echo yf_hb_rows_print(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- JSON, escaped for a script tag. ?>
	<script type="application/json" id="hb-ix-i18n"><?php echo wp_json_encode( array( 'no' => __( 'No.', 'yalla-flora' ), 'best' => __( 'Best seller · %d', 'yalla-flora' ), 'stem' => _x( '%d stem', 'one stem, in the index', 'yalla-flora' ), 'stems' => __( '%d stems', 'yalla-flora' ), 'add' => __( 'Add %s to the basket', 'yalla-flora' ), 'choose' => __( 'Choose %s', 'yalla-flora' ), 'added' => __( 'Added to your basket.', 'yalla-flora' ) ), JSON_HEX_TAG | JSON_UNESCAPED_UNICODE ); ?></script>
</div>
