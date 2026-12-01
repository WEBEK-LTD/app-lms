<?php
/**
 * Gutenberg blocks: "Yalla courses" (a grid of courses, rendered on the server)
 * and "Yalla notification bell".
 *
 * @package YallaLMS
 */

namespace YallaLMS\Integrations\Compat;

use YallaLMS\UI;

defined( 'ABSPATH' ) || exit;

final class Blocks {

	public function register() {
		add_action( 'init', array( $this, 'blocks' ) );
	}

	public function blocks() {
		if ( ! function_exists( 'register_block_type' ) ) {
			return;
		}
		wp_register_script( 'yalla-blocks', UI::asset( 'js/blocks.js' ), array( 'wp-blocks', 'wp-element', 'wp-components', 'wp-block-editor', 'wp-server-side-render', 'wp-i18n' ), YALLA_LMS_VERSION, true );
		wp_set_script_translations( 'yalla-blocks', 'yalla-lms', YALLA_LMS_DIR . 'languages' );
		register_block_type(
			'yalla-lms/courses',
			array(
				'api_version'     => 2,
				'editor_script'   => 'yalla-blocks',
				'render_callback' => array( Course_Grid::class, 'html' ),
				'attributes'      => array(
					'count'    => array(
						'type'    => 'number',
						'default' => 6,
					),
					'columns'  => array(
						'type'    => 'number',
						'default' => 3,
					),
					'category' => array(
						'type'    => 'string',
						'default' => '',
					),
					'order'    => array(
						'type'    => 'string',
						'default' => 'newest',
					),
				),
			)
		);
		register_block_type(
			'yalla-lms/notifications',
			array(
				'api_version'     => 2,
				'editor_script'   => 'yalla-blocks',
				'render_callback' => function () {
					return \YallaLMS\Notifications\Bell::html();
				},
			)
		);
	}
}
