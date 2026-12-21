<?php
/**
 * Flora Admin › Demo: what the import brings, the import itself (step by
 * step through admin-ajax, with a progress bar) and "Remove demo content".
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers the screen.
 */
function yf_demo_admin_view() {
	yf_admin_view(
		'demo',
		array(
			'title'  => __( 'Demo', 'yalla-flora' ),
			'icon'   => 'download',
			'group'  => 'system',
			'order'  => 95,
			'intro'  => __( 'Fill the shop with the Kech Flora demo: bouquets, pages in English, French and Arabic, menus, delivery zones and marketing samples. Remove it in one click when your own content is ready.', 'yalla-flora' ),
			'render' => 'yf_demo_admin_screen',
		)
	);
}
add_action( 'yf_admin_views', 'yf_demo_admin_view' );

/**
 * Script and styles of the screen.
 *
 * @param string $view View.
 */
function yf_demo_admin_assets( $view ) {
	if ( 'demo' !== $view ) {
		return;
	}
	wp_enqueue_style( 'yf-admin-demo', yf_asset( 'css/admin-demo.css' ), array( 'yf-admin' ), YF_VERSION );
	wp_enqueue_script( 'yf-admin-demo', yf_asset( 'js/admin-demo.js' ), array(), YF_VERSION, true );
	$plans = array();
	foreach ( array_keys( yf_demo_modes() ) as $mode ) {
		$steps = array();
		foreach ( yf_demo_plan( $mode ) as $id => $s ) {
			$steps[] = array(
				'id'    => $id,
				'label' => $s['label'],
				'total' => (int) $s['total'],
				'batch' => (int) $s['batch'],
			);
		}
		$plans[ $mode ] = $steps;
	}
	wp_localize_script(
		'yf-admin-demo',
		'yfDemo',
		array(
			'ajax'  => admin_url( 'admin-ajax.php' ),
			'nonce' => wp_create_nonce( 'yf_demo' ),
			'plans' => $plans,
			'i18n'  => array(
				'confirmImport' => __( 'Import the demo now? Pages, products and settings are added; a second import updates them instead of adding copies.', 'yalla-flora' ),
				'confirmRemove' => __( 'Remove everything the demo import created? Your own products, pages and orders are not touched.', 'yalla-flora' ),
				'working'       => __( 'Working…', 'yalla-flora' ),
				'imported'      => __( 'The demo is in place. Open the site to see it.', 'yalla-flora' ),
				'removing'      => __( 'Removing demo content…', 'yalla-flora' ),
				'removed'       => __( 'The demo content was removed.', 'yalla-flora' ),
				'failed'        => __( 'The import stopped. You can run it again: what is already there is updated, not copied.', 'yalla-flora' ),
				'stepDone'      => __( 'done', 'yalla-flora' ),
				'leave'         => __( 'The import is still running. Leave anyway?', 'yalla-flora' ),
			),
		)
	);
}
add_action( 'yf_admin_assets', 'yf_demo_admin_assets' );

/**
 * What the import will bring, counted from the catalogue and content files.
 *
 * @return array<int,array{0:string,1:string}> icon, text.
 */
function yf_demo_admin_summary() {
	$cat      = yf_demo_catalog();
	$products = yf_demo_products();
	$variable = 0;
	$photos   = 0;
	$local    = 0;
	foreach ( $products as $p ) {
		if ( yf_demo_variants( $p ) ) {
			++$variable;
		}
		$src     = yf_demo_product_sources( $p );
		$photos += count( $src );
		foreach ( $src as $s ) {
			if ( 0 !== strpos( $s, 'https://' ) ) {
				++$local;
			}
		}
	}
	$cats = 0;
	foreach ( $cat['categories'] as $c ) {
		if ( ! empty( $c['slug'] ) && ! in_array( $c['slug'], yf_demo_skip_categories(), true ) ) {
			++$cats;
		}
	}
	$pages = 0;
	foreach ( yf_demo_page_keys() as $k ) {
		if ( yf_demo_content( 'pages/' . $k ) ) {
			++$pages;
		}
	}
	$out = array(
		/* translators: 1: number of products, 2: number with sizes */
		array( 'package', sprintf( __( '%1$d products from the Kech Flora catalogue (%2$d with sizes or options), prices in MAD.', 'yalla-flora' ), count( $products ), $variable ) ),
		/* translators: %d: number of categories */
		array( 'folder', sprintf( __( '%d categories and the occasion tags, named in English, French and Arabic.', 'yalla-flora' ), $cats ) ),
		$local
			/* translators: 1: number of photographs, 2: number found in the theme */
			? array( 'image', sprintf( __( '%1$d product photographs (%2$d from the theme’s demo folder, the rest downloaded).', 'yalla-flora' ), $photos, $local ) )
			/* translators: %d: number of photographs */
			: array( 'image', sprintf( __( '%d product photographs, downloaded from the catalogue’s image server. A photo that fails is skipped; the import goes on.', 'yalla-flora' ), $photos ) ),
		/* translators: %d: number of pages */
		array( 'file-text', sprintf( __( '%d pages in three languages: home, about, contact, FAQ, delivery, weddings, corporate gifts and five policies (privacy, terms, refunds, delivery, cookies), plus the shop, basket, checkout and account pages when missing.', 'yalla-flora' ), $pages ) ),
		array( 'list', __( 'Main, mobile, footer and legal menus, with their labels in each language.', 'yalla-flora' ) ),
		array( 'settings', __( 'Shop name and tagline, English / French / Arabic, MAD, calling code 212, delivery zones for Morocco (Marrakech the same day, other cities the next day), delivery slots, the home page sections.', 'yalla-flora' ) ),
	);
	if ( yf_demo_marketing_ready() ) {
		$out[] = array( 'megaphone', __( 'Marketing samples: a welcome popup, a basket reminder with a code, a seven-day flash sale on four rose bouquets, a free chocolate box over 500 MAD, paid add-ons and one offer of each kind.', 'yalla-flora' ) );
	}
	return $out;
}

/**
 * The screen.
 */
function yf_demo_admin_screen() {
	$log     = &yf_demo_log();
	$has     = yf_demo_imported();
	$counts  = array_count_values( array_map( 'strval', $log['created']['post'] ) );
	$last    = $log['runs'] ? end( $log['runs'] ) : null;
	$modes   = yf_demo_modes();
	$no_wc   = ! yf_wc();
	$catalog = yf_demo_catalog();
	?>
	<div class="yf-demo" data-yf-demo>
		<?php if ( ! $catalog['products'] ) : ?>
			<div class="yl-alert b" role="alert"><?php yf_ui_e_icon( 'triangle-alert', 18 ); ?><span><?php esc_html_e( 'The demo catalogue (demo/catalog.json) is missing or unreadable. Products cannot be imported.', 'yalla-flora' ); ?></span></div>
		<?php endif; ?>

		<?php if ( $has ) : ?>
			<div class="yl-tile yl-card yf-demo__status">
				<div class="yf-demo__status-main">
					<span class="yl-tag ok"><?php yf_ui_e_icon( 'circle-check', 14 ); ?><?php esc_html_e( 'Demo installed', 'yalla-flora' ); ?></span>
					<p class="yl-mut">
						<?php
						if ( $last ) {
							/* translators: %s: date and time */
							echo esc_html( sprintf( __( 'Last import: %s.', 'yalla-flora' ), wp_date( get_option( 'date_format' ) . ' ' . get_option( 'time_format' ), (int) $last['time'] ) ) ) . ' ';
						}
						/* translators: 1: products, 2: pages, 3: photographs */
						echo esc_html( sprintf( __( '%1$d products, %2$d pages and %3$d photographs come from the demo.', 'yalla-flora' ), $counts['product'] ?? 0, $counts['page'] ?? 0, $counts['attachment'] ?? 0 ) );
						?>
					</p>
				</div>
				<a class="yl-btn ghost" href="<?php echo esc_url( home_url( '/' ) ); ?>" target="_blank" rel="noopener"><?php yf_ui_e_icon( 'external-link', 15 ); ?><?php esc_html_e( 'View the site', 'yalla-flora' ); ?></a>
			</div>
		<?php endif; ?>

		<div class="yl-grid2 yf-demo__grid">
			<section class="yl-tile yl-card" aria-labelledby="yf-demo-what">
				<h2 class="yl-h2" id="yf-demo-what"><?php esc_html_e( 'What the import brings', 'yalla-flora' ); ?></h2>
				<ul class="yf-demo__list">
					<?php foreach ( yf_demo_admin_summary() as $row ) : ?>
						<li><?php yf_ui_e_icon( $row[0], 17 ); ?><span><?php echo esc_html( $row[1] ); ?></span></li>
					<?php endforeach; ?>
				</ul>
				<div class="yl-alert w yf-demo__replace">
					<?php yf_ui_e_icon( 'info', 17 ); ?>
					<span><?php esc_html_e( 'Before you open the shop to clients, fill in your phone, WhatsApp, email, address and legal details in General › Shop details (the policies and the contact page show them and leave out what is empty), and swap the sample client quotes on the home page for real reviews. docs/CONTENT.md lists everything to check.', 'yalla-flora' ); ?></span>
				</div>
			</section>

			<section class="yl-tile yl-card" aria-labelledby="yf-demo-run">
				<h2 class="yl-h2" id="yf-demo-run"><?php esc_html_e( 'Import', 'yalla-flora' ); ?></h2>
				<?php if ( $no_wc ) : ?>
					<div class="yl-alert w"><?php yf_ui_e_icon( 'shopping-bag', 17 ); ?><span><?php esc_html_e( 'WooCommerce is not active: only pages, menus and settings can be imported.', 'yalla-flora' ); ?></span></div>
				<?php endif; ?>
				<fieldset class="yf-demo__modes">
					<legend class="yl-mut"><?php esc_html_e( 'What to import', 'yalla-flora' ); ?></legend>
					<?php
					// The active template's own full demo comes checked (e.g. "rb-all" under Ruban).
					$prefix = function_exists( 'yf_templates' ) && function_exists( 'yf_template' ) ? (string) ( yf_templates()[ yf_template() ]['demo'] ?? '' ) : '';
					$pick   = '' !== $prefix && isset( $modes[ $prefix . 'all' ] ) ? $prefix . 'all' : (string) key( $modes );
					foreach ( $modes as $key => $label ) :
						$disabled = $no_wc && ( 'shop' === $key || '-shop' === substr( (string) $key, -5 ) );
						?>
						<label class="yf-demo__mode">
							<input type="radio" name="yf_demo_mode" value="<?php echo esc_attr( $key ); ?>" <?php checked( (string) $key, $pick ); ?> <?php disabled( $disabled ); ?>>
							<span><?php echo esc_html( $label ); ?></span>
						</label>
						<?php
					endforeach;
					?>
				</fieldset>
				<p class="yl-mut yf-demo__note"><?php esc_html_e( 'Running it again updates what the demo made (matched by address) instead of adding copies. Your own products and pages with the same address are left alone.', 'yalla-flora' ); ?></p>
				<div class="yf-demo__actions">
					<button type="button" class="yl-btn pri" data-yf-demo-start><?php yf_ui_e_icon( 'download', 16 ); ?><?php echo $has ? esc_html__( 'Import again', 'yalla-flora' ) : esc_html__( 'Import the demo', 'yalla-flora' ); ?></button>
					<button type="button" class="yl-btn danger" data-yf-demo-remove <?php disabled( ! $has ); ?>><?php yf_ui_e_icon( 'trash-2', 16 ); ?><?php esc_html_e( 'Remove demo content', 'yalla-flora' ); ?></button>
				</div>
				<noscript><p class="yl-alert w"><?php esc_html_e( 'The import runs in small steps in your browser: please turn JavaScript on.', 'yalla-flora' ); ?></p></noscript>

				<div class="yf-demo__progress" data-yf-demo-progress hidden>
					<div class="yf-demo__bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-labelledby="yf-demo-now" data-yf-demo-bar><span></span></div>
					<p class="yf-demo__now" id="yf-demo-now" aria-live="polite" data-yf-demo-now></p>
					<ol class="yf-demo__steps" data-yf-demo-steps></ol>
					<ul class="yf-demo__notes" data-yf-demo-notes aria-live="polite"></ul>
				</div>
			</section>
		</div>
	</div>
	<?php
}

/**
 * Checks an AJAX call: nonce and capability. Ends the request when refused.
 */
function yf_demo_ajax_guard() {
	if ( ! check_ajax_referer( 'yf_demo', 'nonce', false ) ) {
		wp_send_json_error( array( 'message' => __( 'Your session has expired. Reload the page and try again.', 'yalla-flora' ) ), 403 );
	}
	if ( ! current_user_can( 'manage_options' ) || ! current_user_can( 'edit_theme_options' ) ) {
		wp_send_json_error( array( 'message' => __( 'You are not allowed to import or remove demo content.', 'yalla-flora' ) ), 403 );
	}
}

/**
 * One import step.
 */
function yf_demo_ajax_step() {
	yf_demo_ajax_guard();
	$mode   = isset( $_POST['mode'] ) ? sanitize_key( wp_unslash( $_POST['mode'] ) ) : 'all'; // phpcs:ignore WordPress.Security.NonceVerification.Missing -- checked in yf_demo_ajax_guard().
	$step   = isset( $_POST['step'] ) ? sanitize_key( wp_unslash( $_POST['step'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Missing
	$offset = isset( $_POST['offset'] ) ? absint( wp_unslash( $_POST['offset'] ) ) : 0; // phpcs:ignore WordPress.Security.NonceVerification.Missing
	if ( get_transient( 'yf_demo_busy' ) ) {
		wp_send_json_error( array( 'message' => __( 'Another demo step is still running. Wait a moment and try again.', 'yalla-flora' ) ), 409 );
	}
	set_transient( 'yf_demo_busy', 1, 5 * MINUTE_IN_SECONDS );
	try {
		$r = yf_demo_run_step( $step, $offset, $mode );
	} catch ( Throwable $e ) {
		$r = new WP_Error( 'yf_demo_fail', $e->getMessage() );
	}
	delete_transient( 'yf_demo_busy' );
	if ( is_wp_error( $r ) ) {
		wp_send_json_error( array( 'message' => $r->get_error_message() ), 500 );
	}
	wp_send_json_success( $r );
}
add_action( 'wp_ajax_yf_demo_step', 'yf_demo_ajax_step' );

/**
 * One removal batch.
 */
function yf_demo_ajax_remove() {
	yf_demo_ajax_guard();
	if ( get_transient( 'yf_demo_busy' ) ) {
		wp_send_json_error( array( 'message' => __( 'Another demo step is still running. Wait a moment and try again.', 'yalla-flora' ) ), 409 );
	}
	set_transient( 'yf_demo_busy', 1, 5 * MINUTE_IN_SECONDS );
	try {
		$r = yf_demo_remove_batch( 20 );
	} catch ( Throwable $e ) {
		delete_transient( 'yf_demo_busy' );
		wp_send_json_error( array( 'message' => $e->getMessage() ), 500 );
	}
	delete_transient( 'yf_demo_busy' );
	wp_send_json_success( $r );
}
add_action( 'wp_ajax_yf_demo_remove', 'yf_demo_ajax_remove' );
