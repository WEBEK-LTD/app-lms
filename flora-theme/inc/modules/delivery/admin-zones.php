<?php
/**
 * Flora Admin › Delivery › Zones: a two-pane tree editor (the list on the
 * start side, the chosen zone's form on the end side), drawn by
 * assets/js/admin-delivery.js from the JSON below and saved through
 * admin-post.php (action yf_delivery_zones).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Draws the Zones tab.
 */
function yf_delivery_zones_screen() {
	$tree = yf_delivery_zones();
	?>
	<div class="yf-dz" data-yf-zones>
		<form class="yf-dz__form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" data-yf-zones-form>
			<input type="hidden" name="action" value="yf_delivery_zones">
			<?php wp_nonce_field( 'yf_delivery_zones' ); ?>
			<textarea name="zones_json" hidden data-yf-zones-json><?php echo esc_textarea( (string) wp_json_encode( $tree ) ); ?></textarea>

			<div class="yl-tile yf-dz__bar">
				<label class="yf-dz__search">
					<?php yf_ui_e_icon( 'search', 16 ); ?>
					<span class="screen-reader-text"><?php esc_html_e( 'Search zones', 'yalla-flora' ); ?></span>
					<input type="search" class="yl-field" placeholder="<?php esc_attr_e( 'Search zones…', 'yalla-flora' ); ?>" data-yf-zones-search>
				</label>
				<span class="yl-grow"></span>
				<button type="button" class="yl-btn" data-yf-zones-add-country><?php yf_ui_e_icon( 'plus', 16 ); ?><?php esc_html_e( 'Add a country', 'yalla-flora' ); ?></button>
				<label class="yl-btn ghost yf-dz__file">
					<?php yf_ui_e_icon( 'upload', 16 ); ?><?php esc_html_e( 'Import', 'yalla-flora' ); ?>
					<input type="file" accept="application/json,.json" data-yf-zones-import>
				</label>
				<button type="button" class="yl-btn ghost" data-yf-zones-export><?php yf_ui_e_icon( 'download', 16 ); ?><?php esc_html_e( 'Export', 'yalla-flora' ); ?></button>
			</div>

			<div class="yf-dz__panes">
				<nav class="yl-tile yf-dz__tree" aria-label="<?php esc_attr_e( 'Delivery zones', 'yalla-flora' ); ?>">
					<ul role="tree" data-yf-zones-tree aria-label="<?php esc_attr_e( 'Countries, cities and areas', 'yalla-flora' ); ?>"></ul>
					<div class="yl-empty" data-yf-zones-empty hidden><b><?php esc_html_e( 'No zones yet', 'yalla-flora' ); ?></b><span><?php esc_html_e( 'Add the country you deliver in, then its cities and areas.', 'yalla-flora' ); ?></span></div>
				</nav>
				<div class="yl-tile yf-dz__edit" data-yf-zones-edit aria-live="polite">
					<div class="yl-empty"><b><?php esc_html_e( 'Choose a zone', 'yalla-flora' ); ?></b><span><?php esc_html_e( 'Pick a country, city or area on the list to edit its price and timing.', 'yalla-flora' ); ?></span></div>
				</div>
			</div>

			<div class="yl-savebar yf-dz__save">
				<span class="note" data-yf-zones-status><?php esc_html_e( 'Areas inherit what they leave empty from their city, and cities from their country.', 'yalla-flora' ); ?></span>
				<button class="yl-btn pri" type="submit"><?php esc_html_e( 'Save zones', 'yalla-flora' ); ?></button>
			</div>
		</form>
		<noscript><div class="yl-alert w"><?php esc_html_e( 'The zone editor needs JavaScript.', 'yalla-flora' ); ?></div></noscript>

		<form class="yf-dz__reset" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
			<input type="hidden" name="action" value="yf_delivery_zones_reset">
			<?php wp_nonce_field( 'yf_delivery_zones_reset' ); ?>
			<button type="submit" class="yl-btn ghost" data-yl-confirm="<?php esc_attr_e( 'Replace every zone with the default ones (Morocco, Marrakech by neighbourhood, the big cities)?', 'yalla-flora' ); ?>"><?php yf_ui_e_icon( 'rotate-ccw', 16 ); ?><?php esc_html_e( 'Restore the default zones', 'yalla-flora' ); ?></button>
		</form>
	</div>
	<?php
}
