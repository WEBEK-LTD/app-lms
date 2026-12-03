<?php
/**
 * Yalla Editor's Yalla Academy widgets: hero, heading, program parts, course
 * slider, product slider, feature tiles, call to action, latest articles and
 * app badges (the same names, settings and markup as the Yalla Academy
 * Elementor widgets). Registered only while the Yalla Academy look is active.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/* ------------------------------------------------------------ helpers */

/**
 * A link-capable button.
 *
 * @param mixed  $link      Url setting.
 * @param string $text      Label.
 * @param string $css_class Classes.
 * @param bool   $arrow     Add arrow icon.
 * @return string
 */
function yalla_editor_ac_button( $link, $text, $css_class, $arrow = false ) {
	if ( ! $text ) {
		return '';
	}
	$url   = is_array( $link ) && ! empty( $link['url'] ) ? $link['url'] : '#';
	$attrs = ' href="' . esc_url( $url ) . '"';
	$rel   = array();
	if ( is_array( $link ) && ! empty( $link['blank'] ) ) {
		$attrs .= ' target="_blank"';
		$rel[]  = 'noopener';
	}
	if ( is_array( $link ) && ! empty( $link['nofollow'] ) ) {
		$rel[] = 'nofollow';
	}
	if ( $rel ) {
		$attrs .= ' rel="' . esc_attr( implode( ' ', $rel ) ) . '"';
	}
	$out = '<a class="' . esc_attr( $css_class ) . '"' . $attrs . '>' . esc_html( $text );
	if ( $arrow ) {
		$out .= '<span class="yac-btn__circ">' . yalla_ac_icon( 'arrow', 15 ) . '</span>';
	}
	return $out . '</a>';
}

/**
 * Heading controls (kicker, title, dim/highlight part, text).
 *
 * @param array $defaults Defaults.
 * @return array
 */
function yalla_editor_ac_heading_controls( array $defaults = array() ) {
	return array(
		'kicker'    => array(
			'type'    => 'text',
			'label'   => __( 'Small label', 'yalla' ),
			'default' => $defaults['kicker'] ?? '',
		),
		'title'     => array(
			'type'    => 'textarea',
			'label'   => __( 'Title', 'yalla' ),
			'rows'    => 2,
			'default' => $defaults['title'] ?? '',
		),
		'title_dim' => array(
			'type'    => 'text',
			'label'   => __( 'Title (grey part)', 'yalla' ),
			'default' => $defaults['title_dim'] ?? '',
		),
		'text'      => array(
			'type'    => 'textarea',
			'label'   => __( 'Intro text', 'yalla' ),
			'rows'    => 3,
			'default' => $defaults['text'] ?? '',
		),
	);
}

/**
 * Heading block.
 *
 * @param array  $s     Settings.
 * @param string $right Right side HTML.
 * @param string $tag   Heading tag.
 * @return string
 */
function yalla_editor_ac_heading( $s, $right = '', $tag = 'h2' ) {
	if ( empty( $s['title'] ) && empty( $s['kicker'] ) && ! $right ) {
		return '';
	}
	$tag = in_array( $tag, array( 'h1', 'h2', 'h3' ), true ) ? $tag : 'h2';
	$out = '<div class="yac-heading"><div class="yac-heading__main">';
	if ( ! empty( $s['kicker'] ) ) {
		$out .= '<p class="yac-kicker">' . esc_html( $s['kicker'] ) . '</p>';
	}
	if ( ! empty( $s['title'] ) ) {
		$out .= '<' . $tag . ' class="yac-title">' . esc_html( $s['title'] );
		if ( ! empty( $s['title_dim'] ) ) {
			$out .= ' <span class="yac-dim">' . esc_html( $s['title_dim'] ) . '</span>';
		}
		$out .= '</' . $tag . '>';
	}
	if ( ! empty( $s['text'] ) ) {
		$out .= '<p class="yac-heading__text">' . esc_html( $s['text'] ) . '</p>';
	}
	$out .= '</div>';
	if ( $right ) {
		$out .= $right; // Built by the widget.
	}
	return $out . '</div>';
}

/**
 * Slider arrows.
 *
 * @return string
 */
function yalla_editor_ac_arrows() {
	return '<div class="yac-slider__nav"><button type="button" class="yac-arrow" data-yac-prev aria-label="' . esc_attr__( 'Previous', 'yalla' ) . '">' . yalla_ac_icon( 'arrow-l', 18 ) . '</button><button type="button" class="yac-arrow" data-yac-next aria-label="' . esc_attr__( 'Next', 'yalla' ) . '">' . yalla_ac_icon( 'arrow', 18 ) . '</button></div>';
}

/**
 * Repeater rows with their fields' defaults filled in where a row has no value.
 *
 * @param mixed $rows   Rows.
 * @param array $fields Fields of the repeater.
 * @return array
 */
function yalla_editor_ac_rows( $rows, array $fields ) {
	$out = array();
	foreach ( (array) $rows as $row ) {
		if ( ! is_array( $row ) ) {
			continue;
		}
		foreach ( $fields as $id => $f ) {
			if ( ! array_key_exists( $id, $row ) ) {
				$row[ $id ] = isset( $f['default'] ) ? $f['default'] : '';
			}
		}
		$out[] = $row;
	}
	return $out;
}

/**
 * Terms of a taxonomy for a select: key field => name.
 *
 * @param string $taxonomy Taxonomy.
 * @param string $key      term_id | slug.
 * @param array  $first    Options before the terms.
 * @return array
 */
function yalla_editor_ac_terms( $taxonomy, $key, array $first = array() ) {
	$out   = $first;
	$terms = taxonomy_exists( $taxonomy ) ? get_terms(
		array(
			'taxonomy'   => $taxonomy,
			'hide_empty' => false,
		)
	) : array();
	if ( $terms && ! is_wp_error( $terms ) ) {
		foreach ( $terms as $t ) {
			$out[ 'slug' === $key ? $t->slug : $t->term_id ] = $t->name;
		}
	}
	return $out;
}

/* ------------------------------------------------------------ fields */

/**
 * Fields of a hero fact.
 *
 * @return array
 */
function yalla_editor_ac_hero_stat_fields() {
	return array(
		'value' => array(
			'type'    => 'text',
			'label'   => __( 'Value', 'yalla' ),
			'default' => __( '2 tracks', 'yalla' ),
		),
		'label' => array(
			'type'    => 'text',
			'label'   => __( 'Label', 'yalla' ),
			'default' => __( 'Studio and Publishing', 'yalla' ),
		),
	);
}

/**
 * Fields of a hero floating card.
 *
 * @return array
 */
function yalla_editor_ac_hero_card_fields() {
	return array(
		'badge' => array(
			'type'    => 'select',
			'label'   => __( 'Badge', 'yalla' ),
			'default' => 'text',
			'options' => array(
				'doc'   => __( 'Icon: written exam (document)', 'yalla' ),
				'tooth' => __( 'Icon: app (phone)', 'yalla' ),
				'text'  => __( 'Short text', 'yalla' ),
			),
		),
		'icon'  => array(
			'type'    => 'text',
			'label'   => __( 'Short text', 'yalla' ),
			'help'    => __( '“P1” / “P2” or empty show the matching icon.', 'yalla' ),
			'default' => 'P1',
			'show_if' => array( 'badge' => 'text' ),
		),
		'title' => array(
			'type'    => 'text',
			'label'   => __( 'Title', 'yalla' ),
			'default' => __( 'Studio · Build', 'yalla' ),
		),
		'sub'   => array(
			'type'    => 'text',
			'label'   => __( 'Subtitle', 'yalla' ),
			'default' => __( 'Short lessons with screenshots', 'yalla' ),
		),
		'link'  => array(
			'type'    => 'url',
			'label'   => __( 'Link', 'yalla' ),
			'default' => array(),
		),
	);
}

/**
 * Fields of a feature tile.
 *
 * @return array
 */
function yalla_editor_ac_tile_fields() {
	return array(
		'style'  => array(
			'type'    => 'select',
			'label'   => __( 'Style', 'yalla' ),
			'default' => 'light',
			'options' => array(
				'light' => __( 'Light', 'yalla' ),
				'dark'  => __( 'Navy', 'yalla' ),
				'image' => __( 'Image', 'yalla' ),
			),
		),
		'width'  => array(
			'type'    => 'select',
			'label'   => __( 'Width (of 12)', 'yalla' ),
			'default' => '5',
			'options' => array(
				'4'  => '4',
				'5'  => '5',
				'6'  => '6',
				'7'  => '7',
				'8'  => '8',
				'12' => '12',
			),
		),
		'tall'   => array(
			'type'    => 'switch',
			'label'   => __( 'Double height', 'yalla' ),
			'default' => '',
		),
		'icon'   => array(
			'type'    => 'select',
			'label'   => __( 'Icon', 'yalla' ),
			'default' => 'users',
			'options' => array(
				'users'   => __( 'Group', 'yalla' ),
				'award'   => __( 'Certificate', 'yalla' ),
				'monitor' => __( 'Online', 'yalla' ),
				'book'    => __( 'Book', 'yalla' ),
				'clock'   => __( 'Time', 'yalla' ),
				'bulb'    => __( 'Idea', 'yalla' ),
				'check'   => __( 'Check', 'yalla' ),
				''        => __( 'None', 'yalla' ),
			),
			'show_if' => array( 'style' => array( 'light', 'dark' ) ),
		),
		'image'  => array(
			'type'    => 'media',
			'label'   => __( 'Image', 'yalla' ),
			'default' => array(),
			'show_if' => array( 'style' => 'image' ),
		),
		'photos' => array(
			'type'    => 'gallery',
			'label'   => __( 'Photos beside the text (optional)', 'yalla' ),
			'help'    => __( 'One or two photos shown next to the title and text (e.g. the two campuses). Replaces the icon. Best on a wide tile (7, 8 or 12 columns).', 'yalla' ),
			'default' => array(),
			'show_if' => array( 'style' => array( 'light', 'dark' ) ),
		),
		'title'  => array(
			'type'    => 'text',
			'label'   => __( 'Title', 'yalla' ),
			'default' => __( 'Short, practical lessons', 'yalla' ),
		),
		'text'   => array(
			'type'    => 'textarea',
			'label'   => __( 'Text', 'yalla' ),
			'default' => __( 'Every lesson ends with something done in your own app.', 'yalla' ),
		),
	);
}

/**
 * Fields of a program part.
 *
 * @return array
 */
function yalla_editor_ac_part_fields() {
	return array(
		'tab'         => array(
			'type'    => 'text',
			'label'   => __( 'Tab label', 'yalla' ),
			'default' => __( 'Studio', 'yalla' ),
		),
		'kicker'      => array(
			'type'    => 'text',
			'label'   => __( 'Small label', 'yalla' ),
			'default' => __( 'TRACK 1 · STUDIO', 'yalla' ),
		),
		'status'      => array(
			'type'    => 'text',
			'label'   => __( 'Status pill', 'yalla' ),
			'default' => __( 'Open now', 'yalla' ),
		),
		'title'       => array(
			'type'    => 'text',
			'label'   => __( 'Title', 'yalla' ),
			'default' => __( 'Build your app', 'yalla' ),
		),
		'desc'        => array(
			'type'    => 'textarea',
			'label'   => __( 'Description', 'yalla' ),
			'default' => __( 'From a demo to a finished app: the Studio editor, pages, elements, your brand and your content.', 'yalla' ),
		),
		'facts'       => array(
			'type'    => 'textarea',
			'label'   => __( 'Facts (one per line: Label | Value)', 'yalla' ),
			'rows'    => 4,
			'default' => __( "Format | Online, at your pace\nLessons | Short, with screenshots\nExam | After the last lesson\nAward | Certificate", 'yalla' ),
		),
		'price_aud'   => array(
			'type'    => 'number',
			'label'   => __( 'Price (numbers only, in the store currency)', 'yalla' ),
			'default' => '',
			'min'     => 0,
			'help'    => __( 'Shown with the second currency line under it (Customizer › Yalla Academy › Prices). Empty: the text below.', 'yalla' ),
		),
		'price'       => array(
			'type'    => 'text',
			'label'   => __( 'Price text when there is no amount (for example "Free")', 'yalla' ),
			'default' => __( 'Free', 'yalla' ),
		),
		'price_label' => array(
			'type'    => 'text',
			'label'   => __( 'Price label', 'yalla' ),
			'default' => __( 'Courses', 'yalla' ),
		),
		'btn'         => array(
			'type'    => 'text',
			'label'   => __( 'Button text', 'yalla' ),
			'default' => __( 'Explore the track', 'yalla' ),
		),
		'link'        => array(
			'type'    => 'url',
			'label'   => __( 'Button link', 'yalla' ),
			'default' => array(),
		),
		'show_list'   => array(
			'type'    => 'switch',
			'label'   => __( 'Show course list', 'yalla' ),
			'default' => 'yes',
		),
		'cat'         => array(
			'type'    => 'select',
			'label'   => __( 'Courses from a category', 'yalla' ),
			'options' => yalla_editor_ac_terms( 'yl_course_category', 'term_id', array( '' => __( '— None —', 'yalla' ) ) ),
			'default' => '',
			'show_if' => array( 'show_list' => 'yes' ),
		),
		'manual'      => array(
			'type'    => 'textarea',
			'label'   => __( 'Or type the list (one per line: Title | small text | link)', 'yalla' ),
			'rows'    => 5,
			'default' => '',
			'show_if' => array( 'show_list' => 'yes' ),
		),
	);
}

/* ------------------------------------------------------------ widgets */

/**
 * Registers the Yalla Academy widgets (while the Yalla Academy look is active).
 */
function yalla_editor_academy_widgets() {
	if ( ! function_exists( 'yalla_ac_active' ) || ! yalla_ac_active() || ! did_action( 'yalla_ac_loaded' ) ) {
		return;
	}

	/* Hero */
	yalla_editor_register_widget(
		'yac-hero',
		array(
			'title'    => __( 'Yalla Academy Hero', 'yalla' ),
			'icon'     => 'home',
			'group'    => 'yalla',
			'controls' => yalla_editor_section(
				'content',
				__( 'Content', 'yalla' ),
				array(
					'badge_tag'  => array(
						'type'    => 'text',
						'label'   => __( 'Badge tag', 'yalla' ),
						'default' => __( 'NEW', 'yalla' ),
					),
					'badge_text' => array(
						'type'    => 'text',
						'label'   => __( 'Badge text', 'yalla' ),
						'default' => __( 'Free courses, new every month', 'yalla' ),
					),
					'title'      => array(
						'type'    => 'textarea',
						'label'   => __( 'Title', 'yalla' ),
						'rows'    => 2,
						'default' => __( 'Build your app and publish it with', 'yalla' ),
					),
					'highlight'  => array(
						'type'    => 'text',
						'label'   => __( 'Title (blue part)', 'yalla' ),
						'default' => __( 'confidence.', 'yalla' ),
					),
					'text'       => array(
						'type'    => 'textarea',
						'label'   => __( 'Text', 'yalla' ),
						'default' => __( 'Free online courses and step-by-step guides: build your app, make it yours and publish it to the stores.', 'yalla' ),
					),
					'btn1_text'  => array(
						'type'    => 'text',
						'label'   => __( 'Red button', 'yalla' ),
						'default' => __( 'Explore the courses', 'yalla' ),
					),
					'btn1_link'  => array(
						'type'    => 'url',
						'label'   => __( 'Red button link', 'yalla' ),
						'default' => array(
							'url'      => '#program',
							'blank'    => '',
							'nofollow' => '',
						),
					),
					'btn2_text'  => array(
						'type'    => 'text',
						'label'   => __( 'Outline button', 'yalla' ),
						'default' => __( 'Talk to the team', 'yalla' ),
					),
					'btn2_link'  => array(
						'type'    => 'url',
						'label'   => __( 'Outline button link', 'yalla' ),
						'default' => array(),
					),
					'stats'      => array(
						'type'        => 'repeater',
						'label'       => __( 'Facts row', 'yalla' ),
						'fields'      => yalla_editor_ac_hero_stat_fields(),
						'title_field' => 'value',
						'default'     => array(
							array(
								'_id'   => 's1',
								'value' => __( '2 tracks', 'yalla' ),
								'label' => __( 'Studio & Publishing', 'yalla' ),
							),
							array(
								'_id'   => 's2',
								'value' => __( 'Online', 'yalla' ),
								'label' => __( 'Recorded lessons', 'yalla' ),
							),
							array(
								'_id'   => 's3',
								'value' => __( 'Hands-on', 'yalla' ),
								'label' => __( 'Build your own app as you go', 'yalla' ),
							),
						),
					),
				)
			) + yalla_editor_section(
				'content',
				__( 'Visual', 'yalla' ),
				array(
					'image'  => array(
						'type'    => 'media',
						'label'   => __( 'Image (leave empty for the phone illustration)', 'yalla' ),
						'default' => array(),
					),
					'image2' => array(
						'type'    => 'media',
						'label'   => __( 'Second image (optional)', 'yalla' ),
						'help'    => __( 'Shown as a smaller photo over the lower corner of the main image (photo collage). Leave empty for a single image.', 'yalla' ),
						'default' => array(),
					),
					'cards'  => array(
						'type'        => 'repeater',
						'label'       => __( 'Floating cards (max 2)', 'yalla' ),
						'fields'      => yalla_editor_ac_hero_card_fields(),
						'title_field' => 'title',
						'default'     => array(
							array(
								'_id'   => 'c1',
								'badge' => 'doc',
								'icon'  => '',
								'title' => __( 'Studio · Build your app', 'yalla' ),
								'sub'   => __( 'Short lessons with screenshots', 'yalla' ),
							),
							array(
								'_id'   => 'c2',
								'badge' => 'tooth',
								'icon'  => '',
								'title' => __( 'Publishing · Go live', 'yalla' ),
								'sub'   => __( 'Store accounts, builds and updates', 'yalla' ),
							),
						),
					),
					'chips'  => array(
						'type'    => 'text',
						'label'   => __( 'Small labels on the image (comma separated)', 'yalla' ),
						'default' => __( 'Design, Content, Publish', 'yalla' ),
					),
				)
			),
			'render'   => 'yalla_editor_ac_render_hero',
		)
	);

	/* Heading */
	yalla_editor_register_widget(
		'yac-heading',
		array(
			'title'    => __( 'Yalla Academy Heading', 'yalla' ),
			'icon'     => 'article',
			'group'    => 'yalla',
			'controls' => yalla_editor_section(
				'content',
				__( 'Content', 'yalla' ),
				yalla_editor_ac_heading_controls(
					array(
						'kicker'    => __( 'WHY THE ACADEMY', 'yalla' ),
						'title'     => __( 'Learn it the way', 'yalla' ),
						'title_dim' => __( 'you will use it.', 'yalla' ),
					)
				) + array(
					'tag'       => array(
						'type'    => 'select',
						'label'   => __( 'HTML tag', 'yalla' ),
						'default' => 'h2',
						'options' => array(
							'h1' => 'H1',
							'h2' => 'H2',
							'h3' => 'H3',
						),
					),
					'align'     => array(
						'type'    => 'select',
						'label'   => __( 'Alignment', 'yalla' ),
						'default' => 'left',
						'options' => array(
							'left'   => __( 'Left', 'yalla' ),
							'center' => __( 'Centre', 'yalla' ),
						),
					),
					'link_text' => array(
						'type'    => 'text',
						'label'   => __( 'Link text (right side)', 'yalla' ),
						'default' => '',
					),
					'link'      => array(
						'type'    => 'url',
						'label'   => __( 'Link', 'yalla' ),
						'default' => array(),
					),
				)
			),
			'render'   => 'yalla_editor_ac_render_heading',
		)
	);

	/* Program parts */
	yalla_editor_register_widget(
		'yac-program',
		array(
			'title'    => __( 'Yalla Academy Program parts', 'yalla' ),
			'icon'     => 'route',
			'group'    => 'yalla',
			'controls' => yalla_editor_section(
				'content',
				__( 'Heading', 'yalla' ),
				yalla_editor_ac_heading_controls(
					array(
						'kicker'    => __( 'THE PROGRAM', 'yalla' ),
						'title'     => __( 'One academy.', 'yalla' ),
						'title_dim' => __( 'Two tracks.', 'yalla' ),
					)
				)
			) + yalla_editor_section(
				'content',
				__( 'Parts', 'yalla' ),
				array(
					'parts' => array(
						'type'        => 'repeater',
						'label'       => __( 'Parts', 'yalla' ),
						'fields'      => yalla_editor_ac_part_fields(),
						'title_field' => 'tab',
						'default'     => array(
							array(
								'_id' => 'p1',
								'tab' => __( 'Studio', 'yalla' ),
							),
							array(
								'_id'    => 'p2',
								'tab'    => __( 'Publishing', 'yalla' ),
								'kicker' => __( 'TRACK 2 · PUBLISHING', 'yalla' ),
								'status' => __( 'Open now', 'yalla' ),
								'title'  => __( 'Publish to the stores', 'yalla' ),
								'desc'   => __( 'Developer accounts, store listings, builds and updates, step by step.', 'yalla' ),
							),
						),
					),
				)
			),
			'render'   => 'yalla_editor_ac_render_program',
		)
	);

	/* Course slider */
	yalla_editor_register_widget(
		'yac-courses',
		array(
			'title'    => __( 'Yalla Academy Course slider', 'yalla' ),
			'icon'     => 'school',
			'group'    => 'yalla',
			'controls' => yalla_editor_section(
				'content',
				__( 'Heading', 'yalla' ),
				yalla_editor_ac_heading_controls(
					array(
						'kicker' => __( 'COURSES', 'yalla' ),
						'title'  => __( 'Start with a single course.', 'yalla' ),
					)
				)
			) + yalla_editor_section(
				'content',
				__( 'Courses', 'yalla' ),
				array(
					'cat'     => array(
						'type'    => 'select',
						'label'   => __( 'Category', 'yalla' ),
						'default' => '',
						'options' => yalla_editor_ac_terms( 'yl_course_category', 'term_id', array( '' => __( 'All categories', 'yalla' ) ) ),
					),
					'ids'     => array(
						'type'    => 'text',
						'label'   => __( 'Or pick course IDs (comma separated, keeps your order)', 'yalla' ),
						'default' => '',
					),
					'count'   => array(
						'type'    => 'number',
						'label'   => __( 'How many', 'yalla' ),
						'default' => '8',
						'min'     => 1,
						'max'     => 24,
					),
					'orderby' => array(
						'type'    => 'select',
						'label'   => __( 'Order', 'yalla' ),
						'default' => 'date',
						'options' => array(
							'date'       => __( 'Newest', 'yalla' ),
							'menu_order' => __( 'Menu order', 'yalla' ),
							'title'      => __( 'Title', 'yalla' ),
							'rand'       => __( 'Random', 'yalla' ),
						),
					),
					'layout'  => array(
						'type'    => 'select',
						'label'   => __( 'Layout', 'yalla' ),
						'default' => 'slider',
						'options' => array(
							'slider' => __( 'Slider', 'yalla' ),
							'grid'   => __( 'Grid', 'yalla' ),
						),
					),
				)
			),
			'render'   => 'yalla_editor_ac_render_courses',
		)
	);

	/* Product slider */
	yalla_editor_register_widget(
		'yac-products',
		array(
			'title'    => __( 'Yalla Academy Product slider', 'yalla' ),
			'icon'     => 'store',
			'group'    => 'yalla',
			'controls' => yalla_editor_section(
				'content',
				__( 'Heading', 'yalla' ),
				yalla_editor_ac_heading_controls(
					array(
						'kicker'    => __( 'ACADEMY STORE', 'yalla' ),
						'title'     => __( 'Courses &', 'yalla' ),
						'title_dim' => __( 'bundles.', 'yalla' ),
					)
				)
			) + yalla_editor_section(
				'content',
				__( 'Products', 'yalla' ),
				array(
					'cat'       => array(
						'type'    => 'select',
						'label'   => __( 'Categories', 'yalla' ),
						'default' => '',
						'options' => yalla_editor_ac_terms( 'product_cat', 'slug', array( '' => __( 'All categories', 'yalla' ) ) ),
					),
					'count'     => array(
						'type'    => 'number',
						'label'   => __( 'How many', 'yalla' ),
						'default' => '8',
						'min'     => 1,
						'max'     => 24,
					),
					'orderby'   => array(
						'type'    => 'select',
						'label'   => __( 'Order', 'yalla' ),
						'default' => 'date',
						'options' => array(
							'date'       => __( 'Newest', 'yalla' ),
							'popularity' => __( 'Best selling', 'yalla' ),
							'menu_order' => __( 'Menu order', 'yalla' ),
							'price'      => __( 'Price', 'yalla' ),
							'rand'       => __( 'Random', 'yalla' ),
						),
					),
					'featured'  => array(
						'type'    => 'switch',
						'label'   => __( 'Featured products only', 'yalla' ),
						'default' => '',
					),
					'layout'    => array(
						'type'    => 'select',
						'label'   => __( 'Layout', 'yalla' ),
						'default' => 'slider',
						'options' => array(
							'slider' => __( 'Slider', 'yalla' ),
							'grid'   => __( 'Grid', 'yalla' ),
						),
					),
					'link_text' => array(
						'type'    => 'text',
						'label'   => __( 'Store link text', 'yalla' ),
						'default' => __( 'Visit the store', 'yalla' ),
					),
				)
			),
			'render'   => 'yalla_editor_ac_render_products',
		)
	);

	/* Feature tiles */
	yalla_editor_register_widget(
		'yac-bento',
		array(
			'title'    => __( 'Yalla Academy Feature tiles', 'yalla' ),
			'icon'     => 'grid',
			'group'    => 'yalla',
			'controls' => yalla_editor_section(
				'content',
				__( 'Heading', 'yalla' ),
				yalla_editor_ac_heading_controls(
					array(
						'kicker'    => __( 'WHY THE ACADEMY', 'yalla' ),
						'title'     => __( 'Learn it the way', 'yalla' ),
						'title_dim' => __( 'you will use it.', 'yalla' ),
					)
				)
			) + yalla_editor_section(
				'content',
				__( 'Tiles', 'yalla' ),
				array(
					'tiles' => array(
						'type'        => 'repeater',
						'label'       => __( 'Tiles', 'yalla' ),
						'fields'      => yalla_editor_ac_tile_fields(),
						'title_field' => 'title',
						'default'     => array(
							array(
								'_id'   => 't1',
								'style' => 'image',
								'width' => '7',
								'tall'  => 'yes',
								'title' => __( 'Learn by building', 'yalla' ),
								'text'  => __( 'Every lesson ends with a step done in your own app.', 'yalla' ),
							),
							array(
								'_id'   => 't2',
								'style' => 'dark',
								'width' => '5',
								'icon'  => 'users',
								'title' => __( 'Taught by the team', 'yalla' ),
								'text'  => __( 'The people who build the platform write the lessons.', 'yalla' ),
							),
							array(
								'_id'   => 't3',
								'style' => 'light',
								'width' => '5',
								'icon'  => 'award',
								'title' => __( 'A certificate per course', 'yalla' ),
								'text'  => __( 'Pass the exam after the last lesson to earn it.', 'yalla' ),
							),
							array(
								'_id'   => 't4',
								'style' => 'light',
								'width' => '4',
								'icon'  => 'monitor',
								'title' => __( 'Study online', 'yalla' ),
								'text'  => __( 'On the web and on your phone, any time.', 'yalla' ),
							),
							array(
								'_id'   => 't5',
								'style' => 'dark',
								'width' => '8',
								'icon'  => 'bulb',
								'title' => __( 'Real screens, real steps', 'yalla' ),
								'text'  => __( 'Every guide follows the screens you will see.', 'yalla' ),
							),
						),
					),
				)
			),
			'render'   => 'yalla_editor_ac_render_bento',
		)
	);

	/* Call to action */
	yalla_editor_register_widget(
		'yac-cta',
		array(
			'title'    => __( 'Yalla Academy Call to action', 'yalla' ),
			'icon'     => 'send',
			'group'    => 'yalla',
			'controls' => yalla_editor_section(
				'content',
				__( 'Content', 'yalla' ),
				array(
					'title'     => array(
						'type'    => 'text',
						'label'   => __( 'Title', 'yalla' ),
						'default' => __( 'Ready to build', 'yalla' ),
					),
					'highlight' => array(
						'type'    => 'text',
						'label'   => __( 'Title (blue part)', 'yalla' ),
						'default' => __( 'your app?', 'yalla' ),
					),
					'text'      => array(
						'type'    => 'textarea',
						'label'   => __( 'Text', 'yalla' ),
						'default' => __( 'Start with a free course, or talk to us and we will help you choose.', 'yalla' ),
					),
					'btn1_text' => array(
						'type'    => 'text',
						'label'   => __( 'Red button', 'yalla' ),
						'default' => __( 'Start a course', 'yalla' ),
					),
					'btn1_link' => array(
						'type'    => 'url',
						'label'   => __( 'Red button link', 'yalla' ),
						'default' => array(),
					),
					'btn2_text' => array(
						'type'    => 'text',
						'label'   => __( 'Outline button', 'yalla' ),
						'default' => __( 'Talk to the team', 'yalla' ),
					),
					'btn2_link' => array(
						'type'    => 'url',
						'label'   => __( 'Outline button link', 'yalla' ),
						'default' => array(),
					),
				)
			),
			'render'   => 'yalla_editor_ac_render_cta',
		)
	);

	/* Latest articles */
	$cats = array( '' => __( 'All categories', 'yalla' ) );
	foreach ( get_categories( array( 'hide_empty' => false ) ) as $c ) {
		$cats[ $c->term_id ] = $c->name;
	}
	yalla_editor_register_widget(
		'yac-posts',
		array(
			'title'    => __( 'Yalla Academy Latest articles', 'yalla' ),
			'icon'     => 'news',
			'group'    => 'yalla',
			'controls' => yalla_editor_section(
				'content',
				__( 'Heading', 'yalla' ),
				yalla_editor_ac_heading_controls(
					array(
						'kicker' => __( 'THE JOURNAL', 'yalla' ),
						'title'  => __( 'Notes from the studio.', 'yalla' ),
					)
				) + array(
					'link_text' => array(
						'type'    => 'text',
						'label'   => __( 'Link text', 'yalla' ),
						'default' => __( 'All articles', 'yalla' ),
					),
				)
			) + yalla_editor_section(
				'content',
				__( 'Articles', 'yalla' ),
				array(
					'cat'   => array(
						'type'    => 'select',
						'label'   => __( 'Categories', 'yalla' ),
						'default' => '',
						'options' => $cats,
					),
					'count' => array(
						'type'    => 'number',
						'label'   => __( 'How many', 'yalla' ),
						'default' => '3',
						'min'     => 1,
						'max'     => 12,
					),
				)
			),
			'render'   => 'yalla_editor_ac_render_posts',
		)
	);

	/* App badges */
	yalla_editor_register_widget(
		'yac-apps',
		array(
			'title'    => __( 'Yalla Academy App badges', 'yalla' ),
			'icon'     => 'smartphone',
			'group'    => 'yalla',
			'controls' => array(),
			'render'   => 'yalla_editor_ac_render_apps',
		)
	);
}
add_action( 'yalla_editor_register', 'yalla_editor_academy_widgets' );

/* ------------------------------------------------------------ render */

/**
 * The hero.
 *
 * @param array $s Settings.
 * @return string
 */
function yalla_editor_ac_render_hero( array $s ) {
	$out = '<section class="yac-hero-shell"><div class="yac-hero-shell__inner"><div class="wrap yac-hero"><div>';
	if ( $s['badge_text'] ) {
		$out .= '<p class="yac-hero__badge">' . ( $s['badge_tag'] ? '<b>' . esc_html( $s['badge_tag'] ) . '</b>' : '' ) . esc_html( $s['badge_text'] ) . '</p>';
	}
	$out .= '<h1 class="yac-hero__title">' . esc_html( $s['title'] ) . ( $s['highlight'] ? ' <span class="yac-hl">' . esc_html( $s['highlight'] ) . '</span>' : '' ) . '</h1>';
	if ( $s['text'] ) {
		$out .= '<p class="yac-hero__text">' . esc_html( $s['text'] ) . '</p>';
	}
	$out .= '<div class="yac-btnrow">';
	$out .= yalla_editor_ac_button( $s['btn1_link'], $s['btn1_text'], 'yac-btn yac-btn--red yac-btn--lg', true );
	$out .= yalla_editor_ac_button( $s['btn2_link'], $s['btn2_text'], 'yac-btn yac-btn--ghost-light yac-btn--lg' );
	$out .= '</div>';

	$stats = yalla_editor_ac_rows( $s['stats'], yalla_editor_ac_hero_stat_fields() );
	if ( $stats ) {
		$out .= '<div class="yac-hero__stats">';
		foreach ( $stats as $st ) {
			$out .= '<div class="yac-hero__stat"><b>' . esc_html( $st['value'] ) . '</b><span>' . esc_html( $st['label'] ) . '</span></div>';
		}
		$out .= '</div>';
	}
	$out  .= '</div>';
	$inset = yalla_editor_ac_hero_inset( $s['image2'] ?? array() );
	$out  .= '<div class="yac-hero__visual' . ( $inset ? ' yac-hero__visual--collage' : '' ) . '">';
	$out  .= '<div class="yac-hero__frame' . ( empty( $s['image']['url'] ) ? ' yac-blueprint' : '' ) . '">';
	if ( ! empty( $s['image']['id'] ) ) {
		$out .= wp_get_attachment_image(
			$s['image']['id'],
			'large',
			false,
			array(
				'loading'       => 'eager',
				'fetchpriority' => 'high',
			)
		);
	} elseif ( ! empty( $s['image']['url'] ) ) {
		$out .= '<img src="' . esc_url( $s['image']['url'] ) . '" alt="">';
	} else {
		$out .= yalla_ac_device_svg();
	}
	$out .= '</div>';
	$out .= $inset;
	foreach ( array_slice( yalla_editor_ac_rows( $s['cards'], yalla_editor_ac_hero_card_fields() ), 0, 2 ) as $i => $c ) {
		$tag  = ! empty( $c['link']['url'] ) ? 'a' : 'div';
		$href = 'a' === $tag ? ' href="' . esc_url( $c['link']['url'] ) . '"' : '';
		$out .= '<' . $tag . ' class="yac-float yac-float--' . ( $i + 1 ) . '"' . $href . '>' . yalla_ac_float_badge( $c, $i ) . '<span><b>' . esc_html( $c['title'] ) . '</b><span>' . esc_html( $c['sub'] ) . '</span></span></' . $tag . '>';
	}
	$chips = array_filter( array_map( 'trim', explode( ',', (string) $s['chips'] ) ) );
	if ( $chips && empty( $s['image']['url'] ) ) {
		$out .= '<div class="yac-hero__chips" aria-hidden="true">';
		foreach ( $chips as $chip ) {
			$out .= '<span>' . esc_html( $chip ) . '</span>';
		}
		$out .= '</div>';
	}
	return $out . '</div></div></div></section>';
}

/**
 * Second, smaller photo of the hero collage.
 *
 * @param mixed $v Media setting.
 * @return string
 */
function yalla_editor_ac_hero_inset( $v ) {
	if ( ! is_array( $v ) ) {
		return '';
	}
	if ( ! empty( $v['id'] ) ) {
		$img = wp_get_attachment_image(
			(int) $v['id'],
			'medium_large',
			false,
			array(
				'loading'  => 'eager',
				'decoding' => 'async',
				'sizes'    => '(max-width: 1100px) 40vw, 250px',
			)
		);
	} elseif ( ! empty( $v['url'] ) && false === strpos( $v['url'], 'placeholder' ) ) {
		$img = '<img src="' . esc_url( $v['url'] ) . '" alt="">';
	} else {
		$img = '';
	}
	return $img ? '<figure class="yac-hero__inset">' . $img . '</figure>' : '';
}

/**
 * The section heading.
 *
 * @param array $s Settings.
 * @return string
 */
function yalla_editor_ac_render_heading( array $s ) {
	$right = $s['link_text'] ? yalla_editor_ac_button( $s['link'], $s['link_text'], 'yac-btn yac-btn--outline' ) : '';
	$head  = yalla_editor_ac_heading( $s, $right, $s['tag'] );
	if ( '' === $head ) {
		return '';
	}
	$out = '<div class="yac-w' . ( 'center' === $s['align'] ? ' yac-w--center' : '' ) . '">';
	if ( 'center' === $s['align'] ) {
		$out .= '<style>.yac-w--center .yac-heading{flex-direction:column;align-items:center;text-align:center}</style>';
	}
	return $out . $head . '</div>';
}

/**
 * Course rows of a program part.
 *
 * @param array $p Part settings.
 * @return array<int, array{t:string,m:string,u:string}>
 */
function yalla_editor_ac_part_rows( $p ) {
	$rows = array();
	if ( ! empty( $p['manual'] ) ) {
		foreach ( preg_split( '/\r?\n/', $p['manual'] ) as $line ) {
			$bits = array_map( 'trim', explode( '|', $line ) );
			if ( '' !== $bits[0] ) {
				$rows[] = array(
					't' => $bits[0],
					'm' => $bits[1] ?? '',
					'u' => $bits[2] ?? '',
				);
			}
		}
		return $rows;
	}
	// Each part's list is a query too: counted with the page's other lists.
	if ( ! empty( $p['cat'] ) && post_type_exists( 'yl_course' ) && yalla_editor_query_ok() ) {
		$q = get_posts(
			array(
				'post_type'      => 'yl_course',
				'posts_per_page' => 20,
				'orderby'        => 'menu_order date',
				'order'          => 'ASC',
				'tax_query'      => array( // phpcs:ignore WordPress.DB.SlowDBQuery -- one category, a short list.
					array(
						'taxonomy' => 'yl_course_category',
						'terms'    => (int) $p['cat'],
					),
				), // phpcs:ignore WordPress.DB.SlowDBQuery
			)
		);
		foreach ( $q as $c ) {
			$rows[] = array(
				't' => get_the_title( $c ),
				'm' => wp_trim_words( get_the_excerpt( $c ), 10 ),
				'u' => get_permalink( $c ),
			);
		}
	}
	return $rows;
}

/**
 * The program parts (one tab per track).
 *
 * @param array $s   Settings.
 * @param array $ctx Context.
 * @return string
 */
function yalla_editor_ac_render_program( array $s, array $ctx ) {
	$parts = yalla_editor_ac_rows( $s['parts'], yalla_editor_ac_part_fields() );
	$uid   = 'yac-prog-' . ( isset( $ctx['id'] ) ? $ctx['id'] : '' );
	if ( ! $parts ) {
		return '';
	}
	$tabs = '';
	if ( count( $parts ) > 1 ) {
		$tabs .= '<div class="yac-tabs__list" role="tablist" aria-label="' . esc_attr( $s['title'] ? $s['title'] : __( 'Program parts', 'yalla' ) ) . '">';
		foreach ( $parts as $i => $p ) {
			$tabs .= sprintf(
				'<button type="button" class="yac-tabs__btn" role="tab" id="%1$s-tab-%2$d" aria-controls="%1$s-panel-%2$d" aria-selected="%3$s" tabindex="%4$d">%5$s</button>',
				esc_attr( $uid ),
				(int) $i,
				0 === $i ? 'true' : 'false',
				0 === $i ? 0 : -1,
				esc_html( $p['tab'] )
			);
		}
		$tabs .= '</div>';
	}

	$out  = '<div class="yac-w" id="program" data-yac-tabs>';
	$out .= yalla_editor_ac_heading( $s, $tabs );
	foreach ( $parts as $i => $p ) {
		$rows = 'yes' === ( $p['show_list'] ?? '' ) ? yalla_editor_ac_part_rows( $p ) : array();
		$out .= sprintf( '<div class="yac-tabs__panel" role="tabpanel" id="%1$s-panel-%2$d" aria-labelledby="%1$s-tab-%2$d"%3$s>', esc_attr( $uid ), (int) $i, 0 === $i ? '' : ' hidden' );
		$out .= '<div class="yac-prog"' . ( $rows ? '' : ' style="grid-template-columns:1fr"' ) . '>';
		$out .= '<div class="yac-prog__card">';
		$out .= '<div class="yac-prog__top"><span class="yac-prog__kicker">' . esc_html( $p['kicker'] ) . '</span>';
		if ( $p['status'] ) {
			$out .= '<span class="yac-prog__status">' . esc_html( $p['status'] ) . '</span>';
		}
		$out .= '</div>';
		$out .= '<h3 class="yac-prog__title">' . esc_html( $p['title'] ) . '</h3>';
		if ( $p['desc'] ) {
			$out .= '<p class="yac-prog__desc">' . esc_html( $p['desc'] ) . '</p>';
		}
		$facts = array_filter( array_map( 'trim', preg_split( '/\r?\n/', (string) $p['facts'] ) ) );
		if ( $facts ) {
			$out .= '<div class="yac-facts">';
			foreach ( $facts as $f ) {
				$b    = array_map( 'trim', explode( '|', $f ) );
				$out .= '<div class="yac-fact"><span>' . esc_html( $b[0] ) . '</span><b>' . esc_html( $b[1] ?? '' ) . '</b></div>';
			}
			$out .= '</div>';
		}
		$out   .= '<div class="yac-prog__foot">';
		$amount = (float) ( $p['price_aud'] ?? 0 );
		if ( $amount > 0 ) {
			$out .= '<div class="yac-prog__price">' . ( $p['price_label'] ? '<small>' . esc_html( $p['price_label'] ) . '</small>' : '' ) . yalla_ac_price_html( $amount, array( 'context' => 'card' ) ) . '</div>';
		} elseif ( ! empty( $p['price'] ) && ! is_numeric( $p['price'] ) ) {
			$out .= '<div class="yac-prog__price">' . ( $p['price_label'] ? '<small>' . esc_html( $p['price_label'] ) . '</small>' : '' ) . '<b class="yac-prog__free">' . esc_html( $p['price'] ) . '</b></div>';
		}
		$out .= yalla_editor_ac_button( $p['link'], $p['btn'], 'yac-btn yac-btn--red', false );
		$out .= '</div></div>';

		if ( $rows ) {
			$out .= '<div class="yac-prog__list"><div class="yac-prog__listhead">' . esc_html( sprintf( /* translators: %s: track name */ __( 'In %s', 'yalla' ), $p['tab'] ) ) . '<span>' . esc_html( sprintf( _n( '%d item', '%d items', count( $rows ), 'yalla' ), count( $rows ) ) ) . '</span></div>';
			foreach ( $rows as $n => $row ) {
				$tag  = $row['u'] ? 'a' : 'div';
				$href = $row['u'] ? ' href="' . esc_url( $row['u'] ) . '"' : '';
				$out .= '<' . $tag . ' class="yac-crow"' . $href . '><span class="yac-crow__n">' . esc_html( str_pad( (string) ( $n + 1 ), 2, '0', STR_PAD_LEFT ) ) . '</span><span class="yac-crow__t"><b>' . esc_html( $row['t'] ) . '</b>' . ( $row['m'] ? '<span>' . esc_html( $row['m'] ) . '</span>' : '' ) . '</span>' . ( $row['u'] ? yalla_ac_icon( 'chev', 18 ) : '' ) . '</' . $tag . '>';
			}
			$out .= '</div>';
		}
		$out .= '</div></div>';
	}
	return $out . '</div>';
}

/**
 * The course slider.
 *
 * @param array $s   Settings.
 * @param array $ctx Context.
 * @return string
 */
function yalla_editor_ac_render_courses( array $s, array $ctx ) {
	if ( ! function_exists( 'yalla_ac_course_card' ) ) {
		if ( ! empty( $ctx['edit'] ) ) {
			return '<p>' . esc_html__( 'Activate Yalla LMS to show courses.', 'yalla' ) . '</p>';
		}
		return '';
	}
	$args = array(
		'post_type'           => 'yl_course',
		'post_status'         => 'publish',
		'posts_per_page'      => max( 1, (int) $s['count'] ),
		'orderby'             => $s['orderby'],
		'order'               => 'title' === $s['orderby'] || 'menu_order' === $s['orderby'] ? 'ASC' : 'DESC',
		'ignore_sticky_posts' => true,
		'no_found_rows'       => true,
	);
	$ids  = array_filter( array_map( 'absint', explode( ',', (string) $s['ids'] ) ) );
	if ( $ids ) {
		$args['post__in'] = $ids;
		$args['orderby']  = 'post__in';
	} elseif ( ! empty( $s['cat'] ) ) {
		$args['tax_query'] = array( // phpcs:ignore WordPress.DB.SlowDBQuery -- one category, a short list.
			array(
				'taxonomy' => 'yl_course_category',
				'terms'    => array_map( 'absint', (array) $s['cat'] ),
			),
		); // phpcs:ignore WordPress.DB.SlowDBQuery
	}
	$q = new WP_Query( $args );
	if ( ! $q->have_posts() ) {
		return '';
	}
	$slider = 'slider' === $s['layout'];
	$out    = '<div class="yac-w yac-slider"' . ( $slider ? ' data-yac-slider' : '' ) . '>';
	$out   .= yalla_editor_ac_heading( $s, $slider ? yalla_editor_ac_arrows() : '' );
	$out   .= $slider ? '<div class="yac-track">' : '<div class="yac-grid3">';
	ob_start();
	while ( $q->have_posts() ) {
		$q->the_post();
		yalla_ac_course_card( get_post() );
	}
	wp_reset_postdata();
	$out .= (string) ob_get_clean();
	return $out . '</div></div>';
}

/**
 * The product slider.
 *
 * @param array $s Settings.
 * @return string
 */
function yalla_editor_ac_render_products( array $s ) {
	if ( ! function_exists( 'wc_get_products' ) || ! function_exists( 'yalla_ac_product_card' ) ) {
		return '';
	}
	$args = array(
		'status'     => 'publish',
		'limit'      => max( 1, (int) $s['count'] ),
		'orderby'    => 'popularity' === $s['orderby'] ? 'popularity' : $s['orderby'],
		'order'      => 'price' === $s['orderby'] || 'menu_order' === $s['orderby'] ? 'ASC' : 'DESC',
		'visibility' => 'catalog',
	);
	if ( 'popularity' === $s['orderby'] ) {
		$args['orderby']  = 'meta_value_num';
		$args['meta_key'] = 'total_sales'; // phpcs:ignore WordPress.DB.SlowDBQuery
	}
	if ( ! empty( $s['cat'] ) ) {
		$args['category'] = (array) $s['cat'];
	}
	if ( 'yes' === $s['featured'] ) {
		$args['featured'] = true;
	}
	$products = wc_get_products( $args );
	if ( ! $products ) {
		return '';
	}
	$slider = 'slider' === $s['layout'];
	$right  = '';
	if ( $s['link_text'] || $slider ) {
		$right = '<div class="yac-btnrow">';
		if ( $s['link_text'] ) {
			$right .= '<a class="yac-link" href="' . esc_url( wc_get_page_permalink( 'shop' ) ) . '">' . esc_html( $s['link_text'] ) . ' ' . yalla_ac_icon( 'arrow', 16 ) . '</a>';
		}
		$right .= $slider ? yalla_editor_ac_arrows() : '';
		$right .= '</div>';
	}
	$out  = '<div class="yac-w yac-slider"' . ( $slider ? ' data-yac-slider' : '' ) . '>';
	$out .= yalla_editor_ac_heading( $s, $right );
	$out .= $slider ? '<div class="yac-track yac-track--4">' : '<div class="yac-grid4">';
	ob_start();
	foreach ( $products as $product ) {
		yalla_ac_product_card( $product );
	}
	$out .= (string) ob_get_clean();
	return $out . '</div></div>';
}

/**
 * The feature tiles.
 *
 * @param array $s Settings.
 * @return string
 */
function yalla_editor_ac_render_bento( array $s ) {
	$out  = '<div class="yac-w">';
	$out .= yalla_editor_ac_heading( $s );
	$out .= '<div class="yac-bento">';
	foreach ( yalla_editor_ac_rows( $s['tiles'], yalla_editor_ac_tile_fields() ) as $t ) {
		$photos = 'image' !== $t['style'] ? yalla_editor_ac_tile_photos( $t['photos'] ?? array() ) : '';
		$cls    = 'yac-tile yac-span-' . (int) $t['width'] . ( 'yes' === $t['tall'] ? ' yac-row-2' : '' ) . ( 'dark' === $t['style'] ? ' yac-tile--dark' : '' ) . ( 'image' === $t['style'] ? ' yac-tile--image' : '' ) . ( $photos ? ' yac-tile--photos' : '' );
		$out   .= '<div class="' . esc_attr( $cls ) . '">';
		if ( 'image' === $t['style'] ) {
			if ( ! empty( $t['image']['id'] ) ) {
				$out .= wp_get_attachment_image( $t['image']['id'], 'large', false, array( 'loading' => 'lazy' ) );
			} elseif ( ! empty( $t['image']['url'] ) && false === strpos( $t['image']['url'], 'placeholder' ) ) {
				$out .= '<img src="' . esc_url( $t['image']['url'] ) . '" alt="" loading="lazy">';
			} else {
				$out .= '<span class="yac-ph" style="position:absolute;inset:0">' . yalla_ac_icon( 'camera', 36 ) . '</span>';
			}
			$out .= '<div class="yac-tile__card"><h3 class="yac-tile__title">' . esc_html( $t['title'] ) . '</h3><p class="yac-tile__text">' . esc_html( $t['text'] ) . '</p></div>';
		} elseif ( $photos ) {
			$out .= '<div class="yac-tile__body"><h3 class="yac-tile__title">' . esc_html( $t['title'] ) . '</h3><p class="yac-tile__text">' . esc_html( $t['text'] ) . '</p></div>' . $photos;
		} else {
			$out .= $t['icon'] ? '<span class="yac-tile__ico">' . yalla_ac_icon( $t['icon'], 24 ) . '</span>' : '<span></span>';
			$out .= '<div><h3 class="yac-tile__title">' . esc_html( $t['title'] ) . '</h3><p class="yac-tile__text">' . esc_html( $t['text'] ) . '</p></div>';
		}
		$out .= '</div>';
	}
	return $out . '</div></div>';
}

/**
 * Photos of a tile (first two of its gallery).
 *
 * @param mixed $photos Gallery setting (id, url).
 * @return string
 */
function yalla_editor_ac_tile_photos( $photos ) {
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

/**
 * The call to action band.
 *
 * @param array $s Settings.
 * @return string
 */
function yalla_editor_ac_render_cta( array $s ) {
	$out = '<div class="yac-w"><div class="yac-cta"><div><h2 class="yac-cta__title">' . esc_html( $s['title'] ) . ( $s['highlight'] ? ' <span class="yac-hl">' . esc_html( $s['highlight'] ) . '</span>' : '' ) . '</h2>';
	if ( $s['text'] ) {
		$out .= '<p class="yac-cta__text">' . esc_html( $s['text'] ) . '</p>';
	}
	$out .= '</div><div class="yac-btnrow">';
	$out .= yalla_editor_ac_button( $s['btn1_link'], $s['btn1_text'], 'yac-btn yac-btn--red yac-btn--lg' );
	$out .= yalla_editor_ac_button( $s['btn2_link'], $s['btn2_text'], 'yac-btn yac-btn--ghost-light yac-btn--lg' );
	return $out . '</div></div></div>';
}

/**
 * The latest articles.
 *
 * @param array $s Settings.
 * @return string
 */
function yalla_editor_ac_render_posts( array $s ) {
	$q = new WP_Query(
		array(
			'posts_per_page'      => max( 1, (int) $s['count'] ),
			'category__in'        => $s['cat'] ? array_map( 'absint', (array) $s['cat'] ) : array(),
			'ignore_sticky_posts' => true,
			'no_found_rows'       => true,
		)
	);
	if ( ! $q->have_posts() ) {
		return '';
	}
	$right = '';
	if ( $s['link_text'] ) {
		$blog  = (int) get_option( 'page_for_posts' );
		$right = '<a class="yac-link" href="' . esc_url( $blog ? get_permalink( $blog ) : home_url( '/' ) ) . '">' . esc_html( $s['link_text'] ) . ' ' . yalla_ac_icon( 'arrow', 16 ) . '</a>';
	}
	$out  = '<div class="yac-w">';
	$out .= yalla_editor_ac_heading( $s, $right );
	$out .= '<div class="yac-grid3">';
	ob_start();
	while ( $q->have_posts() ) {
		$q->the_post();
		yalla_ac_part( 'template-parts/post-card' );
	}
	wp_reset_postdata();
	$out .= (string) ob_get_clean();
	return $out . '</div></div>';
}

/**
 * The app badges (links from Customizer › Yalla Academy › Mobile app links).
 *
 * @param array $s   Settings.
 * @param array $ctx Context.
 * @return string
 */
function yalla_editor_ac_render_apps( array $s, array $ctx ) {
	ob_start();
	yalla_ac_part( 'template-parts/app-badges' );
	$badges = trim( (string) ob_get_clean() );
	if ( '' === $badges ) {
		return ! empty( $ctx['edit'] ) ? '<p>' . esc_html__( 'Set the store links in Appearance → Customize → Yalla Academy → Mobile app links.', 'yalla' ) . '</p>' : '';
	}
	return '<div class="yac-w yac-apps-widget">' . $badges . '</div>';
}
