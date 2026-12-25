<?php
/**
 * Flora Admin for Majorelle (docs/LIGHT-STAGE.md §11):
 * - Pages › Majorelle home: order and visibility of the home sections;
 * - Pages › Majorelle texts: their kickers, titles and intros in each language;
 * - Design › Majorelle: colours, fonts, glass, grain, motion, hero slides,
 *   the product of the scene, the add-ons category.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Product choices for a select: id => "No. 017 · name".
 *
 * @return array<int|string,string>
 */
function yf_mj_admin_product_choices() {
	$out = array( '' => __( '— Choose a product —', 'yalla-flora' ) );
	foreach ( yf_mj_all_ids() as $id ) {
		$out[ $id ] = yf_mj_no( $id ) . ' · ' . get_the_title( $id );
	}
	return $out;
}

/**
 * Adds the tabs.
 */
function yf_mj_admin_tabs() {
	$pages = yf_admin_view( 'pages' );
	if ( $pages ) {
		$text = array();
		foreach ( yf_mj_home_defs() as $id => $d ) {
			if ( 'page' === $id ) {
				continue;
			}
			$w      = yf_mj_home_words( $id );
			$text[] = array(
				'title'  => $d[0],
				'desc'   => __( 'Leave a field empty for the theme’s words. Put the second line in {braces}: it is set in the hairline weight. %count% is the number of products, %cats% of collections, %addons% of add-ons.', 'yalla-flora' ),
				'fields' => array(
					array(
						'key'         => 'mj.kick_' . $id,
						'type'        => 'i18n',
						'label'       => __( 'Kicker', 'yalla-flora' ),
						'placeholder' => wp_strip_all_tags( $w['kick'] ),
					),
					array(
						'key'         => 'mj.title_' . $id,
						'type'        => 'i18n',
						'label'       => __( 'Title', 'yalla-flora' ),
						'placeholder' => wp_strip_all_tags( $w['title'] ),
					),
					array(
						'key'         => 'mj.lead_' . $id,
						'type'        => 'i18n_area',
						'label'       => __( 'Intro', 'yalla-flora' ),
						'rows'        => 2,
						'placeholder' => wp_strip_all_tags( $w['lead'] ),
					),
				),
			);
		}
		$pages['tabs']['majorelle']       = array(
			'title'  => __( 'Majorelle home', 'yalla-flora' ),
			'icon'   => 'layout-dashboard',
			'render' => 'yf_mj_admin_home',
		);
		$pages['tabs']['majorelle-texts'] = array(
			'title'    => __( 'Majorelle texts', 'yalla-flora' ),
			'icon'     => 'type',
			'sections' => $text,
		);
		yf_admin_view( 'pages', $pages );
	}

	$view = yf_admin_view( 'design' );
	if ( ! $view ) {
		return;
	}
	$cats = array( '' => __( '— None —', 'yalla-flora' ) );
	// Without WooCommerce the taxonomy is missing and get_terms() returns a WP_Error.
	$terms = taxonomy_exists( 'product_cat' ) ? get_terms( array( 'taxonomy' => 'product_cat', 'hide_empty' => false ) ) : array();
	foreach ( is_array( $terms ) ? $terms : array() as $t ) {
		$cats[ $t->slug ] = $t->name . ' (' . (int) $t->count . ')';
	}
	$view['tabs']['majorelle'] = array(
		'title'    => __( 'Majorelle', 'yalla-flora' ),
		'icon'     => 'palette',
		'sections' => array(
			array(
				'title'  => __( 'The stage', 'yalla-flora' ),
				'desc'   => __( 'A pearl-and-blush stage lit from above. Leave a colour empty for the approved one.', 'yalla-flora' ),
				'fields' => array(
					array( 'key' => 'mj.accent', 'type' => 'color', 'label' => __( 'Rose accent', 'yalla-flora' ), 'desc' => __( 'Badges, the clock, active states, sales. Default #E3245C.', 'yalla-flora' ) ),
					array( 'key' => 'mj.bg', 'type' => 'color', 'label' => __( 'Page background', 'yalla-flora' ), 'desc' => __( 'Default #FBF7F3 (pearl).', 'yalla-flora' ) ),
					array( 'key' => 'mj.blush', 'type' => 'color', 'label' => __( 'Glow', 'yalla-flora' ), 'desc' => __( 'Behind the hero and the scenes. Default #FFE3EA.', 'yalla-flora' ) ),
					array( 'key' => 'mj.fonts', 'type' => 'toggle', 'label' => __( 'The template’s fonts', 'yalla-flora' ), 'desc' => __( 'Off: the device’s own fonts, nothing to download.', 'yalla-flora' ) ),
					array( 'key' => 'mj.glass', 'type' => 'number', 'label' => __( 'Glass blur', 'yalla-flora' ), 'min' => 0, 'max' => 40, 'unit' => 'px' ),
					array( 'key' => 'mj.grain', 'type' => 'toggle', 'label' => __( 'Paper grain', 'yalla-flora' ) ),
					array(
						'key'     => 'mj.motion',
						'type'    => 'seg',
						'label'   => __( 'Motion', 'yalla-flora' ),
						'desc'    => __( 'Calm keeps reveals and hovers and drops parallax, flights and the liquid slides. Visitors who ask their device for less motion always get the still version.', 'yalla-flora' ),
						'options' => array(
							'full' => _x( 'Full', 'motion', 'yalla-flora' ),
							'calm' => __( 'Calm', 'yalla-flora' ),
							'off'  => __( 'Off', 'yalla-flora' ),
						),
					),
				),
			),
			array(
				'title'  => __( 'Home page products', 'yalla-flora' ),
				'fields' => array(
					array(
						'key'       => 'mj.slides',
						'type'      => 'rows',
						'label'     => __( 'Hero slides', 'yalla-flora' ),
						'desc'      => __( 'Empty: your featured products (else the best sellers).', 'yalla-flora' ),
						'add_label' => __( 'Add a slide', 'yalla-flora' ),
						'cols'      => array(
							array( 'key' => 'product', 'label' => __( 'Product', 'yalla-flora' ), 'type' => 'select', 'options' => yf_mj_admin_product_choices() ),
							array( 'key' => 'word', 'label' => __( 'Giant word (optional)', 'yalla-flora' ), 'type' => 'i18n' ),
						),
					),
					array( 'key' => 'mj.scene', 'type' => 'select', 'label' => __( 'Product of the scene', 'yalla-flora' ), 'desc' => __( 'Empty: the best seller of the week.', 'yalla-flora' ), 'options' => yf_mj_admin_product_choices() ),
					array( 'key' => 'mj.addons', 'type' => 'select', 'label' => __( 'Gift add-ons category', 'yalla-flora' ), 'options' => $cats ),
				),
			),
		),
	);
	yf_admin_view( 'design', $view );
}
add_action( 'yf_admin_views', 'yf_mj_admin_tabs', 40 );

/**
 * Pages › Majorelle home: the order list (same behaviour as the theme's
 * home list: drag, arrows, switches).
 */
function yf_mj_admin_home() {
	$defs = yf_mj_home_defs();
	?>
	<form class="yl-tile yl-form yf-form yf-sec-admin" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" data-yf-sec-order>
		<input type="hidden" name="action" value="yf_mj_home_save">
		<?php wp_nonce_field( 'yf_mj_home_save' ); ?>
		<div class="yl-sec">
			<h2 class="yl-h2"><?php esc_html_e( 'Majorelle home page', 'yalla-flora' ); ?></h2>
			<div class="sd"><?php esc_html_e( 'The home page of the Majorelle template, between the glass header and the footer. Drag to change the order (or use the arrows), switch off what you don’t want. The words of each section are in “Majorelle texts”.', 'yalla-flora' ); ?></div>
		</div>
		<?php if ( function_exists( 'yf_template' ) && 'majorelle' !== yf_template() ) : ?>
			<div class="yl-alert w"><?php esc_html_e( 'Majorelle is not your template now (Design › Template): this order is kept for when it is.', 'yalla-flora' ); ?></div>
		<?php endif; ?>
		<ol class="yf-sec-order" data-yf-sec-list>
			<?php foreach ( yf_mj_home_rows() as $r ) : ?>
				<?php
				$def = $defs[ $r['id'] ];
				$fid = 'yf-mj-on-' . $r['id'];
				?>
				<li class="yf-sec-order__row<?php echo $r['on'] ? '' : ' is-off'; ?>" draggable="true" data-id="<?php echo esc_attr( $r['id'] ); ?>">
					<input type="hidden" name="order[]" value="<?php echo esc_attr( $r['id'] ); ?>">
					<span class="yf-sec-order__grip" aria-hidden="true"><?php yf_ui_e_icon( 'grip-vertical', 16 ); ?></span>
					<label class="yf-sec-order__name" for="<?php echo esc_attr( $fid ); ?>"><b><?php echo esc_html( $def[0] ); ?></b><span class="yl-mut"><?php echo esc_html( $def[1] ); ?></span></label>
					<span class="yf-sec-order__move">
						<button type="button" class="yl-btn ghost yl-icon-btn" data-yf-up aria-label="<?php echo esc_attr( sprintf( /* translators: %s: section name */ __( 'Move “%s” up', 'yalla-flora' ), $def[0] ) ); ?>"><?php yf_ui_e_icon( 'chevron-up', 16 ); ?></button>
						<button type="button" class="yl-btn ghost yl-icon-btn" data-yf-down aria-label="<?php echo esc_attr( sprintf( /* translators: %s: section name */ __( 'Move “%s” down', 'yalla-flora' ), $def[0] ) ); ?>"><?php yf_ui_e_icon( 'chevron-down', 16 ); ?></button>
					</span>
					<input class="yl-tg" type="checkbox" role="switch" id="<?php echo esc_attr( $fid ); ?>" name="on[<?php echo esc_attr( $r['id'] ); ?>]" value="1" <?php checked( $r['on'] ); ?> aria-label="<?php echo esc_attr( sprintf( /* translators: %s: section name */ __( 'Show “%s”', 'yalla-flora' ), $def[0] ) ); ?>">
				</li>
			<?php endforeach; ?>
		</ol>
		<div class="yl-savebar">
			<button class="yl-btn ghost" type="submit" name="reset" value="1"><?php esc_html_e( 'Back to the suggested order', 'yalla-flora' ); ?></button>
			<button class="yl-btn pri" type="submit"><?php esc_html_e( 'Save changes', 'yalla-flora' ); ?></button>
		</div>
	</form>
	<?php
}

/**
 * Saves the order.
 */
function yf_mj_admin_home_save() {
	check_admin_referer( 'yf_mj_home_save' );
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You are not allowed to change these settings.', 'yalla-flora' ) );
	}
	$rows = array();
	if ( empty( $_POST['reset'] ) ) {
		$defs  = yf_mj_home_defs();
		$order = isset( $_POST['order'] ) && is_array( $_POST['order'] ) ? array_map( 'sanitize_key', wp_unslash( $_POST['order'] ) ) : array();
		$on    = isset( $_POST['on'] ) && is_array( $_POST['on'] ) ? array_map( 'sanitize_key', array_keys( wp_unslash( $_POST['on'] ) ) ) : array();
		foreach ( array_unique( $order ) as $id ) {
			if ( isset( $defs[ $id ] ) ) {
				$rows[] = array(
					'id' => $id,
					'on' => in_array( $id, $on, true ),
				);
			}
		}
	}
	yf_set_opts( array( 'mj.home' => $rows ) );
	yf_admin_flash( 'ok', $rows ? __( 'Home page saved.', 'yalla-flora' ) : __( 'Back to the suggested home page.', 'yalla-flora' ) );
	wp_safe_redirect( yf_admin_url( 'pages', array( 'tab' => 'majorelle' ) ) );
	exit;
}
add_action( 'admin_post_yf_mj_home_save', 'yf_mj_admin_home_save' );
