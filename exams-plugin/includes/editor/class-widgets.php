<?php
/**
 * Yalla Editor widgets (group "Exams"): each draws a public surface of
 * Frontend\View, the same as its shortcode, in the editor's live preview
 * and on the site, in the classic looks and the Yalla Academy look.
 *
 * Widget names start with "exams-" (names starting with "yalla-" are the
 * theme's classic sections).
 *
 * @package YallaExams
 */

namespace YallaExams\Editor;

use YallaExams\Chains\Chains;
use YallaExams\Frontend\Data;
use YallaExams\Frontend\Stats;
use YallaExams\Frontend\View;
use YallaExams\Models\Category;
use YallaExams\Models\Question;
use YallaExams\Popups\Popups;

defined( 'ABSPATH' ) || exit;

final class Widgets {

	const PREFIX = 'exams-';
	const GROUP  = 'exams';

	public function register() {
		add_action( 'yalla_editor_register', array( __CLASS__, 'widgets' ) );
		add_filter( 'yalla_editor_groups', array( __CLASS__, 'groups' ) );
		add_action( 'wp_print_scripts', array( __CLASS__, 'group' ) ); // Themes older than 1.5.4.
	}

	/** The "Exams" group of the editor's widget panel (Yalla theme 1.5.4+). */
	public static function groups( $groups ) {
		/** This filter is documented in includes/editor/class-widgets.php */
		$groups[ self::GROUP ] = (string) apply_filters( 'yalla_exams_editor_group', __( 'Exams', 'yalla-exams' ) );
		return $groups;
	}

	/** Adds the "Exams" group to the editor's widget panel. */
	public static function group() {
		if ( ! is_admin() || ! wp_script_is( 'yalla-editor-app', 'enqueued' ) ) {
			return;
		}
		static $done = false;
		if ( $done ) {
			return;
		}
		$done = true;
		/**
		 * The label of the Yalla Editor group of the exam widgets.
		 *
		 * @param string $label Label.
		 */
		$label = (string) apply_filters( 'yalla_exams_editor_group', __( 'Exams', 'yalla-exams' ) );
		wp_add_inline_script( 'yalla-editor-app', 'window.yallaEditor&&window.yallaEditor.groups&&(window.yallaEditor.groups[' . wp_json_encode( self::GROUP ) . ']=' . wp_json_encode( $label ) . ');', 'before' );
	}

	/** Does a layout use one of our widgets? */
	public static function used( array $els ) {
		foreach ( $els as $n ) {
			if ( ! is_array( $n ) ) {
				continue;
			}
			if ( isset( $n['w'] ) && 0 === strpos( (string) $n['w'], self::PREFIX ) ) {
				return true;
			}
			if ( ! empty( $n['c'] ) && is_array( $n['c'] ) && self::used( $n['c'] ) ) {
				return true;
			}
		}
		return false;
	}

	/* ---------------------------------------------------------- options */

	private static function exams( $none = '' ) {
		static $out = null;
		if ( null === $out ) {
			$out = array();
			foreach ( Data::exam_ids(
				array(
					'orderby' => 'title',
					'order'   => 'asc',
					'limit'   => 500,
				)
			) as $id ) {
				$out[ (string) $id ] = get_the_title( $id );
			}
		}
		return array( '' => '' !== $none ? $none : __( '— Choose —', 'yalla-exams' ) ) + $out;
	}

	private static function exam_cats( $none = '' ) {
		$out = array( '' => '' !== $none ? $none : __( '— Choose —', 'yalla-exams' ) );
		foreach ( Category::exam_categories() as $id => $name ) {
			$out[ (string) $id ] = $name;
		}
		return $out;
	}

	private static function question_cats( $none = '' ) {
		$out = array( '' => '' !== $none ? $none : __( '— Choose —', 'yalla-exams' ) );
		foreach ( Question::categories() as $c ) {
			$out[ (string) $c['id'] ] = $c['path'];
		}
		return $out;
	}

	/* --------------------------------------------------------- controls */

	private static function c_text( $label, $def = '', $show = null ) {
		$c = array(
			'type'    => 'text',
			'label'   => $label,
			'default' => $def,
		);
		return $show ? $c + array( 'show_if' => $show ) : $c;
	}

	private static function c_select( $label, array $options, $def = '', $show = null ) {
		$c = array(
			'type'    => 'select',
			'label'   => $label,
			'default' => $def,
			'options' => $options,
		);
		return $show ? $c + array( 'show_if' => $show ) : $c;
	}

	private static function c_switch( $label, $on = true, $show = null ) {
		$c = array(
			'type'    => 'switch',
			'label'   => $label,
			'default' => $on ? 'yes' : '',
		);
		return $show ? $c + array( 'show_if' => $show ) : $c;
	}

	private static function c_number( $label, $def, $min, $max, $show = null ) {
		$c = array(
			'type'    => 'number',
			'label'   => $label,
			'default' => $def,
			'min'     => $min,
			'max'     => $max,
		);
		return $show ? $c + array( 'show_if' => $show ) : $c;
	}

	/** The Style tab every exam widget has: colours and corners of the box. */
	private static function style() {
		$self = '{{SELF}} .yxf';
		return yalla_editor_section(
			'style',
			__( 'Colours', 'yalla-exams' ),
			array(
				'accent'  => array(
					'type'    => 'color',
					'label'   => __( 'Accent', 'yalla-exams' ),
					'default' => '',
					'css'     => array( $self => '--yxf-brand:{{V}}' ),
				),
				'surface' => array(
					'type'    => 'color',
					'label'   => __( 'Cards', 'yalla-exams' ),
					'default' => '',
					'css'     => array( $self => '--yxf-surface:{{V}}' ),
				),
				'ink'     => array(
					'type'    => 'color',
					'label'   => __( 'Text', 'yalla-exams' ),
					'default' => '',
					'css'     => array( $self => '--yxf-ink:{{V}}' ),
				),
				'line'    => array(
					'type'    => 'color',
					'label'   => __( 'Lines', 'yalla-exams' ),
					'default' => '',
					'css'     => array( $self => '--yxf-line:{{V}}' ),
				),
			)
		) + yalla_editor_section(
			'style',
			__( 'Shape', 'yalla-exams' ),
			array(
				'radius' => array(
					'type'    => 'slider',
					'label'   => __( 'Corner radius', 'yalla-exams' ),
					'default' => '',
					'min'     => 0,
					'max'     => 40,
					'unit'    => 'px',
					'css'     => array( $self => '--yxf-r:{{V}}px' ),
				),
			)
		);
	}

	/* ---------------------------------------------------------- widgets */

	/** Every widget: name => [ title, icon, keywords, content controls, settings => attributes ]. */
	public static function defs() {
		$exam_show = array(
			'type' => array( 'exam' ),
		);
		$cat_show  = array(
			'type' => array( 'category' ),
		);
		return array(
			'exam'        => array(
				__( 'Exam', 'yalla-exams' ),
				'exam',
				array( 'quiz', 'test', 'exam' ),
				array(
					'id'      => self::c_select( __( 'Exam', 'yalla-exams' ), self::exams() ),
					'display' => self::c_select(
						__( 'Show', 'yalla-exams' ),
						array(
							''     => __( 'The exam itself', 'yalla-exams' ),
							'card' => __( 'A card that opens it', 'yalla-exams' ),
						)
					),
					'title'   => self::c_text( __( 'Title', 'yalla-exams' ) ),
				),
				null,
			),
			'list'        => array(
				__( 'Exam list', 'yalla-exams' ),
				'grid',
				array( 'quizzes', 'grid', 'popular', 'recent', 'catalog' ),
				array(
					'title'      => self::c_text( __( 'Title', 'yalla-exams' ) ),
					'show'       => self::c_select(
						__( 'Exams', 'yalla-exams' ),
						array(
							'all'      => __( 'All', 'yalla-exams' ),
							'category' => __( 'Of a category', 'yalla-exams' ),
							'recent'   => __( 'Most recent', 'yalla-exams' ),
							'popular'  => __( 'Most taken', 'yalla-exams' ),
							'random'   => __( 'Random', 'yalla-exams' ),
						),
						'all'
					),
					'category'   => self::c_select( __( 'Category', 'yalla-exams' ), self::exam_cats(), '', array( 'show' => array( 'category' ) ) ),
					'layout'     => self::c_select(
						__( 'Layout', 'yalla-exams' ),
						array(
							'grid'    => __( 'Grid', 'yalla-exams' ),
							'list'    => __( 'List', 'yalla-exams' ),
							'table'   => __( 'Table', 'yalla-exams' ),
							'compact' => __( 'Compact', 'yalla-exams' ),
						),
						'grid'
					),
					'columns'    => self::c_select(
						__( 'Columns', 'yalla-exams' ),
						array(
							'2' => '2',
							'3' => '3',
							'4' => '4',
						),
						'3',
						array( 'layout' => array( 'grid' ) )
					),
					'count'      => self::c_number( __( 'Most exams (0: all)', 'yalla-exams' ), 0, 0, 200 ),
					'order'      => self::c_select(
						__( 'Order', 'yalla-exams' ),
						array(
							''       => __( 'Site default', 'yalla-exams' ),
							'desc'   => __( 'Newest first', 'yalla-exams' ),
							'asc'    => __( 'Oldest first', 'yalla-exams' ),
							'random' => __( 'Random', 'yalla-exams' ),
						),
						'',
						array( 'show' => array( 'all', 'category' ) )
					),
					'search'     => self::c_switch( __( 'Search box', 'yalla-exams' ), false ),
					'filter'     => self::c_switch( __( 'Category filter', 'yalla-exams' ), false ),
					'image'      => self::c_switch( __( 'Pictures', 'yalla-exams' ) ),
					'meta'       => self::c_switch( __( 'Questions, time and pass mark', 'yalla-exams' ) ),
					'pagination' => self::c_switch( __( 'Pages', 'yalla-exams' ), false ),
					'per_page'   => self::c_number( __( 'Per page', 'yalla-exams' ), 9, 1, 60, array( 'pagination' => array( 'yes' ) ) ),
				),
				'exams',
			),
			'categories'  => array(
				__( 'Exam categories', 'yalla-exams' ),
				'tag',
				array( 'topics', 'subjects' ),
				array(
					'title'       => self::c_text( __( 'Title', 'yalla-exams' ) ),
					'columns'     => self::c_select(
						__( 'Columns', 'yalla-exams' ),
						array(
							'2' => '2',
							'3' => '3',
							'4' => '4',
						),
						'3'
					),
					'description' => self::c_switch( __( 'Descriptions', 'yalla-exams' ) ),
					'hide_empty'  => self::c_switch( __( 'Hide empty categories', 'yalla-exams' ), false ),
					'link'        => self::c_text( __( 'Link to a page (address)', 'yalla-exams' ) ),
				),
				'categories',
			),
			'leaderboard' => array(
				__( 'Leaderboard', 'yalla-exams' ),
				'award',
				array( 'ranking', 'top', 'scores' ),
				array(
					'title'   => self::c_text( __( 'Title', 'yalla-exams' ) ),
					'type'    => self::c_select(
						__( 'Of', 'yalla-exams' ),
						array(
							'site'     => __( 'Every exam', 'yalla-exams' ),
							'exam'     => __( 'One exam', 'yalla-exams' ),
							'category' => __( 'A category', 'yalla-exams' ),
						),
						'site'
					),
					'exam'    => self::c_select( __( 'Exam', 'yalla-exams' ), self::exams(), '', $exam_show ),
					'cat'     => self::c_select( __( 'Category', 'yalla-exams' ), self::exam_cats(), '', $cat_show ),
					'count'   => self::c_number( __( 'People shown (0: site setting)', 'yalla-exams' ), 0, 0, 500 ),
					'score'   => self::c_select(
						__( 'Score used', 'yalla-exams' ),
						array(
							''      => __( 'Site setting', 'yalla-exams' ),
							'best'  => __( 'Best', 'yalla-exams' ),
							'avg'   => __( 'Average', 'yalla-exams' ),
							'first' => __( 'First', 'yalla-exams' ),
							'total' => __( 'Total', 'yalla-exams' ),
						)
					),
					'avatars' => self::c_select(
						__( 'Pictures', 'yalla-exams' ),
						array(
							''  => __( 'Site setting', 'yalla-exams' ),
							'1' => __( 'Show', 'yalla-exams' ),
							'0' => __( 'Hide', 'yalla-exams' ),
						)
					),
				),
				'leaderboard',
			),
			'rank'        => array(
				__( 'User rank', 'yalla-exams' ),
				'level',
				array( 'position', 'place', 'leaderboard' ),
				array(
					'title' => self::c_text( __( 'Title', 'yalla-exams' ) ),
					'type'  => self::c_select(
						__( 'Rank in', 'yalla-exams' ),
						array(
							'site'     => __( 'Every exam', 'yalla-exams' ),
							'exam'     => __( 'One exam', 'yalla-exams' ),
							'category' => __( 'A category', 'yalla-exams' ),
						),
						'site'
					),
					'exam'  => self::c_select( __( 'Exam', 'yalla-exams' ), self::exams(), '', $exam_show ),
					'cat'   => self::c_select( __( 'Category', 'yalla-exams' ), self::exam_cats(), '', $cat_show ),
				),
				'rank',
			),
			'results'     => array(
				__( 'My results', 'yalla-exams' ),
				'dashboard',
				array( 'dashboard', 'history', 'user page', 'best score', 'progress', 'results' ),
				array(
					'view'  => self::c_select(
						__( 'Show', 'yalla-exams' ),
						array(
							'dashboard'   => __( 'Student dashboard', 'yalla-exams' ),
							'my_results'  => __( 'My results table', 'yalla-exams' ),
							'history'     => __( 'My attempts at one exam', 'yalla-exams' ),
							'best'        => __( 'My best score at one exam', 'yalla-exams' ),
							'progress'    => __( 'My progress at one exam', 'yalla-exams' ),
							'all_results' => __( 'Everyone’s results', 'yalla-exams' ),
						),
						'dashboard'
					),
					'exam'  => self::c_select( __( 'Exam', 'yalla-exams' ), self::exams( __( 'Every exam', 'yalla-exams' ) ), '', array( 'view' => array( 'history', 'best', 'progress', 'all_results', 'my_results' ) ) ),
					'title' => self::c_text( __( 'Title', 'yalla-exams' ) ),
				),
				null,
			),
			'statistics'  => array(
				__( 'Statistics', 'yalla-exams' ),
				'article',
				array( 'charts', 'summary', 'question summary', 'intervals', 'activity', 'points' ),
				array(
					'view'    => self::c_select(
						__( 'Show', 'yalla-exams' ),
						array(
							'summary'          => __( 'Exam summary', 'yalla-exams' ),
							'question_summary' => __( 'Answers to each question', 'yalla-exams' ),
							'intervals'        => __( 'Scores by range', 'yalla-exams' ),
							'activity'         => __( 'Attempts per day', 'yalla-exams' ),
							'points'           => __( 'Points', 'yalla-exams' ),
						),
						'summary'
					),
					'exam'    => self::c_select( __( 'Exam', 'yalla-exams' ), self::exams( __( 'Every exam', 'yalla-exams' ) ) ),
					'days'    => self::c_number( __( 'Days', 'yalla-exams' ), 30, 7, 365, array( 'view' => array( 'activity' ) ) ),
					'mine'    => self::c_switch( __( 'Only the visitor’s own', 'yalla-exams' ), false, array( 'view' => array( 'activity', 'points' ) ) ),
					'correct' => self::c_switch( __( 'Mark the correct answers', 'yalla-exams' ), true, array( 'view' => array( 'question_summary', 'summary' ) ) ),
					'title'   => self::c_text( __( 'Title', 'yalla-exams' ) ),
				),
				null,
			),
			'stat'        => array(
				__( 'Stat number', 'yalla-exams' ),
				'info',
				array( 'number', 'count', 'average', 'metric', 'kpi' ),
				array(
					'metric' => self::c_select( __( 'Shows', 'yalla-exams' ), Stats::options(), 'avg_score' ),
					'exam'   => self::c_select( __( 'Exam', 'yalla-exams' ), self::exams( __( 'Every exam', 'yalla-exams' ) ) ),
					'cat'    => self::c_select( __( 'Exam category', 'yalla-exams' ), self::exam_cats( __( 'None', 'yalla-exams' ) ) ),
					'qcat'   => self::c_select( __( 'Question category', 'yalla-exams' ), self::question_cats( __( 'None', 'yalla-exams' ) ), '', array( 'metric' => array( 'question_category_name', 'question_category_description' ) ) ),
					'layout' => self::c_select(
						__( 'Look', 'yalla-exams' ),
						array(
							'card'   => __( 'Card', 'yalla-exams' ),
							'inline' => __( 'Just the number', 'yalla-exams' ),
						),
						'card'
					),
					'label'  => self::c_text( __( 'Label', 'yalla-exams' ), '', array( 'layout' => array( 'card' ) ) ),
					'note'   => self::c_text( __( 'Note under it', 'yalla-exams' ), '', array( 'layout' => array( 'card' ) ) ),
					'icon'   => self::c_switch( __( 'Icon', 'yalla-exams' ), true, array( 'layout' => array( 'card' ) ) ),
				),
				'stat',
			),
			'flashcards'  => array(
				__( 'Flashcards', 'yalla-exams' ),
				'copy',
				array( 'cards', 'study', 'practice', 'learn' ),
				array(
					'title' => self::c_text( __( 'Title', 'yalla-exams' ) ),
					'by'    => self::c_select(
						__( 'Cards from', 'yalla-exams' ),
						array(
							'exam'     => __( 'An exam', 'yalla-exams' ),
							'category' => __( 'A question category', 'yalla-exams' ),
						),
						'exam'
					),
					'exam'  => self::c_select( __( 'Exam', 'yalla-exams' ), self::exams(), '', array( 'by' => array( 'exam' ) ) ),
					'qcat'  => self::c_select( __( 'Question category', 'yalla-exams' ), self::question_cats(), '', array( 'by' => array( 'category' ) ) ),
					'mode'  => self::c_select(
						__( 'Mode', 'yalla-exams' ),
						array(
							'basic'    => __( 'Flip through', 'yalla-exams' ),
							'advanced' => __( 'Track what I know', 'yalla-exams' ),
						),
						'advanced'
					),
					'count' => self::c_number( __( 'Most cards (0: all)', 'yalla-exams' ), 0, 0, 200 ),
				),
				'flashcards',
			),
			'generate'    => array(
				__( 'Build your exam', 'yalla-exams' ),
				'bulb',
				array( 'generate', 'random', 'practice', 'builder' ),
				array(
					'title' => self::c_text( __( 'Title', 'yalla-exams' ) ),
					'by'    => self::c_select(
						__( 'Questions from', 'yalla-exams' ),
						array(
							'category' => __( 'The question bank', 'yalla-exams' ),
							'exam'     => __( 'One exam', 'yalla-exams' ),
						),
						'category'
					),
					'qcat'  => self::c_select( __( 'Only this category', 'yalla-exams' ), self::question_cats( __( 'Every category', 'yalla-exams' ) ), '', array( 'by' => array( 'category' ) ) ),
					'exam'  => self::c_select( __( 'Exam', 'yalla-exams' ), self::exams(), '', array( 'by' => array( 'exam' ) ) ),
				),
				'generate',
			),
			'pick'        => array(
				__( 'Category-selective start', 'yalla-exams' ),
				'filter',
				array( 'categories', 'choose topics', 'selective' ),
				array(
					'exam'  => self::c_select( __( 'Exam', 'yalla-exams' ), self::exams() ),
					'title' => self::c_text( __( 'Title', 'yalla-exams' ) ),
				),
				'pick',
			),
			'chain'       => array(
				__( 'Chained exams', 'yalla-exams' ),
				'route',
				array( 'chain', 'sequence', 'path', 'steps' ),
				array(
					'id'    => self::c_select( __( 'Chain', 'yalla-exams' ), self::chains() ),
					'title' => self::c_text( __( 'Title', 'yalla-exams' ) ),
				),
				'chain',
			),
			'popup'       => array(
				__( 'Popup trigger', 'yalla-exams' ),
				'monitor-play',
				array( 'popup', 'modal', 'button', 'window' ),
				array(
					'id'    => self::c_select( __( 'Popup', 'yalla-exams' ), self::popups() ),
					'exam'  => self::c_select( __( 'Or an exam', 'yalla-exams' ), self::exams( __( 'None', 'yalla-exams' ) ), '', array( 'id' => array( '' ) ) ),
					'text'  => self::c_text( __( 'Button text', 'yalla-exams' ) ),
					'style' => self::c_select(
						__( 'Look', 'yalla-exams' ),
						array(
							'button' => __( 'Button', 'yalla-exams' ),
							'link'   => __( 'Link', 'yalla-exams' ),
						),
						'button'
					),
					'align' => array(
						'type'    => 'select',
						'label'   => __( 'Alignment', 'yalla-exams' ),
						'default' => '',
						'options' => array(
							''       => __( 'Start', 'yalla-exams' ),
							'center' => __( 'Centre', 'yalla-exams' ),
							'end'    => __( 'End', 'yalla-exams' ),
						),
						'css'     => array( '{{SELF}} .yxf-popup' => 'text-align:{{V}}' ),
					),
				),
				'popup',
			),
			'verify'      => array(
				__( 'Certificate check', 'yalla-exams' ),
				'verified',
				array( 'certificate', 'verify', 'validate' ),
				array(
					'title' => self::c_text( __( 'Title', 'yalla-exams' ) ),
				),
				'verify',
			),
			'request'     => array(
				__( 'Exam request form', 'yalla-exams' ),
				'send',
				array( 'request', 'suggest', 'submit', 'propose' ),
				array(
					'exam'  => self::c_select( __( 'Questions for', 'yalla-exams' ), self::exams( __( 'A new exam', 'yalla-exams' ) ) ),
					'title' => self::c_text( __( 'Title', 'yalla-exams' ) ),
				),
				'request_form',
			),
			'questions'   => array(
				__( 'Question list', 'yalla-exams' ),
				'question',
				array( 'questions', 'bank', 'display' ),
				array(
					'title'   => self::c_text( __( 'Title', 'yalla-exams' ) ),
					'by'      => self::c_select(
						__( 'Questions of', 'yalla-exams' ),
						array(
							'exam'     => __( 'An exam', 'yalla-exams' ),
							'category' => __( 'A question category', 'yalla-exams' ),
						),
						'exam'
					),
					'exam'    => self::c_select( __( 'Exam', 'yalla-exams' ), self::exams(), '', array( 'by' => array( 'exam' ) ) ),
					'qcat'    => self::c_select( __( 'Question category', 'yalla-exams' ), self::question_cats(), '', array( 'by' => array( 'category' ) ) ),
					'answers' => self::c_switch( __( 'Answers', 'yalla-exams' ), false ),
					'correct' => self::c_switch( __( 'Mark the correct answers', 'yalla-exams' ), false, array( 'answers' => array( 'yes' ) ) ),
				),
				'questions',
			),
			'paid'        => array(
				__( 'Paid exams', 'yalla-exams' ),
				'cart-add',
				array( 'purchases', 'paid', 'orders' ),
				array(
					'title' => self::c_text( __( 'Title', 'yalla-exams' ) ),
				),
				'paid',
			),
			'account'     => array(
				__( 'Sign-in form', 'yalla-exams' ),
				'user',
				array( 'login', 'register', 'sign up', 'account' ),
				array(
					'kind'  => self::c_select(
						__( 'Form', 'yalla-exams' ),
						array(
							'login'    => __( 'Sign in', 'yalla-exams' ),
							'register' => __( 'Sign up', 'yalla-exams' ),
						),
						'login'
					),
					'title' => self::c_text( __( 'Title', 'yalla-exams' ) ),
				),
				null,
			),
		);
	}

	private static function chains() {
		$out = array( '' => __( '— Choose —', 'yalla-exams' ) );
		foreach ( Chains::ids() as $id ) {
			$out[ (string) $id ] = get_the_title( $id );
		}
		return $out;
	}

	private static function popups() {
		$out = array( '' => __( 'None (pick an exam)', 'yalla-exams' ) );
		foreach ( Popups::all() as $id => $p ) {
			$out[ (string) $id ] = $p['title'];
		}
		return $out;
	}

	/** Registers the widgets (yalla_editor_register). */
	public static function widgets() {
		if ( ! function_exists( 'yalla_editor_register_widget' ) ) {
			return;
		}
		foreach ( self::defs() as $key => $d ) {
			yalla_editor_register_widget(
				self::PREFIX . $key,
				array(
					'title'    => $d[0],
					'icon'     => $d[1],
					'group'    => self::GROUP,
					'keywords' => $d[2],
					'controls' => yalla_editor_section( 'content', $d[0], $d[3] ) + self::style(),
					'render'   => function ( array $s, array $ctx ) use ( $key, $d ) {
						return self::render( $key, $d[4], $s, $ctx );
					},
					'script'   => false,
				)
			);
		}
	}

	/**
	 * Widget settings to a surface and its attributes.
	 *
	 * @param string      $key     Widget.
	 * @param string|null $surface Surface (null: chosen by the settings).
	 * @param array       $s       Settings.
	 * @return array array( surface, attributes ).
	 */
	public static function to_surface( $key, $surface, array $s ) {
		$a = array();
		foreach ( $s as $k => $v ) {
			if ( '_' !== substr( (string) $k, 0, 1 ) && is_scalar( $v ) ) {
				$a[ $k ] = (string) $v;
			}
		}
		// Switches: "yes" or "" in the editor, "1" or "0" for the surfaces.
		foreach ( array( 'search', 'filter', 'image', 'meta', 'pagination', 'description', 'hide_empty', 'correct', 'icon', 'answers' ) as $k ) {
			if ( isset( $a[ $k ] ) ) {
				$a[ $k ] = 'yes' === $a[ $k ] ? '1' : '0';
			}
		}
		unset( $a['mine'] );
		$exam = (string) ( $s['exam'] ?? '' );
		switch ( $key ) {
			case 'leaderboard':
			case 'rank':
				$a['id'] = 'exam' === ( $s['type'] ?? '' ) ? $exam : ( 'category' === ( $s['type'] ?? '' ) ? (string) ( $s['cat'] ?? '' ) : '' );
				foreach ( array( 'count', 'score', 'avatars' ) as $k ) {
					if ( isset( $a[ $k ] ) && ( '' === $a[ $k ] || ( '0' === $a[ $k ] && 'avatars' !== $k ) ) ) {
						unset( $a[ $k ] );
					}
				}
				break;
			case 'results':
				$surface = (string) ( $s['view'] ?? 'dashboard' );
				$a['id'] = $exam;
				if ( in_array( $surface, array( 'all_results', 'my_results' ), true ) ) {
					$a['exam'] = $exam;
					unset( $a['id'] );
				}
				break;
			case 'statistics':
				$surface = (string) ( $s['view'] ?? 'summary' );
				$a['id'] = $exam;
				if ( 'question_summary' === $surface ) {
					$a['exam'] = $exam;
					unset( $a['id'] );
				}
				if ( 'activity' === $surface ) {
					$a['by'] = 'exam';
				}
				if ( ! empty( $s['mine'] ) && 'yes' === $s['mine'] ) {
					$a['user'] = 'me';
				}
				break;
			case 'stat':
				$a['id']       = in_array( $s['metric'] ?? '', array( 'question_category_name', 'question_category_description' ), true ) ? (string) ( $s['qcat'] ?? '' ) : ( in_array( $s['metric'] ?? '', array( 'category_name', 'category_description' ), true ) ? (string) ( $s['cat'] ?? '' ) : $exam );
				$a['category'] = (string) ( $s['cat'] ?? '' );
				break;
			case 'flashcards':
			case 'questions':
				$a['id'] = 'category' === ( $s['by'] ?? 'exam' ) ? (string) ( $s['qcat'] ?? '' ) : $exam;
				break;
			case 'generate':
				$a['id'] = 'exam' === ( $s['by'] ?? 'category' ) ? $exam : (string) ( $s['qcat'] ?? '' );
				break;
			case 'pick':
				$a['id'] = $exam;
				break;
			case 'popup':
				if ( '' === (string) ( $s['id'] ?? '' ) ) {
					$a['exam'] = $exam;
				}
				break;
			case 'account':
				$surface = 'register' === ( $s['kind'] ?? '' ) ? 'register' : 'login';
				break;
		}
		if ( isset( $a['count'] ) && '0' === $a['count'] && in_array( $key, array( 'list', 'flashcards' ), true ) ) {
			unset( $a['count'] );
		}
		return array( $surface, $a );
	}

	/**
	 * Draws a widget.
	 *
	 * @param string      $key     Widget.
	 * @param string|null $surface Surface.
	 * @param array       $s       Settings.
	 * @param array       $ctx     id, edit.
	 * @return string HTML.
	 */
	public static function render( $key, $surface, array $s, array $ctx ) {
		$edit = ! empty( $ctx['edit'] );
		if ( 'exam' === $key ) {
			return self::exam( $s, $edit );
		}
		list( $surface, $a ) = self::to_surface( $key, $surface, $s );
		return View::draw( (string) $surface, $a, array( 'edit' => $edit ) );
	}

	/** The Exam widget: the exam player (a card in the editor's preview). */
	private static function exam( array $s, $edit ) {
		$id = (int) ( $s['id'] ?? 0 );
		if ( ! $id || ! View::valid_exams( array( $id ) ) || ! is_callable( array( '\\YallaExams\\Player\\Shortcodes', 'exam' ) ) ) {
			return ''; // The editor shows the widget's empty box.
		}
		\YallaExams\Frontend\Frontend::enqueue();
		$card = $edit || 'card' === ( $s['display'] ?? '' );
		if ( $card ) {
			// Our own card (the same as in exam lists), so the preview stays light.
			return View::draw(
				'exams',
				array(
					'ids'    => (string) $id,
					'layout' => 'list',
					'title'  => '',
				),
				array( 'edit' => $edit )
			);
		}
		return \YallaExams\Player\Shortcodes::exam(
			array(
				'id'    => $id,
				'title' => (string) ( $s['title'] ?? '' ),
			)
		);
	}
}
