<?php
/**
 * Yalla Editor's Yalla widgets: one per theme section (hero, page header,
 * paths, courses, why us, instructors, shop, testimonials, journal,
 * questions, app, newsletter, contact, story, values, numbers, call to
 * action, categories). The same names, settings and markup as the theme's
 * Elementor widgets, so they print the theme's own template parts and a
 * page's Elementor settings carry over as they are.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Help under heading fields.
 *
 * @return string
 */
function yalla_editor_accent_help() {
	return __( 'Wrap words in {braces} for the softer colour.', 'yalla' );
}

/**
 * Eyebrow and title controls.
 *
 * @param string $eyebrow Default eyebrow.
 * @param string $title   Default title.
 * @return array
 */
function yalla_editor_heading_controls( $eyebrow, $title ) {
	return array(
		'eyebrow' => array(
			'type'    => 'text',
			'label'   => __( 'Eyebrow', 'yalla' ),
			'default' => $eyebrow,
		),
		'title'   => array(
			'type'    => 'text',
			'label'   => __( 'Heading', 'yalla' ),
			'default' => $title,
			'help'    => yalla_editor_accent_help(),
		),
	);
}

/**
 * Text controls in one go.
 *
 * @param array $fields id => array( label, default, type = text, help = '' ).
 * @return array
 */
function yalla_editor_text_controls( array $fields ) {
	$out = array();
	foreach ( $fields as $id => $f ) {
		$c = array(
			'type'    => isset( $f[2] ) ? $f[2] : 'text',
			'label'   => $f[0],
			'default' => $f[1],
		);
		if ( ! empty( $f[3] ) ) {
			$c['help'] = $f[3];
		}
		$out[ $id ] = $c;
	}
	return $out;
}

/**
 * Number control.
 *
 * @param string $label    Label.
 * @param int    $fallback Default.
 * @param int    $max      Maximum.
 * @return array
 */
function yalla_editor_number_control( $label, $fallback, $max = 12 ) {
	return array(
		'type'    => 'number',
		'label'   => $label,
		'min'     => 1,
		'max'     => $max,
		'default' => $fallback,
	);
}

/**
 * Select control.
 *
 * @param string $label    Label.
 * @param array  $options  Value => label.
 * @param string $fallback Default.
 * @return array
 */
function yalla_editor_select_control( $label, array $options, $fallback = '' ) {
	return array(
		'type'    => 'select',
		'label'   => $label,
		'default' => $fallback,
		'options' => $options,
	);
}

/**
 * Style tab: accent colour, background tone and space above. Each maps to
 * the theme's tokens, so the section follows the Academy or Noir style.
 *
 * @param bool $tone Offer the background tone.
 * @return array
 */
function yalla_editor_style_controls( $tone = true ) {
	$controls = array(
		'accent' => array(
			'type'    => 'switch',
			'label'   => __( 'Accent colour in headings', 'yalla' ),
			'default' => 'yes',
			'help'    => __( 'Off: the words in {braces} take the heading colour.', 'yalla' ),
		),
	);
	if ( $tone ) {
		$controls['tone'] = yalla_editor_select_control(
			__( 'Background', 'yalla' ),
			array(
				''      => __( 'Default', 'yalla' ),
				'soft'  => __( 'Soft', 'yalla' ),
				'panel' => __( 'Panel', 'yalla' ),
				'brand' => __( 'Brand colour', 'yalla' ),
			)
		);
	}
	$controls['space'] = yalla_editor_select_control(
		__( 'Space above', 'yalla' ),
		array(
			''     => __( 'Default', 'yalla' ),
			'sm'   => __( 'Small', 'yalla' ),
			'none' => __( 'None', 'yalla' ),
		)
	);
	return yalla_editor_section( 'style', __( 'Section', 'yalla' ), $controls );
}

/**
 * A text setting, with the {accent} braces removed when the accent is off.
 *
 * @param array  $s   Settings.
 * @param string $key Setting.
 * @return string
 */
function yalla_editor_accent_txt( array $s, $key ) {
	$v = isset( $s[ $key ] ) && is_scalar( $s[ $key ] ) ? (string) $s[ $key ] : '';
	if ( isset( $s['accent'] ) && 'yes' !== $s['accent'] ) {
		$v = str_replace( array( '{', '}' ), '', $v );
	}
	return $v;
}

/**
 * A URL setting.
 *
 * @param array  $s   Settings.
 * @param string $key Setting.
 * @return string
 */
function yalla_editor_link_of( array $s, $key ) {
	return ! empty( $s[ $key ]['url'] ) ? (string) $s[ $key ]['url'] : '';
}

/**
 * A unique heading id for this element.
 *
 * @param array $ctx Context.
 * @return string
 */
function yalla_editor_hid( array $ctx ) {
	return 'yl-h-' . $ctx['id'];
}

/**
 * A note for the editor only (visitors see nothing).
 *
 * @param string $text Note.
 * @param array  $ctx  Context.
 * @return string
 */
function yalla_editor_note( $text, array $ctx ) {
	if ( empty( $ctx['edit'] ) ) {
		return '';
	}
	return '<div class="yl-wrap yl-sec-sm"><p class="yl-empty yl-card yl-el-note">' . esc_html( $text ) . '</p></div>';
}

/**
 * The note shown in the editor when Yalla LMS is off.
 *
 * @param array $ctx Context.
 * @return string|null Null when the plugin is on; else the note ('' outside the editor).
 */
function yalla_editor_needs_lms( array $ctx ) {
	if ( yalla_theme_lms() ) {
		return null;
	}
	return yalla_editor_note( __( 'Activate Yalla LMS to show courses here.', 'yalla' ), $ctx );
}

/**
 * Section markup inside the widget's tone and spacing.
 *
 * @param string $html Escaped section markup.
 * @param array  $s    Settings.
 * @return string
 */
function yalla_editor_band( $html, array $s ) {
	$html = trim( $html );
	if ( '' === $html ) {
		return '';
	}
	$tone  = isset( $s['tone'] ) && in_array( $s['tone'], array( 'soft', 'panel', 'brand' ), true ) ? $s['tone'] : '';
	$space = isset( $s['space'] ) && in_array( $s['space'], array( 'sm', 'none' ), true ) ? $s['space'] : '';
	$out   = '<div class="yl-elw' . ( $space ? ' yl-sp-' . esc_attr( $space ) : '' ) . '">';
	if ( $tone ) {
		$out .= '<div class="yl-band is-' . esc_attr( $tone ) . '">';
	}
	$out .= $html;
	if ( $tone ) {
		$out .= '</div>';
	}
	return $out . '</div>';
}

/**
 * A theme template part inside the widget's tone and spacing.
 *
 * @param string $slug Template part.
 * @param array  $args Arguments for the part.
 * @param array  $s    Settings.
 * @param string $note Editor note when the part has nothing to show.
 * @param array  $ctx  Context.
 * @return string
 */
function yalla_editor_part( $slug, array $args, array $s, $note, array $ctx ) {
	ob_start();
	get_template_part( $slug, null, $args );
	$html = trim( (string) ob_get_clean() );
	if ( '' === $html ) {
		return $note ? yalla_editor_note( $note, $ctx ) : '';
	}
	return yalla_editor_band( $html, $s );
}

/**
 * The questions of the questions widget, grouped by topic.
 *
 * @param array $s Settings.
 * @return array
 */
function yalla_editor_faq_groups( array $s ) {
	if ( 'page' === $s['source'] ) {
		$page = (int) get_theme_mod( 'yalla_faq_page', 0 );
		$page = $page ? $page : yalla_theme_template_page( 'page-templates/faq.php' );
		return $page && (int) get_the_ID() !== $page ? yalla_theme_faq_groups( $page ) : array();
	}
	return yalla_theme_faq_items_to_groups( (array) $s['items'] );
}

/**
 * A field of a repeater row, as text.
 *
 * @param mixed  $row Row.
 * @param string $key Field.
 * @return string
 */
function yalla_editor_row( $row, $key ) {
	return is_array( $row ) && isset( $row[ $key ] ) && is_scalar( $row[ $key ] ) ? (string) $row[ $key ] : '';
}

/**
 * Registers the Yalla widgets.
 */
function yalla_editor_theme_widgets() {
	$keywords = array( 'yalla', 'course', 'lms', 'academy', 'section' );

	/* Hero with numbers */
	$d = yalla_theme_copy_defaults();
	yalla_editor_register_widget(
		'yalla-hero',
		array(
			'title'    => __( 'Hero with numbers', 'yalla' ),
			'icon'     => 'home',
			'group'    => 'yalla',
			'keywords' => $keywords,
			'controls' => yalla_editor_section(
				'content',
				__( 'Hero', 'yalla' ),
				yalla_editor_text_controls(
					array(
						'chip_tag' => array( __( 'Announcement tag', 'yalla' ), $d['hero_chip_tag'] ),
						'chip'     => array( __( 'Announcement', 'yalla' ), $d['hero_chip'] ),
						'title'    => array( __( 'Headline ({accent})', 'yalla' ), $d['hero_title'], 'text', yalla_editor_accent_help() ),
						'lead'     => array( __( 'Intro', 'yalla' ), $d['hero_lead'], 'textarea' ),
						'btn1'     => array( __( 'First button', 'yalla' ), $d['hero_btn1'] ),
					)
				) + array(
					'btn1_url' => array(
						'type'    => 'url',
						'label'   => __( 'First button link', 'yalla' ),
						'default' => array(),
						'help'    => __( 'Empty: the course catalogue.', 'yalla' ),
					),
				) + yalla_editor_text_controls(
					array(
						'btn2' => array( __( 'Second button', 'yalla' ), $d['hero_btn2'] ),
					)
				) + array(
					'btn2_url' => array(
						'type'    => 'url',
						'label'   => __( 'Second button link', 'yalla' ),
						'default' => array(),
						'help'    => __( 'Empty: the free lessons page.', 'yalla' ),
					),
					'image'    => array(
						'type'    => 'media',
						'label'   => __( 'Image', 'yalla' ),
						'default' => array(),
						'help'    => __( 'Empty: the hero image from the Customizer, or a course cover.', 'yalla' ),
					),
					'stats'    => array(
						'type'    => 'switch',
						'label'   => __( 'Show numbers', 'yalla' ),
						'default' => 'yes',
					),
					'accent'   => array(
						'type'    => 'switch',
						'label'   => __( 'Accent colour in headings', 'yalla' ),
						'default' => 'yes',
					),
				)
			),
			'render'   => function ( array $s ) {
				$media = ! empty( $s['image']['id'] ) ? (int) $s['image']['id'] : yalla_theme_hero_media();
				$img   = $media && has_post_thumbnail( $media ) ? (int) get_post_thumbnail_id( $media ) : ( $media && wp_attachment_is_image( $media ) ? $media : 0 );
				$noir  = 'noir' === yalla_theme_base_style();
				$out   = '<div class="yl-top yl-top--home yl-el-top' . ( $img ? ' has-media' : '' ) . '">';
				if ( $img && $noir ) {
					$out .= '<div class="yl-top-media" aria-hidden="true">' . wp_get_attachment_image(
						$img,
						'yalla-wide',
						false,
						array(
							'alt'           => '',
							'loading'       => 'eager',
							'fetchpriority' => 'high',
						)
					) . '<span class="yl-scrim"></span></div>';
				}
				ob_start();
				get_template_part(
					'template-parts/head/home',
					null,
					array(
						'media'    => $img,
						'chip_tag' => (string) $s['chip_tag'],
						'chip'     => (string) $s['chip'],
						'title'    => yalla_editor_accent_txt( $s, 'title' ),
						'lead'     => (string) $s['lead'],
						'btn1'     => (string) $s['btn1'],
						'btn1_url' => yalla_editor_link_of( $s, 'btn1_url' ),
						'btn2'     => (string) $s['btn2'],
						'btn2_url' => yalla_editor_link_of( $s, 'btn2_url' ),
						'stats'    => 'yes' === $s['stats'],
					)
				);
				return $out . (string) ob_get_clean() . '</div>';
			},
		)
	);

	/* Page header */
	yalla_editor_register_widget(
		'yalla-page-header',
		array(
			'title'    => __( 'Page header', 'yalla' ),
			'icon'     => 'article',
			'group'    => 'yalla',
			'keywords' => $keywords,
			'controls' => yalla_editor_section(
				'content',
				__( 'Page header', 'yalla' ),
				array(
					'crumbs' => array(
						'type'    => 'switch',
						'label'   => __( 'Breadcrumbs', 'yalla' ),
						'default' => 'yes',
					),
				) + yalla_editor_text_controls(
					array(
						'eyebrow' => array( __( 'Eyebrow', 'yalla' ), '' ),
						'title'   => array( __( 'Title', 'yalla' ), '', 'text', __( 'Empty: the page title. Wrap words in {braces} for the accent colour.', 'yalla' ) ),
						'lead'    => array( __( 'Intro', 'yalla' ), '', 'textarea' ),
					)
				) + array(
					'size'  => yalla_editor_select_control(
						__( 'Title size', 'yalla' ),
						array(
							'lg' => __( 'Large', 'yalla' ),
							'md' => __( 'Medium', 'yalla' ),
						),
						'lg'
					),
					'aside' => yalla_editor_select_control(
						__( 'At the side', 'yalla' ),
						array(
							''        => __( 'Nothing', 'yalla' ),
							'search'  => __( 'Search box', 'yalla' ),
							'buttons' => __( 'Intro and buttons', 'yalla' ),
						)
					),
				) + yalla_editor_text_controls(
					array(
						'placeholder' => array( __( 'Search placeholder', 'yalla' ), __( 'Search the help centre', 'yalla' ) ),
						'side_lead'   => array( __( 'Side intro', 'yalla' ), '', 'textarea' ),
						'btn1'        => array( __( 'First button', 'yalla' ), __( 'Explore courses', 'yalla' ) ),
					)
				) + array(
					'btn1_url' => array(
						'type'    => 'url',
						'label'   => __( 'First button link', 'yalla' ),
						'default' => array(),
						'help'    => __( 'Empty: the course catalogue.', 'yalla' ),
					),
				) + yalla_editor_text_controls(
					array(
						'btn2' => array( __( 'Second button', 'yalla' ), __( 'Get in touch', 'yalla' ) ),
					)
				) + array(
					'btn2_url' => array(
						'type'    => 'url',
						'label'   => __( 'Second button link', 'yalla' ),
						'default' => array(),
						'help'    => __( 'Empty: the contact page.', 'yalla' ),
					),
					'below'    => yalla_editor_select_control(
						__( 'Below', 'yalla' ),
						array(
							''       => __( 'Nothing', 'yalla' ),
							'mosaic' => __( 'Three images', 'yalla' ),
						)
					),
					'images'   => array(
						'type'    => 'gallery',
						'label'   => __( 'Images', 'yalla' ),
						'default' => array(),
						'help'    => __( 'Up to three. Empty: the page’s featured image and the images attached to it.', 'yalla' ),
					),
					'accent'   => array(
						'type'    => 'switch',
						'label'   => __( 'Accent colour in headings', 'yalla' ),
						'default' => 'yes',
					),
				)
			),
			'render'   => function ( array $s ) {
				$id    = (int) get_the_ID();
				$title = '' !== trim( (string) $s['title'] ) ? yalla_editor_accent_txt( $s, 'title' ) : get_the_title( $id );
				$aside = '';
				if ( 'search' === $s['aside'] ) {
					$aside = (string) get_search_form(
						array(
							'placeholder' => (string) $s['placeholder'],
							'echo'        => false,
						)
					);
				} elseif ( 'buttons' === $s['aside'] ) {
					$u1    = yalla_editor_link_of( $s, 'btn1_url' );
					$u2    = yalla_editor_link_of( $s, 'btn2_url' );
					$aside = yalla_theme_head_aside(
						(string) $s['side_lead'],
						array(
							array( (string) $s['btn1'], $u1 ? $u1 : yalla_theme_courses_url(), 'is-cta', 'arrow' ),
							array( (string) $s['btn2'], $u2 ? $u2 : yalla_theme_template_url( 'page-templates/contact.php' ), 'is-ghost', '' ),
						)
					);
				}
				$below = '';
				if ( 'mosaic' === $s['below'] ) {
					$imgs = array_slice( array_filter( array_map( 'intval', wp_list_pluck( (array) $s['images'], 'id' ) ) ), 0, 3 );
					if ( ! $imgs && $id ) {
						if ( has_post_thumbnail( $id ) ) {
							$imgs[] = (int) get_post_thumbnail_id( $id );
						}
						foreach ( get_attached_media( 'image', $id ) as $att ) {
							if ( count( $imgs ) < 3 && ! in_array( $att->ID, $imgs, true ) ) {
								$imgs[] = (int) $att->ID;
							}
						}
					}
					$below = yalla_theme_mosaic( $imgs );
				}
				ob_start();
				get_template_part(
					'template-parts/head/page',
					null,
					array(
						'crumbs'  => 'yes' === $s['crumbs'] ? array( array( get_the_title( $id ), '' ) ) : array(),
						'eyebrow' => (string) $s['eyebrow'],
						'title'   => $title,
						'lead'    => (string) $s['lead'],
						'aside'   => $aside,
						'below'   => $below,
						'size'    => 'md' === $s['size'] ? 'md' : 'lg',
					)
				);
				return '<div class="yl-top yl-top--page yl-el-top">' . (string) ob_get_clean() . '</div>';
			},
		)
	);

	/* Learning paths */
	yalla_editor_register_widget(
		'yalla-paths',
		array(
			'title'    => __( 'Learning paths', 'yalla' ),
			'icon'     => 'route',
			'group'    => 'yalla',
			'keywords' => $keywords,
			'controls' => yalla_editor_section(
				'content',
				__( 'Learning paths', 'yalla' ),
				yalla_editor_heading_controls( yalla_theme_copy( 'paths_eyebrow' ), yalla_theme_copy( 'paths_title' ) )
				+ yalla_editor_text_controls(
					array(
						'lead' => array( __( 'Intro', 'yalla' ), yalla_theme_copy( 'paths_lead' ), 'textarea' ),
					)
				) + array(
					'layout' => yalla_editor_select_control(
						__( 'Layout', 'yalla' ),
						array(
							''      => __( 'As the theme style', 'yalla' ),
							'tabs'  => __( 'Tabs, one path at a time', 'yalla' ),
							'cards' => __( 'Cards', 'yalla' ),
						)
					),
					'count'  => yalla_editor_number_control( __( 'Number of paths', 'yalla' ), 4, 12 ),
				) + yalla_editor_text_controls(
					array(
						'button' => array( __( 'Button (cards)', 'yalla' ), __( 'All paths', 'yalla' ) ),
					)
				)
			) + yalla_editor_style_controls(),
			'render'   => function ( array $s, array $ctx ) {
				return yalla_editor_part(
					'template-parts/home/paths',
					array(
						'layout'  => (string) $s['layout'],
						'count'   => max( 1, (int) $s['count'] ),
						'eyebrow' => (string) $s['eyebrow'],
						'title'   => yalla_editor_accent_txt( $s, 'title' ),
						'lead'    => (string) $s['lead'],
						'button'  => (string) $s['button'],
						'hid'     => yalla_editor_hid( $ctx ),
						'uid'     => $ctx['id'] . '-',
					),
					$s,
					__( 'No learning paths yet. Add one in Paths › Add New.', 'yalla' ),
					$ctx
				);
			},
		)
	);

	/* Course grid */
	$cats = array( '' => __( 'All categories', 'yalla' ) );
	foreach ( yalla_theme_course_categories( 50 ) as $t ) {
		$cats[ $t->slug ] = $t->name;
	}
	yalla_editor_register_widget(
		'yalla-courses',
		array(
			'title'    => __( 'Course grid', 'yalla' ),
			'icon'     => 'school',
			'group'    => 'yalla',
			'keywords' => $keywords,
			'controls' => yalla_editor_section(
				'content',
				__( 'Courses', 'yalla' ),
				yalla_editor_heading_controls( yalla_theme_copy( 'courses_eyebrow' ), yalla_theme_copy( 'courses_title' ) )
				+ array(
					'layout'   => yalla_editor_select_control(
						__( 'Layout', 'yalla' ),
						array(
							''         => __( 'As the theme style', 'yalla' ),
							'scroller' => __( 'Row with arrows', 'yalla' ),
							'grid'     => __( 'Grid', 'yalla' ),
						)
					),
					'count'    => yalla_editor_number_control( __( 'Number of courses', 'yalla' ), 8, 24 ),
					'columns'  => yalla_editor_select_control(
						__( 'Columns (grid)', 'yalla' ),
						array(
							'2' => '2',
							'3' => '3',
							'4' => '4',
						),
						'4'
					),
					'category' => yalla_editor_select_control( __( 'Category', 'yalla' ), $cats ),
					'order'    => yalla_editor_select_control(
						__( 'Order', 'yalla' ),
						array(
							'popular' => __( 'Most enrolled', 'yalla' ),
							'newest'  => __( 'Newest', 'yalla' ),
							'title'   => __( 'Name', 'yalla' ),
						),
						'popular'
					),
				) + yalla_editor_text_controls(
					array(
						'button' => array( __( 'Button (grid)', 'yalla' ), __( 'All courses', 'yalla' ) ),
					)
				)
			) + yalla_editor_style_controls(),
			'render'   => function ( array $s, array $ctx ) {
				$lms = yalla_editor_needs_lms( $ctx );
				if ( null !== $lms ) {
					return $lms;
				}
				$count = max( 1, (int) $s['count'] );
				if ( 'popular' === $s['order'] && empty( $s['category'] ) ) {
					$ids = yalla_theme_popular_courses( $count );
				} else {
					$args = array(
						'posts_per_page' => $count,
						'orderby'        => 'title' === $s['order'] ? 'title' : 'date',
						'order'          => 'title' === $s['order'] ? 'ASC' : 'DESC',
					);
					if ( ! empty( $s['category'] ) ) {
						$args['tax_query'] = array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query -- one category filter.
							array(
								'taxonomy' => 'yl_course_category',
								'field'    => 'slug',
								'terms'    => sanitize_key( $s['category'] ),
							),
						);
					}
					$ids = yalla_theme_course_ids( $args );
				}
				$args = array(
					'layout'  => isset( $s['layout'] ) ? (string) $s['layout'] : '',
					'ids'     => $ids,
					'columns' => (int) $s['columns'],
					'eyebrow' => (string) $s['eyebrow'],
					'title'   => yalla_editor_accent_txt( $s, 'title' ),
					'button'  => (string) $s['button'],
					'hid'     => yalla_editor_hid( $ctx ),
				);
				if ( ! empty( $s['tone'] ) ) {
					$args['band'] = false;
				}
				return yalla_editor_part( 'template-parts/home/courses', $args, $s, __( 'No courses to show yet.', 'yalla' ), $ctx );
			},
		)
	);

	/* Why us */
	$items = array();
	foreach ( yalla_theme_why_items( 'noir' === yalla_theme_base_style() ) as $i => $it ) {
		$items[] = array(
			'_id'   => 'w' . ( $i + 1 ),
			'icon'  => $it[0],
			'title' => $it[1],
			'text'  => $it[2],
		);
	}
	yalla_editor_register_widget(
		'yalla-why',
		array(
			'title'    => __( 'Why us (features)', 'yalla' ),
			'icon'     => 'verified',
			'group'    => 'yalla',
			'keywords' => $keywords,
			'controls' => yalla_editor_section(
				'content',
				__( 'Why us', 'yalla' ),
				yalla_editor_heading_controls( yalla_theme_copy( 'why_eyebrow' ), yalla_theme_copy( 'why_title' ) )
				+ yalla_editor_text_controls(
					array(
						'lead' => array( __( 'Intro', 'yalla' ), yalla_theme_copy( 'why_lead' ), 'textarea' ),
					)
				) + array(
					'layout' => yalla_editor_select_control(
						__( 'Layout', 'yalla' ),
						array(
							''      => __( 'As the theme style', 'yalla' ),
							'photo' => __( 'Photo and two tiles', 'yalla' ),
							'bento' => __( 'Five tiles', 'yalla' ),
						)
					),
					'items'  => array(
						'type'        => 'repeater',
						'label'       => __( 'Tiles (two with a photo, five as tiles; the first is the large one)', 'yalla' ),
						'title_field' => 'title',
						'fields'      => array(
							'icon'  => array(
								'type'    => 'icon',
								'label'   => __( 'Icon', 'yalla' ),
								'default' => 'check',
							),
							'title' => array(
								'type'    => 'text',
								'label'   => __( 'Title', 'yalla' ),
								'default' => '',
							),
							'text'  => array(
								'type'    => 'textarea',
								'label'   => __( 'Text', 'yalla' ),
								'default' => '',
							),
						),
						'default'     => $items,
					),
					'image'  => array(
						'type'    => 'media',
						'label'   => __( 'Photo', 'yalla' ),
						'default' => array(),
						'help'    => __( 'Empty: the image from the Customizer, or a course cover.', 'yalla' ),
					),
				) + yalla_editor_text_controls(
					array(
						'note_title' => array( __( 'Note on the photo', 'yalla' ), __( 'Real projects, real feedback', 'yalla' ) ),
						'note_text'  => array( __( 'Note text', 'yalla' ), __( 'Every course ends with something you make, reviewed by your instructor.', 'yalla' ), 'textarea' ),
					)
				) + array(
					'quiz' => array(
						'type'    => 'switch',
						'label'   => __( 'Sample question in the large tile', 'yalla' ),
						'default' => 'yes',
					),
				)
			) + yalla_editor_style_controls(),
			'render'   => function ( array $s, array $ctx ) {
				$items = array();
				foreach ( (array) $s['items'] as $it ) {
					$items[] = array( yalla_editor_row( $it, 'icon' ), yalla_editor_row( $it, 'title' ), yalla_editor_row( $it, 'text' ) );
				}
				return yalla_editor_part(
					'template-parts/home/why',
					array(
						'layout'     => (string) $s['layout'],
						'eyebrow'    => (string) $s['eyebrow'],
						'title'      => yalla_editor_accent_txt( $s, 'title' ),
						'lead'       => (string) $s['lead'],
						'image'      => ! empty( $s['image']['id'] ) ? (int) $s['image']['id'] : 0,
						'note_title' => (string) $s['note_title'],
						'note_text'  => (string) $s['note_text'],
						'items'      => $items,
						'quiz'       => 'yes' === $s['quiz'],
						'hid'        => yalla_editor_hid( $ctx ),
					),
					$s,
					'',
					$ctx
				);
			},
		)
	);

	/* Instructors */
	yalla_editor_register_widget(
		'yalla-instructors',
		array(
			'title'    => __( 'Instructors', 'yalla' ),
			'icon'     => 'users',
			'group'    => 'yalla',
			'keywords' => $keywords,
			'controls' => yalla_editor_section(
				'content',
				__( 'Instructors', 'yalla' ),
				yalla_editor_heading_controls( yalla_theme_copy( 'instructors_eyebrow' ), yalla_theme_copy( 'instructors_title' ) )
				+ array(
					'count'   => yalla_editor_number_control( __( 'Number of instructors', 'yalla' ), 4, 24 ),
					'variant' => yalla_editor_select_control(
						__( 'Card', 'yalla' ),
						array(
							'photo'   => __( 'Portrait', 'yalla' ),
							'profile' => __( 'Profile with numbers', 'yalla' ),
						),
						'photo'
					),
				) + yalla_editor_text_controls(
					array(
						'button' => array( __( 'Button', 'yalla' ), __( 'Meet all instructors', 'yalla' ) ),
					)
				)
			) + yalla_editor_style_controls(),
			'render'   => function ( array $s, array $ctx ) {
				return yalla_editor_part(
					'template-parts/home/instructors',
					array(
						'count'   => max( 1, (int) $s['count'] ),
						'variant' => (string) $s['variant'],
						'eyebrow' => (string) $s['eyebrow'],
						'title'   => yalla_editor_accent_txt( $s, 'title' ),
						'button'  => isset( $s['button'] ) ? (string) $s['button'] : '',
						'hid'     => yalla_editor_hid( $ctx ),
					),
					$s,
					__( 'No instructors yet. Give a user the Instructor role in Yalla LMS.', 'yalla' ),
					$ctx
				);
			},
		)
	);

	/* Shop products */
	$cats = array( '' => __( 'All categories', 'yalla' ) );
	if ( taxonomy_exists( 'product_cat' ) ) {
		$terms = get_terms(
			array(
				'taxonomy' => 'product_cat',
				'number'   => 50,
			)
		);
		foreach ( is_array( $terms ) ? $terms : array() as $t ) {
			$cats[ $t->slug ] = $t->name;
		}
	}
	yalla_editor_register_widget(
		'yalla-shop',
		array(
			'title'    => __( 'Shop products', 'yalla' ),
			'icon'     => 'store',
			'group'    => 'yalla',
			'keywords' => $keywords,
			'controls' => yalla_editor_section(
				'content',
				__( 'Shop', 'yalla' ),
				yalla_editor_heading_controls( yalla_theme_copy( 'shop_eyebrow' ), yalla_theme_copy( 'shop_title' ) )
				+ yalla_editor_text_controls(
					array(
						'lead' => array( __( 'Intro', 'yalla' ), yalla_theme_copy( 'shop_lead' ), 'textarea' ),
					)
				) + array(
					'count'    => yalla_editor_number_control( __( 'Number of products', 'yalla' ), 4, 12 ),
					'orderby'  => yalla_editor_select_control(
						__( 'Order', 'yalla' ),
						array(
							'popularity' => __( 'Best selling', 'yalla' ),
							'date'       => __( 'Newest', 'yalla' ),
							'rating'     => __( 'Top rated', 'yalla' ),
							'price'      => __( 'Price, low to high', 'yalla' ),
						),
						'popularity'
					),
					'category' => yalla_editor_select_control( __( 'Category', 'yalla' ), $cats ),
				) + yalla_editor_text_controls(
					array(
						'button' => array( __( 'Button', 'yalla' ), __( 'Visit the shop', 'yalla' ) ),
					)
				)
			) + yalla_editor_style_controls(),
			'render'   => function ( array $s, array $ctx ) {
				if ( ! function_exists( 'wc_get_products' ) ) {
					return yalla_editor_note( __( 'Activate WooCommerce to show products here.', 'yalla' ), $ctx );
				}
				return yalla_editor_part(
					'template-parts/home/shop',
					array(
						'count'    => max( 1, (int) $s['count'] ),
						'orderby'  => (string) $s['orderby'],
						'category' => (string) $s['category'],
						'eyebrow'  => (string) $s['eyebrow'],
						'title'    => yalla_editor_accent_txt( $s, 'title' ),
						'lead'     => (string) $s['lead'],
						'button'   => (string) $s['button'],
						'hid'      => yalla_editor_hid( $ctx ),
					),
					$s,
					__( 'No products in the shop yet.', 'yalla' ),
					$ctx
				);
			},
		)
	);

	/* Testimonials */
	yalla_editor_register_widget(
		'yalla-testimonials',
		array(
			'title'    => __( 'Testimonials', 'yalla' ),
			'icon'     => 'quote',
			'group'    => 'yalla',
			'keywords' => $keywords,
			'controls' => yalla_editor_section(
				'content',
				__( 'Testimonials', 'yalla' ),
				yalla_editor_heading_controls( yalla_theme_copy( 'testimonials_eyebrow' ), yalla_theme_copy( 'testimonials_title' ) )
				+ array(
					'count' => yalla_editor_number_control( __( 'Number of reviews', 'yalla' ), 3, 12 ),
					'min'   => yalla_editor_number_control( __( 'Minimum stars', 'yalla' ), 4, 5 ),
				)
			) + yalla_editor_style_controls(),
			'render'   => function ( array $s, array $ctx ) {
				$lms = yalla_editor_needs_lms( $ctx );
				if ( null !== $lms ) {
					return $lms;
				}
				return yalla_editor_part(
					'template-parts/home/testimonials',
					array(
						'count'   => max( 1, (int) $s['count'] ),
						'min'     => max( 1, min( 5, (int) $s['min'] ) ),
						'eyebrow' => (string) $s['eyebrow'],
						'title'   => yalla_editor_accent_txt( $s, 'title' ),
						'hid'     => yalla_editor_hid( $ctx ),
					),
					$s,
					__( 'No approved reviews yet.', 'yalla' ),
					$ctx
				);
			},
		)
	);

	/* Journal (latest posts) */
	$cats = array( '0' => __( 'All categories', 'yalla' ) );
	foreach ( get_categories( array( 'number' => 50 ) ) as $t ) {
		$cats[ (string) $t->term_id ] = $t->name;
	}
	yalla_editor_register_widget(
		'yalla-journal',
		array(
			'title'    => __( 'Journal (latest posts)', 'yalla' ),
			'icon'     => 'news',
			'group'    => 'yalla',
			'keywords' => $keywords,
			'controls' => yalla_editor_section(
				'content',
				__( 'Journal', 'yalla' ),
				yalla_editor_heading_controls( yalla_theme_copy( 'journal_eyebrow' ), yalla_theme_copy( 'journal_title' ) )
				+ array(
					'count'    => yalla_editor_number_control( __( 'Number of posts', 'yalla' ), 3, 12 ),
					'category' => yalla_editor_select_control( __( 'Category', 'yalla' ), $cats, '0' ),
				) + yalla_editor_text_controls(
					array(
						'button' => array( __( 'Button', 'yalla' ), __( 'All articles', 'yalla' ) ),
					)
				)
			) + yalla_editor_style_controls(),
			'render'   => function ( array $s, array $ctx ) {
				return yalla_editor_part(
					'template-parts/home/journal',
					array(
						'count'    => max( 1, (int) $s['count'] ),
						'category' => (int) $s['category'],
						'eyebrow'  => (string) $s['eyebrow'],
						'title'    => yalla_editor_accent_txt( $s, 'title' ),
						'button'   => (string) $s['button'],
						'hid'      => yalla_editor_hid( $ctx ),
					),
					$s,
					__( 'No posts yet. Write one in Posts › Add New.', 'yalla' ),
					$ctx
				);
			},
		)
	);

	/* Questions (accordion) */
	$items = array();
	$n     = 0;
	foreach ( yalla_theme_starter_faq() as $t ) {
		foreach ( $t['items'] as $q ) {
			++$n;
			$items[] = array(
				'_id'      => 'q' . $n,
				'question' => $q[0],
				'answer'   => $q[1],
				'topic'    => $t['title'],
			);
		}
	}
	yalla_editor_register_widget(
		'yalla-faq',
		array(
			'title'    => __( 'Questions (accordion)', 'yalla' ),
			'icon'     => 'question',
			'group'    => 'yalla',
			'keywords' => $keywords,
			'controls' => yalla_editor_section(
				'content',
				__( 'Questions', 'yalla' ),
				array(
					'layout' => yalla_editor_select_control(
						__( 'Layout', 'yalla' ),
						array(
							'list'   => __( 'List with a heading', 'yalla' ),
							'topics' => __( 'Topics with tabs (Questions page)', 'yalla' ),
						),
						'list'
					),
				) + yalla_editor_heading_controls( yalla_theme_copy( 'faq_eyebrow' ), yalla_theme_copy( 'faq_title' ) )
				+ array(
					'source' => yalla_editor_select_control(
						__( 'Questions', 'yalla' ),
						array(
							'items' => __( 'The list below', 'yalla' ),
							'page'  => __( 'From the Questions page', 'yalla' ),
						),
						'items'
					),
					'items'  => array(
						'type'        => 'repeater',
						'label'       => __( 'Questions', 'yalla' ),
						'title_field' => 'question',
						'fields'      => array(
							'question' => array(
								'type'    => 'text',
								'label'   => __( 'Question', 'yalla' ),
								'default' => '',
							),
							'answer'   => array(
								'type'    => 'editor',
								'label'   => __( 'Answer', 'yalla' ),
								'default' => '',
							),
							'topic'    => array(
								'type'    => 'text',
								'label'   => __( 'Topic', 'yalla' ),
								'default' => '',
								'help'    => __( 'Questions with the same topic share a tab.', 'yalla' ),
							),
						),
						'default'     => $items,
					),
					'count'  => yalla_editor_number_control( __( 'How many (list)', 'yalla' ), 5, 50 ),
				) + yalla_editor_text_controls(
					array(
						'button' => array( __( 'Button (list)', 'yalla' ), __( 'All questions', 'yalla' ) ),
					)
				) + array(
					'button_url' => array(
						'type'    => 'url',
						'label'   => __( 'Button link', 'yalla' ),
						'default' => array(),
						'help'    => __( 'Empty: the Questions page.', 'yalla' ),
					),
				)
			) + yalla_editor_style_controls(),
			'render'   => function ( array $s, array $ctx ) {
				$groups = yalla_editor_faq_groups( $s );
				$empty  = __( 'Add questions in the list, or write them on the Questions page.', 'yalla' );
				if ( 'topics' === $s['layout'] ) {
					return yalla_editor_part(
						'template-parts/page/faq',
						array(
							'groups' => $groups,
							'uid'    => $ctx['id'] . '-',
						),
						$s,
						$empty,
						$ctx
					);
				}
				$items = array();
				foreach ( $groups as $g ) {
					$items = array_merge( $items, $g['items'] );
				}
				return yalla_editor_part(
					'template-parts/home/faq',
					array(
						'items'   => $items,
						'count'   => max( 1, (int) $s['count'] ),
						'eyebrow' => (string) $s['eyebrow'],
						'title'   => yalla_editor_accent_txt( $s, 'title' ),
						'button'  => (string) $s['button'],
						'url'     => yalla_editor_link_of( $s, 'button_url' ),
						'hid'     => yalla_editor_hid( $ctx ),
					),
					$s,
					$empty,
					$ctx
				);
			},
		)
	);

	/* App download */
	yalla_editor_register_widget(
		'yalla-app',
		array(
			'title'    => __( 'App download', 'yalla' ),
			'icon'     => 'smartphone',
			'group'    => 'yalla',
			'keywords' => $keywords,
			'controls' => yalla_editor_section(
				'content',
				__( 'App download', 'yalla' ),
				yalla_editor_text_controls(
					array(
						'title'   => array( __( 'Heading', 'yalla' ), yalla_theme_copy( 'app_title' ), 'text', yalla_editor_accent_help() ),
						'lead'    => array( __( 'Intro', 'yalla' ), yalla_theme_copy( 'app_lead' ), 'textarea' ),
						'ios'     => array( __( 'App Store link', 'yalla' ), '', 'text', __( 'Empty: the link from the Customizer.', 'yalla' ) ),
						'android' => array( __( 'Google Play link', 'yalla' ), '', 'text', __( 'Empty: the link from the Customizer.', 'yalla' ) ),
					)
				)
			) + yalla_editor_style_controls( false ),
			'render'   => function ( array $s, array $ctx ) {
				return yalla_editor_part(
					'template-parts/home/app',
					array(
						'title'   => yalla_editor_accent_txt( $s, 'title' ),
						'lead'    => (string) $s['lead'],
						'ios'     => esc_url_raw( (string) $s['ios'] ),
						'android' => esc_url_raw( (string) $s['android'] ),
					),
					$s,
					__( 'Add an App Store or Google Play link here or in the Customizer.', 'yalla' ),
					$ctx
				);
			},
		)
	);

	/* Newsletter */
	yalla_editor_register_widget(
		'yalla-newsletter',
		array(
			'title'    => __( 'Newsletter', 'yalla' ),
			'icon'     => 'mail',
			'group'    => 'yalla',
			'keywords' => $keywords,
			'controls' => yalla_editor_section(
				'content',
				__( 'Newsletter', 'yalla' ),
				yalla_editor_text_controls(
					array(
						'title' => array( __( 'Heading', 'yalla' ), yalla_theme_copy( 'newsletter_title' ), 'text', yalla_editor_accent_help() ),
						'lead'  => array( __( 'Intro', 'yalla' ), yalla_theme_copy( 'newsletter_lead' ), 'textarea' ),
						'form'  => array( __( 'Form shortcode', 'yalla' ), '', 'text', __( 'Your email plugin’s shortcode. Empty: the form set in Appearance › Customize › Yalla theme.', 'yalla' ) ),
					)
				) + array(
					'icon' => array(
						'type'    => 'switch',
						'label'   => __( 'Show the icon', 'yalla' ),
						'default' => 'yes',
					),
				)
			) + yalla_editor_style_controls( false ),
			'render'   => function ( array $s, array $ctx ) {
				return yalla_editor_part(
					'template-parts/home/newsletter',
					array(
						'title' => yalla_editor_accent_txt( $s, 'title' ),
						'lead'  => (string) $s['lead'],
						'form'  => (string) $s['form'],
						'icon'  => 'yes' === $s['icon'],
					),
					$s,
					__( 'Add a form shortcode here, or set the newsletter form in Appearance › Customize › Yalla theme.', 'yalla' ),
					$ctx
				);
			},
		)
	);

	/* Contact details and form */
	$help = __( 'Empty: from Appearance › Customize › Yalla theme › Contact details.', 'yalla' );
	yalla_editor_register_widget(
		'yalla-contact',
		array(
			'title'    => __( 'Contact details and form', 'yalla' ),
			'icon'     => 'phone',
			'group'    => 'yalla',
			'keywords' => $keywords,
			'controls' => yalla_editor_section(
				'content',
				__( 'Form', 'yalla' ),
				yalla_editor_text_controls(
					array(
						'form_eyebrow' => array( __( 'Eyebrow', 'yalla' ), __( 'Send a message', 'yalla' ) ),
						'form_title'   => array( __( 'Heading', 'yalla' ), __( 'Write to {us.}', 'yalla' ), 'text', yalla_editor_accent_help() ),
						'form'         => array( __( 'Form shortcode', 'yalla' ), '', 'text', __( 'Your form plugin’s shortcode. Empty: the form from the Customizer.', 'yalla' ) ),
						'text'         => array( __( 'Text above the form', 'yalla' ), '', 'editor' ),
					)
				)
			) + yalla_editor_section(
				'content',
				__( 'Contact details', 'yalla' ),
				array(
					'ways' => array(
						'type'    => 'switch',
						'label'   => __( 'WhatsApp, phone and email cards', 'yalla' ),
						'default' => 'yes',
					),
					'side' => array(
						'type'    => 'switch',
						'label'   => __( 'Address and opening hours', 'yalla' ),
						'default' => 'yes',
					),
				) + yalla_editor_text_controls(
					array(
						'whatsapp' => array( __( 'WhatsApp number', 'yalla' ), '', 'text', $help ),
						'phone'    => array( __( 'Phone', 'yalla' ), '', 'text', $help ),
						'email'    => array( __( 'Email', 'yalla' ), '', 'text', $help ),
						'address'  => array( __( 'Address', 'yalla' ), '', 'textarea', $help ),
						'map'      => array( __( 'Map link', 'yalla' ), '', 'text', $help ),
						'hours'    => array( __( 'Opening hours, one per line (Day: hours)', 'yalla' ), '', 'textarea', $help ),
					)
				)
			) + yalla_editor_style_controls( false ),
			'render'   => function ( array $s, array $ctx ) {
				$args = array(
					'ways'         => 'yes' === $s['ways'],
					'side'         => 'yes' === $s['side'],
					'form_eyebrow' => (string) $s['form_eyebrow'],
					'form_title'   => yalla_editor_accent_txt( $s, 'form_title' ),
					'content'      => wp_kses_post( wpautop( (string) $s['text'] ) ),
				);
				foreach ( array( 'whatsapp', 'phone', 'email', 'address', 'map', 'hours', 'form' ) as $key ) {
					if ( '' !== trim( (string) $s[ $key ] ) ) {
						$args[ $key ] = (string) $s[ $key ];
					}
				}
				return yalla_editor_part( 'template-parts/page/contact', $args, $s, '', $ctx );
			},
		)
	);

	/* About: our story */
	$d = yalla_theme_starter_story();
	yalla_editor_register_widget(
		'yalla-story',
		array(
			'title'    => __( 'About: our story', 'yalla' ),
			'icon'     => 'book',
			'group'    => 'yalla',
			'keywords' => $keywords,
			'controls' => yalla_editor_section(
				'content',
				__( 'Our story', 'yalla' ),
				yalla_editor_heading_controls( '', $d['title'] )
				+ yalla_editor_text_controls(
					array(
						'text'  => array( __( 'Text', 'yalla' ), '<p>' . implode( '</p><p>', array_map( 'esc_html', $d['paragraphs'] ) ) . '</p>', 'editor' ),
						'quote' => array( __( 'Quote', 'yalla' ), $d['quote'], 'textarea' ),
						'cite'  => array( __( 'Quote by', 'yalla' ), $d['cite'] ),
					)
				) + array(
					'timeline' => array(
						'type'        => 'repeater',
						'label'       => __( 'Timeline (optional)', 'yalla' ),
						'title_field' => 'year',
						'fields'      => array(
							'year' => array(
								'type'    => 'text',
								'label'   => __( 'Year', 'yalla' ),
								'default' => '',
							),
							'text' => array(
								'type'    => 'text',
								'label'   => __( 'What happened', 'yalla' ),
								'default' => '',
							),
						),
						'default'     => array(),
					),
				)
			) + yalla_editor_style_controls(),
			'render'   => function ( array $s, array $ctx ) {
				$line = array();
				foreach ( (array) $s['timeline'] as $t ) {
					$year = yalla_editor_row( $t, 'year' );
					$text = yalla_editor_row( $t, 'text' );
					if ( '' !== trim( $year . $text ) ) {
						$line[] = array( $year, $text );
					}
				}
				return yalla_editor_part(
					'template-parts/page/story',
					array(
						'eyebrow'  => (string) $s['eyebrow'],
						'title'    => yalla_editor_accent_txt( $s, 'title' ),
						'text'     => (string) $s['text'],
						'quote'    => (string) $s['quote'],
						'cite'     => (string) $s['cite'],
						'timeline' => $line,
						'hid'      => yalla_editor_hid( $ctx ),
					),
					$s,
					__( 'Write the story in the panel.', 'yalla' ),
					$ctx
				);
			},
		)
	);

	/* About: values */
	$d     = yalla_theme_starter_values();
	$items = array();
	foreach ( $d['items'] as $i => $v ) {
		$items[] = array(
			'_id'   => 'v' . ( $i + 1 ),
			'title' => $v[0],
			'text'  => $v[1],
		);
	}
	yalla_editor_register_widget(
		'yalla-values',
		array(
			'title'    => __( 'About: values', 'yalla' ),
			'icon'     => 'heart',
			'group'    => 'yalla',
			'keywords' => $keywords,
			'controls' => yalla_editor_section(
				'content',
				__( 'Values', 'yalla' ),
				yalla_editor_heading_controls( '', $d['title'] )
				+ array(
					'items' => array(
						'type'        => 'repeater',
						'label'       => __( 'Values', 'yalla' ),
						'title_field' => 'title',
						'fields'      => array(
							'title' => array(
								'type'    => 'text',
								'label'   => __( 'Title', 'yalla' ),
								'default' => '',
							),
							'text'  => array(
								'type'    => 'textarea',
								'label'   => __( 'Text', 'yalla' ),
								'default' => '',
							),
						),
						'default'     => $items,
					),
				)
			) + yalla_editor_style_controls(),
			'render'   => function ( array $s, array $ctx ) {
				$items = array();
				foreach ( (array) $s['items'] as $v ) {
					$title = yalla_editor_row( $v, 'title' );
					if ( '' !== trim( $title ) ) {
						$items[] = array( $title, yalla_editor_row( $v, 'text' ) );
					}
				}
				return yalla_editor_part(
					'template-parts/page/values',
					array(
						'eyebrow' => (string) $s['eyebrow'],
						'title'   => yalla_editor_accent_txt( $s, 'title' ),
						'items'   => $items,
						'hid'     => yalla_editor_hid( $ctx ),
					),
					$s,
					__( 'Add values in the panel.', 'yalla' ),
					$ctx
				);
			},
		)
	);

	/* Numbers */
	yalla_editor_register_widget(
		'yalla-stats',
		array(
			'title'    => __( 'Numbers', 'yalla' ),
			'icon'     => 'dashboard',
			'group'    => 'yalla',
			'keywords' => $keywords,
			'controls' => yalla_editor_section(
				'content',
				__( 'Numbers', 'yalla' ),
				yalla_editor_heading_controls( __( 'In numbers', 'yalla' ), __( 'The academy {today.}', 'yalla' ) )
				+ array(
					'items'       => array(
						'type'        => 'repeater',
						'label'       => __( 'Your own numbers (empty: from your courses)', 'yalla' ),
						'title_field' => 'value',
						'fields'      => array(
							'value' => array(
								'type'    => 'text',
								'label'   => __( 'Number', 'yalla' ),
								'default' => '',
							),
							'label' => array(
								'type'    => 'text',
								'label'   => __( 'Label', 'yalla' ),
								'default' => '',
							),
						),
						'default'     => array(),
					),
					'instructors' => array(
						'type'    => 'switch',
						'label'   => __( 'Add the number of instructors', 'yalla' ),
						'default' => 'yes',
					),
				)
			) + yalla_editor_style_controls(),
			'render'   => function ( array $s, array $ctx ) {
				$items = array();
				foreach ( (array) $s['items'] as $it ) {
					$value = yalla_editor_row( $it, 'value' );
					if ( '' !== trim( $value ) ) {
						$items[] = array( $value, yalla_editor_row( $it, 'label' ) );
					}
				}
				return yalla_editor_part(
					'template-parts/page/numbers',
					array(
						'items'       => $items,
						'instructors' => isset( $s['instructors'] ) && 'yes' === $s['instructors'],
						'eyebrow'     => (string) $s['eyebrow'],
						'title'       => yalla_editor_accent_txt( $s, 'title' ),
						'hid'         => yalla_editor_hid( $ctx ),
					),
					$s,
					__( 'Add your own numbers, or activate Yalla LMS to count your courses.', 'yalla' ),
					$ctx
				);
			},
		)
	);

	/* Call to action */
	$d = yalla_theme_copy_defaults();
	yalla_editor_register_widget(
		'yalla-cta',
		array(
			'title'    => __( 'Call to action', 'yalla' ),
			'icon'     => 'send',
			'group'    => 'yalla',
			'keywords' => $keywords,
			'controls' => yalla_editor_section(
				'content',
				__( 'Call to action', 'yalla' ),
				yalla_editor_text_controls(
					array(
						'eyebrow' => array( __( 'Eyebrow', 'yalla' ), __( 'Start learning', 'yalla' ) ),
						'title'   => array( __( 'Headline ({accent})', 'yalla' ), $d['cta_title'], 'text', yalla_editor_accent_help() ),
						'text'    => array( __( 'Text', 'yalla' ), '', 'textarea' ),
						'btn1'    => array( __( 'First button', 'yalla' ), $d['cta_btn1'] ),
					)
				) + array(
					'btn1_kind' => yalla_editor_select_control(
						__( 'First button opens', 'yalla' ),
						array(
							'link'     => __( 'The link below', 'yalla' ),
							'whatsapp' => __( 'WhatsApp (number from the Customizer)', 'yalla' ),
						),
						'link'
					),
					'btn1_url'  => array(
						'type'    => 'url',
						'label'   => __( 'Link', 'yalla' ),
						'default' => array(),
						'help'    => __( 'Empty: the course catalogue.', 'yalla' ),
					),
				) + yalla_editor_text_controls(
					array(
						'btn2' => array( __( 'Second button', 'yalla' ), $d['cta_btn2'] ),
					)
				) + array(
					'btn2_url'   => array(
						'type'    => 'url',
						'label'   => __( 'Link', 'yalla' ),
						'default' => array(),
						'help'    => __( 'Empty: the contact page.', 'yalla' ),
					),
					'background' => yalla_editor_select_control(
						__( 'Background', 'yalla' ),
						array(
							'panel' => __( 'Panel', 'yalla' ),
							'soft'  => __( 'Soft', 'yalla' ),
						),
						'panel'
					),
				)
			) + yalla_editor_style_controls( false ),
			'render'   => function ( array $s, array $ctx ) {
				$soft = isset( $s['background'] ) && 'soft' === $s['background'];
				$u1   = yalla_editor_link_of( $s, 'btn1_url' );
				$u2   = yalla_editor_link_of( $s, 'btn2_url' );
				$u2   = $u2 ? $u2 : yalla_theme_template_url( 'page-templates/contact.php' );
				$btns = '';
				if ( isset( $s['btn1_kind'] ) && 'whatsapp' === $s['btn1_kind'] ) {
					$wa = preg_replace( '/[^0-9]/', '', (string) get_theme_mod( 'yalla_whatsapp', '' ) );
					if ( $wa && $s['btn1'] ) {
						$btns .= '<a class="yl-btn is-cta" href="' . esc_url( 'https://wa.me/' . $wa ) . '">' . yalla_theme_icon( 'chat', 17 ) . esc_html( $s['btn1'] ) . '</a>';
					}
				} else {
					$u1 = $u1 ? $u1 : yalla_theme_courses_url();
					if ( $s['btn1'] && $u1 ) {
						$btns .= yalla_theme_button( (string) $s['btn1'], $u1, 'is-cta', 'arrow' );
					}
				}
				if ( $s['btn2'] && $u2 ) {
					$btns .= yalla_theme_button( (string) $s['btn2'], $u2, $soft ? 'is-line' : 'is-ghost' );
				}
				return yalla_editor_part(
					'template-parts/page/banner',
					array(
						'eyebrow' => (string) $s['eyebrow'],
						'title'   => yalla_editor_accent_txt( $s, 'title' ),
						'text'    => (string) $s['text'],
						'buttons' => $btns,
						'tone'    => $soft ? 'soft' : 'panel',
					),
					$s,
					'',
					$ctx
				);
			},
		)
	);

	/* Course categories */
	yalla_editor_register_widget(
		'yalla-course-categories',
		array(
			'title'    => __( 'Course categories', 'yalla' ),
			'icon'     => 'tag',
			'group'    => 'yalla',
			'keywords' => $keywords,
			'controls' => yalla_editor_section(
				'content',
				__( 'Categories', 'yalla' ),
				yalla_editor_heading_controls( '', __( 'Browse by subject', 'yalla' ) )
				+ array(
					'count' => yalla_editor_number_control( __( 'Number of categories', 'yalla' ), 6, 24 ),
				)
			) + yalla_editor_style_controls(),
			'render'   => function ( array $s, array $ctx ) {
				$lms = yalla_editor_needs_lms( $ctx );
				if ( null !== $lms ) {
					return $lms;
				}
				$terms = yalla_theme_course_categories( max( 1, (int) $s['count'] ) );
				if ( ! $terms ) {
					return yalla_editor_note( __( 'No course categories yet.', 'yalla' ), $ctx );
				}
				$hid = yalla_editor_hid( $ctx );
				ob_start();
				yalla_theme_section_head(
					array(
						'id'      => $hid,
						'eyebrow' => (string) $s['eyebrow'],
						'title'   => yalla_editor_accent_txt( $s, 'title' ),
					)
				);
				$html  = '<section class="yl-sec yl-wrap yl-home-cats" aria-labelledby="' . esc_attr( $hid ) . '">';
				$html .= (string) ob_get_clean();
				$html .= '<nav class="yl-catcards" aria-label="' . esc_attr__( 'Course categories', 'yalla' ) . '">';
				foreach ( $terms as $t ) {
					$img   = yalla_theme_term_image( (int) $t->term_id );
					$html .= '<a class="yl-catcard yl-tile" href="' . esc_url( get_term_link( $t ) ) . '">';
					$html .= $img ? '<span class="yl-media">' . wp_get_attachment_image( $img, 'yalla-card', false, array( 'alt' => '' ) ) . '</span>' : '<span class="yl-media yl-tone t' . (int) yalla_theme_tone( $t->term_id ) . '" aria-hidden="true"></span>';
					/* translators: %d: courses */
					$html .= '<b>' . esc_html( $t->name ) . '</b><span>' . esc_html( sprintf( _n( '%d course', '%d courses', $t->count, 'yalla' ), $t->count ) ) . '</span></a>';
				}
				$html .= '</nav></section>';
				return yalla_editor_band( $html, $s );
			},
		)
	);
}
add_action( 'yalla_editor_register', 'yalla_editor_theme_widgets' );
