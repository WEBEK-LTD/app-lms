<?php
/**
 * Header layout modes.
 *
 * - shell:   the header sits inside the dark rounded hero block; the template prints a hero and closes it.
 * - solid:   the header is its own dark rounded bar (Tutor pages, Elementor pages without a Yalla Academy hero).
 * - overlay: the header floats over the first section (Elementor page that starts with the Yalla Academy Hero widget).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Templates that print their own hero call this before get_header().
 *
 * @param string|null $mode Set a mode, or null to read.
 * @return string
 */
function yalla_ac_header_mode( $mode = null ) {
	static $current = null;
	if ( null !== $mode ) {
		$current = $mode;
		return $current;
	}
	if ( null !== $current ) {
		return $current;
	}
	if ( is_singular() && yalla_ac_is_elementor() ) {
		$saved = get_post_meta( get_the_ID(), '_yac_header_mode', true );
		if ( in_array( $saved, array( 'overlay', 'solid' ), true ) ) {
			return $saved;
		}
		return yalla_ac_elementor_starts_with_hero( get_the_ID() ) ? 'overlay' : 'solid';
	}
	return 'solid';
}

/**
 * Does the Elementor document start with the Yalla Academy Hero widget?
 *
 * @param int $post_id Post ID.
 * @return bool
 */
function yalla_ac_elementor_starts_with_hero( $post_id ) {
	if ( function_exists( 'yalla_editor_shows' ) && yalla_editor_shows( $post_id ) ) {
		$els  = yalla_editor_output_data( $post_id )['els'];
		$node = isset( $els[0] ) ? $els[0] : null;
		$i    = 0;
		while ( is_array( $node ) && $i < 4 ) {
			if ( 'w' === $node['t'] ) {
				return 'yac-hero' === $node['w'];
			}
			$node = isset( $node['c'][0] ) ? $node['c'][0] : null;
			++$i;
		}
		return false;
	}
	$data = get_post_meta( $post_id, '_elementor_data', true );
	if ( is_string( $data ) ) {
		$data = json_decode( $data, true );
	}
	if ( empty( $data ) || ! is_array( $data ) ) {
		return false;
	}
	$node = $data[0];
	for ( $i = 0; $i < 4; $i++ ) {
		if ( ! is_array( $node ) ) {
			break;
		}
		if ( isset( $node['widgetType'] ) ) {
			return 'yac-hero' === $node['widgetType'];
		}
		$node = isset( $node['elements'][0] ) ? $node['elements'][0] : null;
	}
	return false;
}

/**
 * Print a page hero inside the open header shell and close the shell.
 *
 * @param array $args {kicker, title, highlight, text, crumbs(bool), extra(html), after(html), size}.
 */
function yalla_ac_hero( $args = array() ) {
	$a = wp_parse_args(
		$args,
		array(
			'kicker'    => '',
			'title'     => '',
			'highlight' => '',
			'text'      => '',
			'crumbs'    => true,
			'extra'     => '',
			'after'     => '',
			'class'     => '',
		)
	);
	echo '<section class="yac-hero-page wrap ' . esc_attr( $a['class'] ) . '">';
	if ( $a['crumbs'] ) {
		yalla_ac_breadcrumbs();
	}
	echo '<div class="yac-hero-page__row"><div class="yac-hero-page__main">';
	if ( $a['kicker'] ) {
		echo '<div class="yac-kicker yac-kicker--light">' . esc_html( $a['kicker'] ) . '</div>';
	}
	echo '<h1 class="yac-hero-page__title">' . esc_html( $a['title'] );
	if ( $a['highlight'] ) {
		echo ' <span class="yac-hl">' . esc_html( $a['highlight'] ) . '</span>';
	}
	echo '</h1>';
	if ( $a['text'] ) {
		echo '<p class="yac-hero-page__text">' . wp_kses_post( $a['text'] ) . '</p>';
	}
	echo '</div>';
	if ( $a['extra'] ) {
		echo '<div class="yac-hero-page__extra">' . $a['extra'] . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput -- built by templates.
	}
	echo '</div>';
	if ( $a['after'] ) {
		echo $a['after']; // phpcs:ignore WordPress.Security.EscapeOutput -- built by templates.
	}
	echo '</section>';
	yalla_ac_shell_close();
}

/**
 * Close the dark header shell opened in header.php.
 */
function yalla_ac_shell_close() {
	echo '</div></div><!-- /.yac-shell -->';
}

/* Page setting for Elementor pages: header style. */
add_action(
	'elementor/documents/register_controls',
	function ( $document ) {
		if ( ! method_exists( $document, 'get_main_id' ) || ! class_exists( '\Elementor\Controls_Manager' ) ) {
			return;
		}
		$document->start_controls_section(
			'yac_header_section',
			array(
				'label' => __( 'Yalla Academy header', 'yalla' ),
				'tab'   => \Elementor\Controls_Manager::TAB_SETTINGS,
			)
		);
		$document->add_control(
			'yalla_ac_header_mode',
			array(
				'label'       => __( 'Header style', 'yalla' ),
				'type'        => \Elementor\Controls_Manager::SELECT,
				'default'     => '',
				'options'     => array(
					''        => __( 'Automatic', 'yalla' ),
					'overlay' => __( 'Over the first section (use with Yalla Academy Hero)', 'yalla' ),
					'solid'   => __( 'Separate dark bar', 'yalla' ),
				),
				'description' => __( 'Automatic floats the header over the page when the page starts with the Yalla Academy Hero widget.', 'yalla' ),
			)
		);
		$document->end_controls_section();
	}
);

add_action(
	'elementor/document/after_save',
	function ( $document, $data ) {
		if ( isset( $data['settings']['yalla_ac_header_mode'] ) && method_exists( $document, 'get_main_id' ) ) {
			update_post_meta( $document->get_main_id(), '_yac_header_mode', sanitize_key( $data['settings']['yalla_ac_header_mode'] ) );
		}
	},
	10,
	2
);
