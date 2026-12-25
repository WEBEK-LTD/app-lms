<?php
/**
 * Flora Admin › Campaigns: the emails, the designs, the people, the settings,
 * the results of one email, and the studio where they are made. The screens
 * are drawn in the browser (assets/js/mail-kit.js and admin-campaigns.js; the
 * studio has admin-studio.php); this file gives them their first data and words.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers the screens.
 */
function yf_cmp_admin_views() {
	yf_admin_view(
		'campaigns',
		array(
			'title'  => __( 'Email campaigns', 'yalla-flora' ),
			'icon'   => 'mail-send',
			'group'  => 'marketing',
			'order'  => 27,
			'head'   => false,
			'render' => 'yf_cmp_screen',
			'tabs'   => array(
				'emails'   => array(
					'title' => __( 'Emails', 'yalla-flora' ),
					'icon'  => 'mail',
				),
				'designs'  => array(
					'title' => __( 'Designs', 'yalla-flora' ),
					'icon'  => 'palette',
				),
				'people'   => array(
					'title' => __( 'People', 'yalla-flora' ),
					'icon'  => 'users',
				),
				'settings' => array(
					'title'    => __( 'Settings', 'yalla-flora' ),
					'icon'     => 'sliders-horizontal',
					'sections' => yf_cmp_settings_sections(),
				),
			),
		)
	);
	yf_admin_view(
		'campaign',
		array(
			'title'  => __( 'Results', 'yalla-flora' ),
			'icon'   => 'bar-chart',
			'group'  => 'marketing',
			'menu'   => 'campaigns',
			'head'   => false,
			'render' => 'yf_cmp_screen_results',
		)
	);
	yf_admin_view(
		'studio',
		array(
			'title'  => __( 'Email studio', 'yalla-flora' ),
			'icon'   => 'brush',
			'group'  => 'marketing',
			'menu'   => 'campaigns',
			'head'   => false,
			'render' => 'yf_cmp_screen_studio',
		)
	);
}
add_action( 'yf_admin_views', 'yf_cmp_admin_views' );

/**
 * The settings of the module.
 *
 * @return array
 */
function yf_cmp_settings_sections() {
	return array(
		array(
			'title'  => __( 'Pace', 'yalla-flora' ),
			'desc'   => __( 'A big list leaves little by little, so that mail servers welcome it.', 'yalla-flora' ),
			'fields' => array(
				array(
					'key'   => 'cmp.per_hour',
					'type'  => 'number',
					'label' => __( 'Emails an hour', 'yalla-flora' ),
					'desc'  => __( 'Ask your mail provider how many it accepts. 200 suits most hosting; a sending service takes thousands. 0 means no limit.', 'yalla-flora' ),
					'min'   => 0,
					'max'   => 100000,
					'step'  => 1,
				),
				array(
					'key'    => 'cmp.clock',
					'type'   => 'html',
					'label'  => __( 'The site’s clock', 'yalla-flora' ),
					'wide'   => true,
					'render' => 'yf_cmp_settings_clock',
				),
			),
		),
		array(
			'title'  => __( 'Results', 'yalla-flora' ),
			'fields' => array(
				array( 'key' => 'cmp.opens', 'type' => 'toggle', 'label' => __( 'Count opens', 'yalla-flora' ), 'desc' => __( 'With a tiny invisible picture at the end of each email.', 'yalla-flora' ) ),
				array( 'key' => 'cmp.clicks', 'type' => 'toggle', 'label' => __( 'Count clicks', 'yalla-flora' ), 'desc' => __( 'Links pass through your own site first, so you see which ones people follow.', 'yalla-flora' ) ),
			),
		),
		array(
			'title'  => __( 'In every email', 'yalla-flora' ),
			'fields' => array(
				array( 'key' => 'cmp.fonts', 'type' => 'toggle', 'label' => __( 'Your own fonts', 'yalla-flora' ), 'desc' => __( 'Apple Mail and Samsung Mail show them. Gmail and Outlook show the closest letters they have.', 'yalla-flora' ) ),
				array( 'key' => 'cmp.why', 'type' => 'i18n_area', 'label' => __( 'Why they receive it', 'yalla-flora' ), 'desc' => __( 'Under every email, above the unsubscribe link. {site_name} becomes the name of your shop.', 'yalla-flora' ), 'rows' => 3 ),
			),
		),
	);
}

/**
 * Whether scheduled emails can leave by themselves.
 */
function yf_cmp_settings_clock() {
	$seen = (int) yf_data( 'cmp_seen', 0 );
	$next = (int) wp_next_scheduled( 'yf_mail_hourly' );
	$late = $next && $next < time() - 2 * HOUR_IN_SECONDS;
	$url  = site_url( 'wp-cron.php?doing_wp_cron' );
	echo '<div class="yc-clock">';
	if ( $late ) {
		echo '<p class="yl-alert w">';
		yf_ui_e_icon( 'triangle-alert', 17 );
		echo '<span>' . esc_html__( 'It has not run for more than two hours, so scheduled emails wait until someone opens this page.', 'yalla-flora' ) . '</span></p>';
	} else {
		echo '<p class="yl-alert ok">';
		yf_ui_e_icon( 'circle-check', 17 );
		/* translators: %s: time, such as "5 minutes" */
		echo '<span>' . esc_html( $seen ? sprintf( __( 'It works. Emails last left %s ago.', 'yalla-flora' ), human_time_diff( $seen, time() ) ) : __( 'It works. Scheduled emails leave by themselves.', 'yalla-flora' ) ) . '</span></p>';
	}
	echo '<p class="yl-mut">' . esc_html__( 'WordPress only looks at its clock when someone visits the shop. For emails that leave to the minute, add this line to the cron jobs of your hosting:', 'yalla-flora' ) . '</p>';
	echo '<code dir="ltr">*/2 * * * * curl -s ' . esc_html( $url ) . ' &gt;/dev/null 2&gt;&amp;1</code></div>';
}

/**
 * The results of an email that has not left yet are its design, and the design
 * of one that has left is its results.
 */
function yf_cmp_to_studio() {
	list( $view ) = yf_admin_current();
	if ( ! in_array( $view, array( 'campaign', 'studio' ), true ) || ! current_user_can( 'manage_options' ) ) {
		return;
	}
	if ( 'studio' === $view ) {
		$it = yf_cmp_studio_item();
		if ( $it && ! empty( $it['started_at'] ) ) {
			wp_safe_redirect( yf_admin_url( 'campaign', array( 'id' => $it['id'] ) ) );
			exit;
		}
		return;
	}
	$id = isset( $_GET['id'] ) ? absint( $_GET['id'] ) : 0; // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read only.
	$c  = $id ? yf_cmp_get( $id, true ) : null;
	if ( ! $c || ! $c['started_at'] ) {
		wp_safe_redirect( $c ? yf_admin_url( 'studio', array( 'id' => $id ) ) : yf_admin_url( 'campaigns' ) );
		exit;
	}
}
add_action( 'load-toplevel_page_' . YF_ADMIN_PAGE, 'yf_cmp_to_studio' );

/* ------------------------------------------------------------- the screens */

/**
 * The four tabs.
 *
 * @param string $tab Tab.
 */
function yf_cmp_screen( $tab ) {
	$def = yf_admin_view( 'campaigns' );
	?>
	<header class="yc-head">
		<div>
			<div class="yl-mut"><?php echo esc_html( yf_admin_groups()['marketing'] ); ?></div>
			<h1 class="yl-h1"><?php echo esc_html( $def['title'] ); ?></h1>
		</div>
		<?php if ( 'designs' !== $tab ) : ?>
			<a class="yl-btn brand lg" href="<?php echo esc_url( yf_admin_url( 'campaigns', array( 'tab' => 'designs' ) ) ); ?>"><?php yf_ui_e_icon( 'plus', 18 ); ?><?php esc_html_e( 'New email', 'yalla-flora' ); ?></a>
		<?php endif; ?>
	</header>
	<nav class="yc-tabs" aria-label="<?php esc_attr_e( 'Email campaigns', 'yalla-flora' ); ?>">
		<?php foreach ( $def['tabs'] as $id => $t ) : ?>
			<a href="<?php echo esc_url( yf_admin_url( 'campaigns', array( 'tab' => $id ) ) ); ?>"<?php echo $id === $tab ? ' class="on" aria-current="page"' : ''; ?>><?php yf_ui_e_icon( $t['icon'], 17 ); ?><?php echo esc_html( $t['title'] ); ?></a>
		<?php endforeach; ?>
	</nav>
	<?php
	if ( 'settings' === $tab ) {
		yf_admin_settings_form( 'campaigns', 'settings', yf_cmp_settings_sections() );
		return;
	}
	echo '<div id="yf-cmp" class="yc">' . yf_cmp_no_script() . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped below.
}

/**
 * The results of an email.
 */
function yf_cmp_screen_results() {
	echo '<div id="yf-cmp" class="yc">' . yf_cmp_no_script() . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped below.
}

/**
 * What stands there when the browser runs no scripts.
 *
 * @return string
 */
function yf_cmp_no_script() {
	return '<noscript><p class="yl-alert w">' . esc_html__( 'This screen needs JavaScript. Switch it on in your browser, then reload the page.', 'yalla-flora' ) . '</p></noscript>';
}

/* ---------------------------------------------------- what the browser gets */

/**
 * Icons by name, as the paths a script draws.
 *
 * @param string[] $names Names of inc/admin/icons-ui.php.
 * @return array<string,string[]>
 */
function yf_cmp_icons( array $names ) {
	$all = require YF_DIR . 'inc/admin/icons-ui.php';
	$out = array();
	foreach ( $names as $n ) {
		if ( isset( $all[ $n ] ) && preg_match_all( '/\sd="([^"]+)"/', $all[ $n ], $m ) ) {
			$out[ $n ] = $m[1];
		}
	}
	return $out;
}

/**
 * The forms a counted word takes in this admin's language (mail-kit.js picks).
 *
 * @param callable $say ( $n ) The text for that number.
 * @return string[]
 */
function yf_cmp_forms( callable $say ) {
	return array_map( $say, 0 === strpos( get_user_locale(), 'ar' ) ? array( 0, 1, 2, 3, 11, 100 ) : array( 1, 2 ) );
}

/**
 * Whose name the previews greet.
 *
 * @return array
 */
function yf_cmp_me() {
	$u   = wp_get_current_user();
	$out = array( 'email' => $u->user_email );
	$one = yf_cmp_person_name( $u->first_name );
	foreach ( array_keys( yf_all_langs() ) as $l ) {
		$out[ $l ] = array(
			'first' => $one,
			'last'  => yf_cmp_person_name( $u->last_name ),
			'hello' => yf_mail_hello( $one, $l ),
		);
	}
	return $out;
}

/**
 * What every screen of the module starts with.
 *
 * @return array
 */
function yf_cmp_kit() {
	$langs = array();
	foreach ( yf_all_langs() as $l => $i ) {
		$langs[ $l ] = array(
			'name' => $i['native'],
			'dir'  => 'rtl' === $i['dir'] ? 'rtl' : 'ltr',
		);
	}
	$csv = add_query_arg(
		array(
			'action'   => 'yf_cmp_export',
			'_wpnonce' => wp_create_nonce( 'yf_cmp_export' ),
		),
		admin_url( 'admin-post.php' )
	);
	return array(
		'ajax'      => admin_url( 'admin-ajax.php' ),
		'nonce'     => wp_create_nonce( 'yf_cmp' ),
		'locale'    => str_replace( '_', '-', get_user_locale() ),
		'lang'      => yf_cmp_admin_lang(),
		'langs'     => $langs,
		'shopLangs' => array_keys( yf_langs() ),
		'kit'       => array(
			'looks' => yf_cmp_looks(),
			'fonts' => yf_cmp_fonts(),
		),
		'base'      => yf_cmp_base(),
		'get'       => array(),
		'me'        => yf_cmp_me(),
		'urls'      => array(
			'list'     => yf_admin_url( 'campaigns' ),
			'designs'  => yf_admin_url( 'campaigns', array( 'tab' => 'designs' ) ),
			'people'   => yf_admin_url( 'campaigns', array( 'tab' => 'people' ) ),
			'settings' => yf_admin_url( 'campaigns', array( 'tab' => 'settings' ) ),
			'sending'  => yf_admin_url( 'mail' ),
			'app'      => yf_admin_url( 'app' ),
			'studio'   => yf_admin_url( 'studio' ),
			'csv'      => $csv,
		),
		'words'     => yf_cmp_kit_words(),
		'plurals'   => array(),
		'icons'     => array(),
	);
}

/**
 * Everything some designs show, found while drawing them once here, so that
 * their previews need not ask for it. Pictures not drawn yet are asked for.
 *
 * @param array[] $designs Clean designs.
 * @param string  $only    One language, '' for all of each.
 * @return object
 */
function yf_cmp_known( array $designs, $only = '' ) {
	$was  = yf_cmp_pics_later();
	$data = array();
	yf_cmp_pics_later( true );
	foreach ( $designs as $d ) {
		$langs = '' === $only ? $d['langs'] : array( in_array( $only, $d['langs'], true ) ? $only : $d['langs'][0] );
		foreach ( $langs as $l ) {
			yf_cmp_render( $d, $l, $data );
		}
	}
	yf_cmp_pics_later( $was );
	return (object) array_filter(
		(array) ( $data['get'] ?? array() ),
		function ( $v ) {
			return null !== $v;
		}
	);
}

/**
 * The first data of a tab.
 *
 * @param string $tab emails | designs | people.
 * @return array page, first, designs (to look through for their data).
 */
function yf_cmp_first( $tab ) {
	if ( 'designs' === $tab ) {
		$all = array();
		foreach ( yf_cmp_starters() as $id => $s ) {
			$all[] = array(
				'id'     => $id,
				'name'   => $s['name'],
				'for'    => $s['for'],
				'design' => yf_cmp_starter( $id ),
			);
		}
		$old = array();
		foreach ( yf_cmp_all( array( 'status' => array( 'sent', 'canceled' ), 'limit' => 8 ) ) as $c ) {
			$old[] = array(
				'id'   => $c['id'],
				'name' => $c['name'],
				'when' => $c['finished_at'] ? yf_cmp_when( $c['finished_at'] ) : '',
			);
		}
		return array(
			'designs',
			array(
				'starters' => $all,
				'mine'     => yf_cmp_design_names(),
				'emails'   => $old,
			),
			wp_list_pluck( $all, 'design' ),
		);
	}
	if ( 'people' === $tab ) {
		return array( 'people', yf_cmp_contacts( array( 'page' => 1 ) ) + array( 'states' => yf_cmp_contact_states() ), array() );
	}
	$list   = yf_cmp_do_list( array() );
	$hello  = array();
	$garden = array();
	if ( array_sum( $list['counts'] ) ) {
		foreach ( yf_cmp_all( array( 'status' => array( 'sent', 'sending', 'paused', 'canceled' ), 'limit' => 20 ) ) as $c ) {
			if ( $c['sent'] ) {
				$garden[] = yf_cmp_card( $c );
			}
		}
		$garden = array_slice( $garden, 0, 12 );
		usort(
			$garden,
			function ( $a, $b ) {
				return strcmp( $a['at'], $b['at'] );
			}
		);
	} else {
		foreach ( array( 'offer', 'season', 'occasion' ) as $id ) {
			$hello[] = array(
				'id'     => $id,
				'name'   => yf_cmp_starters()[ $id ]['name'],
				'design' => yf_cmp_starter( $id ),
			);
		}
	}
	return array(
		'list',
		array(
			'list'   => $list,
			'garden' => $garden,
			'pulse'  => yf_cmp_pulse(),
			'hello'  => $hello,
			'shop'   => yf_cmp_check_shop(),
		),
		wp_list_pluck( $hello, 'design' ),
	);
}

/**
 * The shop's own designs without what is in them.
 *
 * @return array[] id, name, when.
 */
function yf_cmp_design_names() {
	$out = array();
	foreach ( yf_cmp_designs() as $d ) {
		$out[] = array(
			'id'   => $d['id'],
			'name' => $d['name'],
			/* translators: %s: time, such as "5 minutes" */
			'when' => sprintf( __( 'edited %s ago', 'yalla-flora' ), human_time_diff( strtotime( $d['updated_at'] . ' UTC' ), time() ) ),
		);
	}
	return $out;
}

/**
 * Styles, scripts and first data.
 *
 * @param string $view View.
 * @param string $tab  Tab.
 */
function yf_cmp_admin_assets( $view, $tab ) {
	if ( ! in_array( $view, array( 'campaigns', 'campaign', 'studio' ), true ) || ! current_user_can( 'manage_options' ) ) {
		return;
	}
	wp_enqueue_style( 'yf-mail-kit', yf_asset( 'css/mail-kit.css' ), array( 'yf-admin-flora' ), YF_VERSION );
	if ( 'studio' !== $view ) {
		wp_enqueue_style( 'yf-admin-campaigns', yf_asset( 'css/admin-campaigns.css' ), array( 'yf-mail-kit' ), YF_VERSION );
	}
	if ( 'settings' === $tab ) {
		return;
	}
	wp_enqueue_script( 'yf-mail-render', yf_asset( 'js/mail-render.js' ), array(), YF_VERSION, true );
	wp_enqueue_script( 'yf-mail-kit', yf_asset( 'js/mail-kit.js' ), array( 'yf-admin', 'yf-mail-render' ), YF_VERSION, true );
	wp_register_script( 'yf-mail-import', yf_asset( 'js/mail-import.js' ), array( 'yf-mail-kit' ), YF_VERSION, true );
	if ( 'studio' === $view ) {
		$data = yf_cmp_studio_data();
		if ( ! $data ) {
			return;
		}
		wp_enqueue_style( 'yf-mail-editor', yf_asset( 'css/mail-editor.css' ), array( 'yf-mail-kit' ), YF_VERSION );
		wp_enqueue_script( 'yf-mail-rich', yf_asset( 'js/mail-rich.js' ), array(), YF_VERSION, true );
		wp_enqueue_script( 'yf-mail-editor', yf_asset( 'js/mail-editor.js' ), array( 'yf-mail-kit', 'yf-mail-rich' ), YF_VERSION, true );
		wp_enqueue_script( 'yf-mail-panels', yf_asset( 'js/mail-panels.js' ), array( 'yf-mail-editor' ), YF_VERSION, true );
		wp_enqueue_script( 'yf-mail-steps', yf_asset( 'js/mail-steps.js' ), array( 'yf-mail-panels', 'yf-mail-import' ), YF_VERSION, true );
	} else {
		$data = yf_cmp_kit();
		if ( 'campaign' === $view ) {
			$id            = isset( $_GET['id'] ) ? absint( $_GET['id'] ) : 0; // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read only.
			$data['page']  = 'report';
			$data['first'] = yf_cmp_report( $id );
			if ( ! $data['first'] ) {
				return;
			}
		} else {
			list( $data['page'], $data['first'], $designs ) = yf_cmp_first( $tab );
			$data['get']                                    = yf_cmp_known( $designs, $data['lang'] );
		}
		$data['words']   += yf_cmp_screen_words() + yf_cmp_import_words();
		$data['plurals'] += yf_cmp_screen_plurals() + yf_cmp_import_plurals();
		$data['icons']    = yf_cmp_icons( array( 'x', 'search', 'check', 'triangle-alert', 'circle-check', 'info', 'arrow-left', 'arrow-right', 'bar-chart', 'bookmark', 'clipboard-list', 'click', 'clock', 'copy', 'download', 'ellipsis', 'file-up', 'folder', 'folder-plus', 'laptop', 'leave', 'list', 'mail', 'mail-open', 'mail-send', 'palette', 'pause', 'pencil', 'play', 'plus', 'refresh-cw', 'repeat-event', 'send-later', 'shopping-bag', 'smartphone', 'trash-2', 'type', 'user-plus', 'users' ) );
		wp_enqueue_script( 'yf-admin-campaigns', yf_asset( 'js/admin-campaigns.js' ), array( 'yf-mail-import' ), YF_VERSION, true );
	}
	wp_add_inline_script( 'yf-mail-kit', 'window.yfCmp=' . wp_json_encode( $data, JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_SLASHES ) . ';', 'before' );
}
add_action( 'yf_admin_assets', 'yf_cmp_admin_assets', 10, 2 );

/* --------------------------------------------------------------- the words */

/**
 * Words of the tools every screen shares (mail-kit.js).
 *
 * @return array<string,string>
 */
function yf_cmp_kit_words() {
	return array(
		'cancel'         => __( 'Cancel', 'yalla-flora' ),
		'choose_picture' => __( 'Choose a picture', 'yalla-flora' ),
		'close'          => __( 'Close', 'yalla-flora' ),
		'failed'         => __( 'Something went wrong. Please try again.', 'yalla-flora' ),
		/* translators: %s: number */
		'max_n'          => __( 'You can choose up to %s.', 'yalla-flora' ),
		'none'           => __( 'Nothing found', 'yalla-flora' ),
		'offline'        => __( 'No connection. Check your internet, then try again.', 'yalla-flora' ),
		'open'           => __( 'Open', 'yalla-flora' ),
		'order_hint'     => __( 'They appear in the order you choose them.', 'yalla-flora' ),
		'preview'        => __( 'Preview', 'yalla-flora' ),
		'save'           => __( 'Save', 'yalla-flora' ),
		'search'         => __( 'Search', 'yalla-flora' ),
		'use'            => __( 'Use', 'yalla-flora' ),
		/* translators: %s: number of things chosen */
		'use_n'          => __( 'Use these %s', 'yalla-flora' ),
	);
}

/**
 * Words of the window that adds people from a file (mail-import.js).
 *
 * @return array<string,string>
 */
function yf_cmp_import_words() {
	return array(
		'language'        => __( 'Language', 'yalla-flora' ),
		'done'            => __( 'Done', 'yalla-flora' ),
		'next'            => __( 'Next', 'yalla-flora' ),
		'back'            => __( 'Back', 'yalla-flora' ),
		'import_title'    => __( 'Add people from a file', 'yalla-flora' ),
		'import_paste'    => __( 'Paste addresses', 'yalla-flora' ),
		'imp_1'           => __( 'The file', 'yalla-flora' ),
		'imp_2'           => __( 'Its columns', 'yalla-flora' ),
		'imp_3'           => __( 'Where they go', 'yalla-flora' ),
		/* translators: 1: step, 2: steps in all */
		'step_n'          => __( 'Step %1$s of %2$s', 'yalla-flora' ),
		'drop_here'       => __( 'Drop the file here, or click to choose it', 'yalla-flora' ),
		'drop_kinds'      => __( 'Excel (.xlsx), CSV, text, or contacts (.vcf)', 'yalla-flora' ),
		'or_paste'        => __( 'or paste them', 'yalla-flora' ),
		'pasted'          => __( 'Pasted list', 'yalla-flora' ),
		/* translators: %s: number of rows */
		'rows_over'       => __( 'more than %s rows: the first 50,000 are read', 'yalla-flora' ),
		'cols_text'       => __( 'Say what each column holds. The rest is left out.', 'yalla-flora' ),
		/* translators: %s: column number */
		'col_holds'       => __( 'What column %s holds', 'yalla-flora' ),
		'col_skip'        => __( 'Leave out', 'yalla-flora' ),
		'col_name'        => __( 'Whole name', 'yalla-flora' ),
		'col_status'      => __( 'Subscribed or not', 'yalla-flora' ),
		'has_head'        => __( 'The first row names the columns', 'yalla-flora' ),
		'which_list'      => __( 'Put them on a list', 'yalla-flora' ),
		'no_list'         => __( 'No list', 'yalla-flora' ),
		'which_lang'      => __( 'Their language', 'yalla-flora' ),
		'which_lang_text' => __( 'For those whose language the file does not say. Each person receives your emails in their own language.', 'yalla-flora' ),
		'agree'           => __( 'These people agreed to receive emails from my shop', 'yalla-flora' ),
		'agree_text'      => __( 'They bought from you, or asked for news. Writing to bought lists ruins a shop’s reputation with mail servers, and the law forbids it in many countries.', 'yalla-flora' ),
		'add_them'        => __( 'Add them', 'yalla-flora' ),
		/* translators: 1: how many added, 2: how many in all */
		'adding'          => __( 'Adding %1$s of %2$s', 'yalla-flora' ),
		'try_again'       => __( 'Try again', 'yalla-flora' ),
		'new_list'        => __( 'New list', 'yalla-flora' ),
		'new_list_text'   => __( 'Someone can be on several lists.', 'yalla-flora' ),
		'list_hint'       => __( 'Hotels and restaurants', 'yalla-flora' ),
		'email'           => __( 'Email', 'yalla-flora' ),
		'first_name'      => __( 'First name', 'yalla-flora' ),
		'last_name'       => __( 'Last name', 'yalla-flora' ),
	);
}

/**
 * Counted words of the same window.
 *
 * @return array<string,string[]>
 */
function yf_cmp_import_plurals() {
	return array(
		'rows_in'     => yf_cmp_forms(
			function ( $n ) {
				/* translators: %s: number */
				return _n( '%s row', '%s rows', $n, 'yalla-flora' );
			}
		),
		'imp_added'   => yf_cmp_forms(
			function ( $n ) {
				/* translators: %s: number of people */
				return _n( '%s new person added', '%s new people added', $n, 'yalla-flora' );
			}
		),
		'imp_updated' => yf_cmp_forms(
			function ( $n ) {
				/* translators: %s: number of people */
				return _n( '%s was already in your contacts', '%s were already in your contacts', $n, 'yalla-flora' );
			}
		),
		'imp_twice'   => yf_cmp_forms(
			function ( $n ) {
				/* translators: %s: number of addresses */
				return _n( '%s address was there twice', '%s addresses were there twice', $n, 'yalla-flora' );
			}
		),
		'imp_left'    => yf_cmp_forms(
			function ( $n ) {
				/* translators: %s: number of people */
				return _n( '%s has unsubscribed before and stays out', '%s have unsubscribed before and stay out', $n, 'yalla-flora' );
			}
		),
		'imp_bad'     => yf_cmp_forms(
			function ( $n ) {
				/* translators: %s: number of rows */
				return _n( '%s row had no complete address', '%s rows had no complete address', $n, 'yalla-flora' );
			}
		),
	);
}

/**
 * Words of the list, the gallery, the people and the results.
 *
 * @return array<string,string>
 */
function yf_cmp_screen_words() {
	return array(
		'screen'             => __( 'Screen', 'yalla-flora' ),
		'computer'           => __( 'Computer', 'yalla-flora' ),
		'phone'              => __( 'Phone', 'yalla-flora' ),
		'more'               => __( 'More', 'yalla-flora' ),
		/* translators: %s: name */
		'more_for'           => __( 'More for “%s”', 'yalla-flora' ),
		/* translators: %s: name */
		'open_x'             => __( 'Open “%s”', 'yalla-flora' ),
		/* translators: %s: name */
		'look_at'            => __( 'Look at “%s”', 'yalla-flora' ),
		'edit'               => __( 'Edit', 'yalla-flora' ),
		'continue'           => __( 'Continue', 'yalla-flora' ),
		'results'            => __( 'Results', 'yalla-flora' ),
		'pause'              => __( 'Pause', 'yalla-flora' ),
		'resume'             => __( 'Carry on', 'yalla-flora' ),
		'stop'               => __( 'Stop', 'yalla-flora' ),
		'rename'             => __( 'Rename', 'yalla-flora' ),
		'duplicate'          => __( 'Duplicate', 'yalla-flora' ),
		'delete'             => __( 'Delete', 'yalla-flora' ),
		'saved'              => __( 'Saved.', 'yalla-flora' ),
		'copied'             => __( 'Copied. The copy is a draft.', 'yalla-flora' ),
		'unschedule'         => __( 'Back to draft, to change it', 'yalla-flora' ),
		/* translators: %s: how many people */
		'again'              => __( 'Send to the %s who did not open it', 'yalla-flora' ),
		'keep_design'        => __( 'Keep as one of my designs', 'yalla-flora' ),
		'kept_design'        => __( 'Kept in your designs.', 'yalla-flora' ),
		/* translators: %s: name of the email */
		'delete_email'       => __( 'Delete “%s”?', 'yalla-flora' ),
		'delete_draft'       => __( 'This draft goes away for good.', 'yalla-flora' ),
		'delete_sent'        => __( 'Its results go away too. The people who received it keep the email, but its links will only open your home page.', 'yalla-flora' ),
		'stop_title'         => __( 'Stop this email?', 'yalla-flora' ),
		/* translators: 1: how many received it, 2: how many are left */
		'stop_text'          => __( '%1$s people already have it. The other %2$s will not receive it, and it cannot be started again.', 'yalla-flora' ),
		/* translators: 1: how many have it, 2: how many were meant to */
		'stopped_at'         => __( 'stopped at %1$s of %2$s', 'yalla-flora' ),
		/* translators: 1: name of the email, 2: how many people */
		'sent_all'           => __( '“%1$s” has reached %2$s people.', 'yalla-flora' ),
		'every_week'         => __( 'Every week', 'yalla-flora' ),
		'every_month'        => __( 'Every month', 'yalla-flora' ),
		'every_year'         => __( 'Every year', 'yalla-flora' ),
		'any_minute'         => __( 'any minute now', 'yalla-flora' ),
		/* translators: %s: how many in all */
		'of_n'               => __( 'of %s', 'yalla-flora' ),
		'nobody_yet'         => __( 'Nobody chosen yet', 'yalla-flora' ),
		'delivered'          => __( 'Delivered', 'yalla-flora' ),
		'opened'             => __( 'Opened', 'yalla-flora' ),
		'unopened'           => __( 'Not opened', 'yalla-flora' ),
		'clicked'            => __( 'Clicked', 'yalla-flora' ),
		'opened_short'       => _x( 'Opened', 'a short label', 'yalla-flora' ),
		'clicked_short'      => _x( 'Clicked', 'a short label', 'yalla-flora' ),
		'delivered_one'      => _x( 'Delivered', 'one person', 'yalla-flora' ),
		'opened_one'         => _x( 'Opened', 'one person', 'yalla-flora' ),
		'clicked_one'        => _x( 'Clicked', 'one person', 'yalla-flora' ),
		'left_one'           => _x( 'Unsubscribed', 'one person', 'yalla-flora' ),
		'all'                => __( 'All', 'yalla-flora' ),
		'going'              => __( 'On their way', 'yalla-flora' ),
		'drafts'             => __( 'Drafts', 'yalla-flora' ),
		'sent_ones'          => _x( 'Sent', 'emails', 'yalla-flora' ),
		'show'               => __( 'Show', 'yalla-flora' ),
		'show_more'          => __( 'Show more', 'yalla-flora' ),
		'search_emails'      => __( 'Search emails', 'yalla-flora' ),
		/* translators: %s: what was searched */
		'none_found'         => __( 'Nothing matches “%s”.', 'yalla-flora' ),
		'none_here'          => __( 'Nothing here yet.', 'yalla-flora' ),
		'fix'                => __( 'Fix it', 'yalla-flora' ),
		'hello_title'        => __( 'Your first email is five minutes away', 'yalla-flora' ),
		'hello_text'         => __( 'Choose a design, put your words in it, say who receives it and when. The flowers, the prices and the languages come from your shop.', 'yalla-flora' ),
		'choose_design'      => __( 'Choose a design', 'yalla-flora' ),
		'start_empty'        => __( 'Start from an empty page', 'yalla-flora' ),
		'start_empty_text'   => __( 'Build it block by block', 'yalla-flora' ),
		'add_people_first'   => __( 'Add your customers’ addresses from a file', 'yalla-flora' ),
		'last_30'            => __( 'Last 30 days', 'yalla-flora' ),
		'garden'             => __( 'Your garden', 'yalla-flora' ),
		'garden_how'         => __( 'Each flower is an email. The more people open it, the taller it grows; the more it reaches, the wider it blooms.', 'yalla-flora' ),
		/* translators: 1: name of the email, 2: percentage who opened it, 3: how many people */
		'flower'             => __( '%1$s: opened by %2$s of %3$s people', 'yalla-flora' ),
		'all_emails'         => __( 'All emails', 'yalla-flora' ),
		'leaving'            => __( 'On its way, a few at a time.', 'yalla-flora' ),
		'paused_text'        => __( 'Paused. Nobody else receives it until you carry on.', 'yalla-flora' ),
		'keep_open'          => __( 'It goes faster while this page is open. You can close it: the rest leaves by itself.', 'yalla-flora' ),
		'no_failed'          => __( 'none came back', 'yalla-flora' ),
		'orders_from'        => __( 'Orders', 'yalla-flora' ),
		'no_orders'          => __( 'none yet from this email', 'yalla-flora' ),
		'left'               => _x( 'Unsubscribed', 'several people', 'yalla-flora' ),
		'nobody_left'        => __( 'nobody left', 'yalla-flora' ),
		'why_failed'         => __( 'Why some did not arrive', 'yalla-flora' ),
		'no_reason'          => __( 'The mail server gave no reason.', 'yalla-flora' ),
		'estimate'           => __( 'Opens are an estimate: some mailboxes, such as Apple Mail, open every email by themselves, and others hide its pictures. Clicks and orders are exact. An order counts when it follows a click on this email within seven days.', 'yalla-flora' ),
		'when_opened'        => __( 'When they opened it', 'yalla-flora' ),
		'no_opens_yet'       => __( 'Nobody has opened it yet. They show here as they do.', 'yalla-flora' ),
		'as_table'           => __( 'As a table', 'yalla-flora' ),
		'as_chart'           => __( 'As a chart', 'yalla-flora' ),
		/* translators: 1: percentage, 2: how many clicks */
		'share'              => __( '%1$s of the clicks (%2$s)', 'yalla-flora' ),
		/* translators: 1: time, 2: "Opened", 3: number */
		'chart_says'         => __( 'The busiest moment was %1$s. %2$s: %3$s. Use the arrow keys to read each step.', 'yalla-flora' ),
		'by_language'        => __( 'By language', 'yalla-flora' ),
		'where_clicked'      => __( 'Where they clicked', 'yalla-flora' ),
		'the_email'          => __( 'The email', 'yalla-flora' ),
		'home'               => __( 'Home', 'yalla-flora' ),
		'who_got'            => __( 'Who received it', 'yalla-flora' ),
		'csv'                => __( 'Download (CSV)', 'yalla-flora' ),
		'failed_one'         => _x( 'Did not arrive', 'one person', 'yalla-flora' ),
		'failed_ones'        => __( 'Did not arrive', 'yalla-flora' ),
		'waiting'            => __( 'Waiting', 'yalla-flora' ),
		'person'             => __( 'Person', 'yalla-flora' ),
		'state'              => __( 'State', 'yalla-flora' ),
		'opens'              => _x( 'Opens', 'how many times', 'yalla-flora' ),
		'clicks_n'           => __( 'Clicks', 'yalla-flora' ),
		'when'               => __( 'When', 'yalla-flora' ),
		'search_people'      => __( 'Search a name or an address', 'yalla-flora' ),
		'nobody_here'        => __( 'Nobody here.', 'yalla-flora' ),
		/* translators: 1: first row, 2: last row, 3: rows in all */
		'rows'               => __( '%1$s–%2$s of %3$s', 'yalla-flora' ),
		'prev'               => __( 'Previous', 'yalla-flora' ),
		'look'               => __( 'Look', 'yalla-flora' ),
		'own_look'           => __( 'Each in its own', 'yalla-flora' ),
		'use_design'         => __( 'Use this design', 'yalla-flora' ),
		'use_hint'           => __( 'It opens in the studio as a draft. Every word, picture and colour can change.', 'yalla-flora' ),
		'mine'               => __( 'My designs', 'yalla-flora' ),
		'mine_none'          => __( 'Designs you keep from the studio wait here, ready for the next email.', 'yalla-flora' ),
		'my_design'          => __( 'My design', 'yalla-flora' ),
		'new_design'         => __( 'New design', 'yalla-flora' ),
		'earlier'            => __( 'From an earlier email', 'yalla-flora' ),
		/* translators: %s: name of the design */
		'delete_design'      => __( 'Delete the design “%s”?', 'yalla-flora' ),
		'delete_design_text' => __( 'Emails already made from it stay as they are.', 'yalla-flora' ),
		'import_text'        => __( 'Excel, CSV, a phone’s contacts, or a list you paste. Drop the file here.', 'yalla-flora' ),
		'import_file'        => __( 'Choose a file', 'yalla-flora' ),
		'everyone'           => __( 'Everyone', 'yalla-flora' ),
		'lists'              => __( 'Lists', 'yalla-flora' ),
		'lists_text'         => __( 'Group people the way you write to them: hotels, weddings, companies.', 'yalla-flora' ),
		/* translators: %s: name of the list */
		'delete_list'        => __( 'Delete the list “%s”?', 'yalla-flora' ),
		'delete_list_text'   => __( 'The people on it stay in your contacts.', 'yalla-flora' ),
		'chosen_label'       => __( 'With those selected', 'yalla-flora' ),
		'add_to_list'        => __( 'Put on a list', 'yalla-flora' ),
		'off_list'           => __( 'Take off this list', 'yalla-flora' ),
		/* translators: %s: name of the list */
		'put_on'             => __( 'Now on “%s”.', 'yalla-flora' ),
		'leave_text'         => __( 'They receive no more campaigns. Only they can come back, through the sign-up form or the link in an email they received.', 'yalla-flora' ),
		'leave_yes'          => __( 'Unsubscribe', 'yalla-flora' ),
		'delete_people_text' => __( 'They leave your contacts and every list. Someone who has an account or an order stays in your members and customers.', 'yalla-flora' ),
		'add_person'         => __( 'Add a person', 'yalla-flora' ),
		'edit_person'        => _x( 'Contact', 'a person', 'yalla-flora' ),
		'by_hand'            => __( 'Add only people who agreed to receive your emails.', 'yalla-flora' ),
		/* translators: %s: how the person agreed */
		'agreed_how'         => __( 'How they agreed: %s', 'yalla-flora' ),
		/* translators: %s: email address */
		'select_x'           => __( 'Select %s', 'yalla-flora' ),
		'select_all'         => __( 'Select all on this page', 'yalla-flora' ),
		'nobody_yet_text'    => __( 'Nobody yet. People who sign up on the shop arrive here by themselves; add the ones you already know from a file.', 'yalla-flora' ),
		'from'               => __( 'Came from', 'yalla-flora' ),
		'from_any'           => __( 'From anywhere', 'yalla-flora' ),
		'from_form'          => __( 'Sign-up form', 'yalla-flora' ),
		'from_popup'         => __( 'Popup', 'yalla-flora' ),
		'from_file'          => __( 'From a file', 'yalla-flora' ),
		'from_hand'          => __( 'Added by hand', 'yalla-flora' ),
	);
}

/**
 * Counted words of the same screens.
 *
 * @return array<string,string[]>
 */
function yf_cmp_screen_plurals() {
	return array(
		'people'        => yf_cmp_forms(
			function ( $n ) {
				/* translators: %s: number */
				return _n( '%s person', '%s people', $n, 'yalla-flora' );
			}
		),
		'orders'        => yf_cmp_forms(
			function ( $n ) {
				/* translators: %s: number */
				return _n( '%s order', '%s orders', $n, 'yalla-flora' );
			}
		),
		'clicks'        => yf_cmp_forms(
			function ( $n ) {
				/* translators: %s: number */
				return _n( '%s click', '%s clicks', $n, 'yalla-flora' );
			}
		),
		'failed'        => yf_cmp_forms(
			function ( $n ) {
				/* translators: %s: number */
				return _n( '%s did not arrive', '%s did not arrive', $n, 'yalla-flora' );
			}
		),
		'emails_out'    => yf_cmp_forms(
			function ( $n ) {
				return _n( 'email delivered', 'emails delivered', $n, 'yalla-flora' );
			}
		),
		'chosen'        => yf_cmp_forms(
			function ( $n ) {
				/* translators: %s: number */
				return _n( '%s selected', '%s selected', $n, 'yalla-flora' );
			}
		),
		'leave_title'   => yf_cmp_forms(
			function ( $n ) {
				/* translators: %s: number of people */
				return _n( 'Unsubscribe %s person?', 'Unsubscribe %s people?', $n, 'yalla-flora' );
			}
		),
		'delete_people' => yf_cmp_forms(
			function ( $n ) {
				/* translators: %s: number of people */
				return _n( 'Delete %s contact?', 'Delete %s contacts?', $n, 'yalla-flora' );
			}
		),
	);
}
