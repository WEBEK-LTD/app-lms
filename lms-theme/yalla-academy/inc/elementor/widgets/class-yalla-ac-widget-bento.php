<?php
/**
 * Yalla Academy Bento feature grid.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

use Elementor\Controls_Manager;
use Elementor\Repeater;

/**
 * Tiles in a 12-column bento grid (dark, light or image).
 */
class Yalla_AC_Widget_Bento extends Yalla_AC_Widget_Base {

	/**
	 * Widget name.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'yac-bento';
	}

	/**
	 * Widget title in the Elementor panel.
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'Yalla Academy Feature tiles', 'yalla' );
	}

	/**
	 * Widget icon in the Elementor panel.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'eicon-gallery-grid';
	}

	/**
	 * The widget's settings.
	 */
	protected function register_controls() {
		$this->start_controls_section( 'head', array( 'label' => __( 'Heading', 'yalla' ) ) );
		$this->heading_controls(
			array(
				'kicker'    => __( 'WHY THE ACADEMY', 'yalla' ),
				'title'     => __( 'Learn it the way', 'yalla' ),
				'title_dim' => __( 'you will use it.', 'yalla' ),
			)
		);
		$this->end_controls_section();

		$this->start_controls_section( 'tiles_s', array( 'label' => __( 'Tiles', 'yalla' ) ) );
		$r = new Repeater();
		$r->add_control(
			'style',
			array(
				'label'   => __( 'Style', 'yalla' ),
				'type'    => Controls_Manager::SELECT,
				'default' => 'light',
				'options' => array(
					'light' => __( 'Light', 'yalla' ),
					'dark'  => __( 'Navy', 'yalla' ),
					'image' => __( 'Image', 'yalla' ),
				),
			)
		);
		$r->add_control(
			'width',
			array(
				'label'   => __( 'Width (of 12)', 'yalla' ),
				'type'    => Controls_Manager::SELECT,
				'default' => '5',
				'options' => array(
					'4'  => '4',
					'5'  => '5',
					'6'  => '6',
					'7'  => '7',
					'8'  => '8',
					'12' => '12',
				),
			)
		);
		$r->add_control(
			'tall',
			array(
				'label' => __( 'Double height', 'yalla' ),
				'type'  => Controls_Manager::SWITCHER,
			)
		);
		$r->add_control(
			'icon',
			array(
				'label'     => __( 'Icon', 'yalla' ),
				'type'      => Controls_Manager::SELECT,
				'default'   => 'users',
				'options'   => array(
					'users'   => __( 'Group', 'yalla' ),
					'award'   => __( 'Certificate', 'yalla' ),
					'monitor' => __( 'Online', 'yalla' ),
					'book'    => __( 'Book', 'yalla' ),
					'clock'   => __( 'Time', 'yalla' ),
					'bulb'    => __( 'Idea', 'yalla' ),
					'check'   => __( 'Check', 'yalla' ),
					''        => __( 'None', 'yalla' ),
				),
				'condition' => array( 'style!' => 'image' ),
			)
		);
		$r->add_control(
			'image',
			array(
				'label'     => __( 'Image', 'yalla' ),
				'type'      => Controls_Manager::MEDIA,
				'condition' => array( 'style' => 'image' ),
			)
		);
		$r->add_control(
			'photos',
			array(
				'label'       => __( 'Photos beside the text (optional)', 'yalla' ),
				'description' => __( 'One or two photos shown next to the title and text (e.g. the two campuses). Replaces the icon. Best on a wide tile (7, 8 or 12 columns).', 'yalla' ),
				'type'        => Controls_Manager::GALLERY,
				'default'     => array(),
				'condition'   => array( 'style!' => 'image' ),
			)
		);
		$r->add_control(
			'title',
			array(
				'label'   => __( 'Title', 'yalla' ),
				'type'    => Controls_Manager::TEXT,
				'default' => __( 'Short, practical lessons', 'yalla' ),
			)
		);
		$r->add_control(
			'text',
			array(
				'label'   => __( 'Text', 'yalla' ),
				'type'    => Controls_Manager::TEXTAREA,
				'default' => __( 'Every lesson ends with something done in your own app.', 'yalla' ),
			)
		);
		$this->add_control(
			'tiles',
			array(
				'type'        => Controls_Manager::REPEATER,
				'fields'      => $r->get_controls(),
				'title_field' => '{{{ title }}}',
				'default'     => array(
					array(
						'style' => 'image',
						'width' => '7',
						'tall'  => 'yes',
						'title' => __( 'Learn by building', 'yalla' ),
						'text'  => __( 'Every lesson ends with a step done in your own app.', 'yalla' ),
					),
					array(
						'style' => 'dark',
						'width' => '5',
						'icon'  => 'users',
						'title' => __( 'Taught by the team', 'yalla' ),
						'text'  => __( 'The people who build the platform write the lessons.', 'yalla' ),
					),
					array(
						'style' => 'light',
						'width' => '5',
						'icon'  => 'award',
						'title' => __( 'A certificate per course', 'yalla' ),
						'text'  => __( 'Pass the exam after the last lesson to earn it.', 'yalla' ),
					),
					array(
						'style' => 'light',
						'width' => '4',
						'icon'  => 'monitor',
						'title' => __( 'Study online', 'yalla' ),
						'text'  => __( 'On the web and on your phone, any time.', 'yalla' ),
					),
					array(
						'style' => 'dark',
						'width' => '8',
						'icon'  => 'bulb',
						'title' => __( 'Real screens, real steps', 'yalla' ),
						'text'  => __( 'Every guide follows the screens you will see.', 'yalla' ),
					),
				),
			)
		);
		$this->end_controls_section();
	}

	/**
	 * Widget output on the page.
	 */
	protected function render() {
		$s = $this->get_settings_for_display();
		echo '<div class="yac-w">';
		$this->heading( $s );
		echo '<div class="yac-bento">';
		foreach ( (array) $s['tiles'] as $t ) {
			$photos = 'image' !== $t['style'] ? self::photos_html( $t['photos'] ?? array() ) : '';
			$cls    = 'yac-tile yac-span-' . (int) $t['width'] . ( 'yes' === $t['tall'] ? ' yac-row-2' : '' ) . ( 'dark' === $t['style'] ? ' yac-tile--dark' : '' ) . ( 'image' === $t['style'] ? ' yac-tile--image' : '' ) . ( $photos ? ' yac-tile--photos' : '' );
			echo '<div class="' . esc_attr( $cls ) . '">';
			if ( 'image' === $t['style'] ) {
				if ( ! empty( $t['image']['id'] ) ) {
					echo wp_get_attachment_image( $t['image']['id'], 'large', false, array( 'loading' => 'lazy' ) );
				} elseif ( ! empty( $t['image']['url'] ) && false === strpos( $t['image']['url'], 'placeholder' ) ) {
					echo '<img src="' . esc_url( $t['image']['url'] ) . '" alt="" loading="lazy">';
				} else {
					echo '<span class="yac-ph" style="position:absolute;inset:0">' . yalla_ac_icon( 'camera', 36 ) . '</span>'; // phpcs:ignore WordPress.Security.EscapeOutput
				}
				echo '<div class="yac-tile__card"><h3 class="yac-tile__title">' . esc_html( $t['title'] ) . '</h3><p class="yac-tile__text">' . esc_html( $t['text'] ) . '</p></div>';
			} elseif ( $photos ) {
				echo '<div class="yac-tile__body"><h3 class="yac-tile__title">' . esc_html( $t['title'] ) . '</h3><p class="yac-tile__text">' . esc_html( $t['text'] ) . '</p></div>' . $photos; // phpcs:ignore WordPress.Security.EscapeOutput
			} else {
				echo $t['icon'] ? '<span class="yac-tile__ico">' . yalla_ac_icon( $t['icon'], 24 ) . '</span>' : '<span></span>'; // phpcs:ignore WordPress.Security.EscapeOutput
				echo '<div><h3 class="yac-tile__title">' . esc_html( $t['title'] ) . '</h3><p class="yac-tile__text">' . esc_html( $t['text'] ) . '</p></div>';
			}
			echo '</div>';
		}
		echo '</div></div>';
	}

	/**
	 * Photos of a tile (first two of its gallery).
	 *
	 * @param array $photos Gallery control value (id, url).
	 * @return string
	 */
	public static function photos_html( $photos ) {
		$out = '';
		$n   = 0;
		foreach ( (array) $photos as $v ) {
			if ( $n >= 2 || ! is_array( $v ) ) {
				continue;
			}
			$cls = 'yac-tile__photo yac-tile__photo--' . ( $n + 1 );
			if ( ! empty( $v['id'] ) ) {
				$img = wp_get_attachment_image(
					(int) $v['id'],
					'medium_large',
					false,
					array(
						'class'   => $cls,
						'loading' => 'lazy',
						'sizes'   => '(max-width: 782px) 45vw, 210px',
					)
				);
			} elseif ( ! empty( $v['url'] ) ) {
				$img = '<img class="' . esc_attr( $cls ) . '" src="' . esc_url( $v['url'] ) . '" alt="" loading="lazy">';
			} else {
				$img = '';
			}
			if ( $img ) {
				$out .= $img;
				++$n;
			}
		}
		return $out ? '<div class="yac-tile__photos">' . $out . '</div>' : '';
	}
}
