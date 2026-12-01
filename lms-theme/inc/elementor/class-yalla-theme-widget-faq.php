<?php
/**
 * Elementor: questions.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * An accordion of questions: the front page list, or the Questions page with
 * topic tabs. The questions are a repeater, or come from the Questions page.
 */
class Yalla_Theme_Widget_Faq extends Yalla_Theme_Widget {

	/**
	 * Name.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'yalla-faq';
	}

	/**
	 * Title.
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'Questions (accordion)', 'yalla' );
	}

	/**
	 * Icon.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'eicon-accordion';
	}

	/**
	 * Controls.
	 */
	protected function register_controls() {
		$this->start_controls_section( 'content', array( 'label' => __( 'Questions', 'yalla' ) ) );
		$this->select_control(
			'layout',
			__( 'Layout', 'yalla' ),
			array(
				'list'   => __( 'List with a heading', 'yalla' ),
				'topics' => __( 'Topics with tabs (Questions page)', 'yalla' ),
			),
			'list'
		);
		$this->heading_controls( yalla_theme_copy( 'faq_eyebrow' ), yalla_theme_copy( 'faq_title' ) );
		$this->select_control(
			'source',
			__( 'Questions', 'yalla' ),
			array(
				'items' => __( 'The list below', 'yalla' ),
				'page'  => __( 'From the Questions page', 'yalla' ),
			),
			'items'
		);
		$rep = new \Elementor\Repeater();
		$rep->add_control(
			'question',
			array(
				'label'       => __( 'Question', 'yalla' ),
				'type'        => \Elementor\Controls_Manager::TEXT,
				'label_block' => true,
			)
		);
		$rep->add_control(
			'answer',
			array(
				'label' => __( 'Answer', 'yalla' ),
				'type'  => \Elementor\Controls_Manager::WYSIWYG,
			)
		);
		$rep->add_control(
			'topic',
			array(
				'label'       => __( 'Topic', 'yalla' ),
				'type'        => \Elementor\Controls_Manager::TEXT,
				'description' => __( 'Questions with the same topic share a tab.', 'yalla' ),
			)
		);
		$items = array();
		foreach ( yalla_theme_starter_faq() as $t ) {
			foreach ( $t['items'] as $q ) {
				$items[] = array(
					'question' => $q[0],
					'answer'   => $q[1],
					'topic'    => $t['title'],
				);
			}
		}
		$this->add_control(
			'items',
			array(
				'label'       => __( 'Questions', 'yalla' ),
				'type'        => \Elementor\Controls_Manager::REPEATER,
				'fields'      => $rep->get_controls(),
				'default'     => $items,
				'title_field' => '{{{ question }}}',
			)
		);
		$this->number_control( 'count', __( 'How many (list)', 'yalla' ), 5, 50 );
		$this->text_controls( array( 'button' => array( __( 'Button (list)', 'yalla' ), __( 'All questions', 'yalla' ) ) ) );
		$this->add_control(
			'button_url',
			array(
				'label'       => __( 'Button link', 'yalla' ),
				'type'        => \Elementor\Controls_Manager::URL,
				'description' => __( 'Empty: the Questions page.', 'yalla' ),
			)
		);
		$this->end_controls_section();
		$this->style_controls();
	}

	/**
	 * The questions grouped by topic.
	 *
	 * @param array $s Settings.
	 * @return array
	 */
	protected function groups( array $s ) {
		if ( 'page' === $s['source'] ) {
			$page = (int) get_theme_mod( 'yalla_faq_page', 0 );
			$page = $page ? $page : yalla_theme_template_page( 'page-templates/faq.php' );
			return $page && (int) get_the_ID() !== $page ? yalla_theme_faq_groups( $page ) : array();
		}
		return yalla_theme_faq_items_to_groups( (array) $s['items'] );
	}

	/**
	 * Output.
	 */
	protected function render() {
		$s      = $this->get_settings_for_display();
		$groups = $this->groups( $s );
		$empty  = __( 'Add questions in the list, or write them on the Questions page.', 'yalla' );
		if ( 'topics' === $s['layout'] ) {
			$this->part(
				'template-parts/page/faq',
				array(
					'groups' => $groups,
					'uid'    => $this->get_id() . '-',
				),
				$empty
			);
			return;
		}
		$items = array();
		foreach ( $groups as $g ) {
			$items = array_merge( $items, $g['items'] );
		}
		$this->part(
			'template-parts/home/faq',
			array(
				'items'   => $items,
				'count'   => max( 1, (int) $s['count'] ),
				'eyebrow' => (string) $s['eyebrow'],
				'title'   => $this->txt( $s, 'title' ),
				'button'  => (string) $s['button'],
				'url'     => $this->url( $s, 'button_url' ),
				'hid'     => $this->hid(),
			),
			$empty
		);
	}
}
