<?php
/**
 * Ruban, product page: the paid add-ons hang on paper tags from a short
 * satin ribbon (its own ribbon root, drawn on phones too). The boxes post
 * with the basket form, as the marketing module's own part does.
 *
 * @package YallaFlora
 *
 * @var array $args product, addons (WC_Product[]), heading, note.
 */

defined( 'ABSPATH' ) || exit;

$rb_product = $args['product'];
$rb_hid     = 'yf-addons-' . (int) $rb_product->get_id();
$rb_runs    = wp_json_encode(
	array(
		'adds' => array(
			'layer'   => 'front',
			'media'   => '',
			'notch'   => 'both',
			'width'   => 22,
			'unspool' => 'reveal',
			'rate'    => M_PI / 700,
		),
	)
);
?>
<fieldset class="yf-mk-addons rb-adds" data-yf-addons data-for="<?php echo esc_attr( $rb_product->get_id() ); ?>" aria-describedby="<?php echo esc_attr( $rb_hid ); ?>-note">
	<legend class="rb-adds__h"><?php echo yf_rb_two_tone( str_replace( array( '*' ), array( '' ), (string) $args['heading'] ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></legend>
	<p class="rb-adds__note" id="<?php echo esc_attr( $rb_hid ); ?>-note"><?php echo esc_html( '' !== trim( (string) $args['note'] ) ? $args['note'] : __( 'Tucked in beside your bouquet, delivered together.', 'yalla-flora' ) ); ?></p>
	<div class="rb-adds__line" data-rb-ribbon-root data-rb-runs="<?php echo esc_attr( $rb_runs ); ?>">
		<span class="rb-anchor rb-adds__a1" data-rb-anchor="adds:1" aria-hidden="true"></span>
		<span class="rb-anchor rb-adds__a2" data-rb-anchor="adds:2" aria-hidden="true"></span>
		<span class="rb-anchor rb-adds__a3" data-rb-anchor="adds:3" aria-hidden="true"></span>
		<ul class="rb-adds__list" role="list">
			<?php foreach ( (array) $args['addons'] as $rb_k => $rb_a ) : ?>
				<li class="rb-adds__it" style="--k:<?php echo (int) $rb_k; ?>">
					<label class="rb-adtag rb-paper" data-rb-hang="adds" data-rb-punch="0.5,0.07">
						<input class="yf-mk-addon__check rb-adtag__check" type="checkbox" name="yf_addons[]" value="<?php echo esc_attr( $rb_a->get_id() ); ?>">
						<span class="rb-punch" aria-hidden="true"></span>
						<span class="rb-adtag__img rb-leafthumb"<?php echo yf_rb_pg_tint_attr( $rb_a->get_id() ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>><?php echo yf_rb_pg_leaf_img( $rb_a->get_id(), 'sm', array( 'alt' => '' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></span>
						<span class="rb-adtag__name"><?php echo esc_html( $rb_a->get_name() ); ?></span>
						<span class="rb-adtag__price">+&nbsp;<?php echo wp_kses_post( $rb_a->get_price_html() ); ?></span>
						<span class="rb-adtag__tick" aria-hidden="true"><?php yf_e_icon( 'check', 16 ); ?></span>
					</label>
				</li>
			<?php endforeach; ?>
		</ul>
	</div>
	<input type="hidden" name="yf_addons_for" value="<?php echo esc_attr( $rb_product->get_id() ); ?>">
</fieldset>
