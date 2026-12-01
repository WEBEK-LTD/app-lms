<?php
/**
 * Elementor: latest posts.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * The front page's journal section.
 */
class Yalla_Theme_Widget_Journal extends Yalla_Theme_Widget {

	/**
	 * Name.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'yalla-journal';
	}

	/**
	 * Title.
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'Journal (latest posts)', 'yalla' );
	}

	/**
	 * Icon.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'eicon-post-list';
	}

	/**
	 * Controls.
	 */
	protected function register_controls() {
		$this->start_controls_section( 'content', array( 'label' => __( 'Journal', 'yalla' ) ) );
		$this->heading_controls( yalla_theme_copy( 'journal_eyebrow' ), yalla_theme_copy( 'journal_title' ) );
		$this->number_control( 'count', __( 'Number of posts', 'yalla' ), 3, 12 );
		$cats = array( '0' => __( 'All categories', 'yalla' ) );
		foreach ( get_categories( array( 'number' => 50 ) ) as $t ) {
			$cats[ (string) $t->term_id ] = $t->name;
		}
		$this->select_control( 'category', __( 'Category', 'yalla' ), $cats, '0' );
		$this->text_controls( array( 'button' => array( __( 'Button', 'yalla' ), __( 'All articles', 'yalla' ) ) ) );
		$this->end_controls_section();
		$this->style_controls();
	}

	/**
	 * Output.
	 */
	protected function render() {
		$s = $this->get_settings_for_display();
		$this->part(
			'template-parts/home/journal',
			array(
				'count'    => max( 1, (int) $s['count'] ),
				'category' => (int) $s['category'],
				'eyebrow'  => (string) $s['eyebrow'],
				'title'    => $this->txt( $s, 'title' ),
				'button'   => (string) $s['button'],
				'hid'      => $this->hid(),
			),
			__( 'No posts yet. Write one in Posts › Add New.', 'yalla' )
		);
	}
}
