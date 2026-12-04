<?php
/**
 * The authoring screens: the exam builder, the question bank and the
 * library screens (question tags, custom fields, exam categories, import
 * and export), their assets and the data their scripts start with.
 *
 * Other packages fill the builder through:
 *
 * - the action yalla_exams_builder_enqueue (enqueue a script that depends
 *   on the handle yalla-exams-builder) and, in that script,
 *   window.yallaExamsBuilderPanels.push( { id, tab, title, icon, render( el, api ) } )
 *   to draw a panel in a tab of the exam builder (WP6: tab "integrations").
 *   api: { examId, get( key ), set( key, value ), settings, markDirty(), rest, nonce, field( key ) }.
 * - the filter yalla_exams_builder_boot to add data for those scripts.
 *
 * Package WP2 (admin builder) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Admin;

use YallaExams\Core\Access;
use YallaExams\Core\Admin;
use YallaExams\Core\Design;
use YallaExams\Core\Lms;
use YallaExams\Core\Registry;
use YallaExams\Core\Settings;
use YallaExams\Core\UI;
use YallaExams\Grading\Question_Types;
use YallaExams\Models\Category;
use YallaExams\Models\Field;
use YallaExams\Models\Question;
use YallaExams\Models\Tag;

defined( 'ABSPATH' ) || exit;

final class Builder {

	/** Screens this package draws. */
	const VIEWS = array( 'exams', 'exam', 'bank', 'question-tags', 'exam-fields', 'exam-cats', 'exams-transfer' );

	/** The library screens: view => mode of the script. */
	const LIBRARY = array(
		'question-tags'  => 'tags',
		'exam-fields'    => 'fields',
		'exam-cats'      => 'ecats',
		'exams-transfer' => 'transfer',
	);

	public function register() {
		add_action( 'admin_enqueue_scripts', array( $this, 'assets' ), 20 );
		add_filter( 'yalla_exams_admin_views', array( $this, 'views' ) );
		add_filter( 'yalla_exams_exam_settings', array( Exam_Keys::class, 'fields' ) );
		add_filter( 'yalla_exams_save_settings', array( Exam_Keys::class, 'clean' ), 10, 3 );
		( new Library_Rest() )->register();
		( new Transfer() )->register();
		( new \YallaExams\Generator\Generator() )->register();
	}

	/** The library screens. */
	public function views( $views ) {
		$host                    = array( __CLASS__, 'library_screen' );
		$views['question-tags']  = array(
			'label'    => __( 'Question tags', 'yalla-exams' ),
			'icon'     => 'hash',
			'cap'      => 'edit_yalla_exams',
			'render'   => $host,
			'nav'      => false,
			'licensed' => true,
		);
		$views['exam-fields']    = array(
			'label'    => __( 'Custom fields', 'yalla-exams' ),
			'icon'     => 'text-cursor-input',
			'cap'      => 'manage_yalla_exams',
			'render'   => $host,
			'nav'      => false,
			'licensed' => true,
		);
		$views['exam-cats']      = array(
			'label'    => __( 'Exam categories', 'yalla-exams' ),
			'icon'     => 'folder',
			'cap'      => 'manage_yalla_exams',
			'render'   => $host,
			'nav'      => false,
			'licensed' => true,
		);
		$views['exams-transfer'] = array(
			'label'    => __( 'Import and export', 'yalla-exams' ),
			'icon'     => 'import',
			'cap'      => 'edit_yalla_exams',
			'render'   => $host,
			'nav'      => false,
			'licensed' => true,
		);
		return $views;
	}

	/** Draws a library screen: the script fills the host. */
	public static function library_screen( $view ) {
		$mode = isset( self::LIBRARY[ $view ] ) ? self::LIBRARY[ $view ] : 'tags';
		echo '<div id="ye-lib" class="ye ye-lib" data-mode="' . esc_attr( $mode ) . '" aria-busy="true"><div class="yb-loading">' . esc_html__( 'Loading…', 'yalla-exams' ) . '</div></div>';
		self::print_boot( self::boot( array( 'mode' => $mode ) ) );
	}

	/* --------------------------------------------------------------- assets */

	public function assets() {
		$view = Admin::current_view();
		if ( ! in_array( $view, array_merge( self::VIEWS, array( 'results' ) ), true ) ) {
			return;
		}
		wp_enqueue_style( 'yalla-exams-builder-base' );
		wp_enqueue_style( 'yalla-exams-builder', UI::asset( 'css/builder/builder.css' ), array( 'yalla-exams-builder-base' ), YALLA_EXAMS_VERSION );
		if ( 'results' === $view ) {
			return;
		}
		wp_enqueue_style( 'yalla-exams-builder-more', UI::asset( 'css/builder/editor.css' ), array( 'yalla-exams-builder' ), YALLA_EXAMS_VERSION );
		$v    = YALLA_EXAMS_VERSION;
		$deps = array( 'yalla-exams-admin', 'wp-i18n' );
		wp_register_script( 'yalla-exams-bkit', UI::asset( 'js/builder/kit.js' ), $deps, $v, true );
		wp_register_script( 'yalla-exams-bfields', UI::asset( 'js/builder/fields.js' ), array( 'yalla-exams-bkit' ), $v, true );
		wp_register_script( 'yalla-exams-bpreview', UI::asset( 'js/builder/preview.js' ), array( 'yalla-exams-bkit' ), $v, true );
		wp_register_script( 'yalla-exams-blib', UI::asset( 'js/builder/library.js' ), array( 'yalla-exams-bfields' ), $v, true );
		wp_register_script( 'yalla-exams-builder', UI::asset( 'js/builder/builder.js' ), array( 'yalla-exams-bfields', 'yalla-exams-bpreview', 'yalla-exams-blib' ), $v, true );
		foreach ( array( 'yalla-exams-bkit', 'yalla-exams-bfields', 'yalla-exams-bpreview', 'yalla-exams-builder', 'yalla-exams-blib' ) as $h ) {
			wp_set_script_translations( $h, 'yalla-exams', YALLA_EXAMS_DIR . 'languages' );
		}
		if ( current_user_can( 'upload_files' ) ) {
			wp_enqueue_media();
		}
		if ( in_array( $view, array( 'exam', 'bank' ), true ) ) {
			wp_enqueue_script( 'yalla-exams-builder' );
		}
		wp_enqueue_script( 'yalla-exams-blib' );
		if ( 'exam' === $view ) {
			/**
			 * The exam builder is on the page: enqueue scripts that add panels
			 * (they depend on the handle yalla-exams-builder).
			 */
			do_action( 'yalla_exams_builder_enqueue' );
		}
	}

	/** Prints the data the builder scripts start with. */
	public static function print_boot( array $boot ) {
		wp_add_inline_script( 'yalla-exams-bkit', 'window.yallaExamBuilder = ' . wp_json_encode( $boot, JSON_HEX_TAG | JSON_HEX_AMP ) . ';', 'before' );
	}

	/** Icons for a question type, by type key. */
	public static function type_icons() {
		return array(
			'single'        => 'circle-dot',
			'multiple'      => 'list-checks',
			'true_false'    => 'toggle-left',
			'dropdown'      => 'chevron-down',
			'short_text'    => 'text-cursor-input',
			'long_text'     => 'align-left',
			'number'        => 'hash',
			'date'          => 'calendar-days',
			'fill_blanks'   => 'type',
			'fill_dropdown' => 'list',
			'matching'      => 'arrow-left-right',
			'ordering'      => 'arrow-up-down',
			'file_upload'   => 'file-up',
			'essay'         => 'notebook-pen',
			'rating'        => 'sliders-horizontal',
			'info'          => 'megaphone',
		);
	}

	/** Links of the library screens the user may open: view => label. */
	public static function library_links() {
		$out = array();
		foreach ( array(
			'bank'           => __( 'Questions', 'yalla-exams' ),
			'question-tags'  => __( 'Tags', 'yalla-exams' ),
			'exam-fields'    => __( 'Custom fields', 'yalla-exams' ),
			'exam-cats'      => __( 'Exam categories', 'yalla-exams' ),
			'exams-transfer' => __( 'Import and export', 'yalla-exams' ),
		) as $view => $label ) {
			if ( Admin::can_open( $view ) ) {
				$out[] = array(
					'view'  => $view,
					'label' => $label,
					'url'   => Admin::url( $view ),
				);
			}
		}
		return $out;
	}

	/** Everything the builder scripts need besides the exam itself. */
	public static function boot( array $extra = array() ) {
		$all   = UI::icons();
		$icons = array();
		$names = array( 'plus', 'layers', 'shuffle', 'grip-vertical', 'trash-2', 'copy', 'pencil', 'x', 'check', 'image', 'search', 'arrow-left', 'arrow-right', 'eye', 'eye-off', 'info', 'triangle-alert', 'clock', 'lock', 'users', 'user', 'mail', 'award', 'palette', 'settings', 'chart-line', 'folder', 'folder-plus', 'subdirectory', 'bold', 'italic', 'underline', 'link', 'list', 'list-ordered', 'chevron-right', 'chevron-down', 'chevron-up', 'arrow-up', 'arrow-down', 'external-link', 'circle-check', 'bar-chart', 'filter', 'calendar', 'timer', 'star', 'file', 'file-text', 'sliders-horizontal', 'trophy', 'plug', 'hash', 'text-cursor-input', 'import', 'download', 'upload', 'sparkles', 'laptop', 'smartphone', 'rotate-ccw', 'lightbulb', 'key-round', 'ticket', 'refresh-cw', 'play', 'volume-2', 'ellipsis', 'clipboard-check', 'clipboard-list', 'flag', 'bookmark', 'globe', 'shield-check', 'credit-card', 'megaphone', 'sun', 'moon', 'paperclip', 'type' );
		foreach ( array_unique( array_merge( array_values( self::type_icons() ), $names ) ) as $n ) {
			$icons[ $n ] = isset( $all[ $n ] ) ? $all[ $n ] : '';
		}
		$types = array();
		$tic   = self::type_icons();
		foreach ( Question_Types::all() as $k => $t ) {
			$types[] = array(
				'k'      => $k,
				'label'  => $t[0],
				'icon'   => isset( $tic[ $k ] ) ? $tic[ $k ] : ( isset( $t[1] ) ? $t[1] : 'file' ),
				'scored' => (bool) $t[2],
				'manual' => (bool) $t[3],
			);
		}
		$def_type = array(
			'Single choice'   => 'single',
			'Multiple choice' => 'multiple',
			'True / False'    => 'true_false',
			'Short text'      => 'short_text',
			'Essay'           => 'essay',
		);
		$roles    = array();
		foreach ( wp_roles()->get_names() as $k => $n ) {
			$roles[ $k ] = translate_user_role( $n );
		}
		$state     = yalla_exams()->gate()->state();
		$gen_ready = '' !== (string) Settings::get( 'generator_endpoint', '' ) && '' !== (string) Settings::get( 'generator_api_key', '' ) && '' !== (string) Settings::get( 'generator_model', '' );
		$boot      = array_merge(
			array(
				'rest'       => esc_url_raw( rest_url( 'yalla-exams/v1/builder/' ) ),
				'restRoot'   => esc_url_raw( rest_url( 'yalla-exams/v1/' ) ),
				'nonce'      => wp_create_nonce( 'wp_rest' ),
				'readOnly'   => ! yalla_exams()->gate()->can_write(),
				'licence'    => $state,
				'licenceUrl' => Admin::can_open( 'exams-license' ) ? Admin::url( 'exams-license' ) : '',
				'perPage'    => Admin::per_page(), // Settings › General › Pagination (the question bank list).
				'isAdmin'    => current_user_can( 'manage_yalla_exams' ),
				'canCreate'  => Access::can_create(),
				'canUpload'  => current_user_can( 'upload_files' ),
				'icons'      => $icons,
				'types'      => $types,
				'cats'       => Question::categories(),
				'examCats'   => self::exam_cats(),
				'tags'       => array_values( wp_list_pluck( Tag::all( 'publish' ), 'name' ) ),
				'roles'      => $roles,
				'brand'      => Design::brand(),
				'rtl'        => is_rtl(),
				'bankUrl'    => Admin::url( 'bank' ),
				'examUrl'    => Admin::url( 'exam' ),
				'examsUrl'   => Admin::url( 'exams' ),
				'library'    => self::library_links(),
				'html'       => (bool) Settings::enabled( 'allow_html_in_answers' ),
				'defaults'   => array(
					'type'     => $def_type[ (string) Settings::get( 'default_question_type', 'Single choice' ) ] ?? 'single',
					'answers'  => max( 2, min( 10, (int) Settings::get( 'default_answer_count', 4 ) ) ),
					'case'     => (bool) Settings::enabled( 'case_sensitive_text_answers' ),
					'keywords' => max( 0, min( 26, (int) Settings::get( 'personality_keywords', 0 ) ) ),
					// Settings › Default question category.
					'cat'      => (int) Settings::get( 'default_question_category', 0 ),
				),
				'generator'  => array(
					'ready'    => $gen_ready,
					'max'      => max( 1, min( 50, (int) Settings::get( 'generator_max_questions', 10 ) ) ),
					'settings' => Access::can_configure() ? Admin::url( 'exams-settings', array( 'tab' => 'integrations' ) ) : '',
				),
				'exportUrl'  => wp_nonce_url( admin_url( 'admin-post.php?action=yalla_exams_export' ), 'yalla_exams_export' ),
				// Exam › Email › Issue a certificate when passed: the templates to pick from.
				'certs'      => Lms::certificate_templates(),
				'certDef'    => Lms::t( (string) Lms::setting( 'certificate.default_template', 'Noir Landscape' ) ),
			),
			$extra
		);
		if ( isset( $boot['mode'] ) && 'exam' === $boot['mode'] ) {
			$boot['registry']  = array(
				'tabs'   => Registry::exam_tabs(),
				'fields' => Registry::for_js( Registry::exam_fields() ),
			);
			$boot['fields']    = Field::all( 'publish' );
			$boot['authors']   = current_user_can( 'manage_yalla_exams' ) ? self::authors() : array();
			$boot['zones']     = timezone_identifiers_list();
			$boot['mediaUrls'] = isset( $boot['exam']['settings'] ) ? self::media_urls( (array) $boot['exam']['settings'], $boot['registry']['fields'] ) : array();
		}
		if ( isset( $boot['mode'] ) && 'fields' === $boot['mode'] ) {
			$boot['fieldTypes'] = Field::TYPES;
		}
		/**
		 * Data the builder scripts start with (add your own for your panels).
		 *
		 * @param array $boot Data.
		 */
		return apply_filters( 'yalla_exams_builder_boot', $boot );
	}

	/**
	 * Addresses of the files an exam's settings point at (images, sounds,
	 * files of score ranges and conditions), for the builder's previews.
	 *
	 * @param array $s      Settings.
	 * @param array $fields Registry fields.
	 * @return array id => url
	 */
	public static function media_urls( array $s, array $fields ) {
		$ids = array();
		foreach ( $fields as $k => $f ) {
			if ( in_array( $f['type'], array( 'image', 'media', 'audio' ), true ) && ! empty( $s[ $k ] ) ) {
				$ids[] = (int) $s[ $k ];
			}
		}
		foreach ( array( 'intervals', 'conditions' ) as $list ) {
			foreach ( (array) ( $s[ $list ] ?? array() ) as $row ) {
				if ( is_array( $row ) ) {
					$ids[] = (int) ( $row['image'] ?? 0 );
					$ids[] = (int) ( $row['file'] ?? 0 );
				}
			}
		}
		$out = array();
		foreach ( array_unique( array_filter( $ids ) ) as $id ) {
			$url = wp_attachment_is_image( $id ) ? wp_get_attachment_image_url( $id, 'medium' ) : wp_get_attachment_url( $id );
			if ( $url ) {
				$out[ $id ] = (string) $url;
			}
		}
		return $out;
	}

	/** Exam categories with their parent: [ { id, name, parent, count } ]. */
	public static function exam_cats() {
		$terms = get_terms(
			array(
				'taxonomy'   => Category::TAXONOMY,
				'hide_empty' => false,
			)
		);
		$out   = array();
		foreach ( is_array( $terms ) ? $terms : array() as $t ) {
			$out[] = array(
				'id'          => (int) $t->term_id,
				'name'        => $t->name,
				'slug'        => $t->slug,
				'parent'      => (int) $t->parent,
				'count'       => (int) $t->count,
				'description' => (string) $t->description,
				'status'      => 'draft' === get_term_meta( $t->term_id, 'yl_status', true ) ? 'draft' : 'publish',
			);
		}
		return $out;
	}

	/** People who can author exams (the "change the author" list). */
	public static function authors() {
		$users = get_users(
			array(
				'capability' => 'edit_yalla_exams',
				'number'     => 200,
				'orderby'    => 'display_name',
				'fields'     => array( 'ID', 'display_name' ),
			)
		);
		$out   = array();
		foreach ( $users as $u ) {
			$out[] = array(
				'id'   => (int) $u->ID,
				'name' => (string) $u->display_name,
			);
		}
		return $out;
	}
}
