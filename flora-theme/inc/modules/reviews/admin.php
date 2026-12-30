<?php
/**
 * Flora Admin › Reviews: the reviews the shop enters itself (list, add,
 * edit, delete), where WooCommerce's product reviews stand, why the section
 * may be hidden, and the settings (Google rating, "Ask for a review").
 * Works with WooCommerce inactive.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers the screen.
 */
function yf_reviews_register_view() {
	yf_admin_view(
		'reviews',
		array(
			'title' => __( 'Reviews', 'yalla-flora' ),
			'icon'  => 'star',
			'group' => 'marketing',
			'order' => 28,
			'intro' => __( 'What customers said about you: product reviews written on your website, and the ones you collect on Google, Instagram, WhatsApp or in your shop. Only real reviews are shown, and only when there is at least one.', 'yalla-flora' ),
			'tabs'  => array(
				'list'     => array(
					'title'  => __( 'Reviews', 'yalla-flora' ),
					'icon'   => 'star',
					'render' => 'yf_reviews_admin_screen',
				),
				'settings' => array(
					'title'    => __( 'Settings', 'yalla-flora' ),
					'icon'     => 'sliders-horizontal',
					'sections' => yf_reviews_settings_sections(),
				),
			),
		)
	);
}
add_action( 'yf_admin_views', 'yf_reviews_register_view' );

/**
 * "Add a review" beside the heading.
 *
 * @param string $tab Tab.
 */
function yf_reviews_head_actions( $tab ) {
	if ( 'settings' === $tab ) {
		return;
	}
	echo '<a class="yl-btn pri" href="' . esc_url( yf_admin_url( 'reviews', array( 'edit' => 'new' ) ) ) . '">' . yf_ui_icon( 'plus', 16 ) . esc_html__( 'Add a review', 'yalla-flora' ) . '</a>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- icon markup is safe.
}
add_action( 'yf_admin_head_actions_reviews', 'yf_reviews_head_actions' );

/**
 * The settings tab.
 *
 * @return array
 */
function yf_reviews_settings_sections() {
	return array(
		array(
			'title'  => __( 'Sources', 'yalla-flora' ),
			'desc'   => __( 'Which reviews the Reviews section may show.', 'yalla-flora' ),
			'fields' => array(
				array(
					'key'   => 'reviews.woo',
					'type'  => 'toggle',
					'label' => __( 'Product reviews from your website', 'yalla-flora' ),
					'desc'  => __( 'Approved WooCommerce reviews, with the first name and initial of the customer, and “Verified buyer” when they bought the product.', 'yalla-flora' ),
				),
				array(
					'key'   => 'reviews.shop',
					'type'  => 'toggle',
					'label' => __( 'Reviews you add here', 'yalla-flora' ),
					'desc'  => __( 'Copied from Google, Facebook, Instagram, WhatsApp or written in your shop, always shown with where they come from.', 'yalla-flora' ),
				),
			),
		),
		array(
			'title'  => __( 'Your Google rating', 'yalla-flora' ),
			'desc'   => __( 'Optional. Type the rating and count shown on your Google profile. It is always labelled “Google”, kept apart from the average of your own reviews, and never put into search-engine data.', 'yalla-flora' ),
			'fields' => array(
				array(
					'key'         => 'reviews.google_rating',
					'type'        => 'text',
					'label'       => __( 'Rating out of 5', 'yalla-flora' ),
					'placeholder' => '4.8',
				),
				array(
					'key'         => 'reviews.google_count',
					'type'        => 'number',
					'label'       => __( 'Number of Google reviews', 'yalla-flora' ),
					'min'         => 0,
				),
				array(
					'key'         => 'reviews.google_url',
					'type'        => 'url',
					'label'       => __( 'Your Google profile', 'yalla-flora' ),
					'placeholder' => 'https://g.page/…',
				),
			),
		),
		array(
			'title'  => __( 'Ask for a review', 'yalla-flora' ),
			'desc'   => __( 'An email a few days after an order is completed, in the customer’s language, with a link to each product’s review form. Edit its words in Flora Admin › Emails.', 'yalla-flora' ),
			'fields' => array(
				array(
					'key'   => 'reviews.ask_on',
					'type'  => 'toggle',
					'label' => __( 'Send it', 'yalla-flora' ),
					'desc'  => __( 'Needs WooCommerce with product reviews enabled. Sent once per order.', 'yalla-flora' ),
				),
				array(
					'key'   => 'reviews.ask_days',
					'type'  => 'number',
					'label' => __( 'Days after the order is completed', 'yalla-flora' ),
					'min'   => 0,
					'max'   => 60,
					'unit'  => __( 'days', 'yalla-flora' ),
				),
			),
		),
	);
}

/**
 * The reviews tab: the list, or the form when editing.
 *
 * @param string $tab Tab.
 */
function yf_reviews_admin_screen( $tab ) {
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only screen choice.
	$edit = isset( $_GET['edit'] ) ? sanitize_key( wp_unslash( $_GET['edit'] ) ) : '';
	if ( '' !== $edit ) {
		yf_reviews_edit_screen( $edit );
		return;
	}
	yf_reviews_list_screen();
}

/**
 * Small action form (delete).
 *
 * @param string $id    Review id.
 * @param string $inner Button content (safe HTML).
 * @return string
 */
function yf_reviews_delete_form( $id, $inner ) {
	$out  = '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '" style="display:inline">';
	$out .= '<input type="hidden" name="action" value="yf_reviews_delete"><input type="hidden" name="id" value="' . esc_attr( $id ) . '">';
	$out .= wp_nonce_field( 'yf_reviews_delete_' . $id, 'yf_rv_nonce', true, false );
	$out .= '<button type="submit" class="yl-btn ghost" data-yl-confirm="' . esc_attr__( 'Delete this review? This cannot be undone.', 'yalla-flora' ) . '">' . $inner . '</button>';
	return $out . '</form>';
}

/**
 * The list.
 */
function yf_reviews_list_screen() {
	$items   = yf_reviews_shop_items();
	$sources = yf_reviews_sources();
	$woo_on  = yf_reviews_woo_enabled();
	$woo     = $woo_on ? count( yf_reviews_woo_rows() ) : 0;
	$sum     = yf_reviews_summary();
	$google  = yf_reviews_google();
	$hidden  = yf_reviews_hidden_reason();
	?>
	<div class="yl-kpi">
		<div class="yl-tile"><div class="k"><span><?php esc_html_e( 'On your website', 'yalla-flora' ); ?></span></div><b><?php echo esc_html( $woo_on ? yf_num( $woo ) : '—' ); ?></b><small><?php echo esc_html( $woo_on ? __( 'Approved product reviews', 'yalla-flora' ) : __( 'WooCommerce reviews are off', 'yalla-flora' ) ); ?></small></div>
		<div class="yl-tile"><div class="k"><span><?php esc_html_e( 'Added here', 'yalla-flora' ); ?></span></div><b><?php echo esc_html( yf_num( count( $items ) ) ); ?></b><small><?php esc_html_e( 'From Google, Instagram, WhatsApp, your shop…', 'yalla-flora' ); ?></small></div>
		<div class="yl-tile"><div class="k"><span><?php esc_html_e( 'Average', 'yalla-flora' ); ?></span></div><b><?php echo esc_html( $sum['count'] ? yf_num( $sum['average'], 1 ) . ' / 5' : '—' ); ?></b><small>
			<?php
			echo esc_html(
				$sum['count']
					/* translators: %s: number of reviews with a rating */
					? sprintf( _n( 'From %s rated review', 'From %s rated reviews', $sum['count'], 'yalla-flora' ), yf_num( $sum['count'] ) )
					: __( 'No rated review yet', 'yalla-flora' )
			);
			?>
		</small></div>
		<div class="yl-tile"><div class="k"><span><?php esc_html_e( 'Google', 'yalla-flora' ); ?></span></div><b><?php echo esc_html( $google ? yf_num( $google['rating'], 1 ) . ' / 5' : '—' ); ?></b><small><?php echo esc_html( $google ? ( $google['count'] ? sprintf( /* translators: %s: number of Google reviews */ _n( '%s review, as you typed it', '%s reviews, as you typed it', $google['count'], 'yalla-flora' ), yf_num( $google['count'] ) ) : __( 'As you typed it', 'yalla-flora' ) ) : __( 'Not set (Settings tab)', 'yalla-flora' ) ); ?></small></div>
	</div>

	<?php if ( '' !== $hidden ) : ?>
		<div class="yl-alert"><?php yf_ui_e_icon( 'info', 17 ); ?><span><b><?php esc_html_e( 'The Reviews section is hidden for now.', 'yalla-flora' ); ?></b> <?php echo esc_html( $hidden ); ?> <?php esc_html_e( 'Nothing is ever made up: it appears by itself with the first real review.', 'yalla-flora' ); ?></span></div>
	<?php endif; ?>

	<?php if ( $woo_on ) : ?>
		<p class="yl-mut"><?php esc_html_e( 'Product reviews written on your website are approved, answered and removed in WooCommerce:', 'yalla-flora' ); ?> <a href="<?php echo esc_url( admin_url( 'edit.php?post_type=product&page=product-reviews' ) ); ?>"><?php esc_html_e( 'Products › Reviews', 'yalla-flora' ); ?></a></p>
	<?php endif; ?>

	<div class="yl-tile">
		<div class="yl-sec"><h2 class="yl-h2"><?php esc_html_e( 'Reviews you added', 'yalla-flora' ); ?></h2></div>
		<?php if ( ! $items ) : ?>
			<div class="yl-empty"><b><?php esc_html_e( 'None yet', 'yalla-flora' ); ?></b><span><?php esc_html_e( 'Copy a review from your Google profile, an Instagram comment or a WhatsApp message, with the customer’s permission.', 'yalla-flora' ); ?></span><a class="yl-btn pri" href="<?php echo esc_url( yf_admin_url( 'reviews', array( 'edit' => 'new' ) ) ); ?>"><?php yf_ui_e_icon( 'plus', 16 ); ?><?php esc_html_e( 'Add a review', 'yalla-flora' ); ?></a></div>
		<?php else : ?>
			<div class="yl-tbl-wrap"><table class="yl-tbl">
				<thead><tr>
					<th><?php esc_html_e( 'Review', 'yalla-flora' ); ?></th>
					<th><?php esc_html_e( 'From', 'yalla-flora' ); ?></th>
					<th><?php esc_html_e( 'Rating', 'yalla-flora' ); ?></th>
					<th><?php esc_html_e( 'Where', 'yalla-flora' ); ?></th>
					<th><?php esc_html_e( 'Date', 'yalla-flora' ); ?></th>
					<th></th>
				</tr></thead>
				<tbody>
				<?php
				foreach ( $items as $id => $item ) :
					if ( ! is_array( $item ) ) {
						continue;
					}
					list( $text ) = yf_reviews_pick_text( (array) ( $item['text'] ?? array() ), yf_default_lang() );
					$problems     = yf_reviews_item_problems( $item );
					$edit         = yf_admin_url( 'reviews', array( 'edit' => $id ) );
					$langs        = array_map( 'strtoupper', array_keys( (array) ( $item['text'] ?? array() ) ) );
					?>
					<tr>
						<td>
							<a href="<?php echo esc_url( $edit ); ?>"><?php echo esc_html( '' !== $text ? wp_trim_words( $text, 14 ) : __( '(no text)', 'yalla-flora' ) ); ?></a>
							<div class="yl-mut" style="font-size:12px"><?php echo esc_html( implode( ' · ', $langs ) ); ?></div>
							<?php if ( $problems ) : ?>
								<span class="yf-pill w"><?php esc_html_e( 'Not shown yet', 'yalla-flora' ); ?></span>
							<?php endif; ?>
						</td>
						<td><?php echo esc_html( trim( (string) ( $item['author'] ?? '' ) . ( ! empty( $item['city'] ) ? ', ' . $item['city'] : '' ) ) ); ?></td>
						<td><?php echo esc_html( str_repeat( '★', (int) ( $item['rating'] ?? 0 ) ) ); ?></td>
						<td><?php echo esc_html( $sources[ $item['source'] ?? 'other' ] ?? $sources['other'] ); ?></td>
						<td><?php echo esc_html( yf_reviews_date_label( yf_reviews_ts_of( (string) ( $item['date'] ?? '' ) ) ) ); ?></td>
						<td style="white-space:nowrap">
							<a class="yl-btn ghost" href="<?php echo esc_url( $edit ); ?>"><?php yf_ui_e_icon( 'pencil', 15 ); ?><?php esc_html_e( 'Edit', 'yalla-flora' ); ?></a>
							<?php echo yf_reviews_delete_form( (string) $id, yf_ui_icon( 'x', 15 ) . esc_html__( 'Delete', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
						</td>
					</tr>
				<?php endforeach; ?>
				</tbody>
			</table></div>
		<?php endif; ?>
	</div>
	<?php
}

/**
 * Products for the select (published, by name).
 *
 * @return array<int,string>
 */
function yf_reviews_product_options() {
	if ( ! yf_wc() ) {
		return array();
	}
	$out = array();
	$ids = get_posts(
		array(
			'post_type'      => 'product',
			'post_status'    => 'publish',
			'posts_per_page' => 500,
			'orderby'        => 'title',
			'order'          => 'ASC',
			'fields'         => 'ids',
			'no_found_rows'  => true,
		)
	);
	foreach ( $ids as $pid ) {
		$out[ (int) $pid ] = wp_strip_all_tags( get_the_title( $pid ) );
	}
	return $out;
}

/**
 * The add/edit form.
 *
 * @param string $id Review id or "new".
 */
function yf_reviews_edit_screen( $id ) {
	$items = yf_reviews_shop_items();
	$item  = 'new' !== $id && isset( $items[ $id ] ) && is_array( $items[ $id ] ) ? $items[ $id ] : array();
	if ( 'new' !== $id && ! $item ) {
		echo '<div class="yl-alert">' . yf_ui_icon( 'triangle-alert', 17 ) . '<span>' . esc_html__( 'This review no longer exists.', 'yalla-flora' ) . '</span></div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		return;
	}
	$item     = wp_parse_args(
		$item,
		array(
			'text'    => array(),
			'author'  => '',
			'city'    => '',
			'rating'  => 5,
			'source'  => 'google',
			'date'    => yf_now()->format( 'Y-m-d' ),
			'url'     => '',
			'product' => 0,
		)
	);
	$products = yf_reviews_product_options();
	$problems = $item['author'] || $item['text'] ? yf_reviews_item_problems( $item ) : array();
	?>
	<p><a class="yl-btn ghost" href="<?php echo esc_url( yf_admin_url( 'reviews' ) ); ?>"><?php yf_ui_e_icon( 'arrow-left', 15, 'yl-flip' ); ?><?php esc_html_e( 'All reviews', 'yalla-flora' ); ?></a></p>
	<?php if ( $problems ) : ?>
		<div class="yl-alert"><?php yf_ui_e_icon( 'triangle-alert', 17 ); ?><span><b><?php esc_html_e( 'Not shown yet:', 'yalla-flora' ); ?></b> <?php echo esc_html( implode( ' ', $problems ) ); ?></span></div>
	<?php endif; ?>
	<form class="yl-tile yl-form yf-form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
		<input type="hidden" name="action" value="yf_reviews_save">
		<input type="hidden" name="id" value="<?php echo esc_attr( 'new' === $id ? '' : $id ); ?>">
		<?php wp_nonce_field( 'yf_reviews_save', 'yf_rv_nonce' ); ?>
		<div class="yl-sec"><h2 class="yl-h2"><?php echo esc_html( 'new' === $id ? __( 'Add a review', 'yalla-flora' ) : __( 'Edit the review', 'yalla-flora' ) ); ?></h2><div class="sd"><?php esc_html_e( 'Copy the customer’s words as they wrote them, with their permission. Add a translation in the other languages if you like: visitors read their own language when it is there, the original otherwise.', 'yalla-flora' ); ?></div></div>

		<div class="yl-f wide">
			<div class="lb"><b><?php esc_html_e( 'What they said', 'yalla-flora' ); ?></b></div>
			<div class="yf-i18n" data-yf-i18n><div class="yf-i18n__tabs" role="tablist">
				<?php
				$first = true;
				foreach ( yf_langs() as $code => $l ) :
					?>
					<button type="button" role="tab" class="<?php echo $first ? 'on' : ''; ?>" data-yf-lang="<?php echo esc_attr( $code ); ?>" aria-selected="<?php echo $first ? 'true' : 'false'; ?>"><?php echo esc_html( strtoupper( $code ) ); ?></button>
					<?php
					$first = false;
				endforeach;
				?>
				</div>
				<?php
				$first = true;
				foreach ( yf_langs() as $code => $l ) :
					?>
					<textarea class="yl-field" rows="5" name="rv[text][<?php echo esc_attr( $code ); ?>]" dir="<?php echo esc_attr( $l['dir'] ); ?>" lang="<?php echo esc_attr( $code ); ?>" data-yf-pane="<?php echo esc_attr( $code ); ?>" aria-label="<?php echo esc_attr( sprintf( /* translators: %s: language name */ __( 'What they said (%s)', 'yalla-flora' ), $l['name'] ) ); ?>"<?php echo $first ? '' : ' hidden'; ?>><?php echo esc_textarea( (string) ( $item['text'][ $code ] ?? '' ) ); ?></textarea>
					<?php
					$first = false;
				endforeach;
				?>
			</div>
		</div>

		<div class="yl-f"><div class="lb"><b><?php esc_html_e( 'Name', 'yalla-flora' ); ?></b><span><?php esc_html_e( 'As the customer agreed to be named, e.g. “Salma B.”', 'yalla-flora' ); ?></span></div><input class="yl-field" name="rv[author]" value="<?php echo esc_attr( $item['author'] ); ?>" aria-label="<?php esc_attr_e( 'Name', 'yalla-flora' ); ?>" required></div>
		<div class="yl-f"><div class="lb"><b><?php esc_html_e( 'City', 'yalla-flora' ); ?></b><span><?php esc_html_e( 'Optional.', 'yalla-flora' ); ?></span></div><input class="yl-field" name="rv[city]" value="<?php echo esc_attr( $item['city'] ); ?>" aria-label="<?php esc_attr_e( 'City', 'yalla-flora' ); ?>"></div>
		<div class="yl-f"><div class="lb"><b><?php esc_html_e( 'Rating', 'yalla-flora' ); ?></b></div>
			<select class="yl-field" name="rv[rating]" aria-label="<?php esc_attr_e( 'Rating', 'yalla-flora' ); ?>">
				<?php for ( $i = 5; $i >= 1; $i-- ) : ?>
					<option value="<?php echo esc_attr( (string) $i ); ?>"<?php selected( (int) $item['rating'], $i ); ?>><?php echo esc_html( str_repeat( '★', $i ) . ' ' . sprintf( /* translators: %d: number of stars */ _n( '%d star', '%d stars', $i, 'yalla-flora' ), $i ) ); ?></option>
				<?php endfor; ?>
			</select>
		</div>
		<div class="yl-f"><div class="lb"><b><?php esc_html_e( 'Where it was written', 'yalla-flora' ); ?></b><span><?php esc_html_e( 'Always shown beside the review.', 'yalla-flora' ); ?></span></div>
			<select class="yl-field" name="rv[source]" aria-label="<?php esc_attr_e( 'Where it was written', 'yalla-flora' ); ?>">
				<?php foreach ( yf_reviews_shop_sources() as $k => $label ) : ?>
					<option value="<?php echo esc_attr( $k ); ?>"<?php selected( $item['source'], $k ); ?>><?php echo esc_html( $label ); ?></option>
				<?php endforeach; ?>
			</select>
		</div>
		<div class="yl-f"><div class="lb"><b><?php esc_html_e( 'Date', 'yalla-flora' ); ?></b><span><?php esc_html_e( 'When the customer wrote it.', 'yalla-flora' ); ?></span></div><input class="yl-field" type="date" name="rv[date]" value="<?php echo esc_attr( $item['date'] ); ?>" aria-label="<?php esc_attr_e( 'Date', 'yalla-flora' ); ?>"></div>
		<div class="yl-f"><div class="lb"><b><?php esc_html_e( 'Link to the review', 'yalla-flora' ); ?></b><span><?php esc_html_e( 'Optional: the review on Google, the Instagram post…', 'yalla-flora' ); ?></span></div><input class="yl-field" type="url" name="rv[url]" value="<?php echo esc_attr( $item['url'] ); ?>" placeholder="https://" aria-label="<?php esc_attr_e( 'Link to the review', 'yalla-flora' ); ?>"></div>
		<?php if ( $products ) : ?>
			<div class="yl-f"><div class="lb"><b><?php esc_html_e( 'Product', 'yalla-flora' ); ?></b><span><?php esc_html_e( 'Optional: the bouquet it is about.', 'yalla-flora' ); ?></span></div>
				<select class="yl-field" name="rv[product]" aria-label="<?php esc_attr_e( 'Product', 'yalla-flora' ); ?>">
					<option value="0"><?php esc_html_e( 'None', 'yalla-flora' ); ?></option>
					<?php foreach ( $products as $pid => $name ) : ?>
						<option value="<?php echo esc_attr( (string) $pid ); ?>"<?php selected( (int) $item['product'], $pid ); ?>><?php echo esc_html( $name ); ?></option>
					<?php endforeach; ?>
				</select>
			</div>
		<?php else : ?>
			<input type="hidden" name="rv[product]" value="<?php echo esc_attr( (string) (int) $item['product'] ); ?>">
		<?php endif; ?>

		<div class="yl-savebar"><span class="note"><?php esc_html_e( 'Shown on the site as soon as you save (in every Reviews section that includes this source).', 'yalla-flora' ); ?></span><button class="yl-btn pri" type="submit"><?php esc_html_e( 'Save the review', 'yalla-flora' ); ?></button></div>
	</form>
	<?php if ( 'new' !== $id ) : ?>
		<p><?php echo yf_reviews_delete_form( $id, yf_ui_icon( 'x', 15 ) . esc_html__( 'Delete this review', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></p>
	<?php endif; ?>
	<?php
}

/**
 * Checks a write. Dies when not allowed.
 *
 * @param string $action Nonce action.
 */
function yf_reviews_check_write( $action ) {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You are not allowed to change this.', 'yalla-flora' ), '', array( 'response' => 403 ) );
	}
	check_admin_referer( $action, 'yf_rv_nonce' );
}

/**
 * Saves a review.
 */
function yf_reviews_save() {
	yf_reviews_check_write( 'yf_reviews_save' );
	$items = yf_reviews_shop_items();
	$id    = isset( $_POST['id'] ) ? sanitize_key( wp_unslash( $_POST['id'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Missing -- checked above.
	$in    = isset( $_POST['rv'] ) && is_array( $_POST['rv'] ) ? wp_unslash( $_POST['rv'] ) : array(); // phpcs:ignore WordPress.Security.NonceVerification.Missing,WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- cleaned in yf_reviews_clean_item().
	$new   = '' === $id || ! isset( $items[ $id ] );
	$item  = yf_reviews_clean_item( $in, $new ? array() : (array) $items[ $id ] );
	if ( $new ) {
		do {
			$id = 'r' . strtolower( wp_generate_password( 8, false, false ) );
		} while ( isset( $items[ $id ] ) );
		$items = array( $id => $item ) + $items;
	} else {
		$items[ $id ] = $item;
	}
	yf_reviews_save_shop_items( $items );
	$problems = yf_reviews_item_problems( $item );
	if ( $problems ) {
		yf_admin_flash( 'b', __( 'Saved, but not shown yet: ', 'yalla-flora' ) . implode( ' ', $problems ) );
		wp_safe_redirect( yf_admin_url( 'reviews', array( 'edit' => $id ) ) );
	} else {
		/* translators: %s: customer name */
		yf_admin_flash( 'ok', sprintf( __( 'Review from %s saved.', 'yalla-flora' ), $item['author'] ) );
		wp_safe_redirect( yf_admin_url( 'reviews' ) );
	}
	exit;
}
add_action( 'admin_post_yf_reviews_save', 'yf_reviews_save' );

/**
 * Deletes a review.
 */
function yf_reviews_delete() {
	$id = isset( $_POST['id'] ) ? sanitize_key( wp_unslash( $_POST['id'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Missing -- checked next.
	yf_reviews_check_write( 'yf_reviews_delete_' . $id );
	$items = yf_reviews_shop_items();
	if ( isset( $items[ $id ] ) ) {
		unset( $items[ $id ] );
		yf_reviews_save_shop_items( $items );
		yf_admin_flash( 'ok', __( 'Review deleted.', 'yalla-flora' ) );
	} else {
		yf_admin_flash( 'b', __( 'This review no longer exists.', 'yalla-flora' ) );
	}
	wp_safe_redirect( yf_admin_url( 'reviews' ) );
	exit;
}
add_action( 'admin_post_yf_reviews_delete', 'yf_reviews_delete' );
