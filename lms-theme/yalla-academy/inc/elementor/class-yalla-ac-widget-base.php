<?php
/**
 * Base class for Yalla Academy widgets.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

use Elementor\Controls_Manager;

/**
 * Shared helpers.
 */
abstract class Yalla_AC_Widget_Base extends \Elementor\Widget_Base {

	/**
	 * Category.
	 *
	 * @return string[]
	 */
	public function get_categories() {
		return array( 'yac' );
	}

	/**
	 * Front-end script dependency.
	 *
	 * @return string[]
	 */
	public function get_script_depends() {
		return array( 'yac-main' );
	}

	/**
	 * Style dependency.
	 *
	 * @return string[]
	 */
	public function get_style_depends() {
		return array( 'yac-main' );
	}

	/**
	 * Print a link-capable button.
	 *
	 * @param array  $link  Elementor URL control value.
	 * @param string $text  Label.
	 * @param string $css_class Classes.
	 * @param bool   $arrow Add arrow icon.
	 */
	protected function button( $link, $text, $css_class, $arrow = false ) {
		if ( ! $text ) {
			return;
		}
		$url   = is_array( $link ) && ! empty( $link['url'] ) ? $link['url'] : '#';
		$attrs = ' href="' . esc_url( $url ) . '"';
		$rel   = array();
		if ( is_array( $link ) && ! empty( $link['is_external'] ) ) {
			$attrs .= ' target="_blank"';
			$rel[]  = 'noopener';
		}
		if ( is_array( $link ) && ! empty( $link['nofollow'] ) ) {
			$rel[] = 'nofollow';
		}
		if ( $rel ) {
			$attrs .= ' rel="' . esc_attr( implode( ' ', $rel ) ) . '"';
		}
		echo '<a class="' . esc_attr( $css_class ) . '"' . $attrs . '>' . esc_html( $text ); // phpcs:ignore WordPress.Security.EscapeOutput
		if ( $arrow ) {
			echo '<span class="yac-btn__circ">' . yalla_ac_icon( 'arrow', 15 ) . '</span>'; // phpcs:ignore WordPress.Security.EscapeOutput
		}
		echo '</a>';
	}

	/**
	 * Heading controls (kicker, title, dim/highlight part, text).
	 *
	 * @param array $defaults Defaults.
	 */
	protected function heading_controls( $defaults = array() ) {
		$this->add_control(
			'kicker',
			array(
				'label'   => __( 'Small label', 'yalla' ),
				'type'    => Controls_Manager::TEXT,
				'default' => $defaults['kicker'] ?? '',
			)
		);
		$this->add_control(
			'title',
			array(
				'label'   => __( 'Title', 'yalla' ),
				'type'    => Controls_Manager::TEXTAREA,
				'rows'    => 2,
				'default' => $defaults['title'] ?? '',
			)
		);
		$this->add_control(
			'title_dim',
			array(
				'label'   => __( 'Title (grey part)', 'yalla' ),
				'type'    => Controls_Manager::TEXT,
				'default' => $defaults['title_dim'] ?? '',
			)
		);
		$this->add_control(
			'text',
			array(
				'label'   => __( 'Intro text', 'yalla' ),
				'type'    => Controls_Manager::TEXTAREA,
				'rows'    => 3,
				'default' => $defaults['text'] ?? '',
			)
		);
	}

	/**
	 * Print heading block.
	 *
	 * @param array  $s     Settings.
	 * @param string $right Right side HTML.
	 * @param string $tag   Heading tag.
	 */
	protected function heading( $s, $right = '', $tag = 'h2' ) {
		if ( empty( $s['title'] ) && empty( $s['kicker'] ) && ! $right ) {
			return;
		}
		$tag = in_array( $tag, array( 'h1', 'h2', 'h3' ), true ) ? $tag : 'h2';
		echo '<div class="yac-heading"><div class="yac-heading__main">';
		if ( ! empty( $s['kicker'] ) ) {
			echo '<p class="yac-kicker">' . esc_html( $s['kicker'] ) . '</p>';
		}
		if ( ! empty( $s['title'] ) ) {
			echo '<' . $tag . ' class="yac-title">' . esc_html( $s['title'] ); // phpcs:ignore WordPress.Security.EscapeOutput
			if ( ! empty( $s['title_dim'] ) ) {
				echo ' <span class="yac-dim">' . esc_html( $s['title_dim'] ) . '</span>';
			}
			echo '</' . $tag . '>'; // phpcs:ignore WordPress.Security.EscapeOutput
		}
		if ( ! empty( $s['text'] ) ) {
			echo '<p class="yac-heading__text">' . esc_html( $s['text'] ) . '</p>';
		}
		echo '</div>';
		if ( $right ) {
			echo $right; // phpcs:ignore WordPress.Security.EscapeOutput -- built by widget.
		}
		echo '</div>';
	}

	/**
	 * Slider arrows.
	 *
	 * @return string
	 */
	protected function arrows() {
		return '<div class="yac-slider__nav"><button type="button" class="yac-arrow" data-yac-prev aria-label="' . esc_attr__( 'Previous', 'yalla' ) . '">' . yalla_ac_icon( 'arrow-l', 18 ) . '</button><button type="button" class="yac-arrow" data-yac-next aria-label="' . esc_attr__( 'Next', 'yalla' ) . '">' . yalla_ac_icon( 'arrow', 18 ) . '</button></div>';
	}
}
