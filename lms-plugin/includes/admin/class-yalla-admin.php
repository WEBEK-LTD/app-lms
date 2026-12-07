<?php
/**
 * Yalla Admin: the full-screen admin that replaces the WordPress dashboard.
 *
 * Route: wp-admin/admin.php?page=yalla&view=<view>[&tab=<settings tab>]
 *
 * @package YallaLMS
 */

namespace YallaLMS\Admin;

use YallaLMS\Core\Settings;
use YallaLMS\License\License_Client;
use YallaLMS\UI;

defined( 'ABSPATH' ) || exit;

final class Yalla_Admin {

	const SLUG = 'yalla';

	/** Roles named in Settings › Yalla Admin › Who Uses It. */
	const ROLE_MAP = array(
		'Administrator' => 'administrator',
		'Editor'        => 'editor',
		'Shop manager'  => 'shop_manager',
		'Instructor'    => 'yalla_instructor',
	);

	/** @var Settings */
	private $settings;

	/** @var License_Client */
	private $license;

	public function __construct( Settings $settings, License_Client $license ) {
		$this->settings = $settings;
		$this->license  = $license;
	}

	public function register() {
		add_action( 'admin_menu', array( $this, 'menu' ), 1 );
		add_action( 'admin_enqueue_scripts', array( $this, 'assets' ) );
		add_filter( 'admin_body_class', array( $this, 'body_class' ) );
		add_action( 'admin_post_yalla_activate', array( $this, 'handle_activate' ) );
		add_action( 'admin_post_yalla_deactivate', array( $this, 'handle_deactivate' ) );
		add_action( 'admin_post_yalla_check', array( $this, 'handle_check' ) );
		add_action( 'admin_post_yalla_waabek_numbers', array( $this, 'handle_waabek_numbers' ) );
		add_action( 'admin_post_yalla_pretty_links', array( $this, 'handle_pretty_links' ) );
		add_action( 'admin_post_yalla_save_settings', array( $this, 'handle_save' ) );
		add_action( 'admin_post_yalla_reset_settings', array( $this, 'handle_reset' ) );
		add_action( 'admin_post_yalla_device_signout', array( $this, 'handle_device_signout' ) );
		add_action( 'admin_post_yalla_devices_reset', array( $this, 'handle_devices_reset' ) );
		add_action( 'admin_post_yalla_grade', array( $this, 'handle_grade' ) );
		add_action( 'admin_post_yalla_qa_reply', array( $this, 'handle_qa_reply' ) );
		add_action( 'admin_post_yalla_review_status', array( $this, 'handle_review_status' ) );
		add_action( 'admin_post_yalla_announce', array( $this, 'handle_announce' ) );
		add_action( 'admin_post_yalla_announce_delete', array( $this, 'handle_announce_delete' ) );
		add_action( 'admin_init', array( $this, 'maybe_route' ) );
		add_action( 'admin_init', array( __CLASS__, 'flush_after_switch' ) );
		add_filter( 'login_redirect', array( $this, 'login_redirect' ), 20, 3 );
		( new Cleanup( $this->settings ) )->register();
		( new WP_Frame( $this, $this->settings, $this->license ) )->register();
		( new Admin_Bar( $this->settings, $this ) )->register();
		( new \YallaLMS\Demo\Demo() )->register();
	}

	public static function url( $view = 'dashboard', array $args = array() ) {
		return add_query_arg(
			array_merge(
				array(
					'page' => self::SLUG,
					'view' => $view,
				),
				$args
			),
			admin_url( 'admin.php' )
		);
	}

	/** Rows per page in Yalla Admin lists (Settings › General › Pagination). */
	public static function per_page() {
		$n = (int) yalla_lms()->settings()->get( 'general.pagination', 20 );
		return max( 5, min( 100, $n > 0 ? $n : 20 ) );
	}

	public function user_can_use( $user = null ) {
		$user = $user ? $user : wp_get_current_user();
		if ( ! $user || ! $user->exists() ) {
			return false;
		}
		if ( user_can( $user, 'manage_options' ) || Access::is_team( $user ) ) {
			return true;
		}
		foreach ( (array) $this->settings->get( 'admin.who_uses_it', array() ) as $label ) {
			if ( isset( self::ROLE_MAP[ $label ] ) && in_array( self::ROLE_MAP[ $label ], (array) $user->roles, true ) ) {
				return true;
			}
		}
		return false;
	}

	private function is_screen() {
		return is_admin() && isset( $_GET['page'] ) && self::SLUG === $_GET['page']; // phpcs:ignore WordPress.Security.NonceVerification
	}

	public function menu() {
		// Settings › Yalla Admin › Who Uses It: no menu item for roles that can't open it.
		if ( ! $this->user_can_use() ) {
			return;
		}
		$cap = current_user_can( 'manage_options' ) ? 'manage_options' : 'read';
		add_menu_page(
			'Yalla LMS',
			'Yalla LMS',
			$cap,
			self::SLUG,
			array( $this, 'render' ),
			$this->menu_icon(),
			2
		);
	}

	/** The Yallapp mark as a data URI for the WordPress menu (WordPress tints it). */
	private function menu_icon() {
		$svg = file_get_contents( YALLA_LMS_DIR . 'assets/img/yalla-mark-light.svg' ); // phpcs:ignore WordPress.WP.AlternativeFunctions
		return 'data:image/svg+xml;base64,' . base64_encode( (string) $svg ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions
	}

	public function body_class( $classes ) {
		return $this->is_screen() ? $classes . ' yl-fullscreen' : $classes;
	}

	public function assets() {
		if ( ! $this->is_screen() ) {
			return;
		}
		wp_enqueue_style( 'yalla-fonts', 'https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400;500;600;700;800&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap', array(), null ); // phpcs:ignore WordPress.WP.EnqueuedResourceParameters
		wp_enqueue_style( 'yalla-admin', UI::asset( 'css/admin.css' ), array(), YALLA_LMS_VERSION );
		wp_enqueue_script( 'yalla-admin', UI::asset( 'js/admin.js' ), array(), YALLA_LMS_VERSION, true );
		wp_localize_script(
			'yalla-admin',
			'yallaAdmin',
			array(
				'rest'    => esc_url_raw( rest_url() ),
				'nonce'   => wp_create_nonce( 'wp_rest' ),
				'courses' => self::url( 'courses' ),
				'builder' => self::url( 'course' ),
				'i18n'    => array(
					'sent'         => __( 'Sent.', 'yalla-lms' ),
					'failed'       => __( 'Failed.', 'yalla-lms' ),
					'network'      => __( 'Could not reach the site.', 'yalla-lms' ),
					'noCourse'     => __( 'Could not create the course.', 'yalla-lms' ),
					'defaultSound' => __( 'Default sound', 'yalla-lms' ),
					'noSound'      => __( 'No sound', 'yalla-lms' ),
				),
			)
		);
		/*
		 * The Yalla Admin frame is a fixed, overflow:hidden layer: it must never scroll. A browser still scrolls
		 * it when it focuses a control placed outside the visible area, which shows an empty dark screen. These
		 * two lines are printed in the page itself, so they apply even where a server or browser cache still
		 * serves an older admin.css or admin.js.
		 */
		wp_add_inline_style( 'yalla-admin', '.yl-seg label,.yl-chips label,.yb-rad,.ye-chip{position:relative}.yl-root .yl-seg input,.yl-root .yl-chips input,.yl-root .yb-rad input,.yl-root .ye-chip input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;pointer-events:none}' );
		wp_add_inline_script( 'yalla-admin', '(function(){var r=document.querySelector(".yl-root");if(!r)return;function k(){if(r.scrollTop||r.scrollLeft){r.scrollTop=0;r.scrollLeft=0;}}r.addEventListener("scroll",k);r.addEventListener("focusin",function(){setTimeout(k,0);});k();})();', 'before' );
		// Settings: image fields pick from the media library.
		if ( isset( $_GET['view'] ) && 'settings' === $_GET['view'] && current_user_can( 'upload_files' ) ) { // phpcs:ignore WordPress.Security.NonceVerification
			wp_enqueue_media();
		}
		// Yalla SEO: images from the media library, the Auto SEO scanner.
		if ( isset( $_GET['view'] ) && 'seo' === $_GET['view'] && Access::can( 'seo' ) ) { // phpcs:ignore WordPress.Security.NonceVerification
			wp_enqueue_media();
			wp_enqueue_style( 'yalla-seo-admin', UI::asset( 'css/seo-admin.css' ), array( 'yalla-admin' ), YALLA_LMS_VERSION );
			wp_enqueue_script( 'yalla-seo-admin', UI::asset( 'js/seo-admin.js' ), array( 'yalla-admin' ), YALLA_LMS_VERSION, true );
			wp_localize_script(
				'yalla-seo-admin',
				'yallaSeo',
				array(
					'ajax'  => admin_url( 'admin-ajax.php' ),
					'nonce' => wp_create_nonce( 'yalla_lms_seo_scan' ),
					'i18n'  => array(
						'running'  => __( 'Working…', 'yalla-lms' ),
						/* translators: 1: done, 2: total */
						'progress' => __( '%1$d of %2$d', 'yalla-lms' ),
						'done'     => __( 'Done.', 'yalla-lms' ),
						'failed'   => __( 'The scan stopped: the site did not answer. Try again.', 'yalla-lms' ),
						'nothing'  => __( 'Nothing was missing.', 'yalla-lms' ),
						'title'    => __( 'title', 'yalla-lms' ),
						'desc'     => __( 'description', 'yalla-lms' ),
						'kw'       => __( 'keywords', 'yalla-lms' ),
						'alt'      => __( 'alt text', 'yalla-lms' ),
						'edit'     => __( 'Edit', 'yalla-lms' ),
						'pickOne'  => __( 'Choose at least one thing to fill in.', 'yalla-lms' ),
					),
				)
			);
		}
		// Translations: the editor's list and saving.
		if ( isset( $_GET['view'] ) && 'translations' === $_GET['view'] && \YallaLMS\I18n\Translations_Admin::allowed() ) { // phpcs:ignore WordPress.Security.NonceVerification
			wp_enqueue_style( 'yalla-translations', UI::asset( 'css/translations.css' ), array( 'yalla-admin' ), YALLA_LMS_VERSION );
			wp_enqueue_script( 'yalla-translations', UI::asset( 'js/translations.js' ), array( 'yalla-admin' ), YALLA_LMS_VERSION, true );
			wp_localize_script(
				'yalla-translations',
				'yallaI18n',
				array(
					'ajax'  => admin_url( 'admin-ajax.php' ),
					'nonce' => wp_create_nonce( \YallaLMS\I18n\Translations_Admin::NONCE ),
					'i18n'  => array(
						'loading'   => __( 'Loading…', 'yalla-lms' ),
						'empty'     => __( 'No texts match.', 'yalla-lms' ),
						'failed'    => __( 'The site did not answer. Try again.', 'yalla-lms' ),
						'saved'     => __( 'Saved', 'yalla-lms' ),
						'saving'    => __( 'Saving…', 'yalla-lms' ),
						'notSaved'  => __( 'Not saved. Try again.', 'yalla-lms' ),
						'original'  => __( 'Original', 'yalla-lms' ),
						'shipped'   => __( 'Current translation', 'yalla-lms' ),
						'none'      => __( 'Not translated yet', 'yalla-lms' ),
						'yours'     => __( 'Your wording', 'yalla-lms' ),
						'changed'   => __( 'Changed', 'yalla-lms' ),
						'undo'      => __( 'Back to the original', 'yalla-lms' ),
						'context'   => __( 'Where', 'yalla-lms' ),
						/* translators: %s: example numbers, e.g. "3, 4, 5" */
						'form'      => __( 'For numbers like %s', 'yalla-lms' ),
						'prev'      => __( 'Previous', 'yalla-lms' ),
						'next'      => __( 'Next', 'yalla-lms' ),
						/* translators: 1: page, 2: pages */
						'page'      => __( 'Page %1$d of %2$d', 'yalla-lms' ),
						/* translators: 1: translated, 2: total */
						'statDone'  => __( '%1$d of %2$d translated', 'yalla-lms' ),
						/* translators: %d: number of texts */
						'statMine'  => __( '%d changed by you', 'yalla-lms' ),
						'keepCodes' => __( 'Keep the codes that start with a percent sign as they are: the site puts names and numbers in their place.', 'yalla-lms' ),
					),
				)
			);
		}
		// Students › Enrol students: the list, the batches and the report.
		if ( isset( $_GET['view'] ) && 'enrol' === $_GET['view'] && Bulk_Enrol::allowed() ) { // phpcs:ignore WordPress.Security.NonceVerification
			wp_enqueue_style( 'yalla-bulk-enrol', UI::asset( 'css/bulk-enrol.css' ), array( 'yalla-admin' ), YALLA_LMS_VERSION );
			wp_enqueue_script( 'yalla-bulk-enrol', UI::asset( 'js/bulk-enrol.js' ), array( 'yalla-admin' ), YALLA_LMS_VERSION, true );
			wp_localize_script(
				'yalla-bulk-enrol',
				'yallaEnrol',
				array(
					'ajax'  => admin_url( 'admin-ajax.php' ),
					'nonce' => wp_create_nonce( Bulk_Enrol::NONCE ),
					'batch' => Bulk_Enrol::BATCH,
					'i18n'  => array(
						'searching'       => __( 'Searching…', 'yalla-lms' ),
						'noMatch'         => __( 'No students match.', 'yalla-lms' ),
						'add'             => __( 'Add', 'yalla-lms' ),
						'added'           => __( 'Added', 'yalla-lms' ),
						'remove'          => __( 'Remove', 'yalla-lms' ),
						/* translators: %d: number of people */
						'ready'           => __( 'People in the list: %d', 'yalla-lms' ),
						/* translators: %d: number of courses */
						'chosen'          => __( 'Courses chosen: %d', 'yalla-lms' ),
						'needCourse'      => __( 'Choose at least one course.', 'yalla-lms' ),
						'needPeople'      => __( 'Add at least one student.', 'yalla-lms' ),
						/* translators: 1: number of people 2: number of courses */
						'confirmOff'      => __( 'Remove the people in the list (%1$d) from the chosen courses (%2$d)? Their progress is kept, so enrolling them again brings it back.', 'yalla-lms' ),
						/* translators: 1: done 2: total */
						'progress'        => __( '%1$d of %2$d', 'yalla-lms' ),
						'done'            => __( 'Done.', 'yalla-lms' ),
						'stopped'         => __( 'Stopped: the site did not answer. The people before this point are done; start again to finish the rest.', 'yalla-lms' ),
						'fileRead'        => __( 'The file could not be read. Save it as CSV (comma separated) and try again.', 'yalla-lms' ),
						/* translators: %d: number of people */
						'fromFile'        => __( 'People read from the file: %d', 'yalla-lms' ),
						'person'          => __( 'Student', 'yalla-lms' ),
						'result'          => __( 'Result', 'yalla-lms' ),
						'download'        => __( 'Download the report (CSV)', 'yalla-lms' ),
						'st_enrolled'     => __( 'Enrolled', 'yalla-lms' ),
						'st_already'      => __( 'Already enrolled', 'yalla-lms' ),
						'st_removed'      => __( 'Removed', 'yalla-lms' ),
						'st_not_enrolled' => __( 'Wasn’t enrolled', 'yalla-lms' ),
						'st_failed'       => __( 'Failed', 'yalla-lms' ),
						'p_created'       => __( 'New account', 'yalla-lms' ),
						'p_not_found'     => __( 'No account', 'yalla-lms' ),
						'p_invalid'       => __( 'Not an email or phone number', 'yalla-lms' ),
						'p_failed'        => __( 'The account could not be made', 'yalla-lms' ),
					),
				)
			);
		}
		// Import: the steps and the report.
		if ( isset( $_GET['view'] ) && 'import' === $_GET['view'] && Importer::allowed() ) { // phpcs:ignore WordPress.Security.NonceVerification
			wp_enqueue_style( 'yalla-import', UI::asset( 'css/import.css' ), array( 'yalla-admin' ), YALLA_LMS_VERSION );
			wp_enqueue_script( 'yalla-import', UI::asset( 'js/import.js' ), array( 'yalla-admin' ), YALLA_LMS_VERSION, true );
			wp_localize_script(
				'yalla-import',
				'yallaImport',
				array(
					'ajax'  => admin_url( 'admin-ajax.php' ),
					'nonce' => wp_create_nonce( Importer::NONCE ),
					'batch' => \YallaLMS\Import\Tutor::BATCH,
					'i18n'  => array(
						/* translators: %d: number of courses */
						'chosen'        => __( 'Courses chosen: %d', 'yalla-lms' ),
						'needCourse'    => __( 'Choose at least one course.', 'yalla-lms' ),
						'done'          => __( 'Done.', 'yalla-lms' ),
						'stopped'       => __( 'Stopped: the site did not answer. What was moved before this point stays; start again to finish the rest.', 'yalla-lms' ),
						'working'       => __( 'Moving…', 'yalla-lms' ),
						'wasMoved'      => __( 'Moved before: only new students and posts are added.', 'yalla-lms' ),
						/* translators: 1: lessons 2: exams 3: questions 4: assignments */
						'contentLine'   => __( 'Lessons: %1$d · Exams: %2$d · Questions: %3$d · Assignments: %4$d', 'yalla-lms' ),
						/* translators: 1: students 2: finished lessons 3: quiz results 4: finished courses */
						'peopleLine'    => __( 'Students: %1$d · Finished lessons: %2$d · Quiz results: %3$d · Finished courses: %4$d', 'yalla-lms' ),
						/* translators: %d: number of students */
						'already'       => __( 'Already here: %d', 'yalla-lms' ),
						/* translators: %d: number of enrolments */
						'skipped'       => __( 'Left out (unpaid or no account): %d', 'yalla-lms' ),
						/* translators: 1: reviews 2: Q&A posts 3: announcements */
						'communityLine' => __( 'Reviews: %1$d · Q&A posts: %2$d · Announcements: %3$d', 'yalla-lms' ),
						/* translators: %d: number of notes */
						'notes'         => __( 'Notes (%d)', 'yalla-lms' ),
						'edit'          => __( 'Open in the course builder', 'yalla-lms' ),
						'moved'         => __( 'Moved', 'yalla-lms' ),
						's_courses'     => __( 'Courses', 'yalla-lms' ),
						's_lessons'     => __( 'Lessons', 'yalla-lms' ),
						's_exams'       => __( 'Exams', 'yalla-lms' ),
						's_questions'   => __( 'Questions', 'yalla-lms' ),
						's_enrolled'    => __( 'Enrolments', 'yalla-lms' ),
						's_attempts'    => __( 'Quiz results', 'yalla-lms' ),
					),
				)
			);
		}
		// phpcs:ignore WordPress.Security.NonceVerification
		if ( isset( $_GET['view'] ) && 'course' === $_GET['view'] ) {
			wp_enqueue_media();
			wp_enqueue_style( 'yalla-builder', UI::asset( 'css/course-builder.css' ), array( 'yalla-admin' ), YALLA_LMS_VERSION );
			wp_enqueue_script( 'yalla-builder', UI::asset( 'js/course-builder.js' ), array( 'yalla-admin', 'wp-i18n' ), YALLA_LMS_VERSION, true );
			wp_set_script_translations( 'yalla-builder', 'yalla-lms', YALLA_LMS_DIR . 'languages' );
		}
	}

	/** Sends allowed users from the WordPress dashboard to Yalla Admin; handles the Yallapp connect return. */
	public function maybe_route() {
		global $pagenow;
		if ( wp_doing_ajax() ) {
			return;
		}
		// phpcs:disable WordPress.Security.NonceVerification -- the state check in claim() protects this.
		if ( $this->is_screen() && isset( $_GET['yallapp_grant'], $_GET['state'] ) && current_user_can( 'manage_options' ) ) {
			$result = $this->license->claim( sanitize_text_field( wp_unslash( $_GET['yallapp_grant'] ) ), sanitize_text_field( wp_unslash( $_GET['state'] ) ) );
			$this->flash( is_wp_error( $result ) ? array( 'b', $result->get_error_message() ) : array( 'ok', __( 'Yalla LMS is active on this site.', 'yalla-lms' ) ) );
			wp_safe_redirect( self::url() );
			exit;
		}
		// phpcs:enable
		if ( 'index.php' === $pagenow && empty( $_GET['classic'] ) && $this->settings->enabled( 'admin.use_yalla_admin' ) && $this->user_can_use() ) { // phpcs:ignore WordPress.Security.NonceVerification
			wp_safe_redirect( self::url() );
			exit;
		}
	}

	public function login_redirect( $redirect_to, $requested, $user ) {
		if ( $user instanceof \WP_User && $this->settings->enabled( 'admin.use_yalla_admin' ) && $this->settings->enabled( 'admin.open_yalla_admin_after_sign_in' ) && $this->user_can_use( $user ) ) {
			if ( '' === $requested || admin_url() === $requested || false !== strpos( (string) $requested, 'wp-admin/index.php' ) ) {
				return self::url();
			}
		}
		return $redirect_to;
	}

	/* ---------------------------------------------------------------- views */

	public function render() {
		if ( ! $this->user_can_use() ) {
			wp_die( esc_html__( 'You do not have access to Yalla Admin.', 'yalla-lms' ) );
		}
		$state = $this->license->state();
		$theme = strtolower( (string) $this->settings->get( 'admin.admin_theme', 'Dark' ) );
		$theme = in_array( $theme, array( 'light', 'dark', 'auto' ), true ) ? $theme : 'dark';
		$flash = $this->take_flash();

		if ( in_array( $state, array( 'none', 'invalid' ), true ) ) {
			UI::template(
				'admin/activation',
				array(
					'theme'   => $theme,
					'state'   => $state,
					'status'  => $this->license->status(),
					'flash'   => $flash,
					'connect' => current_user_can( 'manage_options' ) ? $this->license->connect_url( self::url() ) : '',
				)
			);
			return;
		}

		$view  = isset( $_GET['view'] ) ? sanitize_key( $_GET['view'] ) : 'dashboard'; // phpcs:ignore WordPress.Security.NonceVerification
		$views = array( 'dashboard', 'settings', 'students', 'courses', 'course', 'assignments', 'qa', 'announcements', 'exams', 'exam', 'bank', 'results', 'reports', 'instructors', 'certificates', 'live', 'demo', 'gradebook', 'notifications', 'withdrawals', 'memberships', 'seo', 'campaigns', 'team', 'translations', 'enrol', 'import' );
		/**
		 * Views another plugin draws inside Yalla Admin (with the action yalla_lms_admin_view_{view}).
		 *
		 * @param string[] $views View keys.
		 */
		$views = (array) apply_filters( 'yalla_lms_admin_views', $views );
		if ( ! in_array( $view, $views, true ) ) {
			$view = 'soon';
		}
		if ( 'soon' !== $view && ! self::can_open( $view ) ) {
			$view = 'dashboard';
		}
		// Exam screens whose templates have longer names (unless another plugin draws them).
		if ( ! has_action( 'yalla_lms_admin_view_' . $view ) ) {
			$view = 'bank' === $view ? 'question-bank' : ( 'results' === $view ? 'exam-results' : $view );
		}

		UI::template(
			'admin/shell',
			array(
				'admin'    => $this,
				'settings' => $this->settings,
				'license'  => $this->license,
				'state'    => $state,
				'theme'    => $theme,
				'view'     => $view,
				'flash'    => $flash,
				'nav'      => $this->nav(),
			)
		);
	}

	/**
	 * Sidebar. Items whose screens arrive in a later phase say "Soon".
	 */
	public function nav() {
		$sections = array(
			''         => array( array( 'dashboard', 'layout-dashboard', __( 'Dashboard', 'yalla-lms' ), true ), array( 'reports', 'chart-line', __( 'Reports', 'yalla-lms' ), true ) ),
			'Learning' => array( array( 'courses', 'book-open', __( 'Courses', 'yalla-lms' ), true ), array( 'exams', 'clipboard-check', __( 'Exams', 'yalla-lms' ), true ), array( 'bank', 'layers', __( 'Question Bank', 'yalla-lms' ), true ), array( 'results', 'bar-chart', __( 'Exam Results', 'yalla-lms' ), true ), array( 'assignments', 'notebook-pen', __( 'Assignments', 'yalla-lms' ), true ), array( 'gradebook', 'trophy', __( 'Gradebook', 'yalla-lms' ), true ), array( 'live', 'video', __( 'Live Classes', 'yalla-lms' ), true ), array( 'certificates', 'award', __( 'Certificates', 'yalla-lms' ), true ) ),
			'People'   => array( array( 'students', 'users', __( 'Students', 'yalla-lms' ), true ), array( 'instructors', 'graduation-cap', __( 'Instructors', 'yalla-lms' ), true ), array( 'qa', 'messages-square', __( 'Q&A', 'yalla-lms' ), true ), array( 'announcements', 'megaphone', __( 'Announcements', 'yalla-lms' ), true ) ),
			'Store'    => \YallaLMS\Payments\WooCommerce::store_nav( array( array( 'orders', 'receipt', __( 'Orders', 'yalla-lms' ), false ), array( 'products', 'package', __( 'Products & Bundles', 'yalla-lms' ), false ), array( 'coupons', 'ticket', __( 'Coupons', 'yalla-lms' ), false ) ) ),
			'Site'     => array( array( 'pages', 'file-text', __( 'Pages & Blog', 'yalla-lms' ), false, admin_url( 'edit.php?post_type=page' ) ), array( 'media', 'image', __( 'Media', 'yalla-lms' ), false, admin_url( 'upload.php' ) ), array( 'theme', 'palette', __( 'Theme', 'yalla-lms' ), true, self::theme_url() ), array( 'templates', 'layers', __( 'Templates', 'yalla-lms' ), true, self::templates_url() ), array( 'seo', 'search', __( 'SEO', 'yalla-lms' ), true ), array( 'translations', 'globe', __( 'Translations', 'yalla-lms' ), true ) ),
			'System'   => array( array( 'settings', 'shield-check', __( 'Content Protection', 'yalla-lms' ), true, self::url( 'settings', array( 'tab' => 'protection' ) ) ), array( 'settings', 'key-round', __( 'Login & OTP', 'yalla-lms' ), true, self::url( 'settings', array( 'tab' => 'login' ) ) ), array( 'settings', 'smartphone', __( 'Mobile App', 'yalla-lms' ), true, self::url( 'settings', array( 'tab' => 'yallapp' ) ) ), array( 'settings', 'settings', __( 'Settings', 'yalla-lms' ), true, self::url( 'settings' ) ) ),
		);
		// Memberships and, with the marketplace on, instructor withdrawals (administrators only).
		$sections['Store'][] = array( 'memberships', 'repeat', __( 'Memberships', 'yalla-lms' ), true );
		if ( \YallaLMS\Payments\Marketplace::enabled() ) {
			$sections['Store'][] = array( 'withdrawals', 'wallet', __( 'Withdrawals', 'yalla-lms' ), true );
		}
		// Promotional emails, and the team with its roles.
		$sections['People'][] = array( 'campaigns', 'mail', __( 'Email Campaigns', 'yalla-lms' ), true );
		$sections['People'][] = array( 'team', 'shield-check', __( 'Team & Permissions', 'yalla-lms' ), true );
		// Moving from another course plugin.
		$sections['System'][] = array( 'import', 'import', __( 'Import courses', 'yalla-lms' ), true );
		/**
		 * The side menu: group => items of array( view, icon, label, ready[, href] ).
		 *
		 * @param array $sections Groups.
		 */
		$sections = (array) apply_filters( 'yalla_lms_admin_nav', $sections );
		// Only what this user can open: an instructor isn't sent to screens that bounce them back to the dashboard.
		foreach ( $sections as $group => $items ) {
			$sections[ $group ] = array_values(
				array_filter(
					$items,
					function ( $it ) {
						return self::can_open( $it[0] );
					}
				)
			);
			if ( ! $sections[ $group ] ) {
				unset( $sections[ $group ] );
			}
		}
		// Settings › Yalla Admin › Menu Groups: the admin's order.
		return self::order_groups( $sections, (array) $this->settings->get( 'admin.menu_groups', array() ) );
	}

	/**
	 * Whether the current user can open a menu item's screen.
	 *
	 * @param string $item Menu item key (a view, or a store/site screen).
	 * @return bool
	 */
	public static function can_open( $item ) {
		/**
		 * Whether the current user can open a screen another plugin adds (null: Yalla LMS decides).
		 *
		 * @param bool|null $can  Answer.
		 * @param string    $item Menu item key.
		 */
		$can = apply_filters( 'yalla_lms_admin_can_open', null, $item );
		if ( null !== $can ) {
			return (bool) $can;
		}
		$caps = array(
			'orders'    => 'edit_shop_orders',
			'products'  => 'edit_products',
			'coupons'   => 'edit_shop_coupons',
			'pages'     => 'edit_pages',
			'media'     => 'upload_files',
			'theme'     => 'edit_theme_options',
			'templates' => 'edit_theme_options',
		);
		// Areas a team role can be given (Yalla Admin › Team & Permissions); administrators have them all.
		$areas = array(
			'students'     => 'students',
			'instructors'  => 'instructors',
			'memberships'  => 'memberships',
			'seo'          => 'seo',
			'campaigns'    => 'campaigns',
			'translations' => 'translations',
		);
		if ( in_array( $item, array( 'dashboard', 'notifications' ), true ) ) {
			return true; // Open to everyone who can use Yalla Admin (a shop manager, too).
		}
		if ( 'enrol' === $item ) {
			return Bulk_Enrol::allowed(); // Enrolling for free: administrators.
		}
		if ( 'import' === $item ) {
			return Importer::allowed();
		}
		if ( in_array( $item, array( 'settings', 'demo', 'withdrawals', 'team' ), true ) ) {
			return current_user_can( 'manage_options' );
		}
		if ( 'reports' === $item ) {
			return current_user_can( 'teach_yalla_lms' ) || Access::can( 'reports' );
		}
		if ( isset( $areas[ $item ] ) ) {
			return Access::can( $areas[ $item ] );
		}
		if ( isset( $caps[ $item ] ) ) {
			return current_user_can( $caps[ $item ] );
		}
		// The learning screens: courses, exams, question bank, results, assignments, gradebook, live classes, certificates, Q&A, announcements.
		return current_user_can( 'teach_yalla_lms' ) || current_user_can( 'manage_options' );
	}

	/**
	 * Puts the menu groups in the order chosen in Settings › Yalla Admin ›
	 * Menu Groups ("Dashboard and Reports" is the group without a heading).
	 * Groups left out of the order keep their place after the ordered ones.
	 *
	 * @param array    $sections Group => items.
	 * @param string[] $order    Group names, e.g. "People", "Learning".
	 * @return array
	 */
	public static function order_groups( array $sections, array $order ) {
		$out = array();
		foreach ( $order as $name ) {
			$key = 'Dashboard and Reports' === $name ? '' : (string) $name;
			if ( array_key_exists( $key, $sections ) && ! array_key_exists( $key, $out ) ) {
				$out[ $key ] = $sections[ $key ];
			}
		}
		foreach ( $sections as $key => $items ) {
			if ( ! array_key_exists( $key, $out ) ) {
				$out[ $key ] = $items;
			}
		}
		return $out;
	}

	/** Starter templates: the theme's gallery when the Yalla theme is active, else this plugin's demo content screen. */
	public static function templates_url() {
		return function_exists( 'yalla_theme_tpl_all' ) && current_user_can( 'edit_theme_options' ) ? admin_url( 'themes.php?page=yalla-templates' ) : self::url( 'demo' );
	}

	/** Theme: the Customizer when the Yalla theme is active, else Appearance › Themes. */
	public static function theme_url() {
		$yalla = 'yalla' === get_template() || 'Yalla' === wp_get_theme( get_template() )->get( 'Name' );
		return $yalla && current_user_can( 'customize' ) ? admin_url( 'customize.php?return=' . rawurlencode( self::url() ) ) : admin_url( 'themes.php' );
	}

	/* ------------------------------------------------------------- handlers */

	public function handle_activate() {
		$this->guard( 'yalla_activate' );
		$code   = isset( $_POST['code'] ) ? sanitize_text_field( wp_unslash( $_POST['code'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification -- guard() checked it.
		$result = $this->license->activate( $code );
		// A real code that doesn't own Yalla LMS: show what it can buy, with this code's plan discount.
		if ( is_wp_error( $result ) && 'license_not_for_site' === $result->get_error_code() ) {
			set_transient( 'yalla_lms_offer_key_' . get_current_user_id(), \YallaLMS\License\License_Client::normalize_key( $code ), HOUR_IN_SECONDS );
		}
		\YallaLMS\License\Offer::forget();
		$this->flash( is_wp_error( $result ) ? array( 'b', $result->get_error_message() ) : array( 'ok', __( 'Yalla LMS is active on this site.', 'yalla-lms' ) ) );
		wp_safe_redirect( self::url() );
		exit;
	}

	public function handle_deactivate() {
		$this->guard( 'yalla_deactivate' );
		$released = $this->license->deactivate();
		$this->flash( is_wp_error( $released ) ? array( 'b', $released->get_error_message() ) : array( 'ok', __( 'The code was released. You can activate it on another site from your Yallapp dashboard.', 'yalla-lms' ) ) );
		wp_safe_redirect( self::url() );
		exit;
	}

	public function handle_check() {
		$this->guard( 'yalla_check' );
		\YallaLMS\License\Offer::forget();
		$result = $this->license->check();
		$this->flash( is_wp_error( $result ) ? array( 'b', $result->get_error_message() ) : array( 'ok', __( 'Checked with Yallapp just now.', 'yalla-lms' ) ) );
		wp_safe_redirect( self::url( 'settings', array( 'tab' => 'license' ) ) );
		exit;
	}

	/** The banner's "Use Post name links": Settings › Permalinks › Post name. */
	/** Writes the rewrite rules (and .htaccess) asked for by handle_pretty_links(). */
	public static function flush_after_switch() {
		if ( get_option( 'yalla_lms_flush_rewrites' ) && current_user_can( 'manage_options' ) ) {
			delete_option( 'yalla_lms_flush_rewrites' );
			flush_rewrite_rules( true );
		}
	}

	public function handle_pretty_links() {
		$this->guard( 'yalla_pretty_links' );
		if ( '' === (string) get_option( 'permalink_structure' ) ) {
			global $wp_rewrite;
			$wp_rewrite->set_permalink_structure( '/%postname%/' );
			// set_permalink_structure() drops the endpoints added on this request
			// (WooCommerce's order-received and account pages), so the rules and
			// .htaccess are written on the next admin page, once every plugin added them.
			delete_option( 'rewrite_rules' );
			update_option( 'yalla_lms_flush_rewrites', 1, true );
		}
		$this->flash( array( 'ok', __( 'Links now use post names, for example /courses/your-course/.', 'yalla-lms' ) ) );
		wp_safe_redirect( self::url( 'dashboard' ) );
		exit;
	}

	/** Settings › Login & Registration › Sending Number › Refresh the list. */
	public function handle_waabek_numbers() {
		$this->guard( 'yalla_waabek_numbers' );
		$client = yalla_lms()->waabek();
		if ( $client ) {
			$client->forget_instances();
			$list = $client->instances( true );
			if ( is_wp_error( $list ) ) {
				$this->flash( array( 'b', $list->get_error_message() ) );
			} else {
				/* translators: %d: number of WhatsApp numbers */
				$this->flash( array( 'ok', sprintf( _n( '%d WhatsApp number loaded from Waabek.', '%d WhatsApp numbers loaded from Waabek.', count( $list ), 'yalla-lms' ), count( $list ) ) ) );
			}
		}
		wp_safe_redirect( self::url( 'settings', array( 'tab' => 'login' ) ) );
		exit;
	}

	public function handle_save() {
		$this->guard( 'yalla_save_settings' );
		$tab = isset( $_POST['tab'] ) ? sanitize_key( $_POST['tab'] ) : 'general'; // phpcs:ignore WordPress.Security.NonceVerification
		if ( ! yalla_lms()->gate()->can_write() ) {
			$this->flash( array( 'b', __( 'Your Yallapp plan has ended, so settings are read-only. Renew it from your Yallapp dashboard.', 'yalla-lms' ) ) );
		} else {
			$input = isset( $_POST['s'] ) && is_array( $_POST['s'] ) ? $_POST['s'] : array(); // phpcs:ignore WordPress.Security.NonceVerification, WordPress.Security.ValidatedSanitizedInput -- sanitised per field by the schema.
			$this->settings->update( $this->settings->sanitize_tab( $tab, $input ) );
			$this->flash( array( 'ok', __( 'Settings saved.', 'yalla-lms' ) ) );
			do_action( 'yalla_lms_settings_saved', $tab );
		}
		wp_safe_redirect( self::url( 'settings', array( 'tab' => $tab ) ) );
		exit;
	}

	/** Settings › any tab › Reset to defaults. */
	public function handle_reset() {
		$this->guard( 'yalla_reset_settings' );
		$tab = isset( $_POST['tab'] ) ? sanitize_key( $_POST['tab'] ) : 'general'; // phpcs:ignore WordPress.Security.NonceVerification -- guard() checked it.
		if ( ! yalla_lms()->gate()->can_write() ) {
			$this->flash( array( 'b', __( 'Your Yallapp plan has ended, so settings are read-only. Renew it from your Yallapp dashboard.', 'yalla-lms' ) ) );
		} elseif ( 'license' !== $tab ) {
			$this->settings->reset_tab( $tab );
			$this->flash( array( 'ok', __( 'This tab is back to its default settings.', 'yalla-lms' ) ) );
			do_action( 'yalla_lms_settings_saved', $tab );
		}
		wp_safe_redirect( self::url( 'settings', array( 'tab' => $tab ) ) );
		exit;
	}

	public function handle_device_signout() {
		$this->guard( 'yalla_device_signout', 'students' );
		$user   = isset( $_POST['user'] ) ? absint( $_POST['user'] ) : 0; // phpcs:ignore WordPress.Security.NonceVerification -- guard() checked it.
		$device = isset( $_POST['device'] ) ? absint( $_POST['device'] ) : 0; // phpcs:ignore WordPress.Security.NonceVerification
		$ok     = self::may_act_on( $user ) && yalla_lms()->protection() && yalla_lms()->protection()->devices()->sign_out( $user, $device, 'admin' );
		$this->flash( $ok ? array( 'ok', __( 'That device was signed out.', 'yalla-lms' ) ) : array( 'b', __( 'That device was already signed out.', 'yalla-lms' ) ) );
		wp_safe_redirect( self::url( 'students', array( 'user' => $user ) ) );
		exit;
	}

	public function handle_devices_reset() {
		$this->guard( 'yalla_devices_reset', 'students' );
		$user = isset( $_POST['user'] ) ? absint( $_POST['user'] ) : 0; // phpcs:ignore WordPress.Security.NonceVerification -- guard() checked it.
		if ( ! self::may_act_on( $user ) ) {
			wp_die( esc_html__( 'You do not have permission to do this.', 'yalla-lms' ), 403 );
		}
		if ( $user && yalla_lms()->protection() ) {
			yalla_lms()->protection()->devices()->reset( $user );
		}
		$this->flash( array( 'ok', __( 'The student was signed out on every device.', 'yalla-lms' ) ) );
		wp_safe_redirect( self::url( 'students', array( 'user' => $user ) ) );
		exit;
	}

	public function handle_grade() {
		check_admin_referer( 'yalla_grade' );
		$sid = isset( $_POST['sub'] ) ? absint( $_POST['sub'] ) : 0;
		$row = \YallaLMS\Courses\Assignments::get( $sid );
		if ( ! $row || ! \YallaLMS\Courses\Assignments::can_grade( (int) $row['course_id'] ) ) {
			wp_die( esc_html__( 'You can’t grade this submission.', 'yalla-lms' ), 403 );
		}
		$res = \YallaLMS\Courses\Assignments::grade( $sid, isset( $_POST['points'] ) ? (float) $_POST['points'] : 0, isset( $_POST['feedback'] ) ? sanitize_textarea_field( wp_unslash( $_POST['feedback'] ) ) : '', get_current_user_id() );
		$this->flash( is_wp_error( $res ) ? array( 'b', $res->get_error_message() ) : array( 'ok', $res['passed'] ? __( 'Graded: passed. The student was emailed.', 'yalla-lms' ) : __( 'Graded: not passed yet. The student was emailed.', 'yalla-lms' ) ) );
		wp_safe_redirect( self::url( 'assignments', is_wp_error( $res ) ? array( 'sub' => $sid ) : array() ) );
		exit;
	}

	/** Course team or admins only. The caller has already checked the nonce. */
	private function team_guard( $course_id ) {
		if ( ! $course_id || ! ( current_user_can( 'manage_yalla_lms' ) || \YallaLMS\Courses\Course::can_edit( $course_id ) ) ) {
			wp_die( esc_html__( 'You can’t do this for that course.', 'yalla-lms' ), 403 );
		}
	}

	public function handle_qa_reply() {
		check_admin_referer( 'yalla_qa_reply' );
		$course = isset( $_POST['course'] ) ? absint( $_POST['course'] ) : 0;
		$this->team_guard( $course );
		$res = \YallaLMS\Courses\Community::post_qa( get_current_user_id(), $course, isset( $_POST['body'] ) ? sanitize_textarea_field( wp_unslash( $_POST['body'] ) ) : '', 0, isset( $_POST['q'] ) ? absint( $_POST['q'] ) : 0 );
		$this->flash( is_wp_error( $res ) ? array( 'b', $res->get_error_message() ) : array( 'ok', __( 'Answer posted. The student was emailed.', 'yalla-lms' ) ) );
		wp_safe_redirect( self::url( 'qa' ) );
		exit;
	}

	public function handle_review_status() {
		check_admin_referer( 'yalla_review_status' );
		$id = isset( $_POST['id'] ) ? absint( $_POST['id'] ) : 0;
		$c  = get_comment( $id );
		$this->team_guard( $c ? (int) $c->comment_post_ID : 0 );
		$to = isset( $_POST['to'] ) ? sanitize_key( wp_unslash( $_POST['to'] ) ) : '';
		if ( 'trash' === $to ) {
			wp_delete_comment( $id, true );
			\YallaLMS\Courses\Community::recount( (int) $c->comment_post_ID );
		} else {
			wp_set_comment_status( $id, 'approve' === $to ? 'approve' : 'hold' );
		}
		$this->flash( array( 'ok', __( 'Review updated.', 'yalla-lms' ) ) );
		wp_safe_redirect( self::url( 'qa', array( 'tab' => 'reviews' ) ) );
		exit;
	}

	public function handle_announce() {
		check_admin_referer( 'yalla_announce' );
		$course = isset( $_POST['course'] ) ? absint( $_POST['course'] ) : 0;
		$this->team_guard( $course );
		$res = \YallaLMS\Courses\Community::announce( $course, isset( $_POST['title'] ) ? sanitize_text_field( wp_unslash( $_POST['title'] ) ) : '', isset( $_POST['body'] ) ? wp_kses_post( wp_unslash( $_POST['body'] ) ) : '', ! empty( $_POST['notify'] ), ! empty( $_POST['promo'] ) );
		$this->flash( is_wp_error( $res ) ? array( 'b', $res->get_error_message() ) : array( 'ok', ! empty( $_POST['notify'] ) ? __( 'Published and emailed to the students.', 'yalla-lms' ) : __( 'Published.', 'yalla-lms' ) ) );
		wp_safe_redirect( self::url( 'announcements' ) );
		exit;
	}

	public function handle_announce_delete() {
		check_admin_referer( 'yalla_announce_delete' );
		$id = isset( $_POST['id'] ) ? absint( $_POST['id'] ) : 0;
		$this->team_guard( (int) get_post_field( 'post_parent', $id ) );
		if ( \YallaLMS\Courses\Community::ANNOUNCEMENT === get_post_type( $id ) ) {
			wp_delete_post( $id, true );
		}
		$this->flash( array( 'ok', __( 'Announcement deleted.', 'yalla-lms' ) ) );
		wp_safe_redirect( self::url( 'announcements' ) );
		exit;
	}

	/**
	 * Checks the person and the nonce of an action.
	 *
	 * @param string $action Action (its nonce).
	 * @param string $area   A team area that may do it too ('' for administrators only).
	 */
	private function guard( $action, $area = '' ) {
		if ( ! ( '' === $area ? current_user_can( 'manage_options' ) : Access::can( $area ) ) ) {
			wp_die( esc_html__( 'You do not have permission to do this.', 'yalla-lms' ), 403 );
		}
		check_admin_referer( $action );
	}

	/**
	 * Whether the current person may act on another account from the Students
	 * or Instructors screen: administrators on anyone, the team only on
	 * students and instructors (never on an administrator, an editor, a shop
	 * manager, a team member or themselves).
	 *
	 * @param int $user_id Account.
	 * @return bool
	 */
	public static function may_act_on( $user_id ) {
		if ( current_user_can( 'manage_options' ) ) {
			return true;
		}
		$u = get_userdata( (int) $user_id );
		if ( ! $u || user_can( $u, 'manage_options' ) || Access::is_team( $u ) || get_current_user_id() === (int) $u->ID ) {
			return false;
		}
		return ! array_diff( (array) $u->roles, array( 'subscriber', 'customer', 'yalla_instructor' ) );
	}

	private function flash( array $message ) {
		set_transient( 'yalla_flash_' . get_current_user_id(), $message, 60 );
	}

	private function take_flash() {
		$key = 'yalla_flash_' . get_current_user_id();
		$m   = get_transient( $key );
		delete_transient( $key );
		return is_array( $m ) ? $m : null;
	}
}
