<?php
/**
 * Ready-made Elementor pages (Home, About, Contact, Questions) and the Yalla
 * sections for Elementor's template library, built from the Yalla widgets
 * with the same starter text as the theme's PHP pages.
 *
 * Loaded always: the data helpers run without Elementor (the theme reads FAQ
 * questions from Elementor pages, and falls back to its own page templates
 * when Elementor is switched off); writing pages needs Elementor running.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/** Option listing the Yalla sections added to the Elementor library. */
const YALLA_THEME_LIBRARY_OPTION = 'yalla_theme_elementor_library';

/** Pages the starter can build with Elementor. */
const YALLA_THEME_ELEMENTOR_PAGES = array( 'home', 'about', 'contact', 'faq' );

/**
 * Is Elementor running, with its Yalla integration ticked in Page builders?
 *
 * @return bool
 */
function yalla_theme_elementor_active() {
	return did_action( 'elementor/loaded' ) && class_exists( '\Elementor\Plugin' ) && ( ! function_exists( 'yalla_theme_builder_on' ) || yalla_theme_builder_on( 'elementor' ) );
}

/**
 * Questions grouped by topic, from the FAQ widget's list.
 *
 * @param array $items Repeater rows: question, answer, topic.
 * @return array<int,array{title:string,items:array<int,array{q:string,a:string}>}>
 */
function yalla_theme_faq_items_to_groups( array $items ) {
	$groups = array();
	foreach ( $items as $it ) {
		$q = isset( $it['question'] ) ? trim( (string) $it['question'] ) : '';
		if ( '' === $q ) {
			continue;
		}
		$topic = isset( $it['topic'] ) ? trim( (string) $it['topic'] ) : '';
		if ( ! isset( $groups[ $topic ] ) ) {
			$groups[ $topic ] = array(
				'title' => $topic,
				'items' => array(),
			);
		}
		$groups[ $topic ]['items'][] = array(
			'q' => $q,
			'a' => wpautop( isset( $it['answer'] ) ? (string) $it['answer'] : '' ),
		);
	}
	return array_values( $groups );
}

/**
 * Calls $callback on every element of Elementor data, depth first.
 *
 * @param array    $elements Elements.
 * @param callable $callback Callback, gets the element array.
 */
function yalla_theme_elementor_walk( array $elements, callable $callback ) {
	foreach ( $elements as $el ) {
		if ( ! is_array( $el ) ) {
			continue;
		}
		$callback( $el );
		if ( ! empty( $el['elements'] ) && is_array( $el['elements'] ) ) {
			yalla_theme_elementor_walk( $el['elements'], $callback );
		}
	}
}

/**
 * The questions on a page built with Elementor (its Yalla questions widgets).
 *
 * @param int $page_id Page.
 * @return array Groups, as yalla_theme_faq_groups().
 */
function yalla_theme_elementor_faq_groups( $page_id ) {
	$data = json_decode( (string) get_post_meta( (int) $page_id, '_elementor_data', true ), true );
	if ( ! is_array( $data ) ) {
		return array();
	}
	$items = array();
	yalla_theme_elementor_walk(
		$data,
		function ( $el ) use ( &$items ) {
			if ( isset( $el['widgetType'] ) && 'yalla-faq' === $el['widgetType'] && ( empty( $el['settings']['source'] ) || 'page' !== $el['settings']['source'] ) && ! empty( $el['settings']['items'] ) ) {
				$items = array_merge( $items, (array) $el['settings']['items'] );
			}
		}
	);
	return yalla_theme_faq_items_to_groups( $items );
}

/**
 * Without Elementor (or once a page goes back to the WordPress editor), a page
 * the starter built with Elementor shows the theme's own template again.
 *
 * @param string $template Template file.
 * @return string
 */
function yalla_theme_elementor_template_fallback( $template ) {
	if ( ! is_page() ) {
		return $template;
	}
	$id  = (int) get_queried_object_id();
	$php = (string) get_post_meta( $id, '_yalla_template', true );
	if ( '' === $php || yalla_theme_is_elementor_page( $id ) || 'page-templates/full-width.php' !== get_page_template_slug( $id ) ) {
		return $template;
	}
	$file = locate_template( $php );
	return $file ? $file : $template;
}
add_filter( 'template_include', 'yalla_theme_elementor_template_fallback', 20 );

/* ------------------------------------------------------------------ builders */

/**
 * An Elementor id from a seed (stable, so a rebuilt page keeps its ids).
 *
 * @param string $seed Seed.
 * @return string
 */
function yalla_theme_el_id( $seed ) {
	return substr( md5( 'yalla-' . $seed ), 0, 7 );
}

/**
 * Repeater rows with Elementor's row ids.
 *
 * @param array  $rows Rows.
 * @param string $seed Seed.
 * @return array
 */
function yalla_theme_el_rows( array $rows, $seed ) {
	foreach ( $rows as $i => $row ) {
		$rows[ $i ]['_id'] = yalla_theme_el_id( $seed . '-' . $i );
	}
	return array_values( $rows );
}

/**
 * A widget element.
 *
 * @param string $type     Widget name.
 * @param array  $settings Settings.
 * @param string $seed     Seed for the id.
 * @return array
 */
function yalla_theme_el_widget( $type, array $settings, $seed ) {
	return array(
		'id'         => yalla_theme_el_id( $seed ),
		'elType'     => 'widget',
		'widgetType' => $type,
		'settings'   => $settings ? $settings : new stdClass(),
		'elements'   => array(),
	);
}

/**
 * A full-width container without padding or gaps: the widget inside draws its
 * own width and spacing, as the theme's sections do.
 *
 * @param array  $widgets Widgets.
 * @param string $seed    Seed for the id.
 * @return array
 */
function yalla_theme_el_row( array $widgets, $seed ) {
	$zero = array(
		'unit'     => 'px',
		'top'      => '0',
		'right'    => '0',
		'bottom'   => '0',
		'left'     => '0',
		'isLinked' => true,
	);
	return array(
		'id'       => yalla_theme_el_id( 'row-' . $seed ),
		'elType'   => 'container',
		'isInner'  => false,
		'settings' => array(
			'content_width' => 'full',
			'padding'       => $zero,
			'flex_gap'      => array(
				'column'   => '0',
				'row'      => '0',
				'isLinked' => true,
				'unit'     => 'px',
				'size'     => 0,
			),
			'css_classes'   => 'yl-el-row',
		),
		'elements' => $widgets,
	);
}

/**
 * The Yalla sections with their starter settings: widget name and settings.
 * Texts come from the Customizer copy and the starter text, in the site's
 * language, so the pages match the theme's PHP pages.
 *
 * @return array<string,array{0:string,1:string,2:array}> key => label, widget, settings.
 */
function yalla_theme_elementor_sections() {
	$noir  = 'noir' === yalla_theme_base_style();
	$c     = 'yalla_theme_copy';
	$why   = array();
	$faq   = array();
	$story = yalla_theme_starter_story();
	$vals  = array();
	$cta   = yalla_theme_starter_cta();
	foreach ( yalla_theme_why_items( $noir ) as $it ) {
		$why[] = array(
			'icon'  => $it[0],
			'title' => $it[1],
			'text'  => $it[2],
		);
	}
	foreach ( yalla_theme_starter_faq() as $t ) {
		foreach ( $t['items'] as $q ) {
			$faq[] = array(
				'question' => $q[0],
				'answer'   => $q[1],
				'topic'    => $t['title'],
			);
		}
	}
	foreach ( yalla_theme_starter_values()['items'] as $v ) {
		$vals[] = array(
			'title' => $v[0],
			'text'  => $v[1],
		);
	}
	return array(
		'hero'         => array(
			__( 'Hero with numbers', 'yalla' ),
			'yalla-hero',
			array(
				'chip_tag' => $c( 'hero_chip_tag' ),
				'chip'     => $c( 'hero_chip' ),
				'title'    => $c( 'hero_title' ),
				'lead'     => $c( 'hero_lead' ),
				'btn1'     => $c( 'hero_btn1' ),
				'btn2'     => $c( 'hero_btn2' ),
				'stats'    => 'yes',
			),
		),
		'paths'        => array(
			__( 'Learning paths', 'yalla' ),
			'yalla-paths',
			array(
				'eyebrow' => $noir ? '' : $c( 'paths_eyebrow' ),
				'title'   => $c( 'paths_title' ),
				'lead'    => $noir ? $c( 'paths_lead' ) : '',
				'count'   => $noir ? 3 : 4,
				'button'  => __( 'All paths', 'yalla' ),
			),
		),
		'courses'      => array(
			__( 'Popular courses', 'yalla' ),
			'yalla-courses',
			array(
				'eyebrow' => $c( 'courses_eyebrow' ),
				'title'   => $c( 'courses_title' ),
				'count'   => $noir ? 4 : 8,
				'order'   => 'popular',
				'button'  => __( 'All courses', 'yalla' ),
			),
		),
		'why'          => array(
			__( 'Why us', 'yalla' ),
			'yalla-why',
			array(
				'eyebrow'    => $c( 'why_eyebrow' ),
				'title'      => $c( 'why_title' ),
				'lead'       => $c( 'why_lead' ),
				'items'      => yalla_theme_el_rows( $why, 'why' ),
				'note_title' => __( 'Real projects, real feedback', 'yalla' ),
				'note_text'  => __( 'Every course ends with something you make, reviewed by your instructor.', 'yalla' ),
				'quiz'       => 'yes',
			),
		),
		'instructors'  => array(
			__( 'Instructors', 'yalla' ),
			'yalla-instructors',
			array(
				'eyebrow' => $c( 'instructors_eyebrow' ),
				'title'   => $c( 'instructors_title' ),
				'count'   => 4,
				'variant' => 'photo',
				'button'  => __( 'Meet all instructors', 'yalla' ),
			),
		),
		'shop'         => array(
			__( 'From the shop', 'yalla' ),
			'yalla-shop',
			array(
				'eyebrow' => $c( 'shop_eyebrow' ),
				'title'   => $c( 'shop_title' ),
				'lead'    => $c( 'shop_lead' ),
				'count'   => 4,
				'button'  => __( 'Visit the shop', 'yalla' ),
			),
		),
		'testimonials' => array(
			__( 'Testimonials', 'yalla' ),
			'yalla-testimonials',
			array(
				'eyebrow' => $c( 'testimonials_eyebrow' ),
				'title'   => $c( 'testimonials_title' ),
				'count'   => 3,
				'min'     => 4,
			),
		),
		'journal'      => array(
			__( 'From the journal', 'yalla' ),
			'yalla-journal',
			array(
				'eyebrow' => $c( 'journal_eyebrow' ),
				'title'   => $c( 'journal_title' ),
				'count'   => 3,
				'button'  => __( 'All articles', 'yalla' ),
			),
		),
		'faq'          => array(
			__( 'Questions', 'yalla' ),
			'yalla-faq',
			array(
				'layout'  => 'list',
				'source'  => 'items',
				'eyebrow' => $c( 'faq_eyebrow' ),
				'title'   => $c( 'faq_title' ),
				'items'   => yalla_theme_el_rows( $faq, 'faq' ),
				'count'   => 5,
				'button'  => __( 'All questions', 'yalla' ),
			),
		),
		'app'          => array(
			__( 'App download', 'yalla' ),
			'yalla-app',
			array(
				'title' => $c( 'app_title' ),
				'lead'  => $c( 'app_lead' ),
			),
		),
		'newsletter'   => array(
			__( 'Newsletter', 'yalla' ),
			'yalla-newsletter',
			array(
				'title' => $c( 'newsletter_title' ),
				'lead'  => $c( 'newsletter_lead' ),
			),
		),
		'page-header'  => array(
			__( 'Page header', 'yalla' ),
			'yalla-page-header',
			array(
				'eyebrow' => __( 'About us', 'yalla' ),
				'title'   => '',
				'lead'    => '',
			),
		),
		'story'        => array(
			__( 'About: our story', 'yalla' ),
			'yalla-story',
			array(
				'title' => $story['title'],
				'text'  => '<p>' . implode( '</p><p>', array_map( 'esc_html', $story['paragraphs'] ) ) . '</p>',
				'quote' => $story['quote'],
				'cite'  => $story['cite'],
			),
		),
		'values'       => array(
			__( 'About: values', 'yalla' ),
			'yalla-values',
			array(
				'title' => yalla_theme_starter_values()['title'],
				'items' => yalla_theme_el_rows( $vals, 'values' ),
			),
		),
		'cta'          => array(
			__( 'Call to action', 'yalla' ),
			'yalla-cta',
			array(
				'eyebrow'    => __( 'Start learning', 'yalla' ),
				'title'      => $cta['title'],
				'text'       => $cta['text'],
				'btn1'       => $cta['btn1'],
				'btn2'       => $cta['btn2'],
				'background' => 'soft',
			),
		),
		'stats'        => array(
			__( 'Numbers', 'yalla' ),
			'yalla-stats',
			array(
				'eyebrow'     => __( 'In numbers', 'yalla' ),
				'title'       => __( 'The academy {today.}', 'yalla' ),
				'instructors' => 'yes',
			),
		),
		'contact'      => array(
			__( 'Contact details and form', 'yalla' ),
			'yalla-contact',
			array(
				'form_eyebrow' => __( 'Send a message', 'yalla' ),
				'form_title'   => __( 'Write to {us.}', 'yalla' ),
			),
		),
		'categories'   => array(
			__( 'Course categories', 'yalla' ),
			'yalla-course-categories',
			array(
				'title' => __( 'Browse by subject', 'yalla' ),
				'count' => 6,
			),
		),
	);
}

/**
 * One section as a full-width container holding its widget.
 *
 * @param string $key      Section key from yalla_theme_elementor_sections().
 * @param string $seed     Seed for the ids.
 * @param array  $settings Settings to change.
 * @return array
 */
function yalla_theme_el_section( $key, $seed, array $settings = array() ) {
	$all = yalla_theme_elementor_sections();
	$def = $all[ $key ];
	return yalla_theme_el_row( array( yalla_theme_el_widget( $def[1], array_merge( $def[2], $settings ), $seed . '-' . $key ) ), $seed . '-' . $key );
}

/**
 * The page content (blocks rendered) in Elementor's Text Editor widget, set in
 * the theme's reading width.
 *
 * @param string $html Content.
 * @param string $seed Seed for the ids.
 * @return array
 */
function yalla_theme_el_text( $html, $seed ) {
	return yalla_theme_el_row(
		array(
			yalla_theme_el_widget(
				'text-editor',
				array(
					'editor'       => $html,
					'_css_classes' => 'yl-el-text yl-prose yl-entry',
				),
				$seed . '-text'
			),
		),
		$seed . '-text'
	);
}

/**
 * The rendered blocks of a page (for converting it to Elementor).
 *
 * @param int $post_id Page.
 * @return string
 */
function yalla_theme_el_content( $post_id ) {
	$raw = (string) get_post_field( 'post_content', $post_id );
	return '' === trim( $raw ) ? '' : trim( do_blocks( $raw ) );
}

/**
 * Elementor data for one of the starter pages.
 *
 * @param string $key     home, about, contact or faq.
 * @param int    $post_id The page (its title, excerpt and content when converting).
 * @param bool   $convert Keep the page's own content (a page that exists already).
 * @return array
 */
function yalla_theme_elementor_layout( $key, $post_id = 0, $convert = false ) {
	$title   = $post_id ? get_the_title( $post_id ) : '';
	$excerpt = $post_id && has_excerpt( $post_id ) ? get_the_excerpt( $post_id ) : '';
	$content = $convert && $post_id ? yalla_theme_el_content( $post_id ) : '';
	$out     = array();
	switch ( $key ) {
		case 'home':
			// The front page's sections in the Customizer's order; the hero always leads.
			$keys = yalla_theme_home_sections();
			if ( in_array( 'hero', $keys, true ) ) {
				$keys = array_merge( array( 'hero' ), array_diff( $keys, array( 'hero' ) ) );
			}
			foreach ( $keys as $s ) {
				if ( array_key_exists( $s, yalla_theme_home_registry() ) ) {
					$out[] = yalla_theme_el_section( $s, 'home' );
				}
			}
			break;
		case 'about':
			$out[] = yalla_theme_el_section(
				'page-header',
				'about',
				array(
					'eyebrow'   => __( 'About us', 'yalla' ),
					'title'     => get_theme_mod( 'yalla_about_title', '' ) ? (string) get_theme_mod( 'yalla_about_title', '' ) : $title,
					'aside'     => 'buttons',
					'side_lead' => $excerpt ? $excerpt : get_bloginfo( 'description' ),
					'btn1'      => __( 'Explore courses', 'yalla' ),
					'btn2'      => __( 'Get in touch', 'yalla' ),
					'below'     => 'mosaic',
				)
			);
			if ( $content ) {
				$out[] = yalla_theme_el_text( $content, 'about' );
			} else {
				$out[] = yalla_theme_el_section( 'story', 'about' );
				$out[] = yalla_theme_el_section( 'values', 'about' );
				$out[] = yalla_theme_el_section( 'cta', 'about' );
			}
			$out[] = yalla_theme_el_section( 'stats', 'about' );
			$out[] = yalla_theme_el_section( 'instructors', 'about' );
			break;
		case 'contact':
			$out[] = yalla_theme_el_section(
				'page-header',
				'contact',
				array(
					'eyebrow' => __( 'Contact us', 'yalla' ),
					'title'   => get_theme_mod( 'yalla_contact_title', '' ) ? (string) get_theme_mod( 'yalla_contact_title', '' ) : __( 'We’re here to {help.}', 'yalla' ),
					'lead'    => $excerpt ? $excerpt : __( 'Questions about a course, a payment or your certificate? Message us, call, or visit.', 'yalla' ),
				)
			);
			$out[] = yalla_theme_el_section( 'contact', 'contact', $content ? array( 'text' => $content ) : array() );
			break;
		case 'faq':
			$items = array();
			$src   = $convert && $post_id ? yalla_theme_faq_groups( $post_id ) : array();
			if ( $src ) {
				foreach ( $src as $g ) {
					foreach ( $g['items'] as $q ) {
						$items[] = array(
							'question' => $q['q'],
							'answer'   => trim( $q['a'] ),
							'topic'    => $g['title'],
						);
					}
				}
			}
			$out[] = yalla_theme_el_section(
				'page-header',
				'faq',
				array(
					'eyebrow' => __( 'Help centre', 'yalla' ),
					'title'   => $title,
					'lead'    => $excerpt ? $excerpt : __( 'Everything about courses, payments and certificates.', 'yalla' ),
					'aside'   => 'search',
				)
			);
			if ( $convert && ! $src && $content ) {
				$out[] = yalla_theme_el_text( $content, 'faq' );
			} else {
				$out[] = yalla_theme_el_section( 'faq', 'faq', array_merge( array( 'layout' => 'topics' ), $items ? array( 'items' => yalla_theme_el_rows( $items, 'faq-own' ) ) : array() ) );
			}
			$out[] = yalla_theme_el_section(
				'cta',
				'faq',
				array(
					'eyebrow'    => __( 'Still need help?', 'yalla' ),
					'title'      => __( 'Talk to a {person.}', 'yalla' ),
					'text'       => '',
					'btn1'       => __( 'WhatsApp', 'yalla' ),
					'btn1_kind'  => 'whatsapp',
					'btn2'       => __( 'Contact us', 'yalla' ),
					'background' => 'panel',
					'space'      => 'sm',
				)
			);
			break;
	}
	return $out;
}

/**
 * Makes a page an Elementor page with the starter layout.
 *
 * @param int    $post_id Page.
 * @param string $key     home, about, contact or faq.
 * @param bool   $convert Keep the page's own content (an existing page).
 * @return bool
 */
function yalla_theme_elementor_build( $post_id, $key, $convert = false ) {
	if ( ! yalla_theme_elementor_active() || ! in_array( $key, YALLA_THEME_ELEMENTOR_PAGES, true ) || 'page' !== get_post_type( $post_id ) ) {
		return false;
	}
	$data = yalla_theme_elementor_layout( $key, $post_id, $convert );
	if ( ! $data ) {
		return false;
	}
	$template = (string) get_page_template_slug( $post_id );
	update_post_meta( $post_id, '_elementor_edit_mode', 'builder' );
	update_post_meta( $post_id, '_elementor_template_type', 'wp-page' );
	update_post_meta( $post_id, '_elementor_version', defined( 'ELEMENTOR_VERSION' ) ? ELEMENTOR_VERSION : '' );
	update_post_meta( $post_id, '_elementor_data', wp_slash( (string) wp_json_encode( $data ) ) );
	if ( 'home' !== $key ) {
		// The theme template to show again without Elementor.
		$own      = array(
			'about'   => 'page-templates/about.php',
			'contact' => 'page-templates/contact.php',
			'faq'     => 'page-templates/faq.php',
		);
		$template = '' === $template || 'default' === $template || 'page-templates/full-width.php' === $template ? $own[ $key ] : $template;
		update_post_meta( $post_id, '_yalla_template', $template );
		update_post_meta( $post_id, '_wp_page_template', 'page-templates/full-width.php' );
	}
	yalla_theme_elementor_flush_css( $post_id );
	return true;
}

/**
 * Drops a page's Elementor CSS so Elementor writes it again on the next view.
 *
 * @param int $post_id Page.
 */
function yalla_theme_elementor_flush_css( $post_id ) {
	if ( class_exists( '\Elementor\Core\Files\CSS\Post' ) ) {
		\Elementor\Core\Files\CSS\Post::create( (int) $post_id )->delete();
	}
	delete_post_meta( (int) $post_id, '_elementor_element_cache' );
}

/* ------------------------------------------------------------------ library */

/**
 * Adds the Yalla sections to Elementor's template library (My Templates),
 * once. Their ids go to an option so they can be removed again.
 *
 * @return int Templates added.
 */
function yalla_theme_elementor_library_add() {
	if ( ! yalla_theme_elementor_active() || ! isset( \Elementor\Plugin::$instance->documents ) ) {
		return 0;
	}
	$made = (array) get_option( YALLA_THEME_LIBRARY_OPTION, array() );
	$ids  = isset( $made['posts'] ) ? array_map( 'intval', (array) $made['posts'] ) : array();
	$have = array();
	foreach ( $ids as $id ) {
		$k = (string) get_post_meta( $id, '_yalla_section', true );
		if ( $k && get_post( $id ) ) {
			$have[ $k ] = $id;
		}
	}
	$term = isset( $made['term'] ) ? (int) $made['term'] : 0;
	if ( ! $term || ! term_exists( $term, 'elementor_library_category' ) ) {
		$term = 0;
		if ( taxonomy_exists( 'elementor_library_category' ) ) {
			$found = term_exists( 'yalla', 'elementor_library_category' );
			if ( ! $found ) {
				$new  = wp_insert_term( __( 'Yalla', 'yalla' ), 'elementor_library_category', array( 'slug' => 'yalla' ) );
				$term = is_wp_error( $new ) ? 0 : (int) $new['term_id'];
				if ( $term ) {
					$made['term_made'] = true;
				}
			} else {
				$term = (int) ( is_array( $found ) ? $found['term_id'] : $found );
			}
		}
	}
	$added = 0;
	foreach ( yalla_theme_elementor_sections() as $key => $def ) {
		if ( isset( $have[ $key ] ) ) {
			continue;
		}
		$data = array( yalla_theme_el_section( $key, 'lib' ) );
		/* translators: %s: section name */
		$name = sprintf( __( 'Yalla: %s', 'yalla' ), $def[0] );
		$doc  = \Elementor\Plugin::$instance->documents->create(
			'section',
			array(
				'post_title'  => $name,
				'post_status' => 'publish',
				'post_author' => get_current_user_id(),
			),
			array(
				'_elementor_data' => wp_slash( (string) wp_json_encode( $data ) ),
				'_yalla_section'  => $key,
			)
		);
		if ( is_wp_error( $doc ) || ! $doc ) {
			continue;
		}
		$id           = (int) $doc->get_main_id();
		$have[ $key ] = $id;
		$ids[]        = $id;
		++$added;
		if ( ! term_exists( 'section', 'elementor_library_type' ) ) {
			$made['type_made'] = true;
		}
		wp_set_object_terms( $id, 'section', 'elementor_library_type' );
		if ( $term ) {
			wp_set_object_terms( $id, array( $term ), 'elementor_library_category' );
		}
	}
	$made['posts'] = array_values( array_unique( $ids ) );
	$made['term']  = $term;
	update_option( YALLA_THEME_LIBRARY_OPTION, $made, false );
	return $added;
}

/**
 * Removes the Yalla sections from the library (only the ones it added).
 *
 * @return int Templates removed.
 */
function yalla_theme_elementor_library_remove() {
	$made = (array) get_option( YALLA_THEME_LIBRARY_OPTION, array() );
	$n    = 0;
	foreach ( isset( $made['posts'] ) ? (array) $made['posts'] : array() as $id ) {
		$id = (int) $id;
		if ( $id && 'elementor_library' === get_post_type( $id ) && get_post_meta( $id, '_yalla_section', true ) ) {
			wp_delete_post( $id, true );
			++$n;
		}
	}
	if ( ! empty( $made['term_made'] ) && ! empty( $made['term'] ) && taxonomy_exists( 'elementor_library_category' ) ) {
		$t = get_term( (int) $made['term'], 'elementor_library_category' );
		if ( $t && ! is_wp_error( $t ) && 0 === (int) $t->count ) {
			wp_delete_term( (int) $made['term'], 'elementor_library_category' );
		}
	}
	if ( ! empty( $made['type_made'] ) && taxonomy_exists( 'elementor_library_type' ) ) {
		$t = get_term_by( 'slug', 'section', 'elementor_library_type' );
		if ( $t && 0 === (int) $t->count ) {
			wp_delete_term( (int) $t->term_id, 'elementor_library_type' );
		}
	}
	delete_option( YALLA_THEME_LIBRARY_OPTION );
	return $n;
}

/**
 * How many Yalla sections are in the library now.
 *
 * @return int
 */
function yalla_theme_elementor_library_count() {
	$made = (array) get_option( YALLA_THEME_LIBRARY_OPTION, array() );
	$n    = 0;
	foreach ( isset( $made['posts'] ) ? (array) $made['posts'] : array() as $id ) {
		if ( 'elementor_library' === get_post_type( (int) $id ) ) {
			++$n;
		}
	}
	return $n;
}
