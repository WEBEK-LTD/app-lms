<?php
/**
 * WooCommerce integration: layout wrappers, product card, cart count, lean checkout.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

yalla_ac_when(
	'after_setup_theme',
	function () {
		add_theme_support(
			'woocommerce',
			array(
				'thumbnail_image_width' => 600,
				'single_image_width'    => 900,
				'product_grid'          => array(
					'default_columns' => 4,
					'min_columns'     => 2,
					'max_columns'     => 4,
				),
			)
		);
		add_theme_support( 'wc-product-gallery-zoom' );
		add_theme_support( 'wc-product-gallery-lightbox' );
		add_theme_support( 'wc-product-gallery-slider' );
	}
);

/* Use theme styling for the shop chrome, keep WooCommerce layout + small-screen styles. */
add_filter(
	'woocommerce_enqueue_styles',
	function ( $styles ) {
		unset( $styles['woocommerce-general'] );
		return $styles;
	}
);

/* Remove default wrappers/sidebar: woocommerce.php handles layout. */
remove_action( 'woocommerce_before_main_content', 'woocommerce_output_content_wrapper', 10 );
remove_action( 'woocommerce_after_main_content', 'woocommerce_output_content_wrapper_end', 10 );
remove_action( 'woocommerce_sidebar', 'woocommerce_get_sidebar', 10 );
remove_action( 'woocommerce_before_main_content', 'woocommerce_breadcrumb', 20 );

/* Shop grid: 4 per row, 12 per page. */
add_filter(
	'loop_shop_columns',
	function () {
		return 4;
	}
);
add_filter(
	'loop_shop_per_page',
	function () {
		return 12;
	}
);

/* Header cart count via fragments. */
add_filter(
	'woocommerce_add_to_cart_fragments',
	function ( $fragments ) {
		$count                            = WC()->cart ? WC()->cart->get_cart_contents_count() : 0;
		$fragments['span.yac-cart-count'] = '<span class="yac-cart-count" data-count="' . (int) $count . '">' . (int) $count . '</span>';
		return $fragments;
	}
);

/* The hero prints the archive title, so WooCommerce's own <h1> above the grid is not needed. */
add_filter( 'woocommerce_show_page_title', '__return_false' );

/**
 * First real category of a product (skips the default "Uncategorized"). For variations, the parent's.
 *
 * @param WC_Product $product Product.
 * @return string
 */
function yalla_ac_product_cat_name( $product ) {
	if ( ! $product ) {
		return '';
	}
	$id      = $product->get_parent_id() ? $product->get_parent_id() : $product->get_id();
	$terms   = get_the_terms( $id, 'product_cat' );
	$default = (int) get_option( 'default_product_cat' );
	if ( ! $terms || is_wp_error( $terms ) ) {
		return '';
	}
	foreach ( $terms as $term ) {
		if ( (int) $term->term_id !== $default ) {
			return $term->name;
		}
	}
	return '';
}

/**
 * Product card markup (shop loop, sliders, related products).
 *
 * @param WC_Product|null $product Product.
 */
function yalla_ac_product_card( $product = null ) {
	$product = $product ? $product : wc_get_product( get_the_ID() );
	if ( ! $product ) {
		return;
	}
	$link = $product->get_permalink();
	$cat  = yalla_ac_product_cat_name( $product );
	?>
	<div class="yac-card yac-prod">
		<a class="yac-prod__media" href="<?php echo esc_url( $link ); ?>" tabindex="-1" aria-hidden="true">
			<?php
			if ( $product->get_image_id() ) {
				echo wp_get_attachment_image( $product->get_image_id(), 'woocommerce_thumbnail', false, array( 'loading' => 'lazy' ) );
			} else {
				yalla_ac_placeholder();
			}
			if ( $product->is_on_sale() ) {
				echo '<span class="yac-tag yac-tag--red">' . esc_html__( 'Sale', 'yalla' ) . '</span>';
			}
			?>
		</a>
		<div class="yac-prod__body">
			<?php if ( $cat ) : ?>
				<div class="yac-prod__cat"><?php echo esc_html( $cat ); ?></div>
			<?php endif; ?>
			<h3 class="yac-prod__title"><a href="<?php echo esc_url( $link ); ?>"><?php echo esc_html( $product->get_name() ); ?></a></h3>
			<div class="yac-prod__foot">
				<div class="yac-prod__price"><?php echo wp_kses_post( $product->get_price_html() ); ?></div>
				<?php
				if ( $product->is_purchasable() && $product->is_in_stock() && $product->is_type( 'simple' ) ) {
					printf(
						'<a href="%1$s" data-quantity="1" class="yac-add add_to_cart_button ajax_add_to_cart" data-product_id="%2$d" data-product_sku="%3$s" aria-label="%4$s" rel="nofollow">%5$s</a>',
						esc_url( $product->add_to_cart_url() ),
						(int) $product->get_id(),
						esc_attr( $product->get_sku() ),
						esc_attr( $product->add_to_cart_description() ),
						yalla_ac_icon( 'plus', 18 ) // phpcs:ignore WordPress.Security.EscapeOutput
					);
				} else {
					echo '<a class="yac-add" href="' . esc_url( $link ) . '" aria-label="' . esc_attr( $product->get_name() ) . '">' . yalla_ac_icon( 'arrow', 18 ) . '</a>'; // phpcs:ignore WordPress.Security.EscapeOutput
				}
				?>
			</div>
		</div>
	</div>
	<?php
}

/* ---------- Lean checkout ---------- */

/* Order notes off unless switched on. */
add_filter(
	'woocommerce_enable_order_notes_field',
	function () {
		return (bool) yalla_ac_opt( 'co_notes' );
	}
);

/**
 * Address fields the lean checkout hides (unless switched on in the Customizer).
 *
 * @return string[]
 */
function yalla_ac_checkout_hidden_fields() {
	$hide = array( 'address_2' );
	foreach ( array( 'company', 'postcode', 'state' ) as $f ) {
		if ( ! yalla_ac_opt( 'co_' . $f, false ) ) {
			$hide[] = $f;
		}
	}
	return $hide;
}

/**
 * Order and widths of the visible address fields: phone · country | city · address.
 * The classic checkout script re-sorts and re-classes address fields from the locale,
 * so the locale has to carry the same priority/class as the checkout fields.
 *
 * @return array key => [priority, classes]
 */
function yalla_ac_checkout_layout() {
	return array(
		'phone'     => array( 40, array( 'form-row-last' ) ),
		'country'   => array( 50, array( 'form-row-first', 'address-field', 'update_totals_on_change' ) ),
		'city'      => array( 60, array( 'form-row-last', 'address-field' ) ),
		'address_1' => array( 70, array( 'form-row-wide', 'address-field' ) ),
		'state'     => array( 80, array( 'form-row-first', 'address-field' ) ),
		'postcode'  => array( 90, array( 'form-row-last', 'address-field' ) ),
		'company'   => array( 100, array( 'form-row-wide' ) ),
	);
}

/**
 * Apply hidden fields + layout to one locale entry (classic + block checkout read the locale).
 *
 * @param array $fields   Locale fields.
 * @param bool  $defaults True for the default locale (sets layout for every field).
 * @return array
 */
function yalla_ac_checkout_locale_entry( $fields, $defaults ) {
	foreach ( yalla_ac_checkout_hidden_fields() as $f ) {
		$fields[ $f ]['required'] = false;
		$fields[ $f ]['hidden']   = true;
	}
	foreach ( yalla_ac_checkout_layout() as $f => $l ) {
		if ( ! $defaults && ! isset( $fields[ $f ] ) ) {
			continue;
		}
		$fields[ $f ]['priority'] = $l[0];
		$fields[ $f ]['class']    = $l[1];
	}
	if ( $defaults ) {
		$fields['address_1']['label']       = __( 'Address', 'yalla' );
		$fields['address_1']['placeholder'] = __( 'Street address', 'yalla' );
	}
	return $fields;
}

add_filter(
	'woocommerce_get_country_locale',
	function ( $locale ) {
		foreach ( $locale as $country => $fields ) {
			$locale[ $country ] = yalla_ac_checkout_locale_entry( (array) $fields, false );
		}
		return $locale;
	},
	50
);
add_filter(
	'woocommerce_get_country_locale_default',
	function ( $fields ) {
		return yalla_ac_checkout_locale_entry( $fields, true );
	},
	50
);

/* Classic checkout: drop the hidden fields entirely and order the rest (name · email · phone · country · city · address). */
add_filter(
	'woocommerce_checkout_fields',
	function ( $fields ) {
		foreach ( yalla_ac_checkout_hidden_fields() as $f ) {
			unset( $fields['billing'][ 'billing_' . $f ] );
		}
		$fields['billing']['billing_first_name']['priority'] = 10;
		$fields['billing']['billing_last_name']['priority']  = 20;
		if ( isset( $fields['billing']['billing_email'] ) ) {
			$fields['billing']['billing_email']['priority']    = 30;
			$fields['billing']['billing_email']['class']       = array( 'form-row-first' );
			$fields['billing']['billing_email']['placeholder'] = __( 'name@example.com', 'yalla' );
		}
		foreach ( yalla_ac_checkout_layout() as $f => $l ) {
			if ( isset( $fields['billing'][ 'billing_' . $f ] ) ) {
				$fields['billing'][ 'billing_' . $f ]['priority'] = $l[0];
				$fields['billing'][ 'billing_' . $f ]['class']    = $l[1];
			}
		}
		if ( isset( $fields['billing']['billing_phone'] ) ) {
			$fields['billing']['billing_phone']['required'] = true;
		}
		if ( isset( $fields['billing']['billing_address_1'] ) ) {
			$fields['billing']['billing_address_1']['label']       = __( 'Address', 'yalla' );
			$fields['billing']['billing_address_1']['placeholder'] = __( 'Street address', 'yalla' );
		}
		uasort( $fields['billing'], 'wc_checkout_fields_uasort_comparison' );
		return $fields;
	},
	50
);

/* Phone is required (block checkout reads this option). */
add_filter(
	'option_woocommerce_checkout_phone_field',
	function () {
		return 'required';
	}
);

/* Related products → our cards via the standard loop (content-product.php override). */
add_filter(
	'woocommerce_output_related_products_args',
	function ( $args ) {
		$args['posts_per_page'] = 4;
		$args['columns']        = 4;
		return $args;
	}
);

/* ---------- Cart & checkout presentation (classic shortcodes) ---------- */

/* Wording from the designs. */
add_filter(
	'gettext_woocommerce',
	function ( $translation, $text ) {
		switch ( $text ) {
			case 'Cart totals':
				return __( 'Order summary', 'yalla' );
			case 'Billing details':
				return __( 'Your details', 'yalla' );
		}
		return $translation;
	},
	10,
	2
);

/* Cart row: category tag above the name and the unit price ("… each") under it. */
add_action(
	'woocommerce_after_cart_item_name',
	function ( $cart_item, $cart_item_key ) {
		if ( empty( $cart_item['data'] ) || ! is_a( $cart_item['data'], 'WC_Product' ) ) {
			return;
		}
		$cat = yalla_ac_product_cat_name( $cart_item['data'] );
		if ( $cat ) {
			echo '<span class="yac-tag yac-ci__tag">' . esc_html( $cat ) . '</span>';
		}
		$price = apply_filters( 'woocommerce_cart_item_price', WC()->cart->get_product_price( $cart_item['data'] ), $cart_item, $cart_item_key ); // phpcs:ignore WooCommerce.Commenting.CommentHooks.MissingHookComment -- core hook.
		/* translators: %s: unit price */
		echo '<span class="yac-ci__each">' . sprintf( esc_html__( '%s each', 'yalla' ), wp_kses_post( $price ) ) . '</span>';
	},
	5,
	2
);

/* Cart actions: "Continue shopping" link next to the coupon field. */
add_action(
	'woocommerce_cart_actions',
	function () {
		$shop = wc_get_page_permalink( 'shop' );
		if ( $shop ) {
			echo '<a class="yac-ci__continue" href="' . esc_url( $shop ) . '">' . yalla_ac_icon( 'arrow-l', 16 ) . esc_html__( 'Continue shopping', 'yalla' ) . '</a>'; // phpcs:ignore WordPress.Security.EscapeOutput -- icon is static SVG.
		}
	}
);

/* Under "Proceed to checkout". */
add_action(
	'woocommerce_proceed_to_checkout',
	function () {
		$note = yalla_ac_price_labels()['charged'];
		echo '<p class="yac-secure">' . yalla_ac_icon( 'lock', 15 ) . esc_html( __( 'Secure checkout', 'yalla' ) . ( $note ? ' · ' . $note : '' ) ) . '</p>'; // phpcs:ignore WordPress.Security.EscapeOutput -- icon is static SVG.
	},
	30
);

/* Checkout summary rows: thumbnail + "Category · × 2" under the name. */
add_filter(
	'woocommerce_checkout_cart_item_quantity',
	function ( $html, $cart_item ) {
		if ( empty( $cart_item['data'] ) || ! is_a( $cart_item['data'], 'WC_Product' ) ) {
			return $html;
		}
		$product = $cart_item['data'];
		$thumb   = $product->get_image_id() ? wp_get_attachment_image( $product->get_image_id(), 'woocommerce_gallery_thumbnail', false, array( 'alt' => '' ) ) : '';
		$cat     = yalla_ac_product_cat_name( $product );
		return '<span class="yac-ro__thumb" aria-hidden="true">' . $thumb . '</span><span class="yac-ro__meta">' . ( $cat ? esc_html( $cat ) . ' · ' : '' ) . $html . '</span>';
	},
	20,
	2
);

/*
 * Checkout layout from the design: "1 Your details" and "2 Payment" cards on the left,
 * the dark order summary with terms + Place order on the right.
 * woocommerce/checkout/payment.php (theme) prints only the payment methods; the submit area is printed here,
 * inside #order_review but outside the parts WooCommerce refreshes by AJAX.
 */
remove_action( 'woocommerce_checkout_order_review', 'woocommerce_checkout_payment', 20 );

/**
 * Payment card (left column).
 */
function yalla_ac_checkout_payment_card() {
	static $done = false;
	if ( $done ) {
		return;
	}
	$done = true;
	echo '<section class="yac-paycard" aria-labelledby="yac-paycard-title">';
	echo '<div class="yac-paycard__head"><h3 id="yac-paycard-title">' . esc_html__( 'Payment', 'yalla' ) . '</h3>';
	echo '<span class="yac-cards" aria-hidden="true"><span>VISA</span><span>MASTERCARD</span><span>AMEX</span></span></div>';
	woocommerce_checkout_payment();
	$note = yalla_ac_price_labels()['charged'];
	echo '<p class="yac-paycard__note">' . yalla_ac_icon( 'lock', 15 ) . esc_html( __( 'Payments are processed securely by our payment provider.', 'yalla' ) . ( $note ? ' ' . $note . '.' : '' ) ) . '</p>'; // phpcs:ignore WordPress.Security.EscapeOutput -- icon is static SVG.
	echo '</section>';
}
add_action( 'woocommerce_checkout_after_customer_details', 'yalla_ac_checkout_payment_card' );

/* Fallback when a checkout has no customer-details section: keep the methods inside the summary. */
add_action(
	'woocommerce_checkout_order_review',
	function () {
		if ( ! did_action( 'woocommerce_checkout_after_customer_details' ) ) {
			yalla_ac_checkout_payment_card();
		}
	},
	20
);

/**
 * Terms, Place order button and nonce (what WooCommerce's payment.php prints after the methods).
 */
function yalla_ac_checkout_place_order() {
	$order_button_text = apply_filters( 'woocommerce_order_button_text', __( 'Place order', 'woocommerce' ) ); // phpcs:ignore WooCommerce.Commenting.CommentHooks.MissingHookComment -- core hook.
	$btn_class         = wc_wp_theme_get_element_class_name( 'button' ) ? ' ' . wc_wp_theme_get_element_class_name( 'button' ) : '';
	?>
	<div class="form-row place-order">
		<noscript>
			<?php
			/* translators: $1 and $2 opening and closing emphasis tags respectively */
			printf( esc_html__( 'Since your browser does not support JavaScript, or it is disabled, please ensure you click the %1$sUpdate Totals%2$s button before placing your order. You may be charged more than the amount stated above if you fail to do so.', 'woocommerce' ), '<em>', '</em>' );
			?>
			<br/><button type="submit" class="button alt<?php echo esc_attr( $btn_class ); ?>" name="woocommerce_checkout_update_totals" value="<?php esc_attr_e( 'Update totals', 'woocommerce' ); ?>"><?php esc_html_e( 'Update totals', 'woocommerce' ); ?></button>
		</noscript>

		<?php wc_get_template( 'checkout/terms.php' ); ?>

		<?php do_action( 'woocommerce_review_order_before_submit' ); // phpcs:ignore WooCommerce.Commenting.CommentHooks.MissingHookComment -- core hook. ?>

		<?php echo apply_filters( 'woocommerce_order_button_html', '<button type="submit" class="button alt' . esc_attr( $btn_class ) . '" name="woocommerce_checkout_place_order" id="place_order" value="' . esc_attr( $order_button_text ) . '" data-value="' . esc_attr( $order_button_text ) . '">' . esc_html( $order_button_text ) . '</button>' ); // phpcs:ignore WordPress.Security.EscapeOutput, WooCommerce.Commenting.CommentHooks.MissingHookComment -- core hook. ?>

		<?php do_action( 'woocommerce_review_order_after_submit' ); // phpcs:ignore WooCommerce.Commenting.CommentHooks.MissingHookComment -- core hook. ?>

		<?php wp_nonce_field( 'woocommerce-process_checkout', 'woocommerce-process-checkout-nonce' ); ?>

		<p class="yac-place-note"><?php esc_html_e( 'Course access appears in your dashboard once payment is confirmed.', 'yalla' ); ?></p>
	</div>
	<?php
}
add_action( 'woocommerce_checkout_order_review', 'yalla_ac_checkout_place_order', 30 );

/*
 * Quantity stepper (− 1 +) on the cart and product pages; the cart updates itself after a change.
 */
add_action(
	'wp_enqueue_scripts',
	function () {
		if ( ! ( is_cart() || is_product() ) || ! wp_script_is( 'jquery', 'registered' ) ) {
			return;
		}
		$labels = array(
			'minus' => __( 'Decrease quantity', 'yalla' ),
			'plus'  => __( 'Increase quantity', 'yalla' ),
		);
		$js     = '(function($){var L=' . wp_json_encode( $labels ) . ';'
			. 'function build(){$(".woocommerce-cart-form").addClass("yac-autoupdate");$(".woocommerce-cart-form .quantity, form.cart .quantity").each(function(){var q=$(this),i=q.find("input.qty");'
			. 'if(q.hasClass("yac-qty")||!i.length||i.attr("type")==="hidden"){return;}q.addClass("yac-qty");'
			. '$("<button type=\"button\" class=\"yac-qty__btn\" data-d=\"-1\">−</button>").attr("aria-label",L.minus).insertBefore(i);'
			. '$("<button type=\"button\" class=\"yac-qty__btn\" data-d=\"1\">+</button>").attr("aria-label",L.plus).insertAfter(i);});}'
			. 'var t;$(document.body).on("click",".yac-qty__btn",function(){var i=$(this).siblings("input.qty"),s=parseFloat(i.attr("step"))||1,'
			. 'mn=i.attr("min")!==undefined&&i.attr("min")!==""?parseFloat(i.attr("min")):0,mx=parseFloat(i.attr("max")),v=(parseFloat(i.val())||0)+s*$(this).data("d");'
			. 'if(v<mn){v=mn;}if(mx&&v>mx){v=mx;}i.val(v).trigger("change");});'
			. '$(document.body).on("change",".woocommerce-cart-form input.qty",function(){clearTimeout(t);t=setTimeout(function(){'
			. 'var b=$(".woocommerce-cart-form [name=update_cart]");b.prop("disabled",false).attr("aria-disabled","false").trigger("click");},600);});'
			. '$(build);$(document.body).on("updated_wc_div updated_cart_totals",build);})(jQuery);';
		wp_register_script( 'yac-woo', false, array( 'jquery' ), YALLA_AC_VERSION, true );
		wp_enqueue_script( 'yac-woo' );
		wp_add_inline_script( 'yac-woo', $js );
	},
	20
);

/* "Your order" title inside the dark summary card (the default heading sits outside it and is hidden). */
add_action(
	'woocommerce_checkout_order_review',
	function () {
		echo '<h3 class="yac-ro__title">' . esc_html__( 'Your order', 'woocommerce' ) . '</h3>';
	},
	5
);
