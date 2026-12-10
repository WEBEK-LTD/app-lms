<?php
/**
 * Product page: paid add-ons as small selectable cards. The boxes post with
 * the add-to-cart form (marketing.js copies them in when the block sits
 * outside the form).
 *
 * @package YallaFlora
 *
 * @var array $args product, addons (WC_Product[]), heading, note.
 */

defined( 'ABSPATH' ) || exit;

$yf_product = $args['product'];
$yf_hid     = 'yf-addons-' . (int) $yf_product->get_id();
?>
<fieldset class="yf-mk-addons" data-yf-addons data-for="<?php echo esc_attr( $yf_product->get_id() ); ?>" aria-describedby="<?php echo esc_attr( $yf_hid ); ?>-note">
	<legend class="yf-mk-addons__h"><?php echo yf_accent( $args['heading'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- yf_accent escapes. ?></legend>
	<p class="yf-mk-addons__note" id="<?php echo esc_attr( $yf_hid ); ?>-note"><?php echo esc_html( '' !== trim( (string) $args['note'] ) ? $args['note'] : __( 'Tucked in beside your bouquet, delivered together.', 'yalla-flora' ) ); ?></p>
	<ul class="yf-mk-addons__list" role="list">
		<?php foreach ( (array) $args['addons'] as $yf_a ) : ?>
			<li>
				<label class="yf-mk-addon">
					<input class="yf-mk-addon__check" type="checkbox" name="yf_addons[]" value="<?php echo esc_attr( $yf_a->get_id() ); ?>">
					<span class="yf-mk-addon__img"><?php echo wp_kses_post( $yf_a->get_image( 'woocommerce_thumbnail', array( 'alt' => $yf_a->get_name(), 'loading' => 'lazy' ) ) ); ?></span>
					<span class="yf-mk-addon__t">
						<span class="yf-mk-addon__name"><?php echo esc_html( $yf_a->get_name() ); ?></span>
						<span class="yf-price yf-mk-addon__price">+&nbsp;<?php echo wp_kses_post( $yf_a->get_price_html() ); ?></span>
					</span>
					<span class="yf-mk-addon__tick" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" focusable="false"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
				</label>
			</li>
		<?php endforeach; ?>
	</ul>
	<input type="hidden" name="yf_addons_for" value="<?php echo esc_attr( $yf_product->get_id() ); ?>">
</fieldset>
