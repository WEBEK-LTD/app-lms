<?php
/**
 * Starter templates: Appearance › Yalla Templates.
 *
 * A gallery of complete starting points. Each template is a design (style,
 * colours, fonts, corners, the front page's sections, their order and texts)
 * defined in inc/templates/<slug>.php, plus demo content for its niche that
 * Yalla LMS imports (courses with lessons, exams and an assignment, a learning
 * path, instructors, journal posts, the About and Questions pages, photos).
 *
 * Import runs in steps from the browser: remove the previous template's
 * content (after the admin confirms), apply the design, import the content,
 * finish. "Design only" applies the Customizer settings and front page
 * layout and works without Yalla LMS. The Customizer values a template
 * replaces are kept once, so "Restore my earlier design" puts them back.
 *
 * Preview: full-page screenshots of each template (desktop and phone, English
 * and Arabic, shipped in assets/templates/), and a live preview of the
 * template's design on the site's own content (the front page with the
 * template's settings applied for that request only).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/** Option: the template applied last (slug, lang, mode, at). */
const YALLA_THEME_TPL_OPTION = 'yalla_theme_template';

/** Option: the Customizer values before the first template was applied. */
const YALLA_THEME_TPL_BACKUP = 'yalla_theme_template_backup';

/** User meta: the admin closed the welcome notice. */
const YALLA_THEME_TPL_WELCOME = 'yalla_theme_welcome_closed';

/** Admin page slug. */
const YALLA_THEME_TPL_PAGE = 'yalla-templates';

/**
 * The templates, in gallery order: slug => definition.
 *
 * @return array<string,array>
 */
function yalla_theme_tpl_all() {
	static $all = null;
	if ( null === $all ) {
		$all = array();
		foreach ( array( 'design', 'code', 'business', 'languages', 'photo', 'exams', 'fluent', 'yalla-academy' ) as $slug ) {
			$def = require YALLA_THEME_DIR . 'inc/templates/' . $slug . '.php';
			if ( is_array( $def ) ) {
				$all[ $slug ] = $def;
			}
		}
		/**
		 * Starter templates in the gallery. A child theme or plugin can add
		 * its own with the same keys (name, niche, description, content,
		 * design, sections, copy).
		 *
		 * @param array<string,array> $all Templates by slug.
		 */
		$all = (array) apply_filters( 'yalla_theme_templates', $all );
	}
	return $all;
}

/**
 * One template, or null.
 *
 * @param string $slug Slug.
 * @return array|null
 */
function yalla_theme_tpl( $slug ) {
	$all = yalla_theme_tpl_all();
	return isset( $all[ $slug ] ) ? $all[ $slug ] : null;
}

/**
 * Is Yalla LMS running with its demo importer?
 *
 * @return bool
 */
function yalla_theme_tpl_lms() {
	return class_exists( '\YallaLMS\Demo\Demo' ) && post_type_exists( 'yl_course' );
}

/**
 * Does Yalla LMS have demo content for this template?
 *
 * @param array $tpl Template.
 * @return bool
 */
function yalla_theme_tpl_has_content( array $tpl ) {
	return yalla_theme_tpl_lms() && ! empty( $tpl['content'] ) && in_array( $tpl['content'], \YallaLMS\Demo\Demo::templates(), true );
}

/**
 * Where a template's photos come from: included with Yalla LMS (the default
 * template), or downloaded from Yallapp during the import (the others), with
 * the download size.
 *
 * @param array $tpl Template.
 * @return string '' when the template has no content to import.
 */
function yalla_theme_tpl_photos_text( array $tpl ) {
	if ( ! yalla_theme_tpl_has_content( $tpl ) || ! method_exists( '\YallaLMS\Demo\Photos', 'info' ) ) {
		return '';
	}
	$p = \YallaLMS\Demo\Photos::info( (string) $tpl['content'] );
	if ( $p['bundled'] ) {
		return __( 'Photos are included with Yalla LMS.', 'yalla' );
	}
	if ( $p['present'] ) {
		return __( 'Photos for this template are already on this site.', 'yalla' );
	}
	if ( $p['size'] ) {
		/* translators: %s: download size, such as "2.5 MB" */
		return sprintf( __( 'Photos for this template (%s) are downloaded from Yallapp during import.', 'yalla' ), size_format( $p['size'], 1 ) );
	}
	return '';
}

/**
 * Whether the template content on the site was imported without its photos
 * (the download failed, so drawn covers were used).
 *
 * @return bool
 */
function yalla_theme_tpl_photos_failed() {
	return yalla_theme_tpl_lms() && method_exists( '\YallaLMS\Demo\Demo', 'photos_failed' ) && \YallaLMS\Demo\Demo::photos_failed();
}

/**
 * The theme mods a template controls, as mod => value (null: removed, so the
 * theme default applies).
 *
 * @param array  $tpl  Template.
 * @param string $lang en or ar: the language of the texts.
 * @return array<string,mixed>
 */
function yalla_theme_tpl_mods( array $tpl, $lang ) {
	$lang   = 'ar' === $lang ? 'ar' : 'en';
	$design = isset( $tpl['design'] ) ? (array) $tpl['design'] : array();
	$mods   = array();
	foreach ( array( 'style', 'mode', 'brand', 'panel', 'font_latin', 'font_arabic', 'corners' ) as $k ) {
		$mods[ 'yalla_' . $k ] = isset( $design[ $k ] ) && '' !== $design[ $k ] ? (string) $design[ $k ] : null;
	}
	$shown = isset( $tpl['sections'] ) ? array_values( (array) $tpl['sections'] ) : array();
	$pos   = count( $shown );
	foreach ( array_keys( yalla_theme_home_registry() ) as $key ) {
		$at = array_search( $key, $shown, true );
		if ( false === $at ) {
			$mods[ 'yalla_home_' . $key ]            = false;
			$mods[ 'yalla_home_' . $key . '_order' ] = ++$pos;
		} else {
			$mods[ 'yalla_home_' . $key ]            = true;
			$mods[ 'yalla_home_' . $key . '_order' ] = $at + 1;
		}
	}
	$base = require YALLA_THEME_DIR . 'inc/templates/base.php';
	$copy = array_merge( isset( $base[ $lang ] ) ? $base[ $lang ] : array(), isset( $tpl['copy'][ $lang ] ) ? (array) $tpl['copy'][ $lang ] : array() );
	foreach ( yalla_theme_tpl_copy_keys() as $key ) {
		$mods[ 'yalla_' . $key ] = array_key_exists( $key, $copy ) ? (string) $copy[ $key ] : null;
	}
	return $mods;
}

/**
 * The text settings a template writes (every front page text, plus the
 * catalogue intro and the About and Contact headlines).
 *
 * @return string[]
 */
function yalla_theme_tpl_copy_keys() {
	return array_merge( array_keys( yalla_theme_copy_defaults() ), array( 'courses_lead', 'about_title', 'contact_title' ) );
}

/**
 * Applies a template's design: Customizer settings and front page layout.
 * The values it replaces are kept the first time, for "Restore".
 *
 * @param string $slug Template.
 * @param string $lang en or ar.
 * @return true|WP_Error
 */
function yalla_theme_tpl_apply( $slug, $lang ) {
	$tpl = yalla_theme_tpl( $slug );
	if ( ! $tpl ) {
		return new WP_Error( 'unknown', __( 'That template does not exist.', 'yalla' ) );
	}
	$mods = yalla_theme_tpl_mods( $tpl, $lang );
	if ( ! is_array( get_option( YALLA_THEME_TPL_BACKUP ) ) ) {
		$now  = get_theme_mods();
		$now  = is_array( $now ) ? $now : array();
		$keep = array();
		foreach ( array_keys( $mods ) as $mod ) {
			$keep[ $mod ] = array_key_exists( $mod, $now ) ? $now[ $mod ] : null;
		}
		update_option(
			YALLA_THEME_TPL_BACKUP,
			array(
				'at'    => time(),
				'theme' => get_stylesheet(),
				'mods'  => $keep,
			),
			false
		);
	}
	foreach ( $mods as $mod => $value ) {
		if ( null === $value ) {
			remove_theme_mod( $mod );
		} else {
			set_theme_mod( $mod, $value );
		}
	}
	/**
	 * After a template's design was applied.
	 *
	 * @param string $slug Template.
	 * @param string $lang en or ar.
	 */
	do_action( 'yalla_theme_tpl_applied', $slug, $lang );
	return true;
}

/**
 * Puts back the Customizer values from before the first template.
 *
 * @return bool False when there was nothing to restore.
 */
function yalla_theme_tpl_restore() {
	$b = get_option( YALLA_THEME_TPL_BACKUP );
	if ( ! is_array( $b ) || empty( $b['mods'] ) || ( ! empty( $b['theme'] ) && get_stylesheet() !== $b['theme'] ) ) {
		return false;
	}
	foreach ( (array) $b['mods'] as $mod => $value ) {
		if ( null === $value ) {
			remove_theme_mod( $mod );
		} else {
			set_theme_mod( $mod, $value );
		}
	}
	delete_option( YALLA_THEME_TPL_BACKUP );
	$cur = get_option( YALLA_THEME_TPL_OPTION );
	if ( is_array( $cur ) ) {
		$cur['design_restored'] = time();
		update_option( YALLA_THEME_TPL_OPTION, $cur, false );
	}
	/**
	 * After "Restore my earlier design".
	 */
	do_action( 'yalla_theme_tpl_restored' );
	return true;
}

/**
 * The template whose content is on the site, from Yalla LMS's record ('' for none).
 *
 * @return string
 */
function yalla_theme_tpl_content_on_site() {
	return yalla_theme_tpl_lms() ? (string) \YallaLMS\Demo\Demo::current_template() : '';
}

/**
 * A template image URL, or '' when the file is not shipped.
 *
 * @param string $slug Template.
 * @param string $kind card, desktop-en, desktop-ar, mobile-en or mobile-ar.
 * @param string $ext  jpg or webp.
 * @return string
 */
function yalla_theme_tpl_image( $slug, $kind, $ext = 'webp' ) {
	$file = 'assets/templates/' . sanitize_key( $slug ) . ( 'card' === $kind ? '' : '-' . $kind ) . '.' . ( 'jpg' === $ext ? 'jpg' : 'webp' );
	return is_readable( YALLA_THEME_DIR . $file ) ? YALLA_THEME_URI . $file : '';
}

/* ---------------------------------------------------------------- live preview */

/**
 * The live preview URL: the front page with a template's design applied for
 * that request only (administrators, with a nonce).
 *
 * @param string $slug Template.
 * @param string $lang en or ar.
 * @return string
 */
function yalla_theme_tpl_preview_url( $slug, $lang ) {
	return add_query_arg(
		array(
			'yalla_tpl'      => $slug,
			'yalla_tpl_lang' => 'ar' === $lang ? 'ar' : 'en',
			'yalla_tpl_n'    => wp_create_nonce( 'yalla_tpl_preview' ),
		),
		home_url( '/' )
	);
}

/** Turns the preview on for a valid request. */
function yalla_theme_tpl_preview_start() {
	// phpcs:disable WordPress.Security.NonceVerification.Recommended -- the nonce is checked right below.
	if ( is_admin() || empty( $_GET['yalla_tpl'] ) || empty( $_GET['yalla_tpl_n'] ) ) {
		return;
	}
	$slug  = sanitize_key( wp_unslash( $_GET['yalla_tpl'] ) );
	$lang  = isset( $_GET['yalla_tpl_lang'] ) && 'ar' === sanitize_key( wp_unslash( $_GET['yalla_tpl_lang'] ) ) ? 'ar' : 'en';
	$nonce = sanitize_text_field( wp_unslash( $_GET['yalla_tpl_n'] ) );
	// phpcs:enable WordPress.Security.NonceVerification.Recommended
	$tpl = yalla_theme_tpl( $slug );
	if ( ! $tpl || ! current_user_can( 'edit_theme_options' ) || ! wp_verify_nonce( $nonce, 'yalla_tpl_preview' ) ) {
		return;
	}
	$mods = yalla_theme_tpl_mods( $tpl, $lang );
	add_filter(
		'option_theme_mods_' . get_stylesheet(),
		function ( $saved ) use ( $mods ) {
			$saved = is_array( $saved ) ? $saved : array();
			foreach ( $mods as $mod => $value ) {
				if ( null === $value ) {
					unset( $saved[ $mod ] );
				} else {
					$saved[ $mod ] = $value;
				}
			}
			return $saved;
		}
	);
	add_filter( 'show_admin_bar', '__return_false' );
	add_filter( 'wp_robots', 'wp_robots_no_robots' );
	// The theme's own words and the text direction follow the content language, as in the screenshots.
	$site_ar = 0 === strpos( get_locale(), 'ar' );
	if ( ( 'ar' === $lang ) !== $site_ar && function_exists( 'switch_to_locale' ) ) {
		switch_to_locale( 'ar' === $lang ? 'ar' : 'en_US' );
	}
}
add_action( 'init', 'yalla_theme_tpl_preview_start', 1 );

/* ---------------------------------------------------------------- admin */

/** Appearance › Yalla Templates. */
function yalla_theme_tpl_menu() {
	$hook = add_theme_page( __( 'Yalla Templates', 'yalla' ), __( 'Yalla Templates', 'yalla' ), 'edit_theme_options', YALLA_THEME_TPL_PAGE, 'yalla_theme_tpl_screen' );
	if ( $hook ) {
		add_action( 'admin_print_scripts-' . $hook, 'yalla_theme_tpl_assets' );
	}
}
add_action( 'admin_menu', 'yalla_theme_tpl_menu', 9 );

/**
 * Should this admin see the welcome notice? Until they close it or apply a template.
 *
 * @return bool
 */
function yalla_theme_tpl_welcome_due() {
	return current_user_can( 'edit_theme_options' ) && ! get_option( YALLA_THEME_TPL_OPTION ) && ! get_user_meta( get_current_user_id(), YALLA_THEME_TPL_WELCOME, true );
}

/** The welcome notice: leads to the gallery. */
function yalla_theme_tpl_welcome() {
	if ( ! yalla_theme_tpl_welcome_due() ) {
		return;
	}
	$screen = get_current_screen();
	if ( $screen && in_array( $screen->id, array( 'appearance_page_' . YALLA_THEME_TPL_PAGE, 'appearance_page_yalla-starter', 'customize' ), true ) ) {
		return;
	}
	$close = wp_nonce_url( admin_url( 'admin-post.php?action=yalla_tpl_welcome' ), 'yalla_tpl_welcome' );
	?>
	<div class="notice notice-info yalla-welcome">
		<p><strong><?php esc_html_e( 'Welcome to Yalla.', 'yalla' ); ?></strong> <?php esc_html_e( 'Start from a ready-made template: pick a design for your kind of academy and import its courses, pages and menus in one go. You can switch templates or remove the sample content later.', 'yalla' ); ?></p>
		<p>
			<a class="button button-primary" href="<?php echo esc_url( admin_url( 'themes.php?page=' . YALLA_THEME_TPL_PAGE ) ); ?>"><?php esc_html_e( 'Browse templates', 'yalla' ); ?></a>
			<a class="button" href="<?php echo esc_url( admin_url( 'themes.php?page=yalla-starter' ) ); ?>"><?php esc_html_e( 'Only create the pages', 'yalla' ); ?></a>
			<a href="<?php echo esc_url( $close ); ?>" style="margin-inline-start:8px"><?php esc_html_e( 'Not now', 'yalla' ); ?></a>
		</p>
	</div>
	<?php
}
add_action( 'admin_notices', 'yalla_theme_tpl_welcome' );

/** Closes the welcome notice for this admin. */
function yalla_theme_tpl_welcome_close() {
	if ( ! current_user_can( 'edit_theme_options' ) ) {
		wp_die( esc_html__( 'You can’t change the site’s design.', 'yalla' ), 403 );
	}
	check_admin_referer( 'yalla_tpl_welcome' );
	update_user_meta( get_current_user_id(), YALLA_THEME_TPL_WELCOME, time() );
	wp_safe_redirect( wp_get_referer() ? wp_get_referer() : admin_url() );
	exit;
}
add_action( 'admin_post_yalla_tpl_welcome', 'yalla_theme_tpl_welcome_close' );

/** A new activation of the theme shows the welcome notice again. */
function yalla_theme_tpl_activated() {
	delete_metadata( 'user', 0, YALLA_THEME_TPL_WELCOME, '', true );
}
add_action( 'after_switch_theme', 'yalla_theme_tpl_activated' );

/** Gallery styles and script. */
function yalla_theme_tpl_assets() {
	wp_enqueue_style( 'yalla-templates', YALLA_THEME_URI . 'assets/css/templates.css', array(), YALLA_THEME_VERSION );
	wp_enqueue_script( 'yalla-templates', YALLA_THEME_URI . 'assets/js/templates.js', array(), YALLA_THEME_VERSION, true );
	$tpls = array();
	foreach ( yalla_theme_tpl_all() as $slug => $t ) {
		$shots = array();
		foreach ( array( 'desktop-en', 'desktop-ar', 'mobile-en', 'mobile-ar' ) as $kind ) {
			$shots[ $kind ] = yalla_theme_tpl_image( $slug, $kind );
		}
		$tpls[ $slug ] = array(
			'name'    => (string) $t['name'],
			'niche'   => (string) $t['niche'],
			'content' => yalla_theme_tpl_has_content( $t ),
			'photos'  => yalla_theme_tpl_photos_text( $t ),
			'shots'   => $shots,
			'live'    => array(
				'en' => yalla_theme_tpl_preview_url( $slug, 'en' ),
				'ar' => yalla_theme_tpl_preview_url( $slug, 'ar' ),
			),
		);
	}
	$on_site = yalla_theme_tpl_content_on_site();
	wp_localize_script(
		'yalla-templates',
		'yallaTemplates',
		array(
			'ajax'       => admin_url( 'admin-ajax.php' ),
			'nonce'      => wp_create_nonce( 'yalla_tpl_step' ),
			'templates'  => $tpls,
			'onSite'     => $on_site,
			'onSiteName' => $on_site && yalla_theme_tpl( $on_site ) ? (string) yalla_theme_tpl( $on_site )['name'] : '',
			'site'       => home_url( '/' ),
			'customize'  => admin_url( 'customize.php' ),
			'i18n'       => array(
				'remove'     => __( 'Removing the previous template’s content', 'yalla' ),
				'design'     => __( 'Applying colours, fonts and the front page', 'yalla' ),
				'content'    => __( 'Importing courses, pages, menus and photos', 'yalla' ),
				'finish'     => __( 'Finishing', 'yalla' ),
				'removeOk'   => __( 'Previous template’s content removed', 'yalla' ),
				'designOk'   => __( 'Colours, fonts and the front page applied', 'yalla' ),
				'contentOk'  => __( 'Courses, pages, menus and photos imported', 'yalla' ),
				'finishOk'   => __( 'Done', 'yalla' ),
				'done'       => __( 'Your site now uses this template.', 'yalla' ),
				'doneDesign' => __( 'The design is applied. Your content was not changed.', 'yalla' ),
				'failed'     => __( 'The import stopped. Nothing after this step was changed.', 'yalla' ),
				'network'    => __( 'The server did not answer. Check your connection and try again.', 'yalla' ),
				'working'    => __( 'Working…', 'yalla' ),
				'noShot'     => __( 'No screenshot for this view.', 'yalla' ),
				'liveNote'   => __( 'Live preview: this template’s design on your own content. Nothing is saved.', 'yalla' ),
				'noPhotos'   => __( 'Photos for this template could not be downloaded, so drawn covers were used. Try again later from Yalla Templates.', 'yalla' ),
			),
		)
	);
}

/**
 * A step of the import, from the gallery's progress screen.
 */
function yalla_theme_tpl_step() {
	check_ajax_referer( 'yalla_tpl_step' );
	if ( ! current_user_can( 'edit_theme_options' ) ) {
		wp_send_json_error( array( 'message' => __( 'You can’t change the site’s design.', 'yalla' ) ), 403 );
	}
	if ( function_exists( 'yalla_theme_licensed' ) && ! yalla_theme_licensed() ) {
		wp_send_json_error( array( 'message' => __( 'The template gallery opens once the Yalla theme is activated for this site.', 'yalla' ) ), 403 );
	}
	// phpcs:disable WordPress.Security.NonceVerification.Missing -- check_ajax_referer() above.
	$slug  = isset( $_POST['template'] ) ? sanitize_key( wp_unslash( $_POST['template'] ) ) : '';
	$step  = isset( $_POST['step'] ) ? sanitize_key( wp_unslash( $_POST['step'] ) ) : '';
	$lang  = isset( $_POST['lang'] ) && 'ar' === sanitize_key( wp_unslash( $_POST['lang'] ) ) ? 'ar' : 'en';
	$mode  = isset( $_POST['mode'] ) && 'design' === sanitize_key( wp_unslash( $_POST['mode'] ) ) ? 'design' : 'full';
	$el    = ! empty( $_POST['elementor'] );
	$agree = ! empty( $_POST['confirm'] );
	// phpcs:enable WordPress.Security.NonceVerification.Missing
	$tpl = yalla_theme_tpl( $slug );
	if ( ! $tpl ) {
		wp_send_json_error( array( 'message' => __( 'That template does not exist.', 'yalla' ) ) );
	}
	$content = 'full' === $mode;
	if ( $content && ( ! current_user_can( 'manage_options' ) || ! yalla_theme_tpl_has_content( $tpl ) ) ) {
		wp_send_json_error( array( 'message' => __( 'Importing courses and pages needs Yalla LMS and an administrator account. Choose “Design only” instead.', 'yalla' ) ) );
	}
	if ( function_exists( 'set_time_limit' ) ) {
		set_time_limit( 300 ); // phpcs:ignore Squiz.PHP.DiscouragedFunctions.Discouraged -- a template import copies about 15 photos.
	}
	switch ( $step ) {
		case 'remove':
			if ( ! $content ) {
				break;
			}
			if ( \YallaLMS\Demo\Demo::exists() ) {
				if ( ! $agree ) {
					wp_send_json_error( array( 'message' => __( 'Confirm that the previous template’s content may be deleted.', 'yalla' ) ) );
				}
				$res = \YallaLMS\Demo\Demo::remove();
				if ( is_wp_error( $res ) ) {
					wp_send_json_error( array( 'message' => $res->get_error_message() ) );
				}
			}
			break;
		case 'design':
			$res = yalla_theme_tpl_apply( $slug, $lang );
			if ( is_wp_error( $res ) ) {
				wp_send_json_error( array( 'message' => $res->get_error_message() ) );
			}
			break;
		case 'content':
			if ( ! $content ) {
				break;
			}
			if ( \YallaLMS\Demo\Demo::exists() ) {
				wp_send_json_error( array( 'message' => __( 'Other sample content is still on the site. Remove it first.', 'yalla' ) ) );
			}
			$res = \YallaLMS\Demo\Demo::import(
				$lang,
				(string) $tpl['content'],
				array(
					'elementor' => $el,
					'photos'    => true,
				)
			);
			if ( is_wp_error( $res ) ) {
				wp_send_json_error( array( 'message' => $res->get_error_message() ) );
			}
			/**
			 * After a template's content was imported: a look with pages of its own
			 * (Yalla Academy) builds them here.
			 *
			 * @param string $slug Template.
			 * @param string $lang en or ar.
			 * @param bool   $el   Build pages with Elementor.
			 */
			do_action( 'yalla_theme_tpl_content_imported', $slug, $lang, $el );
			break;
		case 'finish':
			update_option(
				YALLA_THEME_TPL_OPTION,
				array(
					'slug' => $slug,
					'lang' => $lang,
					'mode' => $mode,
					'at'   => time(),
				),
				false
			);
			if ( function_exists( 'yalla_theme_flush_course_cache' ) ) {
				yalla_theme_flush_course_cache();
			}
			wp_send_json_success(
				array(
					'site'    => home_url( '/' ),
					'summary' => $content && yalla_theme_tpl_lms() && \YallaLMS\Demo\Demo::exists() ? \YallaLMS\Demo\Demo::count_line( \YallaLMS\Demo\Demo::counts( \YallaLMS\Demo\Demo::record() ) ) : '',
					'photos'  => $content && yalla_theme_tpl_photos_failed() ? 'failed' : '',
				)
			);
			break;
		default:
			wp_send_json_error( array( 'message' => __( 'Unknown step.', 'yalla' ) ) );
	}
	wp_send_json_success( array() );
}
add_action( 'wp_ajax_yalla_tpl_step', 'yalla_theme_tpl_step' );

/** "Remove template content" and "Restore my earlier design" (forms on the gallery). */
function yalla_theme_tpl_post() {
	if ( ! current_user_can( 'edit_theme_options' ) ) {
		wp_die( esc_html__( 'You can’t change the site’s design.', 'yalla' ), 403 );
	}
	check_admin_referer( 'yalla_tpl_manage' );
	$op   = isset( $_POST['op'] ) ? sanitize_key( wp_unslash( $_POST['op'] ) ) : '';
	$done = '';
	if ( 'remove' === $op ) {
		if ( ! current_user_can( 'manage_options' ) || ! yalla_theme_tpl_lms() ) {
			wp_die( esc_html__( 'Only administrators can remove sample content, and Yalla LMS must be active.', 'yalla' ), 403 );
		}
		if ( empty( $_POST['confirm'] ) ) {
			$done = 'confirm';
		} else {
			$res  = \YallaLMS\Demo\Demo::remove();
			$done = is_wp_error( $res ) ? 'error' : 'removed';
			if ( ! is_wp_error( $res ) ) {
				set_transient( 'yalla_tpl_msg_' . get_current_user_id(), \YallaLMS\Demo\Demo::count_line( $res ), 60 );
				if ( ! empty( $_POST['restore'] ) ) {
					yalla_theme_tpl_restore();
				}
				$cur = get_option( YALLA_THEME_TPL_OPTION );
				if ( is_array( $cur ) ) {
					$cur['mode'] = 'design';
					update_option( YALLA_THEME_TPL_OPTION, $cur, false );
				}
			} else {
				set_transient( 'yalla_tpl_msg_' . get_current_user_id(), $res->get_error_message(), 60 );
			}
		}
	} elseif ( 'restore' === $op ) {
		$done = yalla_theme_tpl_restore() ? 'restored' : 'error';
	} elseif ( 'photos' === $op ) {
		// "Download photos again" after an import that had to use drawn covers.
		if ( ! current_user_can( 'manage_options' ) || ! yalla_theme_tpl_lms() || ! method_exists( '\YallaLMS\Demo\Demo', 'refresh_photos' ) ) {
			wp_die( esc_html__( 'Only administrators can download template photos, and Yalla LMS must be active.', 'yalla' ), 403 );
		}
		$res  = \YallaLMS\Demo\Demo::refresh_photos();
		$done = is_wp_error( $res ) ? 'error' : 'photos';
		if ( is_wp_error( $res ) ) {
			set_transient( 'yalla_tpl_msg_' . get_current_user_id(), $res->get_error_message() . ' ' . __( 'Photos for this template could not be downloaded, so drawn covers were used. Try again later from Yalla Templates.', 'yalla' ), 60 );
		}
	}
	wp_safe_redirect( add_query_arg( 'done', $done, admin_url( 'themes.php?page=' . YALLA_THEME_TPL_PAGE ) ) );
	exit;
}
add_action( 'admin_post_yalla_tpl_manage', 'yalla_theme_tpl_post' );

/**
 * The labels of a template's style and colour mode.
 *
 * @param array $t Template.
 * @return array{style:string,mode:string}
 */
function yalla_theme_tpl_labels( array $t ) {
	$d = isset( $t['design'] ) ? (array) $t['design'] : array();
	return array(
		'style' => isset( $d['style'] ) && in_array( $d['style'], array( 'yalla-academy', 'fluent' ), true ) ? ( 'fluent' === $d['style'] ? 'Fluent' : 'Yalla Academy' ) : ( isset( $d['style'] ) && 'noir' === $d['style'] ? _x( 'Noir', 'theme style name', 'yalla' ) : _x( 'Academy', 'theme style name', 'yalla' ) ),
		'mode'  => isset( $d['mode'] ) && 'dark' === $d['mode'] ? __( 'Dark', 'yalla' ) : __( 'Light', 'yalla' ),
	);
}

/** The gallery screen. */
function yalla_theme_tpl_screen() {
	if ( function_exists( 'yalla_theme_licensed' ) && ! yalla_theme_licensed() ) {
		echo '<div class="wrap"><h1>' . esc_html__( 'Yalla Templates', 'yalla' ) . '</h1><div class="notice notice-warning inline"><p>' . esc_html__( 'The template gallery opens once the Yalla theme is activated for this site.', 'yalla' ) . ' <a href="' . esc_url( admin_url( 'themes.php?page=yalla-license' ) ) . '">' . esc_html__( 'Open the theme licence', 'yalla' ) . '</a></p></div></div>';
		return;
	}
	$all      = yalla_theme_tpl_all();
	$lms      = yalla_theme_tpl_lms();
	$admin    = current_user_can( 'manage_options' );
	$cur      = get_option( YALLA_THEME_TPL_OPTION );
	$cur      = is_array( $cur ) ? $cur : array();
	$on_site  = yalla_theme_tpl_content_on_site();
	$record   = $lms ? \YallaLMS\Demo\Demo::record() : null;
	$backup   = get_option( YALLA_THEME_TPL_BACKUP );
	$elem     = yalla_theme_elementor_active();
	$site_ar  = 0 === strpos( get_locale(), 'ar' );
	$own_name = function ( $slug ) {
		$t = yalla_theme_tpl( $slug );
		return $t ? (string) $t['name'] : $slug;
	};
	// phpcs:disable WordPress.Security.NonceVerification.Recommended -- display only, after the nonce-checked redirect.
	$done = isset( $_GET['done'] ) ? sanitize_key( wp_unslash( $_GET['done'] ) ) : '';
	// phpcs:enable WordPress.Security.NonceVerification.Recommended
	$msg = get_transient( 'yalla_tpl_msg_' . get_current_user_id() );
	delete_transient( 'yalla_tpl_msg_' . get_current_user_id() );
	?>
	<div class="wrap ylt">
		<div class="ylt-head">
			<div>
				<h1><?php esc_html_e( 'Yalla Templates', 'yalla' ); ?></h1>
				<p class="ylt-lead"><?php esc_html_e( 'Complete starting points for different kinds of academies. Each template sets the style, colours, fonts and front page, and adds sample courses, lessons, exams, instructors, a learning path, journal posts and pages in English or Arabic. Switch any time; sample content is replaced cleanly and your own content is never touched.', 'yalla' ); ?></p>
			</div>
		</div>

		<?php if ( 'removed' === $done ) : ?>
			<div class="notice notice-success"><p><?php echo esc_html( sprintf( /* translators: %s: list such as "4 courses, 12 lessons" */ __( 'Template content removed: %s.', 'yalla' ), (string) $msg ) ); ?></p></div>
		<?php elseif ( 'photos' === $done ) : ?>
			<div class="notice notice-success"><p><?php esc_html_e( 'The template’s photos are in place.', 'yalla' ); ?></p></div>
		<?php elseif ( 'restored' === $done ) : ?>
			<div class="notice notice-success"><p><?php esc_html_e( 'Your earlier colours, fonts and front page settings are back.', 'yalla' ); ?></p></div>
		<?php elseif ( 'confirm' === $done ) : ?>
			<div class="notice notice-warning"><p><?php esc_html_e( 'Tick the box to confirm, then remove the template content.', 'yalla' ); ?></p></div>
		<?php elseif ( 'error' === $done ) : ?>
			<div class="notice notice-error"><p><?php echo esc_html( $msg ? (string) $msg : __( 'Nothing was changed.', 'yalla' ) ); ?></p></div>
		<?php endif; ?>

		<?php if ( ! $lms ) : ?>
			<div class="ylt-note"><?php yalla_theme_e_icon( 'info', 20 ); ?><p><?php esc_html_e( 'Yalla LMS is not active, so templates can be imported as design only: colours, fonts and the front page. Sample courses, lessons, exams and instructors need the Yalla LMS plugin.', 'yalla' ); ?></p></div>
		<?php endif; ?>

		<?php if ( $record || is_array( $backup ) ) : ?>
		<div class="ylt-status">
			<div class="ylt-status-text">
				<?php if ( $record ) : ?>
					<b><?php echo esc_html( sprintf( /* translators: 1: template name, 2: language */ __( 'Sample content on this site: %1$s (%2$s)', 'yalla' ), $own_name( $on_site ), 'ar' === $record['lang'] ? __( 'Arabic', 'yalla' ) : __( 'English', 'yalla' ) ) ); ?></b>
					<span><?php echo esc_html( \YallaLMS\Demo\Demo::count_line( \YallaLMS\Demo\Demo::counts( $record ) ) ); ?></span>
				<?php elseif ( ! empty( $cur['slug'] ) ) : ?>
					<b><?php echo esc_html( sprintf( /* translators: %s: template name */ __( 'Design in use: %s', 'yalla' ), $own_name( $cur['slug'] ) ) ); ?></b>
				<?php endif; ?>
				<?php if ( $record && yalla_theme_tpl_photos_failed() ) : ?>
					<span class="ylt-warn" data-ylt-photos-failed><?php esc_html_e( 'Photos for this template could not be downloaded, so drawn covers were used. Try again later from Yalla Templates.', 'yalla' ); ?></span>
				<?php endif; ?>
				<?php if ( is_array( $backup ) ) : ?>
					<span><?php echo esc_html( sprintf( /* translators: %s: date */ __( 'Your settings from before the first template (%s) are kept and can be restored.', 'yalla' ), wp_date( get_option( 'date_format' ), (int) $backup['at'] ) ) ); ?></span>
				<?php endif; ?>
			</div>
			<div class="ylt-status-actions">
				<?php if ( $record && $admin ) : ?>
				<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" class="ylt-remove">
					<input type="hidden" name="action" value="yalla_tpl_manage">
					<input type="hidden" name="op" value="remove">
					<?php wp_nonce_field( 'yalla_tpl_manage' ); ?>
					<label><input type="checkbox" name="confirm" value="1" required> <?php esc_html_e( 'Delete the sample content listed here', 'yalla' ); ?></label>
					<?php if ( is_array( $backup ) ) : ?>
					<label><input type="checkbox" name="restore" value="1"> <?php esc_html_e( 'Also restore my earlier design', 'yalla' ); ?></label>
					<?php endif; ?>
					<button type="submit" class="button"><?php yalla_theme_e_icon( 'trash', 16 ); ?><?php esc_html_e( 'Remove template content', 'yalla' ); ?></button>
				</form>
				<?php endif; ?>
				<?php if ( $record && $admin && yalla_theme_tpl_photos_failed() ) : ?>
				<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
					<input type="hidden" name="action" value="yalla_tpl_manage">
					<input type="hidden" name="op" value="photos">
					<?php wp_nonce_field( 'yalla_tpl_manage' ); ?>
					<button type="submit" class="button"><?php yalla_theme_e_icon( 'download', 16 ); ?><?php esc_html_e( 'Download photos again', 'yalla' ); ?></button>
				</form>
				<?php endif; ?>
				<?php if ( is_array( $backup ) ) : ?>
				<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
					<input type="hidden" name="action" value="yalla_tpl_manage">
					<input type="hidden" name="op" value="restore">
					<?php wp_nonce_field( 'yalla_tpl_manage' ); ?>
					<button type="submit" class="button"><?php yalla_theme_e_icon( 'refresh', 16 ); ?><?php esc_html_e( 'Restore my earlier design', 'yalla' ); ?></button>
				</form>
				<?php endif; ?>
			</div>
		</div>
		<?php endif; ?>

		<div class="ylt-filters" role="group" aria-label="<?php esc_attr_e( 'Filter templates', 'yalla' ); ?>">
			<button type="button" class="ylt-chip is-on" data-filter="all" aria-pressed="true"><?php esc_html_e( 'All', 'yalla' ); ?></button>
			<button type="button" class="ylt-chip" data-filter="academy" aria-pressed="false"><?php echo esc_html_x( 'Academy', 'theme style name', 'yalla' ); ?></button>
			<button type="button" class="ylt-chip" data-filter="noir" aria-pressed="false"><?php esc_html_e( 'Noir', 'yalla' ); ?></button>
			<button type="button" class="ylt-chip" data-filter="yalla-academy" aria-pressed="false">Yalla Academy</button>
			<button type="button" class="ylt-chip" data-filter="fluent" aria-pressed="false">Fluent</button>
			<button type="button" class="ylt-chip" data-filter="light" aria-pressed="false"><?php esc_html_e( 'Light', 'yalla' ); ?></button>
			<button type="button" class="ylt-chip" data-filter="dark" aria-pressed="false"><?php esc_html_e( 'Dark', 'yalla' ); ?></button>
		</div>

		<div class="ylt-grid">
			<?php
			foreach ( $all as $slug => $t ) :
				$lab   = yalla_theme_tpl_labels( $t );
				$d     = (array) $t['design'];
				$jpg   = yalla_theme_tpl_image( $slug, 'card', 'jpg' );
				$webp  = yalla_theme_tpl_image( $slug, 'card', 'webp' );
				$using = ! empty( $cur['slug'] ) && $slug === $cur['slug'];
				?>
			<article class="ylt-card" data-slug="<?php echo esc_attr( $slug ); ?>" data-style="<?php echo esc_attr( in_array( $d['style'], array( 'noir', 'yalla-academy', 'fluent' ), true ) ? $d['style'] : 'academy' ); ?>" data-mode="<?php echo esc_attr( 'dark' === $d['mode'] ? 'dark' : 'light' ); ?>">
				<button type="button" class="ylt-shot" data-open="preview" aria-label="<?php echo esc_attr( sprintf( /* translators: %s: template name */ __( 'Preview %s', 'yalla' ), $t['name'] ) ); ?>">
					<?php if ( $jpg ) : ?>
					<picture>
						<?php if ( $webp ) : ?>
						<source srcset="<?php echo esc_url( $webp ); ?>" type="image/webp">
						<?php endif; ?>
						<img src="<?php echo esc_url( $jpg ); ?>" alt="" width="960" height="600" loading="lazy" decoding="async">
					</picture>
					<?php endif; ?>
					<?php if ( $using ) : ?>
					<span class="ylt-using"><?php yalla_theme_e_icon( 'check', 14 ); ?><?php esc_html_e( 'In use', 'yalla' ); ?></span>
					<?php endif; ?>
				</button>
				<div class="ylt-body">
					<div class="ylt-title">
						<h2><?php echo esc_html( $t['name'] ); ?></h2>
						<span class="ylt-swatch" style="--sw:<?php echo esc_attr( sanitize_hex_color( $d['brand'] ) ); ?>" aria-hidden="true"></span>
					</div>
					<p class="ylt-niche"><?php echo esc_html( $t['niche'] ); ?></p>
					<p class="ylt-desc"><?php echo esc_html( $t['description'] ); ?></p>
					<ul class="ylt-tags">
						<li><?php echo esc_html( $lab['style'] ); ?></li>
						<li><?php echo esc_html( $lab['mode'] ); ?></li>
						<li><?php echo esc_html( $d['font_latin'] ? $d['font_latin'] : 'Schibsted Grotesk' ); ?></li>
					</ul>
					<?php
					$photos = $lms ? yalla_theme_tpl_photos_text( $t ) : '';
					if ( '' !== $photos ) :
						?>
					<p class="ylt-photos"><?php echo esc_html( $photos ); ?></p>
					<?php endif; ?>
					<div class="ylt-actions">
						<button type="button" class="button" data-open="preview"><?php yalla_theme_e_icon( 'eye', 16 ); ?><?php esc_html_e( 'Preview', 'yalla' ); ?></button>
						<button type="button" class="button button-primary" data-open="import"><?php yalla_theme_e_icon( 'download', 16 ); ?><?php esc_html_e( 'Import', 'yalla' ); ?></button>
					</div>
				</div>
			</article>
			<?php endforeach; ?>
		</div>

		<p class="ylt-foot"><?php esc_html_e( 'Photos: Negative Space, public domain (CC0); Yalla Academy uses Yallapp screenshots and photos whose credits are in its CREDITS.md files. Instructors are invented and shown with drawn initials.', 'yalla' ); ?> <a href="<?php echo esc_url( admin_url( 'themes.php?page=yalla-starter' ) ); ?>"><?php esc_html_e( 'Starter pages only', 'yalla' ); ?></a> · <a href="<?php echo esc_url( admin_url( 'customize.php' ) ); ?>"><?php esc_html_e( 'Customize', 'yalla' ); ?></a></p>

		<?php /* Preview dialog. */ ?>
		<dialog class="ylt-dialog ylt-preview" id="ylt-preview" aria-labelledby="ylt-pv-title">
			<div class="ylt-dh">
				<div class="ylt-dh-t"><h2 id="ylt-pv-title"></h2><span class="ylt-dh-niche"></span></div>
				<div class="ylt-seg" role="group" aria-label="<?php esc_attr_e( 'Device', 'yalla' ); ?>">
					<button type="button" data-view="desktop" aria-pressed="true"><?php esc_html_e( 'Desktop', 'yalla' ); ?></button>
					<button type="button" data-view="mobile" aria-pressed="false"><?php esc_html_e( 'Phone', 'yalla' ); ?></button>
					<button type="button" data-view="live" aria-pressed="false"><?php esc_html_e( 'Live on your site', 'yalla' ); ?></button>
				</div>
				<div class="ylt-seg" role="group" aria-label="<?php esc_attr_e( 'Content language', 'yalla' ); ?>">
					<button type="button" data-lang="en" aria-pressed="true">English</button>
					<button type="button" data-lang="ar" aria-pressed="false" lang="ar">العربية</button>
				</div>
				<button type="button" class="button button-primary" data-open="import"><?php yalla_theme_e_icon( 'download', 16 ); ?><?php esc_html_e( 'Import', 'yalla' ); ?></button>
				<button type="button" class="ylt-x" data-close aria-label="<?php esc_attr_e( 'Close', 'yalla' ); ?>"><?php yalla_theme_e_icon( 'close', 20 ); ?></button>
			</div>
			<p class="ylt-live-note" hidden></p>
			<div class="ylt-stage">
				<div class="ylt-frame"><img alt="" decoding="async"><iframe title="<?php esc_attr_e( 'Live preview', 'yalla' ); ?>" hidden></iframe><p class="ylt-empty" hidden></p></div>
			</div>
		</dialog>

		<?php /* Import dialog: options, then progress. */ ?>
		<dialog class="ylt-dialog ylt-import" id="ylt-import" aria-labelledby="ylt-im-title">
			<form class="ylt-form" method="dialog">
				<div class="ylt-dh">
					<div class="ylt-dh-t"><h2 id="ylt-im-title"></h2><span class="ylt-dh-niche"><?php esc_html_e( 'Import options', 'yalla' ); ?></span></div>
					<button type="button" class="ylt-x" data-close aria-label="<?php esc_attr_e( 'Close', 'yalla' ); ?>"><?php yalla_theme_e_icon( 'close', 20 ); ?></button>
				</div>
				<div class="ylt-opts">
					<fieldset>
						<legend><?php esc_html_e( 'What to import', 'yalla' ); ?></legend>
						<label class="ylt-opt">
							<input type="radio" name="mode" value="full" <?php disabled( ! $lms || ! $admin ); ?> <?php checked( $lms && $admin ); ?>>
							<span><b><?php esc_html_e( 'Full template', 'yalla' ); ?></b><small><?php esc_html_e( 'Design plus sample courses, lessons, exams, an assignment, instructors, a learning path, journal posts, pages, menus and photos.', 'yalla' ); ?></small>
							<?php if ( ! $lms ) : ?>
								<small class="ylt-warn"><?php esc_html_e( 'Needs the Yalla LMS plugin.', 'yalla' ); ?></small>
							<?php elseif ( ! $admin ) : ?>
								<small class="ylt-warn"><?php esc_html_e( 'Only administrators can import content.', 'yalla' ); ?></small>
							<?php endif; ?>
							</span>
						</label>
						<label class="ylt-opt">
							<input type="radio" name="mode" value="design" <?php checked( ! $lms || ! $admin ); ?>>
							<span><b><?php esc_html_e( 'Design only', 'yalla' ); ?></b><small><?php esc_html_e( 'Style, colours, fonts, corners, and the front page sections, order and texts. Your content stays as it is.', 'yalla' ); ?></small></span>
						</label>
					</fieldset>
					<div class="ylt-row">
						<label for="ylt-lang"><b><?php esc_html_e( 'Content language', 'yalla' ); ?></b></label>
						<select id="ylt-lang" name="lang">
							<option value="en" <?php selected( ! $site_ar ); ?>><?php esc_html_e( 'English', 'yalla' ); ?></option>
							<option value="ar" <?php selected( $site_ar ); ?>><?php esc_html_e( 'Arabic', 'yalla' ); ?></option>
						</select>
					</div>
					<label class="ylt-check ylt-el">
						<input type="checkbox" name="elementor" value="1" <?php checked( $elem ); ?> <?php disabled( ! $elem ); ?>>
						<span><b><?php esc_html_e( 'Build the pages with Elementor', 'yalla' ); ?></b>
						<small><?php echo $elem ? esc_html__( 'Home, About, Contact and Questions become Elementor pages made of Yalla widgets, ready to edit.', 'yalla' ) : esc_html__( 'Elementor is not active. Pages use the theme’s own templates; you can convert them later.', 'yalla' ); ?></small></span>
					</label>
					<div class="ylt-replace" <?php echo $record ? '' : 'hidden'; ?>>
						<?php yalla_theme_e_icon( 'error', 20 ); ?>
						<div>
							<b>
							<?php
							/* translators: %s: template name */
							echo esc_html( $record ? sprintf( __( 'This replaces the sample content of %s.', 'yalla' ), $own_name( $on_site ) ) : '' );
							?>
							</b>
							<p><?php echo esc_html( $record ? sprintf( /* translators: %s: list such as "4 courses, 12 lessons" */ __( 'Deleted first: %s, with their enrolments and results. Your own courses, posts, pages, students and orders are kept.', 'yalla' ), \YallaLMS\Demo\Demo::count_line( \YallaLMS\Demo\Demo::counts( $record ) ) ) : '' ); ?></p>
							<label class="ylt-check"><input type="checkbox" name="confirm" value="1"> <span><?php esc_html_e( 'Yes, delete the previous sample content', 'yalla' ); ?></span></label>
						</div>
					</div>
					<p class="ylt-small ylt-photos-note" hidden></p>
					<p class="ylt-small"><?php esc_html_e( 'Your Customizer colours, fonts and front page texts are replaced. The values from before your first template are kept, so you can restore them from this page.', 'yalla' ); ?></p>
				</div>
				<div class="ylt-df">
					<button type="button" class="button" data-close><?php esc_html_e( 'Cancel', 'yalla' ); ?></button>
					<button type="submit" class="button button-primary ylt-go"><?php yalla_theme_e_icon( 'download', 16 ); ?><?php esc_html_e( 'Import template', 'yalla' ); ?></button>
				</div>
			</form>
			<div class="ylt-progress" hidden>
				<div class="ylt-dh">
					<div class="ylt-dh-t"><h2 class="ylt-pr-title"></h2><span class="ylt-dh-niche ylt-pr-sub"></span></div>
				</div>
				<div class="ylt-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span></span></div>
				<ol class="ylt-steps"></ol>
				<div class="ylt-result" hidden>
					<p class="ylt-result-text"></p>
					<p class="ylt-result-sum"></p>
					<p class="ylt-result-photos" hidden></p>
					<div class="ylt-df">
						<a class="button" href="<?php echo esc_url( admin_url( 'themes.php?page=' . YALLA_THEME_TPL_PAGE ) ); ?>"><?php esc_html_e( 'Back to templates', 'yalla' ); ?></a>
						<a class="button" href="<?php echo esc_url( admin_url( 'customize.php' ) ); ?>"><?php esc_html_e( 'Customize', 'yalla' ); ?></a>
						<a class="button button-primary" href="<?php echo esc_url( home_url( '/' ) ); ?>" target="_blank" rel="noopener"><?php yalla_theme_e_icon( 'arrow-up-right', 16 ); ?><?php esc_html_e( 'View the site', 'yalla' ); ?></a>
					</div>
				</div>
			</div>
		</dialog>
	</div>
	<?php
}
