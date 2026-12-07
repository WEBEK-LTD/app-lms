<?php
/**
 * The admin screens.
 *
 * With Yalla LMS active, every screen opens inside Yalla Admin
 * (admin.php?page=yalla&view=…), drawn through the yalla_lms_admin_view_{view}
 * actions. On its own, this plugin opens its own full-screen admin
 * (admin.php?page=yalla-exams&view=…) with the same look.
 *
 * A package adds a screen with the filter yalla_exams_admin_views:
 *
 *     add_filter( 'yalla_exams_admin_views', function ( $views ) {
 *         $views['exams-chains'] = array(
 *             'label'    => __( 'Exam chains', 'yalla-exams' ),
 *             'icon'     => 'layers',
 *             'cap'      => 'edit_yalla_exams',
 *             'nav'      => true,               // In the menu.
 *             'licensed' => true,               // Shows the activation card without a licence.
 *             'template' => 'admin/chains/list',// Or 'render' => callable.
 *         );
 *         return $views;
 *     } );
 *
 * Links: Admin::url( 'exam', array( 'id' => 12 ) ).
 *
 * @package YallaExams
 */

namespace YallaExams\Core;

defined( 'ABSPATH' ) || exit;

final class Admin {

	/** This plugin's own admin page (used when Yalla LMS isn't active). */
	const SLUG = 'yalla-exams';

	/** Views Yalla LMS already lists (they keep their place in its menu). */
	const LMS_NATIVE = array( 'exams', 'exam', 'bank', 'results' );

	/** @var array|null */
	private static $views = null;

	public function register() {
		add_action( 'admin_menu', array( $this, 'menu' ), 5 );
		add_action( 'admin_enqueue_scripts', array( $this, 'assets' ), 5 );
		add_filter( 'admin_body_class', array( $this, 'body_class' ) );
		add_action( 'admin_post_yalla_exams_save_settings', array( $this, 'handle_save' ) );
		// Inside Yalla Admin.
		add_filter( 'yalla_lms_admin_views', array( $this, 'lms_views' ) );
		add_filter( 'yalla_lms_admin_nav', array( $this, 'lms_nav' ) );
		add_filter( 'yalla_lms_admin_can_open', array( $this, 'lms_can_open' ), 10, 2 );
		add_action( 'admin_init', array( $this, 'lms_hooks' ), 1 );
	}

	/* ----------------------------------------------------------------- views */

	/** Every screen: view => definition. */
	public static function views() {
		if ( null === self::$views || ! did_action( 'admin_init' ) ) {
			$views = array(
				'exams'          => array(
					'label'    => __( 'Exams', 'yalla-exams' ),
					'icon'     => 'clipboard-check',
					'cap'      => 'edit_yalla_exams',
					'template' => 'admin/exams',
					'licensed' => false,
				),
				'exam'           => array(
					'label'    => __( 'Exam builder', 'yalla-exams' ),
					'icon'     => 'clipboard-check',
					'cap'      => 'edit_yalla_exams',
					'template' => 'admin/exam',
					'nav'      => false,
					'licensed' => true,
				),
				'bank'           => array(
					'label'    => __( 'Question bank', 'yalla-exams' ),
					'icon'     => 'layers',
					'cap'      => 'edit_yalla_exams',
					'template' => 'admin/question-bank',
					'licensed' => true,
				),
				'results'        => array(
					'label'    => __( 'Results', 'yalla-exams' ),
					'icon'     => 'bar-chart',
					'cap'      => 'edit_yalla_exams',
					'template' => 'admin/results/results',
					'licensed' => false,
				),
				'exams-settings' => array(
					'label'    => __( 'Exam settings', 'yalla-exams' ),
					'icon'     => 'settings',
					'cap'      => 'manage_yalla_exams',
					'template' => 'admin/core/settings',
					'licensed' => false,
					'group'    => 'system',
				),
				'exams-import'   => array(
					'label'    => __( 'Import', 'yalla-exams' ),
					'icon'     => 'import',
					'cap'      => 'manage_yalla_exams',
					'template' => 'admin/core/import',
					'licensed' => true,
					'group'    => 'system',
				),
				'exams-license'  => array(
					'label'    => __( 'Activation', 'yalla-exams' ),
					'icon'     => 'key-round',
					'cap'      => 'manage_options',
					'template' => 'admin/core/activation',
					'licensed' => false,
					'group'    => 'system',
				),
			);
			/**
			 * The admin screens.
			 *
			 * @param array $views view => array( label, icon, cap, template|render, nav, licensed, group ).
			 */
			$views = (array) apply_filters( 'yalla_exams_admin_views', $views );
			foreach ( $views as $k => $v ) {
				$views[ $k ] = array_merge(
					array(
						'label'    => $k,
						'icon'     => 'file',
						'cap'      => 'edit_yalla_exams',
						'nav'      => true,
						'licensed' => true,
						'group'    => 'exams',
					),
					(array) $v
				);
			}
			if ( ! did_action( 'admin_init' ) ) {
				return $views;
			}
			self::$views = $views;
		}
		return self::$views;
	}

	/** Inside Yalla Admin (true) or this plugin's own admin (false)? */
	public static function in_lms() {
		return '' !== Lms::admin_slug();
	}

	/** Address of a screen. */
	public static function url( $view = 'exams', array $args = array() ) {
		return add_query_arg(
			array_merge(
				array(
					'page' => self::in_lms() ? Lms::admin_slug() : self::SLUG,
					'view' => $view,
				),
				$args
			),
			admin_url( 'admin.php' )
		);
	}

	/** The screen being shown ('' when not one of ours). */
	public static function current_view() {
		// phpcs:disable WordPress.Security.NonceVerification -- reading which screen to show.
		if ( ! is_admin() || ! isset( $_GET['page'] ) ) {
			return '';
		}
		$page = sanitize_key( wp_unslash( $_GET['page'] ) );
		if ( self::SLUG !== $page && ( ! self::in_lms() || Lms::admin_slug() !== $page ) ) {
			return '';
		}
		$view = isset( $_GET['view'] ) ? sanitize_key( wp_unslash( $_GET['view'] ) ) : ( self::SLUG === $page ? 'exams' : '' );
		// phpcs:enable
		return isset( self::views()[ $view ] ) ? $view : '';
	}

	/** Rows per page in lists. */
	public static function per_page() {
		$n = Lms::per_page();
		return $n > 0 ? $n : 20;
	}

	/** May the current user open a screen? */
	public static function can_open( $view ) {
		$views = self::views();
		if ( ! isset( $views[ $view ] ) ) {
			return false;
		}
		$cap = $views[ $view ]['cap'];
		$ok  = is_callable( $cap ) ? (bool) call_user_func( $cap ) : current_user_can( (string) $cap );
		if ( 'exams-settings' === $view ) {
			$ok = Access::can_configure();
		}
		/**
		 * Whether the current user can open a screen.
		 *
		 * @param bool   $ok   Answer.
		 * @param string $view Screen.
		 */
		return (bool) apply_filters( 'yalla_exams_admin_can_open', $ok, $view );
	}

	/** Draws a screen's content (inside either frame). */
	public static function render( $view ) {
		$views = self::views();
		if ( ! isset( $views[ $view ] ) || ! self::can_open( $view ) ) {
			echo '<div class="yl-empty"><b>' . esc_html__( 'You can’t open this screen.', 'yalla-exams' ) . '</b></div>';
			return;
		}
		$flash = self::take_flash();
		if ( $flash ) {
			echo '<div class="yl-alert ' . esc_attr( 'b' === $flash[0] ? 'b' : 'ok' ) . '" role="status">' . UI::icon( 'b' === $flash[0] ? 'triangle-alert' : 'circle-check', 17 ) . '<span>' . esc_html( $flash[1] ) . '</span></div>'; // phpcs:ignore WordPress.Security.EscapeOutput -- static SVG.
		}
		$state = yalla_exams()->gate()->state();
		if ( ! empty( $views[ $view ]['licensed'] ) && in_array( $state, array( 'none', 'invalid' ), true ) ) {
			UI::template( 'admin/core/activation', array( 'locked' => $view ) );
			return;
		}
		if ( in_array( $state, array( 'expired', 'suspended' ), true ) && 'exams-license' !== $view ) {
			echo '<div class="yl-banner b" role="alert">' . UI::icon( 'triangle-alert', 18 ) . '<span>' . esc_html__( 'Your Yallapp plan for Yalla Exams has ended. Published exams keep working, but nothing can be changed until you renew it.', 'yalla-exams' ) . '</span></div>'; // phpcs:ignore WordPress.Security.EscapeOutput -- static SVG.
		}
		if ( ! empty( $views[ $view ]['render'] ) && is_callable( $views[ $view ]['render'] ) ) {
			call_user_func( $views[ $view ]['render'], $view );
			return;
		}
		UI::template( (string) $views[ $view ]['template'], array( 'view' => $view ) );
	}

	/* --------------------------------------------------------------- flash */

	/** A message shown once on the next screen: array( 'ok'|'b', text ). */
	public static function flash( array $msg ) {
		set_transient( 'yalla_exams_flash_' . get_current_user_id(), $msg, 120 );
	}

	public static function take_flash() {
		$key = 'yalla_exams_flash_' . get_current_user_id();
		$m   = get_transient( $key );
		if ( $m ) {
			delete_transient( $key );
		}
		return is_array( $m ) && 2 === count( $m ) ? array_values( $m ) : null;
	}

	/* -------------------------------------------------- own admin (no LMS) */

	public function menu() {
		if ( self::in_lms() || ! current_user_can( 'edit_yalla_exams' ) ) {
			return;
		}
		$icon = (string) file_get_contents( YALLA_EXAMS_DIR . 'assets/img/yalla-mark-light.svg' ); // phpcs:ignore WordPress.WP.AlternativeFunctions -- own file.
		add_menu_page(
			__( 'Yalla Exams', 'yalla-exams' ),
			__( 'Yalla Exams', 'yalla-exams' ),
			'edit_yalla_exams',
			self::SLUG,
			array( $this, 'shell' ),
			'data:image/svg+xml;base64,' . base64_encode( $icon ), // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions
			3
		);
	}

	private static function own_screen() {
		return is_admin() && isset( $_GET['page'] ) && self::SLUG === $_GET['page'] && ! self::in_lms(); // phpcs:ignore WordPress.Security.NonceVerification
	}

	public function body_class( $classes ) {
		return self::own_screen() ? $classes . ' yl-fullscreen' : $classes;
	}

	/** The full-screen frame of this plugin's own admin. */
	public function shell() {
		$view = self::current_view();
		$view = '' === $view ? 'exams' : $view;
		$nav  = array();
		foreach ( self::views() as $k => $v ) {
			if ( $v['nav'] && self::can_open( $k ) ) {
				$nav[ $v['group'] ][] = array( $k, $v['icon'], $v['label'] );
			}
		}
		$theme = Design::mode();
		UI::template( 'admin/core/shell', compact( 'view', 'nav', 'theme' ) );
	}

	/* ---------------------------------------------------------------- assets */

	public function assets() {
		$own = self::own_screen();
		if ( $own ) {
			wp_register_style( 'yalla-exams-admin', UI::asset( 'css/core/admin.css' ), array(), YALLA_EXAMS_VERSION );
			wp_register_script( 'yalla-exams-admin', UI::asset( 'js/core/admin.js' ), array(), YALLA_EXAMS_VERSION, true );
			wp_localize_script(
				'yalla-exams-admin',
				'yallaExamsAdmin',
				array(
					'rest'  => esc_url_raw( Rest::url() ),
					'nonce' => wp_create_nonce( 'wp_rest' ),
					'i18n'  => array(
						'failed'       => __( 'That didn’t work. Try again.', 'yalla-exams' ),
						'defaultSound' => __( 'Default sound', 'yalla-exams' ),
						'noSound'      => __( 'No sound', 'yalla-exams' ),
					),
				)
			);
		} else {
			// Inside Yalla Admin its own styles and script run the frame; these handles carry ours.
			wp_register_style( 'yalla-exams-admin', false, array( 'yalla-admin' ), YALLA_EXAMS_VERSION ); // phpcs:ignore WordPress.WP.EnqueuedResourceParameters.MissingVersion
			wp_register_script( 'yalla-exams-admin', false, array( 'yalla-admin' ), YALLA_EXAMS_VERSION, true ); // phpcs:ignore WordPress.WP.EnqueuedResourceParameters.NotInFooter
		}
		wp_register_style( 'yalla-exams-builder-base', UI::asset( 'css/builder/base.css' ), array( 'yalla-exams-admin' ), YALLA_EXAMS_VERSION );
		$view = self::current_view();
		if ( '' === $view ) {
			return;
		}
		wp_enqueue_style( 'yalla-exams-admin' );
		wp_enqueue_script( 'yalla-exams-admin' );
		if ( in_array( $view, array( 'exams-settings', 'exams-import' ), true ) && current_user_can( 'upload_files' ) ) {
			wp_enqueue_media();
		}
		if ( 'exams-import' === $view ) {
			self::import_assets();
		}
	}

	/** The import screen's own script and styles (Import\Screen answers its steps). */
	private static function import_assets() {
		wp_enqueue_style( 'yalla-exams-import', UI::asset( 'css/core/import.css' ), array( 'yalla-exams-admin' ), YALLA_EXAMS_VERSION );
		wp_enqueue_script( 'yalla-exams-import', UI::asset( 'js/core/import.js' ), array( 'yalla-exams-admin' ), YALLA_EXAMS_VERSION, true );
		$scan = \YallaExams\Import\Quiz_Maker::found() ? \YallaExams\Import\Quiz_Maker::scan() : array();
		wp_localize_script(
			'yalla-exams-import',
			'yallaExamsImport',
			array(
				'ajax'      => admin_url( 'admin-ajax.php' ),
				'action'    => \YallaExams\Import\Screen::ACTION,
				'nonce'     => wp_create_nonce( \YallaExams\Import\Screen::ACTION ),
				'batch'     => \YallaExams\Import\Quiz_Maker::BATCH,
				'questions' => (int) ( $scan['questions'] ?? 0 ),
				'i18n'      => array(
					/* translators: %d: number of quizzes */
					'chosen'         => __( 'Quizzes picked: %d', 'yalla-exams' ),
					'needQuiz'       => __( 'Pick at least one quiz.', 'yalla-exams' ),
					'noQuiz'         => __( 'No quiz picked: only the options below are imported.', 'yalla-exams' ),
					'working'        => __( 'Working…', 'yalla-exams' ),
					'stopped'        => __( 'The import stopped. Check your connection and start it again: what was imported is kept.', 'yalla-exams' ),
					'done'           => __( 'Done', 'yalla-exams' ),
					'edit'           => __( 'Open the exam', 'yalla-exams' ),
					'imported'       => __( 'Imported', 'yalla-exams' ),
					'wasImported'    => __( 'Imported before. New results are added below.', 'yalla-exams' ),
					/* translators: %d: number of questions */
					'examLine'       => __( 'Exam with its settings · Questions: %d', 'yalla-exams' ),
					/* translators: 1: results 2: results with answers */
					'resultsLine'    => __( 'Results: %1$d · With answers: %2$d', 'yalla-exams' ),
					/* translators: %d: number of certificates */
					'certsLine'      => __( 'Certificates: %d', 'yalla-exams' ),
					/* translators: %d: number of reviews */
					'reviewsLine'    => __( 'Reviews: %d', 'yalla-exams' ),
					/* translators: %d: number of results */
					'already'        => __( 'Already here: %d', 'yalla-exams' ),
					/* translators: %d: number of results */
					'guestsLine'     => __( 'Guest certificates: %d. Guests have no account, so their Quiz Maker certificate file stays linked to their result.', 'yalla-exams' ),
					/* translators: %d: number of notes */
					'notes'          => __( 'Notes: %d', 'yalla-exams' ),
					'settingsRow'    => __( 'General settings', 'yalla-exams' ),
					/* translators: %d: number of settings */
					'settingsLine'   => __( 'Settings brought over: %d', 'yalla-exams' ),
					'bankRow'        => __( 'Question bank', 'yalla-exams' ),
					/* translators: %d: number of questions */
					'bankLine'       => __( 'Questions: %d', 'yalla-exams' ),
					's_exams'        => __( 'Exams', 'yalla-exams' ),
					's_questions'    => __( 'Questions', 'yalla-exams' ),
					's_results'      => __( 'Results', 'yalla-exams' ),
					's_certificates' => __( 'Certificates', 'yalla-exams' ),
				),
			)
		);
	}

	/* ------------------------------------------------------- inside Yalla Admin */

	/** Our screens Yalla Admin may show. */
	public function lms_views( $views ) {
		return array_values( array_unique( array_merge( (array) $views, array_keys( self::views() ) ) ) );
	}

	/** Draw actions for our screens. */
	public function lms_hooks() {
		if ( ! self::in_lms() ) {
			return;
		}
		foreach ( array_keys( self::views() ) as $view ) {
			add_action(
				'yalla_lms_admin_view_' . $view,
				function () use ( $view ) {
					self::render( $view );
				}
			);
		}
	}

	/** Adds our screens to Yalla Admin's menu (its own exam items stay where they are). */
	public function lms_nav( $sections ) {
		$have = array();
		foreach ( (array) $sections as $items ) {
			foreach ( (array) $items as $it ) {
				$have[ $it[0] ] = true;
			}
		}
		foreach ( self::views() as $k => $v ) {
			if ( ! $v['nav'] || isset( $have[ $k ] ) ) {
				continue;
			}
			$group                = 'system' === $v['group'] ? 'System' : 'Learning';
			$sections[ $group ][] = array( $k, $v['icon'], $v['label'], true );
		}
		return $sections;
	}

	/** Yalla Admin asks whether a user may open one of our screens. */
	public function lms_can_open( $can, $item ) {
		if ( null !== $can || in_array( $item, self::LMS_NATIVE, true ) || ! isset( self::views()[ $item ] ) ) {
			return $can;
		}
		return self::can_open( $item );
	}

	/* ------------------------------------------------------------- saving */

	/** Settings › Save (admin-post.php?action=yalla_exams_save_settings). */
	public function handle_save() {
		if ( ! Access::can_configure() ) {
			wp_die( esc_html__( 'You can’t change these settings.', 'yalla-exams' ), 403 );
		}
		check_admin_referer( 'yalla_exams_save_settings' );
		$tab = isset( $_POST['tab'] ) ? sanitize_key( wp_unslash( $_POST['tab'] ) ) : 'general';
		if ( ! yalla_exams()->gate()->can_write() ) {
			self::flash( array( 'b', __( 'Your Yallapp plan for Yalla Exams isn’t active, so settings can’t be changed.', 'yalla-exams' ) ) );
		} else {
			$in = isset( $_POST['s'] ) && is_array( $_POST['s'] ) ? wp_unslash( $_POST['s'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- each value goes through Sanitizer::field() by its registry type.
			// Only the fields of the tab that was sent (unticked boxes are sent as hidden "0").
			$keep = array();
			foreach ( Registry::general_fields() as $k => $f ) {
				if ( $tab === $f['tab'] && array_key_exists( $k, $in ) ) {
					$keep[ $k ] = $in[ $k ];
				} elseif ( $tab === $f['tab'] && in_array( $f['type'], array( 'checks', 'roles', 'users', 'tags', 'order' ), true ) ) {
					$keep[ $k ] = array();
				}
			}
			$r = Settings::save( $keep );
			self::flash( is_wp_error( $r ) ? array( 'b', $r->get_error_message() ) : array( 'ok', __( 'Settings saved.', 'yalla-exams' ) ) );
		}
		wp_safe_redirect( self::url( 'exams-settings', array( 'tab' => $tab ) ) );
		exit;
	}
}
