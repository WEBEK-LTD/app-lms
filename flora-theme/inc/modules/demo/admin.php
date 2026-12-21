<?php
/**
 * Flora Admin › Demo: the template gallery. Every template shows itself (its
 * home page on a computer and on a phone, in the admin's language, its
 * colours and its display type). Pick one, choose what to bring (everything,
 * pages and settings, or products) and the import runs step by step through
 * admin-ajax while the chosen template is drawn in on its card. "Remove demo
 * content" takes back exactly what the demo made.
 *
 * Previews: assets/admin/demos/<template>-<en|fr|ar>-<desk|phone>.webp, the
 * home page of each template with the demo in place (another template adds
 * its own look with the yf_demo_gallery_look and yf_demo_gallery_shot
 * filters).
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
			'head'   => false,
			'render' => 'yf_demo_admin_screen',
		)
	);
}
add_action( 'yf_admin_views', 'yf_demo_admin_view' );

/**
 * The language of the previews: the admin's own when the gallery has it.
 *
 * @return string en | fr | ar.
 */
function yf_demo_admin_lang() {
	$l = strtolower( substr( (string) get_user_locale(), 0, 2 ) );
	return in_array( $l, array( 'ar', 'fr' ), true ) ? $l : 'en';
}

/**
 * Every mode's plan, worked out once per request.
 *
 * @return array<string,array> mode => steps.
 */
function yf_demo_admin_plans() {
	static $plans = null;
	if ( null === $plans ) {
		$plans = array();
		foreach ( array_keys( yf_demo_modes() ) as $mode ) {
			$plans[ $mode ] = yf_demo_plan( $mode );
		}
		// Working out a template's plan switches its full catalogue on: back to
		// the shop's own for the rest of the page.
		foreach ( array( 'yf_mj_demo_running', 'yf_hb_demo_running', 'yf_rb_demo_running' ) as $fn ) {
			if ( function_exists( $fn ) ) {
				$fn( false );
			}
		}
	}
	return $plans;
}

/**
 * The template an import mode belongs to ("rb-all" is Ruban's).
 *
 * @param string $mode Mode.
 * @return string Template key.
 */
function yf_demo_mode_template( $mode ) {
	foreach ( yf_templates() as $key => $t ) {
		if ( '' !== $t['demo'] && 0 === strpos( (string) $mode, $t['demo'] ) ) {
			return $key;
		}
	}
	return 'atelier';
}

/**
 * How a template looks in the gallery: its name in its own display type, its
 * colours (accent; deep and deeper tones that carry white text; light ground;
 * soft ground), its swatches and one line about it.
 *
 * @param string $key Template key.
 * @return array{name:string,font:string,c:string[],sw:string[],desc:string}
 */
function yf_demo_gallery_look( $key ) {
	$looks = array(
		'atelier'   => array(
			'name' => 'Atelier',
			'font' => 'atelier',
			'c'    => array( '#b0456a', '#8e2c48', '#4a1427', '#faf6f0', '#f2d8d0' ),
			'sw'   => array( '#faf6f0', '#f2d8d0', '#8e2c48', '#34483a', '#c08a4a' ),
			'desc' => __( 'Warm paper, garden rose and arched frames.', 'yalla-flora' ),
		),
		'majorelle' => array(
			'name' => 'Majorelle',
			'font' => 'majorelle',
			'c'    => array( '#e3245c', '#d81e55', '#6e1236', '#fbf7f3', '#ffe3ea' ),
			'sw'   => array( '#fbf7f3', '#ffe3ea', '#e3245c', '#1c1418' ),
			'desc' => __( 'A light stage where every product stands as a cut-out, with glass, giant type and motion.', 'yalla-flora' ),
		),
		'herbier'   => array(
			'name' => 'Herbier',
			'font' => 'herbier',
			'c'    => array( '#3f8a64', '#2e6b4e', '#173b2b', '#f3f5ef', '#d6e8f0' ),
			'sw'   => array( '#f3f5ef', '#d6e8f0', '#2e6b4e', '#ff4d2e', '#15201a' ),
			'desc' => __( 'A sunlit greenhouse whose sky follows the hour, with every product in one colour bloom.', 'yalla-flora' ),
		),
		'ruban'     => array(
			'name' => 'Ruban',
			'font' => 'ruban',
			'c'    => array( '#ff8a5b', '#c9472a', '#b4235f', '#f6f2fa', '#ede5f6' ),
			'sw'   => array( '#f6f2fa', '#ede5f6', '#ff8a5b', '#b4235f', '#2b1633' ),
			'desc' => __( 'Lilac mist and one apricot satin ribbon that ties every page together, starting from who the flowers are for.', 'yalla-flora' ),
		),
	);
	$look = $looks[ $key ] ?? array(
		'name' => '',
		'font' => '',
		'c'    => array( '#78716c', '#57534e', '#1c1917', '#f5f5f4', '#e7e5e4' ),
		'sw'   => array(),
		'desc' => '',
	);
	/**
	 * A template's look in Flora Admin › Demo.
	 *
	 * @param array  $look name, font, c (5 colours), sw (swatches), desc.
	 * @param string $key  Template key.
	 */
	$look = (array) apply_filters( 'yf_demo_gallery_look', $look, $key );
	$c    = array();
	foreach ( array_slice( array_pad( array_values( (array) ( $look['c'] ?? array() ) ), 5, '' ), 0, 5 ) as $v ) {
		$v   = sanitize_hex_color( (string) $v );
		$c[] = $v ? $v : '#888888';
	}
	return array(
		'name' => (string) ( $look['name'] ?? '' ),
		'font' => sanitize_key( (string) ( $look['font'] ?? '' ) ),
		'c'    => $c,
		'sw'   => array_values( array_filter( array_map( 'sanitize_hex_color', array_map( 'strval', (array) ( $look['sw'] ?? array() ) ) ) ) ),
		'desc' => (string) ( $look['desc'] ?? '' ),
	);
}

/**
 * A preview image of a template, in the admin's language when there is one.
 *
 * @param string $key    Template key.
 * @param string $device desk | phone.
 * @return string URL or ''.
 */
function yf_demo_gallery_shot( $key, $device ) {
	foreach ( array_unique( array( yf_demo_admin_lang(), 'en' ) ) as $l ) {
		$rel = 'assets/admin/demos/' . sanitize_key( $key ) . '-' . $l . '-' . $device . '.webp';
		if ( is_readable( YF_DIR . $rel ) ) {
			return YF_URI . $rel;
		}
	}
	/**
	 * A preview image another template ships itself.
	 *
	 * @param string $url    URL ('' = none).
	 * @param string $key    Template key.
	 * @param string $device desk | phone.
	 */
	return (string) apply_filters( 'yf_demo_gallery_shot', '', $key, $device );
}

/**
 * The gallery: every template with its look, previews, what each part of its
 * demo brings and its state on this site.
 *
 * @return array<string,array>
 */
function yf_demo_gallery() {
	static $out = null;
	if ( null !== $out ) {
		return $out;
	}
	$modes  = yf_demo_modes();
	$plans  = yf_demo_admin_plans();
	$langs  = function_exists( 'yf_all_langs' ) ? count( yf_all_langs() ) : 3;
	$active = (string) yf_opt( 'design.template', 'atelier' );
	$log    = yf_demo_log();
	$last   = $log['runs'] ? end( $log['runs'] ) : null;
	$mine   = yf_demo_imported() && $last ? yf_demo_mode_template( (string) $last['mode'] ) : '';
	$pages  = 0;
	foreach ( yf_demo_page_keys() as $k ) {
		if ( yf_demo_content( 'pages/' . $k ) ) {
			++$pages;
		}
	}
	$out = array();
	$no  = 0;
	foreach ( yf_templates() as $key => $t ) {
		$look   = yf_demo_gallery_look( $key );
		$scopes = array();
		foreach ( array( 'all', 'site', 'shop' ) as $scope ) {
			$m = $t['demo'] . $scope;
			if ( ! isset( $modes[ $m ] ) ) {
				continue;
			}
			$p                = $plans[ $m ] ?? array();
			$scopes[ $scope ] = array(
				'mode'  => $m,
				'facts' => array(
					'products' => (int) ( $p['products']['total'] ?? 0 ),
					'photos'   => (int) ( $p['images']['total'] ?? 0 ),
					'pages'    => isset( $p['mj_pages'] ) ? (int) $p['mj_pages']['total'] : ( isset( $p['pages'] ) ? $pages : 0 ),
					'journal'  => (int) ( $p['mj_posts']['total'] ?? 0 ),
					'langs'    => $langs,
				),
			);
		}
		$out[ $key ] = array(
			'key'       => $key,
			'no'        => ++$no,
			'label'     => $t['label'],
			'name'      => '' !== $look['name'] ? $look['name'] : $t['label'],
			'font'      => $look['font'],
			'desc'      => '' !== $look['desc'] ? $look['desc'] : $t['desc'],
			'c'         => $look['c'],
			'sw'        => $look['sw'],
			'desk'      => yf_demo_gallery_shot( $key, 'desk' ),
			'phone'     => yf_demo_gallery_shot( $key, 'phone' ),
			'scopes'    => $scopes,
			'active'    => $key === $active,
			'installed' => $key === $mine,
		);
	}
	return $out;
}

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
	foreach ( yf_demo_admin_plans() as $mode => $plan ) {
		$steps = array();
		foreach ( $plan as $id => $s ) {
			$steps[] = array(
				'id'    => $id,
				'label' => $s['label'],
				'total' => (int) $s['total'],
				'batch' => (int) $s['batch'],
			);
		}
		$plans[ $mode ] = $steps;
	}
	$tpls = array();
	foreach ( yf_demo_gallery() as $key => $g ) {
		$tpls[ $key ] = array(
			'name'   => $g['name'],
			'label'  => $g['label'],
			'font'   => $g['font'],
			'c'      => $g['c'],
			'scopes' => $g['scopes'],
		);
	}
	wp_localize_script(
		'yf-admin-demo',
		'yfDemo',
		array(
			'ajax'  => admin_url( 'admin-ajax.php' ),
			'nonce' => wp_create_nonce( 'yf_demo' ),
			'plans' => $plans,
			'tpls'  => $tpls,
			'noWc'  => ! yf_wc(),
			'i18n'  => array(
				/* translators: %s: template name, e.g. Ruban. */
				'importTitle'   => __( 'Import the %s demo', 'yalla-flora' ),
				/* translators: %s: template name, e.g. Ruban. */
				'importBtn'     => __( 'Import %s', 'yalla-flora' ),
				/* translators: %s: template name, e.g. Ruban. */
				'askImport'     => __( 'Import the %s demo?', 'yalla-flora' ),
				/* translators: %s: template name, e.g. Ruban. */
				'becomes'       => __( '%s becomes your shop’s template.', 'yalla-flora' ),
				'askImportP'    => __( 'Pages, products and settings are added; a second import updates them instead of adding copies. Your own products and pages are left alone.', 'yalla-flora' ),
				'askRemove'     => __( 'Remove the demo content?', 'yalla-flora' ),
				'confirmRemove' => __( 'Remove everything the demo import created? Your own products, pages and orders are not touched.', 'yalla-flora' ),
				'yesImport'     => __( 'Yes, import it', 'yalla-flora' ),
				'yesRemove'     => __( 'Remove', 'yalla-flora' ),
				'building'      => __( 'Building your shop…', 'yalla-flora' ),
				'ready'         => __( 'Your shop is ready', 'yalla-flora' ),
				'working'       => __( 'Working…', 'yalla-flora' ),
				'imported'      => __( 'The demo is in place. Open the site to see it.', 'yalla-flora' ),
				'removing'      => __( 'Removing demo content…', 'yalla-flora' ),
				'removeK'       => __( 'Remove demo content', 'yalla-flora' ),
				'demo'          => __( 'Demo', 'yalla-flora' ),
				'nothingYet'    => __( 'Nothing from the demo is on your site yet: pick a template below and bring its demo in a few minutes.', 'yalla-flora' ),
				'removed'       => __( 'The demo content was removed.', 'yalla-flora' ),
				'failed'        => __( 'The import stopped. You can run it again: what is already there is updated, not copied.', 'yalla-flora' ),
				/* translators: 1: step number, 2: number of steps. */
				'stepOf'        => __( 'Step %1$d of %2$d', 'yalla-flora' ),
				'leave'         => __( 'The import is still running. Leave anyway?', 'yalla-flora' ),
			),
		)
	);
}
add_action( 'yf_admin_assets', 'yf_demo_admin_assets' );

/**
 * Escapes a line and sets its {braced} words in the display italic.
 *
 * @param string $text Text.
 * @return string HTML.
 */
function yf_demo_admin_accent( $text ) {
	return (string) preg_replace( '/\{([^{}]+)\}/u', '<em>$1</em>', esc_html( $text ) );
}

/**
 * The numbers of one part of a demo, as labelled figures.
 *
 * @param array $facts products, photos, pages, journal, langs.
 */
function yf_demo_admin_facts( array $facts ) {
	$labels = array(
		'products' => __( 'Products', 'yalla-flora' ),
		'photos'   => __( 'Photographs', 'yalla-flora' ),
		'pages'    => __( 'Pages', 'yalla-flora' ),
		'journal'  => __( 'Journal', 'yalla-flora' ),
		'langs'    => __( 'Languages', 'yalla-flora' ),
	);
	foreach ( $labels as $k => $label ) {
		$n = (int) ( $facts[ $k ] ?? 0 );
		?>
		<div class="yf-dg__fact" data-fact="<?php echo esc_attr( $k ); ?>"<?php echo $n ? '' : ' hidden'; ?>>
			<b><?php echo esc_html( number_format_i18n( $n ) ); ?></b>
			<span><?php echo esc_html( $label ); ?></span>
		</div>
		<?php
	}
}

/**
 * The screen.
 */
function yf_demo_admin_screen() {
	$log     = &yf_demo_log();
	$has     = yf_demo_imported();
	$counts  = array_count_values( array_map( 'strval', $log['created']['post'] ) );
	$last    = $log['runs'] ? end( $log['runs'] ) : null;
	$no_wc   = ! yf_wc();
	$catalog = yf_demo_catalog();
	$gallery = yf_demo_gallery();
	$groups  = yf_admin_groups();
	$from    = $has && $last ? yf_demo_mode_template( (string) $last['mode'] ) : '';

	// The active template comes picked when its demo can be imported.
	$pick = '';
	foreach ( $gallery as $key => $g ) {
		if ( $g['active'] && $g['scopes'] ) {
			$pick = $key;
		}
	}
	foreach ( $gallery as $key => $g ) {
		if ( '' === $pick && $g['scopes'] ) {
			$pick = $key;
		}
	}
	if ( '' === $pick ) {
		$pick = (string) key( $gallery );
	}
	$pg         = $gallery[ $pick ];
	$scope      = isset( $pg['scopes']['all'] ) ? 'all' : (string) key( $pg['scopes'] );
	$scope_text = array(
		'all'  => array( __( 'Everything', 'yalla-flora' ), __( 'Products, photographs, pages, menus and settings, in every language of the shop.', 'yalla-flora' ), 'layers' ),
		'site' => array( __( 'Pages and settings only', 'yalla-flora' ), __( 'Pages, menus, delivery zones and settings. Your products stay as they are.', 'yalla-flora' ), 'file-text' ),
		'shop' => array( __( 'Products only', 'yalla-flora' ), __( 'Products, categories and photographs. Your pages and settings stay as they are.', 'yalla-flora' ), 'package' ),
	);
	?>
	<div class="yf-dg" data-yf-demo style="<?php echo esc_attr( '--tpl:' . $pg['c'][0] . ';--tpl-d:' . $pg['c'][1] . ';--tpl-d2:' . $pg['c'][2] ); ?>">
		<header class="yf-dg__hero">
			<div class="yf-dg__aurora" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
			<div class="yf-dg__hero-txt">
				<p class="yf-dg__eyebrow"><?php yf_ui_e_icon( 'sparkles', 15 ); ?><span><?php echo esc_html( ( $groups['system'] ?? '' ) . ' · ' . __( 'Demo', 'yalla-flora' ) ); ?></span></p>
				<h1 class="yf-dg__title"><?php /* translators: the word in braces is drawn as an accent: keep the braces around one word. */ echo yf_demo_admin_accent( __( 'Choose your shop’s {look}', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in yf_demo_admin_accent(). ?></h1>
				<p class="yf-dg__lead"><?php esc_html_e( 'Four complete designs for the same shop. Look at each one on a computer and on a phone, then import its demo: bouquets, pages in three languages, menus and settings. You can switch later in Design › Template; your products and pages stay.', 'yalla-flora' ); ?></p>
			</div>
			<div class="yf-dg__state">
				<div class="yf-dg__state-top">
					<?php if ( $has ) : ?>
						<span class="yl-tag ok"><?php yf_ui_e_icon( 'circle-check', 14 ); ?><?php esc_html_e( 'Demo installed', 'yalla-flora' ); ?></span>
						<?php if ( isset( $gallery[ $from ] ) ) : ?>
							<span class="yl-tag"><?php echo esc_html( $gallery[ $from ]['label'] ); ?></span>
						<?php endif; ?>
					<?php else : ?>
						<span class="yl-tag"><?php yf_ui_e_icon( 'info', 14 ); ?><?php esc_html_e( 'No demo content yet', 'yalla-flora' ); ?></span>
					<?php endif; ?>
				</div>
				<p class="yf-dg__state-p">
					<?php
					if ( $has ) {
						if ( $last ) {
							/* translators: %s: date and time */
							echo esc_html( sprintf( __( 'Last import: %s.', 'yalla-flora' ), wp_date( get_option( 'date_format' ) . ' ' . get_option( 'time_format' ), (int) $last['time'] ) ) ) . ' ';
						}
						/* translators: 1: products, 2: pages, 3: photographs */
						echo esc_html( sprintf( __( '%1$d products, %2$d pages and %3$d photographs come from the demo.', 'yalla-flora' ), $counts['product'] ?? 0, $counts['page'] ?? 0, $counts['attachment'] ?? 0 ) );
					} else {
						esc_html_e( 'Nothing from the demo is on your site yet: pick a template below and bring its demo in a few minutes.', 'yalla-flora' );
					}
					?>
				</p>
				<div class="yf-dg__state-act">
					<a class="yl-btn" href="<?php echo esc_url( home_url( '/' ) ); ?>" target="_blank" rel="noopener"><?php yf_ui_e_icon( 'external-link', 15 ); ?><?php esc_html_e( 'View the site', 'yalla-flora' ); ?></a>
					<button type="button" class="yl-btn ghost danger" data-yf-demo-remove<?php echo $has ? '' : ' hidden'; ?>><?php yf_ui_e_icon( 'trash-2', 15 ); ?><?php esc_html_e( 'Remove demo content', 'yalla-flora' ); ?></button>
				</div>
			</div>
		</header>

		<?php if ( ! $catalog['products'] ) : ?>
			<div class="yl-alert b" role="alert"><?php yf_ui_e_icon( 'triangle-alert', 18 ); ?><span><?php esc_html_e( 'The demo catalogue (demo/catalog.json) is missing or unreadable. Products cannot be imported.', 'yalla-flora' ); ?></span></div>
		<?php endif; ?>

		<div class="yf-dg__layout">
			<div class="yf-dg__gallery" role="radiogroup" aria-label="<?php esc_attr_e( 'Templates', 'yalla-flora' ); ?>">
				<?php
				foreach ( $gallery as $key => $g ) :
					$id    = 'yf-dg-' . $key;
					$style = '--tpl:' . $g['c'][0] . ';--tpl-d:' . $g['c'][1] . ';--tpl-d2:' . $g['c'][2] . ';--tpl-bg:' . $g['c'][3] . ';--tpl-bg2:' . $g['c'][4] . ';--i:' . ( $g['no'] - 1 );
					$cls   = 'yf-dg__card' . ( $key === $pick ? ' is-picked' : '' ) . ( $g['scopes'] ? '' : ' is-view' );
					?>
					<article class="<?php echo esc_attr( $cls ); ?>" data-tpl="<?php echo esc_attr( $key ); ?>" style="<?php echo esc_attr( $style ); ?>">
						<input class="yf-dg__radio" type="radio" name="yf_demo_tpl" id="<?php echo esc_attr( $id ); ?>" value="<?php echo esc_attr( $key ); ?>" aria-describedby="<?php echo esc_attr( $id . '-d' ); ?>" <?php checked( $key, $pick ); ?>>
						<label class="yf-dg__hit" for="<?php echo esc_attr( $id ); ?>"><span class="screen-reader-text"><?php echo esc_html( $g['label'] ); ?></span></label>
						<div class="yf-dg__stage" aria-hidden="true">
							<span class="yf-dg__glow"></span>
							<figure class="yf-dg__desk<?php echo $g['desk'] ? '' : ' is-blank'; ?>">
								<span class="yf-dg__bar"><i></i><i></i><i></i><b></b></span>
								<span class="yf-dg__view">
									<?php if ( $g['desk'] ) : ?>
										<img src="<?php echo esc_url( $g['desk'] ); ?>" alt="" width="960" height="2400" loading="<?php echo $g['no'] > 2 ? 'lazy' : 'eager'; ?>" decoding="async">
									<?php else : ?>
										<span class="yf-dg__blank yf-dg__name--<?php echo esc_attr( $g['font'] ); ?>"><?php echo esc_html( $g['name'] ); ?></span>
									<?php endif; ?>
									<span class="yf-dg__veil"></span>
								</span>
							</figure>
							<?php if ( $g['phone'] ) : ?>
								<figure class="yf-dg__phone">
									<span class="yf-dg__view">
										<img src="<?php echo esc_url( $g['phone'] ); ?>" alt="" width="330" height="2142" loading="<?php echo $g['no'] > 2 ? 'lazy' : 'eager'; ?>" decoding="async">
										<span class="yf-dg__veil"></span>
									</span>
								</figure>
							<?php endif; ?>
						</div>
						<div class="yf-dg__meta">
							<div class="yf-dg__head">
								<span class="yf-dg__no"><?php echo esc_html( sprintf( '%02d', $g['no'] ) ); ?></span>
								<h2 class="yf-dg__name yf-dg__name--<?php echo esc_attr( $g['font'] ); ?>"><?php echo esc_html( $g['name'] ); ?></h2>
								<span class="yf-dg__tags">
									<?php if ( $g['active'] ) : ?>
										<span class="yl-tag ok"><?php echo esc_html_x( 'Active', 'the template in use', 'yalla-flora' ); ?></span>
									<?php endif; ?>
									<?php if ( $g['installed'] ) : ?>
										<span class="yl-tag brand"><?php esc_html_e( 'Demo installed', 'yalla-flora' ); ?></span>
									<?php endif; ?>
								</span>
								<span class="yf-dg__check" aria-hidden="true"><?php yf_ui_e_icon( 'check', 16 ); ?></span>
							</div>
							<p class="yf-dg__desc" id="<?php echo esc_attr( $id . '-d' ); ?>"><?php echo esc_html( $g['desc'] ); ?><?php echo $g['scopes'] ? '' : ' ' . esc_html__( 'Its demo can’t be imported here.', 'yalla-flora' ); ?></p>
							<div class="yf-dg__foot">
								<span class="yf-dg__sw" aria-hidden="true">
									<?php foreach ( $g['sw'] as $c ) : ?>
										<i style="<?php echo esc_attr( '--c:' . $c ); ?>"></i>
									<?php endforeach; ?>
								</span>
								<a class="yf-dg__live" href="<?php echo esc_url( add_query_arg( 'yf_template', $key, home_url( '/' ) ) ); ?>" target="_blank" rel="noopener"><?php esc_html_e( 'Live preview', 'yalla-flora' ); ?><?php yf_ui_e_icon( 'external-link', 14 ); ?></a>
							</div>
						</div>
					</article>
				<?php endforeach; ?>
			</div>

			<div class="yf-dg__dock" data-yf-dg-dock>
				<span class="yf-dg__dock-dot" aria-hidden="true"></span>
				<span class="yf-dg__dock-t" aria-hidden="true">
					<b class="yf-dg__dock-name yf-dg__name--<?php echo esc_attr( $pg['font'] ); ?>" data-yf-dg-dock-name><?php echo esc_html( $pg['name'] ); ?></b>
					<span data-yf-dg-dock-scope><?php echo esc_html( $scope_text[ $scope ][0] ?? '' ); ?></span>
				</span>
				<button type="button" class="yf-dg__dock-go" data-yf-dg-dock-go <?php disabled( ! $pg['scopes'] ); ?>>
					<span data-yf-dg-dock-btn><?php /* translators: %s: template name, e.g. Ruban. */ echo esc_html( sprintf( __( 'Import %s', 'yalla-flora' ), $pg['label'] ) ); ?></span>
					<?php yf_ui_e_icon( 'arrow-right', 16, 'yf-dg__go-arrow' ); ?>
				</button>
			</div>

			<aside class="yf-dg__side">
				<section class="yf-dg__panel" data-yf-dg-panel aria-labelledby="yf-dg-panel-t">
					<div class="yf-dg__band">
						<span class="yf-dg__band-k" data-yf-dg-band-k><?php esc_html_e( 'Import', 'yalla-flora' ); ?></span>
						<h2 class="yf-dg__band-t" id="yf-dg-panel-t">
							<span class="screen-reader-text" data-yf-dg-title><?php /* translators: %s: template name, e.g. Ruban. */ echo esc_html( sprintf( __( 'Import the %s demo', 'yalla-flora' ), $pg['label'] ) ); ?></span>
							<span class="yf-dg__band-name yf-dg__name--<?php echo esc_attr( $pg['font'] ); ?>" data-yf-dg-name aria-hidden="true"><?php echo esc_html( $pg['name'] ); ?></span>
						</h2>
					</div>

					<div class="yf-dg__form" data-yf-dg-form>
						<?php if ( $no_wc ) : ?>
							<div class="yl-alert w"><?php yf_ui_e_icon( 'shopping-bag', 17 ); ?><span><?php esc_html_e( 'WooCommerce is not active: only pages, menus and settings can be imported.', 'yalla-flora' ); ?></span></div>
						<?php endif; ?>
						<fieldset class="yf-dg__scopes">
							<legend><?php esc_html_e( 'What to import', 'yalla-flora' ); ?></legend>
							<?php
							foreach ( $scope_text as $s => $txt ) :
								$off = ! isset( $pg['scopes'][ $s ] ) || ( $no_wc && 'shop' === $s );
								?>
								<label class="yf-dg__scope" data-scope="<?php echo esc_attr( $s ); ?>">
									<input type="radio" name="yf_demo_scope" value="<?php echo esc_attr( $s ); ?>" <?php checked( $s, $scope ); ?> <?php disabled( $off ); ?>>
									<span class="yf-dg__scope-ic"><?php yf_ui_e_icon( $txt[2], 18 ); ?></span>
									<span class="yf-dg__scope-t"><b><?php echo esc_html( $txt[0] ); ?></b><span><?php echo esc_html( $txt[1] ); ?></span></span>
									<span class="yf-dg__scope-dot" aria-hidden="true"></span>
								</label>
							<?php endforeach; ?>
						</fieldset>

						<div class="yf-dg__facts" data-yf-dg-facts>
							<?php yf_demo_admin_facts( $pg['scopes'][ $scope ]['facts'] ?? array() ); ?>
						</div>

						<button type="button" class="yf-dg__go" data-yf-demo-start <?php disabled( ! $pg['scopes'] ); ?>>
							<span class="yf-dg__go-ic"><?php yf_ui_e_icon( 'download', 18 ); ?></span>
							<span class="yf-dg__go-t" data-yf-dg-btn><?php /* translators: %s: template name, e.g. Ruban. */ echo esc_html( sprintf( __( 'Import %s', 'yalla-flora' ), $pg['label'] ) ); ?></span>
							<?php yf_ui_e_icon( 'arrow-right', 18, 'yf-dg__go-arrow' ); ?>
						</button>
						<p class="yf-dg__note"><?php esc_html_e( 'Running it again updates what the demo made (matched by address) instead of adding copies. Your own products and pages with the same address are left alone.', 'yalla-flora' ); ?></p>
						<noscript><p class="yl-alert w"><?php esc_html_e( 'The import runs in small steps in your browser: please turn JavaScript on.', 'yalla-flora' ); ?></p></noscript>
					</div>

					<div class="yf-dg__run" data-yf-demo-progress hidden>
						<p class="yf-dg__run-k" data-yf-dg-run-k></p>
						<div class="yf-dg__pct" aria-hidden="true"><b data-yf-dg-pct>0</b><span>%</span></div>
						<div class="yf-demo__bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-labelledby="yf-demo-now" data-yf-demo-bar><span></span></div>
						<p class="yf-demo__now" id="yf-demo-now" aria-live="polite" data-yf-demo-now></p>
						<ol class="yf-dg__steps" data-yf-demo-steps></ol>
						<ul class="yf-demo__notes" data-yf-demo-notes aria-live="polite"></ul>
						<div class="yf-dg__run-end" data-yf-dg-end hidden>
							<a class="yl-btn pri" href="<?php echo esc_url( home_url( '/' ) ); ?>" target="_blank" rel="noopener"><?php yf_ui_e_icon( 'external-link', 15 ); ?><?php esc_html_e( 'View the site', 'yalla-flora' ); ?></a>
							<button type="button" class="yl-btn" data-yf-dg-back><?php yf_ui_e_icon( 'arrow-left', 15, 'yf-dg__back-ic' ); ?><?php esc_html_e( 'Back to the templates', 'yalla-flora' ); ?></button>
						</div>
					</div>
				</section>

				<div class="yl-alert w yf-dg__tip">
					<?php yf_ui_e_icon( 'info', 17 ); ?>
					<span><?php esc_html_e( 'Before you open the shop to clients, fill in your phone, WhatsApp, email, address and legal details in General › Shop details (the policies and the contact page show them and leave out what is empty), and swap the sample client quotes on the home page for real reviews. docs/CONTENT.md lists everything to check.', 'yalla-flora' ); ?></span>
				</div>
			</aside>
		</div>

		<dialog class="yf-dg__dlg" data-yf-dg-dialog aria-labelledby="yf-dg-dlg-t" aria-describedby="yf-dg-dlg-p">
			<form method="dialog" class="yf-dg__dlg-in">
				<span class="yf-dg__dlg-ic is-import" aria-hidden="true"><?php yf_ui_e_icon( 'download', 22 ); ?></span>
				<span class="yf-dg__dlg-ic is-remove" aria-hidden="true"><?php yf_ui_e_icon( 'trash-2', 22 ); ?></span>
				<h2 class="yf-dg__dlg-t" id="yf-dg-dlg-t" data-yf-dg-dlg-t></h2>
				<div class="yf-dg__dlg-p" id="yf-dg-dlg-p" data-yf-dg-dlg-p></div>
				<div class="yf-dg__dlg-act">
					<button type="submit" class="yl-btn" value="no"><?php esc_html_e( 'Cancel', 'yalla-flora' ); ?></button>
					<button type="submit" class="yl-btn pri" value="yes" data-yf-dg-dlg-yes></button>
				</div>
			</form>
		</dialog>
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
