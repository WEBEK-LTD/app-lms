<?php
/**
 * Flora Admin › Pages: the home page's sections (order and visibility, used
 * while the home page has no builder content), the ways into the builders,
 * and the list of sections available in both builders.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

add_action(
	'yf_admin_views',
	function () {
		yf_admin_view(
			'pages',
			array(
				'title' => __( 'Pages', 'yalla-flora' ),
				'icon'  => 'file-text',
				'group' => 'site',
				'order' => 36,
				'intro' => __( 'Your home page and the flower sections you can place on any page, in the Yalla Editor or in Elementor.', 'yalla-flora' ),
				'tabs'  => array(
					'home'     => array(
						'title'  => __( 'Home page', 'yalla-flora' ),
						'icon'   => 'layout-dashboard',
						'render' => 'yf_sections_admin_home',
					),
					'sections' => array(
						'title'  => __( 'Sections', 'yalla-flora' ),
						'icon'   => 'layers',
						'render' => 'yf_sections_admin_library',
					),
				),
			)
		);
	}
);

/**
 * The builders' addresses for a page.
 *
 * @param int $post_id Page.
 * @return array<string,string> yalla|elementor => URL.
 */
function yf_sections_admin_builder_urls( $post_id ) {
	$out = array();
	if ( ! $post_id ) {
		return $out;
	}
	if ( yf_builder_on( 'yalla' ) && function_exists( 'yalla_editor_url' ) ) {
		$out['yalla'] = yalla_editor_url( $post_id );
	}
	if ( yf_builder_on( 'elementor' ) && did_action( 'elementor/loaded' ) ) {
		$out['elementor'] = add_query_arg(
			array(
				'post'   => (int) $post_id,
				'action' => 'elementor',
			),
			admin_url( 'post.php' )
		);
	}
	return $out;
}

/**
 * The Home page tab.
 */
function yf_sections_admin_home() {
	$front   = yf_sections_front_id();
	$builder = $front ? yf_sections_page_builder( $front ) : '';
	$urls    = yf_sections_admin_builder_urls( $front );
	$all     = yf_sections();
	$labels  = array(
		'yalla'     => __( 'built with the Yalla Editor', 'yalla-flora' ),
		'elementor' => __( 'built with Elementor', 'yalla-flora' ),
		'content'   => __( 'has its own content', 'yalla-flora' ),
	);
	?>
	<div class="yl-tile yl-card yf-sec-admin">
		<div class="yl-sec"><h2 class="yl-h2"><?php esc_html_e( 'Your home page', 'yalla-flora' ); ?></h2></div>
		<?php if ( ! $front ) : ?>
			<div class="yl-alert w" style="align-items:center">
				<?php yf_ui_e_icon( 'info', 18 ); ?>
				<span style="flex:1"><?php esc_html_e( 'Your home page shows the sections below. To build it freely in the Yalla Editor or Elementor, create a home page first.', 'yalla-flora' ); ?></span>
				<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
					<input type="hidden" name="action" value="yf_sections_create_home">
					<?php wp_nonce_field( 'yf_sections_create_home' ); ?>
					<button class="yl-btn pri" type="submit"><?php yf_ui_e_icon( 'plus', 16 ); ?><?php esc_html_e( 'Create the home page', 'yalla-flora' ); ?></button>
				</form>
			</div>
		<?php else : ?>
			<div class="yl-alert <?php echo '' === $builder ? '' : 'ok'; ?>" style="align-items:center;flex-wrap:wrap;gap:10px">
				<?php yf_ui_e_icon( '' === $builder ? 'info' : 'circle-check', 18 ); ?>
				<span style="flex:1;min-width:220px">
					<?php
					if ( '' === $builder ) {
						/* translators: %s: page title */
						echo esc_html( sprintf( __( '“%s” is your home page. It has no builder content yet, so visitors see the sections below.', 'yalla-flora' ), get_the_title( $front ) ) );
					} else {
						/* translators: 1: page title, 2: how it is built */
						echo esc_html( sprintf( __( '“%1$s” is your home page and it is %2$s: visitors see that layout, not the list below.', 'yalla-flora' ), get_the_title( $front ), $labels[ $builder ] ) );
					}
					?>
				</span>
				<?php if ( isset( $urls['yalla'] ) ) : ?>
					<a class="yl-btn pri" href="<?php echo esc_url( $urls['yalla'] ); ?>"><?php yf_ui_e_icon( 'layers', 16 ); ?><?php esc_html_e( 'Open home in Yalla Editor', 'yalla-flora' ); ?></a>
				<?php endif; ?>
				<?php if ( isset( $urls['elementor'] ) ) : ?>
					<a class="yl-btn" href="<?php echo esc_url( $urls['elementor'] ); ?>"><?php yf_ui_e_icon( 'external-link', 16 ); ?><?php esc_html_e( 'Open in Elementor', 'yalla-flora' ); ?></a>
				<?php endif; ?>
				<a class="yl-btn ghost" href="<?php echo esc_url( get_permalink( $front ) ); ?>" target="_blank" rel="noopener"><?php esc_html_e( 'View', 'yalla-flora' ); ?></a>
			</div>
			<?php if ( '' === $builder && $urls ) : ?>
				<p class="yl-mut" style="margin:10px 0 0"><?php esc_html_e( 'Opening the home page in a builder starts from these sections; once you save there, the builder’s layout is shown instead of this list.', 'yalla-flora' ); ?></p>
			<?php endif; ?>
		<?php endif; ?>
	</div>

	<form class="yl-tile yl-form yf-form yf-sec-admin" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" data-yf-sec-order>
		<input type="hidden" name="action" value="yf_sections_home_save">
		<?php wp_nonce_field( 'yf_sections_home_save' ); ?>
		<div class="yl-sec">
			<h2 class="yl-h2"><?php esc_html_e( 'Home page sections', 'yalla-flora' ); ?></h2>
			<div class="sd"><?php esc_html_e( 'Drag to change the order (or use the arrows), switch off what you don’t want. Texts are the theme’s, in each language; to change them, open the home page in a builder.', 'yalla-flora' ); ?></div>
		</div>
		<ol class="yf-sec-order" data-yf-sec-list>
			<?php foreach ( yf_sections_home_rows() as $r ) : ?>
				<?php
				$def = $all[ $r['id'] ];
				$fid = 'yf-sec-on-' . $r['id'];
				?>
				<li class="yf-sec-order__row<?php echo $r['on'] ? '' : ' is-off'; ?>" draggable="true" data-id="<?php echo esc_attr( $r['id'] ); ?>">
					<input type="hidden" name="order[]" value="<?php echo esc_attr( $r['id'] ); ?>">
					<span class="yf-sec-order__grip" aria-hidden="true"><?php yf_ui_e_icon( 'grip-vertical', 16 ); ?></span>
					<span class="yf-sec-order__ic" aria-hidden="true"><?php echo yf_icon( $def['icon'], 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?></span>
					<label class="yf-sec-order__name" for="<?php echo esc_attr( $fid ); ?>"><b><?php echo esc_html( $def['title'] ); ?></b><span class="yl-mut"><?php echo esc_html( $def['desc'] ); ?></span></label>
					<span class="yf-sec-order__move">
						<button type="button" class="yl-btn ghost yl-icon-btn" data-yf-up aria-label="<?php echo esc_attr( sprintf( /* translators: %s: section name */ __( 'Move “%s” up', 'yalla-flora' ), $def['title'] ) ); ?>"><?php yf_ui_e_icon( 'chevron-up', 16 ); ?></button>
						<button type="button" class="yl-btn ghost yl-icon-btn" data-yf-down aria-label="<?php echo esc_attr( sprintf( /* translators: %s: section name */ __( 'Move “%s” down', 'yalla-flora' ), $def['title'] ) ); ?>"><?php yf_ui_e_icon( 'chevron-down', 16 ); ?></button>
					</span>
					<input class="yl-tg" type="checkbox" role="switch" id="<?php echo esc_attr( $fid ); ?>" name="on[<?php echo esc_attr( $r['id'] ); ?>]" value="1" <?php checked( $r['on'] ); ?> aria-label="<?php echo esc_attr( sprintf( /* translators: %s: section name */ __( 'Show “%s”', 'yalla-flora' ), $def['title'] ) ); ?>">
				</li>
			<?php endforeach; ?>
		</ol>
		<div class="yl-savebar">
			<span class="note"><?php esc_html_e( 'Used while the home page has no builder content.', 'yalla-flora' ); ?></span>
			<button class="yl-btn ghost" type="submit" name="reset" value="1"><?php esc_html_e( 'Back to the suggested order', 'yalla-flora' ); ?></button>
			<button class="yl-btn pri" type="submit"><?php esc_html_e( 'Save changes', 'yalla-flora' ); ?></button>
		</div>
	</form>
	<?php
}

/**
 * The Sections tab: what each section is and where it is.
 */
function yf_sections_admin_library() {
	$yalla = yf_builder_on( 'yalla' ) && function_exists( 'yalla_editor_register_widget' );
	$elem  = yf_builder_on( 'elementor' ) && did_action( 'elementor/loaded' );
	?>
	<div class="yl-tile yl-card yf-sec-admin">
		<div class="yl-sec">
			<h2 class="yl-h2"><?php esc_html_e( 'Flower sections', 'yalla-flora' ); ?></h2>
			<div class="sd">
				<?php
				if ( $yalla && $elem ) {
					esc_html_e( 'Every section is in the Yalla Editor (group “Flower shop”) and in Elementor (category “Flower shop”), with the same settings, so a page can move from one to the other.', 'yalla-flora' );
				} elseif ( $yalla ) {
					esc_html_e( 'Every section is in the Yalla Editor, group “Flower shop”. Turn on Elementor in General › Page builders to find them there too.', 'yalla-flora' );
				} elseif ( $elem ) {
					esc_html_e( 'Every section is in Elementor, category “Flower shop”.', 'yalla-flora' );
				} else {
					esc_html_e( 'Turn on a page builder in General › Page builders to place these sections on any page.', 'yalla-flora' );
				}
				?>
			</div>
		</div>
		<div class="yf-sec-lib">
			<?php foreach ( yf_sections() as $id => $def ) : ?>
				<div class="yf-sec-lib__item">
					<span class="yf-sec-order__ic" aria-hidden="true"><?php echo yf_icon( $def['icon'], 20 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?></span>
					<div><b><?php echo esc_html( $def['title'] ); ?></b><p class="yl-mut"><?php echo esc_html( $def['desc'] ); ?></p><code>flora-<?php echo esc_html( $id ); ?></code></div>
				</div>
			<?php endforeach; ?>
		</div>
		<p class="yl-mut" style="margin-top:16px"><?php esc_html_e( 'Texts you type in a section belong to the page you are editing. Each language has its own linked page (Languages), so write each page in its language.', 'yalla-flora' ); ?></p>
	</div>
	<?php
}

/**
 * Saves the home order.
 */
function yf_sections_admin_home_save() {
	check_admin_referer( 'yf_sections_home_save' );
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You are not allowed to change these settings.', 'yalla-flora' ) );
	}
	if ( ! empty( $_POST['reset'] ) ) {
		yf_set_opts( array( 'sections.home' => array() ) );
		yf_admin_flash( 'ok', __( 'Back to the suggested home page.', 'yalla-flora' ) );
		wp_safe_redirect( yf_admin_url( 'pages', array( 'tab' => 'home' ) ) );
		exit;
	}
	$all   = yf_sections();
	$order = isset( $_POST['order'] ) && is_array( $_POST['order'] ) ? array_map( 'sanitize_key', wp_unslash( $_POST['order'] ) ) : array();
	$on    = isset( $_POST['on'] ) && is_array( $_POST['on'] ) ? array_map( 'sanitize_key', array_keys( wp_unslash( $_POST['on'] ) ) ) : array();
	$rows  = array();
	$seen  = array();
	foreach ( $order as $id ) {
		if ( isset( $all[ $id ] ) && ! isset( $seen[ $id ] ) ) {
			$seen[ $id ] = true;
			$rows[]      = array(
				'id' => $id,
				'on' => in_array( $id, $on, true ),
			);
		}
	}
	yf_set_opts( array( 'sections.home' => $rows ) );
	yf_admin_flash( 'ok', __( 'Home page saved.', 'yalla-flora' ) );
	wp_safe_redirect( yf_admin_url( 'pages', array( 'tab' => 'home' ) ) );
	exit;
}
add_action( 'admin_post_yf_sections_home_save', 'yf_sections_admin_home_save' );

/**
 * Creates a home page and sets it as the front page.
 */
function yf_sections_admin_create_home() {
	check_admin_referer( 'yf_sections_create_home' );
	if ( ! current_user_can( 'manage_options' ) || ! current_user_can( 'publish_pages' ) ) {
		wp_die( esc_html__( 'You are not allowed to change these settings.', 'yalla-flora' ) );
	}
	$id = wp_insert_post(
		array(
			'post_type'   => 'page',
			'post_status' => 'publish',
			'post_title'  => __( 'Home', 'yalla-flora' ),
		),
		true
	);
	if ( is_wp_error( $id ) ) {
		yf_admin_flash( 'b', $id->get_error_message() );
	} else {
		update_option( 'show_on_front', 'page' );
		update_option( 'page_on_front', (int) $id );
		yf_admin_flash( 'ok', __( 'Home page created. Open it in a builder whenever you like.', 'yalla-flora' ) );
	}
	wp_safe_redirect( yf_admin_url( 'pages', array( 'tab' => 'home' ) ) );
	exit;
}
add_action( 'admin_post_yf_sections_create_home', 'yf_sections_admin_create_home' );

/**
 * Drag ordering on the Home page tab.
 *
 * @param string $view View.
 * @param string $tab  Tab.
 */
function yf_sections_admin_assets( $view, $tab ) {
	if ( 'pages' !== $view ) {
		return;
	}
	wp_add_inline_style(
		'yf-admin-flora',
		'.yf-sec-admin+.yf-sec-admin{margin-top:16px}.yf-sec-order{list-style:none;margin:0;padding:0;display:grid;gap:6px}'
		. '.yf-sec-order__row{display:flex;align-items:center;gap:12px;padding:10px 12px;border:1px solid var(--line,rgba(127,127,127,.25));border-radius:10px;background:var(--panel,transparent);cursor:grab}'
		. '.yf-sec-order__row.is-off{opacity:.55}.yf-sec-order__row.is-drag{opacity:.35}.yf-sec-order__row.is-over{outline:2px dashed currentColor;outline-offset:2px}'
		. '.yf-sec-order__grip{opacity:.5;display:flex}.yf-sec-order__ic{display:inline-flex;width:34px;height:34px;align-items:center;justify-content:center;border-radius:8px;background:rgba(127,127,127,.12);flex:none}'
		. '.yf-sec-order__name{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;cursor:pointer}.yf-sec-order__name span{font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
		. '.yf-sec-order__move{display:flex;gap:2px}.yf-sec-lib{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px}'
		. '.yf-sec-lib__item{display:flex;gap:12px;padding:12px;border:1px solid var(--line,rgba(127,127,127,.25));border-radius:10px}.yf-sec-lib__item p{margin:4px 0 6px;font-size:12.5px}.yf-sec-lib__item code{font-size:11px;opacity:.7}'
		. '@media (max-width:640px){.yf-sec-order__name span{white-space:normal}.yf-sec-order__move{display:none}}'
	);
	wp_add_inline_script(
		'yf-admin',
		'(function(){var list=document.querySelector("[data-yf-sec-list]");if(!list)return;var drag=null;'
		. 'function rows(){return Array.prototype.slice.call(list.children);}'
		. 'list.addEventListener("dragstart",function(e){var li=e.target.closest("li");if(!li)return;drag=li;li.classList.add("is-drag");e.dataTransfer.effectAllowed="move";try{e.dataTransfer.setData("text/plain",li.dataset.id);}catch(x){}});'
		. 'list.addEventListener("dragend",function(){if(drag)drag.classList.remove("is-drag");rows().forEach(function(r){r.classList.remove("is-over");});drag=null;});'
		. 'list.addEventListener("dragover",function(e){if(!drag)return;e.preventDefault();var li=e.target.closest("li");rows().forEach(function(r){r.classList.toggle("is-over",r===li&&r!==drag);});if(!li||li===drag)return;var b=li.getBoundingClientRect();list.insertBefore(drag,(e.clientY-b.top)>b.height/2?li.nextSibling:li);});'
		. 'list.addEventListener("drop",function(e){e.preventDefault();});'
		. 'list.addEventListener("click",function(e){var up=e.target.closest("[data-yf-up]"),dn=e.target.closest("[data-yf-down]");if(!up&&!dn)return;var li=e.target.closest("li");if(up&&li.previousElementSibling){list.insertBefore(li,li.previousElementSibling);}else if(dn&&li.nextElementSibling){list.insertBefore(li.nextElementSibling,li);}(up||dn).focus();});'
		. 'list.addEventListener("change",function(e){if(e.target.matches(".yl-tg")){e.target.closest("li").classList.toggle("is-off",!e.target.checked);}});'
		. '})();'
	);
}
add_action( 'yf_admin_assets', 'yf_sections_admin_assets', 10, 2 );
