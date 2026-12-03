<?php
/**
 * Public pages for people (Settings › Design › Layout):
 *
 * - /instructor/<name>/ (Plain links: ?yl_instructor=<name>): photo, headline,
 *   bio, links, courses, students and rating, in the Instructor Public Profile
 *   Layout (Modern, Minimal, Classic; Private turns the pages off).
 * - /student/<name>/ (?yl_student=<name>): completed courses and certificates,
 *   only for students who turn "Public profile" on in their account.
 * - [yalla_instructors]: the instructors list in the Instructor List Layout,
 *   on a page created once ("Instructors"), or the Yalla theme's Instructors page.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Courses;

use YallaLMS\UI;

defined( 'ABSPATH' ) || exit;

final class Profiles {

	const Q_INSTRUCTOR = 'yl_instructor';
	const Q_STUDENT    = 'yl_student';

	/** User meta: the student shows a public profile (1). */
	const PUBLIC_META = 'yalla_public_profile';

	/** User meta: links on the public profile, network => URL. */
	const SOCIAL_META = 'yalla_social';

	/** Option: the Instructors page id (0 once the admin removed it). */
	const PAGE_OPTION = 'yalla_lms_instructors_page';

	/** Links an instructor can add. */
	const NETWORKS = array(
		'website'   => 'Website',
		'linkedin'  => 'LinkedIn',
		'x'         => 'X',
		'facebook'  => 'Facebook',
		'instagram' => 'Instagram',
		'youtube'   => 'YouTube',
		'tiktok'    => 'TikTok',
	);

	public function register() {
		add_action( 'init', array( $this, 'rewrites' ), 7 );
		add_action( 'init', array( $this, 'maybe_flush' ), 100 );
		add_filter( 'query_vars', array( $this, 'query_vars' ) );
		add_filter( 'template_include', array( $this, 'template' ), 60 );
		add_filter( 'document_title_parts', array( $this, 'title' ) );
		add_shortcode( 'yalla_instructors', array( $this, 'shortcode' ) );
		add_action( 'admin_init', array( $this, 'maybe_create_page' ) );
		add_action(
			'yalla_lms_settings_saved',
			function ( $tab ) {
				if ( 'design' === $tab ) {
					self::ensure_page( true );
				}
			}
		);
		add_action( 'show_user_profile', array( $this, 'user_fields' ), 20 );
		add_action( 'edit_user_profile', array( $this, 'user_fields' ), 20 );
		add_action( 'personal_options_update', array( $this, 'save_user_fields' ) );
		add_action( 'edit_user_profile_update', array( $this, 'save_user_fields' ) );
		add_action( 'rest_api_init', array( $this, 'routes' ) );
		add_action( 'wp_enqueue_scripts', array( $this, 'list_assets' ) );
		add_filter( 'the_content', array( $this, 'page_content' ), 9 );
	}

	/**
	 * The Instructors page shows the list even without the shortcode in its text
	 * (for example the Yalla theme's Instructors page under another theme).
	 *
	 * @param string $content Page content.
	 * @return string
	 */
	public function page_content( $content ) {
		$id = (int) get_option( self::PAGE_OPTION, 0 );
		if ( ! $id || ! is_page( $id ) || ! in_the_loop() || ! is_main_query() || has_shortcode( (string) $content, 'yalla_instructors' ) ) {
			return $content;
		}
		// The Yalla theme's Instructors template draws the list itself.
		if ( 'page-templates/instructors.php' === get_page_template_slug( $id ) && '' !== locate_template( 'page-templates/instructors.php' ) ) {
			return $content;
		}
		return $content . "\n\n[yalla_instructors]";
	}

	/** Styles in <head> for the Instructors page (the shortcode, or the Yalla theme's template). */
	public function list_assets() {
		if ( ! is_page() ) {
			return;
		}
		$post = get_queried_object();
		if ( ! $post instanceof \WP_Post ) {
			return;
		}
		if ( (int) get_option( self::PAGE_OPTION, 0 ) === (int) $post->ID || has_shortcode( $post->post_content, 'yalla_instructors' ) || has_shortcode( $post->post_content, 'yalla_courses' ) || 'page-templates/instructors.php' === get_page_template_slug( $post ) ) {
			Learning::assets();
		}
	}

	/* ---------------------------------------------------------------- settings */

	/**
	 * A layout setting as a lower-case key.
	 *
	 * @param string $who instructor | student.
	 * @return string private | modern | minimal | classic.
	 */
	public static function layout( $who ) {
		$v = strtolower( (string) yalla_lms()->settings()->get( 'design.' . $who . '_public_profile_layout', 'Classic' ) );
		return in_array( $v, array( 'private', 'modern', 'minimal', 'classic' ), true ) ? $v : 'classic';
	}

	/**
	 * Settings › Design › Instructor List Layout as a key.
	 *
	 * @param string $given Layout from the shortcode, or ''.
	 * @return string portrait | cover | minimal | portrait-h | minimal-h.
	 */
	public static function list_layout( $given = '' ) {
		$map = array(
			'portrait'            => 'portrait',
			'cover'               => 'cover',
			'minimal'             => 'minimal',
			'portrait horizontal' => 'portrait-h',
			'minimal horizontal'  => 'minimal-h',
		);
		$v   = '' !== trim( (string) $given ) ? (string) $given : (string) yalla_lms()->settings()->get( 'design.instructor_list_layout', 'Portrait' );
		return self::layout_key( $v, $map );
	}

	/**
	 * "Portrait Horizontal", "portrait-h" or "minimal_horizontal" to a list layout key.
	 *
	 * @param string $v   Given layout.
	 * @param array  $map Names to keys.
	 * @return string
	 */
	public static function layout_key( $v, array $map ) {
		$v = trim( preg_replace( '/\s+/', ' ', str_replace( array( '-', '_' ), ' ', strtolower( (string) $v ) ) ) );
		$v = preg_replace( '/ h$/', ' horizontal', $v );
		return isset( $map[ $v ] ) ? $map[ $v ] : 'portrait';
	}

	/* ---------------------------------------------------------------- routing */

	public function rewrites() {
		add_rewrite_rule( '^instructor/([^/]+)/?$', 'index.php?' . self::Q_INSTRUCTOR . '=$matches[1]', 'top' );
		add_rewrite_rule( '^student/([^/]+)/?$', 'index.php?' . self::Q_STUDENT . '=$matches[1]', 'top' );
	}

	/** Adds the rules once when they are missing (pretty links only). */
	public function maybe_flush() {
		if ( ! Post_Types::pretty_links() ) {
			return;
		}
		$rules = (array) get_option( 'rewrite_rules', array() );
		if ( ! isset( $rules['^instructor/([^/]+)/?$'] ) || ! isset( $rules['^student/([^/]+)/?$'] ) ) {
			flush_rewrite_rules( false );
		}
	}

	public function query_vars( $v ) {
		$v[] = self::Q_INSTRUCTOR;
		$v[] = self::Q_STUDENT;
		return $v;
	}

	/**
	 * Is this person a public instructor? Approved instructors and authors of
	 * published courses; never pending or suspended ones.
	 *
	 * @param int $user_id User.
	 * @return bool
	 */
	public static function is_instructor( $user_id ) {
		$user_id = (int) $user_id;
		if ( ! $user_id || ! get_userdata( $user_id ) ) {
			return false;
		}
		$status = Instructors::status( $user_id );
		if ( in_array( $status, array( 'pending', 'suspended' ), true ) ) {
			return false;
		}
		return 'approved' === $status || (bool) self::published_courses( $user_id );
	}

	/**
	 * Published courses a person teaches (author or co-instructor).
	 *
	 * @param int $user_id User.
	 * @return int[]
	 */
	public static function published_courses( $user_id ) {
		return array_values(
			array_filter(
				Instructors::courses_of( (int) $user_id ),
				function ( $c ) {
					return 'publish' === get_post_status( $c );
				}
			)
		);
	}

	/**
	 * Public instructors, most students first.
	 *
	 * @return int[]
	 */
	public static function instructor_ids() {
		$ids = array_values( array_filter( Instructors::ids(), array( __CLASS__, 'is_instructor' ) ) );
		return $ids;
	}

	/**
	 * Link to a person's page by type.
	 *
	 * @param string $query Query var.
	 * @param string $base  Address word.
	 * @param int    $user_id User.
	 * @return string
	 */
	private static function link( $query, $base, $user_id ) {
		$u = get_userdata( (int) $user_id );
		if ( ! $u ) {
			return '';
		}
		if ( ! Post_Types::pretty_links() ) {
			return add_query_arg( $query, rawurlencode( $u->user_nicename ), home_url( '/' ) );
		}
		return home_url( user_trailingslashit( $base . '/' . rawurlencode( $u->user_nicename ) ) );
	}

	/**
	 * An instructor's public page, or '' (layout Private, or not an instructor).
	 *
	 * @param int $user_id User.
	 * @return string
	 */
	public static function instructor_url( $user_id ) {
		if ( 'private' === self::layout( 'instructor' ) || ! self::is_instructor( $user_id ) ) {
			return '';
		}
		return self::link( self::Q_INSTRUCTOR, 'instructor', $user_id );
	}

	/**
	 * Does the student show a public page?
	 *
	 * @param int $user_id User.
	 * @return bool
	 */
	public static function student_public( $user_id ) {
		return 'private' !== self::layout( 'student' ) && (bool) get_user_meta( (int) $user_id, self::PUBLIC_META, true );
	}

	/**
	 * A student's public page, or '' (layout Private, or the student keeps it off).
	 *
	 * @param int $user_id User.
	 * @return string
	 */
	public static function student_url( $user_id ) {
		return self::student_public( $user_id ) ? self::link( self::Q_STUDENT, 'student', $user_id ) : '';
	}

	/**
	 * The person a profile request asks for, or null.
	 *
	 * @return array{0:string,1:\WP_User}|null
	 */
	public static function requested() {
		foreach ( array(
			'instructor' => self::Q_INSTRUCTOR,
			'student'    => self::Q_STUDENT,
		) as $who => $q ) {
			$slug = (string) get_query_var( $q );
			if ( '' === $slug ) {
				continue;
			}
			$u = get_user_by( 'slug', sanitize_title( rawurldecode( $slug ) ) );
			return $u ? array( $who, $u ) : array( $who, null );
		}
		return null;
	}

	public function template( $template ) {
		$r = self::requested();
		if ( ! $r ) {
			return $template;
		}
		list( $who, $u ) = $r;
		$ok              = $u && ( 'instructor' === $who ? '' !== self::instructor_url( $u->ID ) : self::student_public( $u->ID ) );
		if ( ! $ok ) {
			global $wp_query;
			$wp_query->set_404();
			status_header( 404 );
			nocache_headers();
			return get_404_template() ? get_404_template() : $template;
		}
		status_header( 200 );
		$GLOBALS['wp_query']->is_404 = false;
		if ( 'student' === $who ) {
			add_filter( 'wp_robots', 'wp_robots_no_robots' );
		}
		set_query_var( 'yl_profile_user', $u->ID );
		return YALLA_LMS_DIR . 'templates/profile/' . $who . '.php';
	}

	public function title( $parts ) {
		$r = self::requested();
		if ( $r && $r[1] ) {
			$parts['title'] = \YallaLMS\I18n\Content::person_name( $r[1] );
		}
		return $parts;
	}

	/* ------------------------------------------------------------- the people */

	/**
	 * Everything a profile or card shows about a person.
	 *
	 * @param int $user_id User.
	 * @return array
	 */
	public static function person( $user_id ) {
		$u     = get_userdata( (int) $user_id );
		$name  = $u ? Builder_Rest::user_name( $u ) : '';
		$photo = $u ? (int) get_user_meta( $u->ID, 'yalla_photo', true ) : 0;
		$words = preg_split( '/\s+/u', trim( $name ) );
		$links = array();
		if ( $u ) {
			$saved = (array) get_user_meta( $u->ID, self::SOCIAL_META, true );
			if ( empty( $saved['website'] ) && $u->user_url ) {
				$saved['website'] = $u->user_url;
			}
			foreach ( self::NETWORKS as $k => $label ) {
				if ( ! empty( $saved[ $k ] ) && preg_match( '~^https?://[^/\s]+~i', (string) $saved[ $k ] ) ) {
					$links[ $k ] = array( 'website' === $k ? __( 'Website', 'yalla-lms' ) : $label, (string) $saved[ $k ] );
				}
			}
		}
		$head = $u ? (string) get_user_meta( $u->ID, 'yalla_headline', true ) : '';
		return array(
			'id'       => $u ? $u->ID : 0,
			'name'     => $name,
			'initials' => mb_strtoupper( mb_substr( (string) $words[0], 0, 1 ) . ( isset( $words[1] ) ? mb_substr( $words[1], 0, 1 ) : '' ) ),
			'photo'    => $photo && wp_attachment_is_image( $photo ) ? (string) wp_get_attachment_image_url( $photo, 'medium_large' ) : '',
			'headline' => $head,
			'bio'      => $u ? (string) $u->description : '',
			'links'    => $links,
			'since'    => $u ? strtotime( $u->user_registered . ' UTC' ) : 0,
		);
	}

	/**
	 * A round (or square, by CSS) photo or initials.
	 *
	 * @param array  $p    From person().
	 * @param string $size Extra class.
	 * @return string HTML.
	 */
	public static function avatar( array $p, $size = '' ) {
		$in = $p['photo'] ? '<img src="' . esc_url( $p['photo'] ) . '" alt="" loading="lazy">' : esc_html( $p['initials'] );
		return '<span class="ylp-av ' . esc_attr( $size ) . '" aria-hidden="true">' . $in . '</span>';
	}

	/* --------------------------------------------------------- instructors list */

	/**
	 * [yalla_instructors layout="cover" number="12"]
	 *
	 * @param array $atts Attributes.
	 * @return string
	 */
	public function shortcode( $atts ) {
		$atts = shortcode_atts(
			array(
				'layout' => '',
				'number' => 0,
			),
			(array) $atts,
			'yalla_instructors'
		);
		Learning::assets();
		$ids = self::instructor_ids();
		if ( (int) $atts['number'] > 0 ) {
			$ids = array_slice( $ids, 0, (int) $atts['number'] );
		}
		return self::render_list( $ids, (string) $atts['layout'] );
	}

	/**
	 * The instructors list (also used by the Yalla theme's Instructors page).
	 *
	 * @param int[]  $ids    Instructors.
	 * @param string $layout Layout ('' = Settings › Design › Instructor List Layout).
	 * @return string HTML.
	 */
	public static function render_list( array $ids, $layout = '' ) {
		$layout = self::list_layout( $layout );
		if ( ! $ids ) {
			return '<div class="yl-course"><p class="ylp-empty">' . esc_html__( 'No instructors yet.', 'yalla-lms' ) . '</p></div>';
		}
		$rows = array();
		foreach ( $ids as $id ) {
			$stats  = Instructors::stats( $id );
			$rows[] = array( self::person( $id ), $stats, self::published_courses( $id ) );
		}
		usort(
			$rows,
			function ( $a, $b ) {
				return $b[1]['students'] - $a[1]['students'];
			}
		);
		$horizontal = in_array( $layout, array( 'portrait-h', 'minimal-h' ), true );
		ob_start();
		echo '<div class="yl-course ylp-list-wrap"><div class="ylp-ins' . ( $horizontal ? '' : ' g' ) . '" data-layout="' . esc_attr( $layout ) . '">';
		foreach ( $rows as $r ) {
			list( $p, $st, $courses ) = $r;
			$url                      = self::instructor_url( $p['id'] );
			$tag                      = $url ? 'a' : 'div';
			$meta                     = '<span class="ylp-in-meta"><span>' . esc_html( sprintf( /* translators: %s: number of courses */ _n( '%s course', '%s courses', count( $courses ), 'yalla-lms' ), number_format_i18n( count( $courses ) ) ) ) . '</span><span>' . esc_html( sprintf( /* translators: %s: number of students */ _n( '%s student', '%s students', $st['students'], 'yalla-lms' ), number_format_i18n( $st['students'] ) ) ) . '</span>' . ( $st['reviews'] ? '<span>' . esc_html( sprintf( /* translators: %s: average rating */ __( '%s rating', 'yalla-lms' ), number_format_i18n( $st['rating'], 1 ) ) ) . '</span>' : '' ) . '</span>';
			$text                     = '<span class="ylp-in-t"><b>' . esc_html( $p['name'] ) . '</b><small>' . esc_html( '' !== $p['headline'] ? $p['headline'] : __( 'Instructor', 'yalla-lms' ) ) . '</small>' . $meta . ( 'portrait-h' === $layout && '' !== $p['bio'] ? '<span class="ylp-in-bio">' . esc_html( wp_strip_all_tags( $p['bio'] ) ) . '</span>' : '' ) . '</span>';
			$cover                    = '';
			if ( 'cover' === $layout ) {
				$img   = $courses ? get_the_post_thumbnail_url( $courses[0], 'medium_large' ) : '';
				$cover = '<span class="ylp-in-cv">' . ( $img ? '<img src="' . esc_url( $img ) . '" alt="" loading="lazy">' : '' ) . '</span>';
			}
			echo '<' . $tag . ' class="ylp-in ylp-in-' . esc_attr( $layout ) . '"' . ( $url ? ' href="' . esc_url( $url ) . '"' : '' ) . '>' . $cover . self::avatar( $p ) . $text . '</' . $tag . '>'; // phpcs:ignore WordPress.Security.EscapeOutput -- escaped above; $tag is a or div.
		}
		echo '</div></div>';
		return (string) ob_get_clean();
	}

	/* ----------------------------------------------------- the Instructors page */

	/** Creates the Instructors page once, for administrators. */
	public function maybe_create_page() {
		if ( false === get_option( self::PAGE_OPTION, false ) && current_user_can( 'manage_options' ) && ! wp_doing_ajax() ) {
			self::ensure_page( true );
		}
	}

	/**
	 * The page that lists instructors: the stored one, else a page with the
	 * Yalla theme's Instructors template or the shortcode, else a new page.
	 *
	 * @param bool $create Create it when there is none.
	 * @return int Page id (0: none).
	 */
	public static function ensure_page( $create = false ) {
		$id = (int) get_option( self::PAGE_OPTION, 0 );
		if ( $id && 'page' === get_post_type( $id ) && 'trash' !== get_post_status( $id ) ) {
			return $id;
		}
		global $wpdb;
		// phpcs:disable WordPress.DB.DirectDatabaseQuery -- a one-off lookup when the page is missing.
		$id = (int) $wpdb->get_var( $wpdb->prepare( "SELECT p.ID FROM {$wpdb->posts} p JOIN {$wpdb->postmeta} m ON m.post_id = p.ID WHERE p.post_type = 'page' AND p.post_status = 'publish' AND m.meta_key = '_wp_page_template' AND m.meta_value = %s LIMIT 1", 'page-templates/instructors.php' ) );
		if ( ! $id ) {
			$id = (int) $wpdb->get_var( $wpdb->prepare( "SELECT ID FROM {$wpdb->posts} WHERE post_type = 'page' AND post_status = 'publish' AND post_content LIKE %s LIMIT 1", '%' . $wpdb->esc_like( '[yalla_instructors' ) . '%' ) );
		}
		// phpcs:enable
		if ( ! $id && $create ) {
			$id = (int) wp_insert_post(
				array(
					'post_type'    => 'page',
					'post_status'  => 'publish',
					'post_title'   => __( 'Instructors', 'yalla-lms' ),
					'post_name'    => 'instructors',
					'post_content' => '<!-- wp:shortcode -->[yalla_instructors]<!-- /wp:shortcode -->',
				)
			);
		}
		update_option( self::PAGE_OPTION, $id, false );
		return $id;
	}

	/* -------------------------------------------------------- profile fields */

	/**
	 * Clean links for the public profile.
	 *
	 * @param array $given network => URL.
	 * @return array
	 */
	public static function clean_links( array $given ) {
		$out = array();
		foreach ( self::NETWORKS as $k => $label ) {
			$url = isset( $given[ $k ] ) && is_string( $given[ $k ] ) ? trim( $given[ $k ] ) : '';
			if ( '' !== $url && ! preg_match( '~^https?://~i', $url ) ) {
				$url = 'https://' . $url;
			}
			$url = '' !== $url ? esc_url_raw( $url, array( 'http', 'https' ) ) : '';
			if ( '' !== $url ) {
				$out[ $k ] = $url;
			}
		}
		return $out;
	}

	/**
	 * Public profile fields on the WordPress user screen (headline and photo
	 * come from the Yalla theme when it is active).
	 *
	 * @param \WP_User $user User.
	 */
	public function user_fields( $user ) {
		if ( ! current_user_can( 'edit_user', $user->ID ) ) {
			return;
		}
		$links = (array) get_user_meta( $user->ID, self::SOCIAL_META, true );
		wp_nonce_field( 'yalla_lms_profile', 'yalla_lms_profile_nonce' );
		echo '<h2>' . esc_html__( 'Public profile (Yalla LMS)', 'yalla-lms' ) . '</h2><table class="form-table" role="presentation">';
		if ( ! function_exists( 'yalla_theme_profile_fields' ) ) {
			echo '<tr><th><label for="yl_headline">' . esc_html__( 'Headline', 'yalla-lms' ) . '</label></th><td><input type="text" class="regular-text" name="yl_headline" id="yl_headline" value="' . esc_attr( get_user_meta( $user->ID, 'yalla_headline', true ) ) . '"></td></tr>';
			echo '<tr><th><label for="yl_photo">' . esc_html__( 'Photo (media library ID)', 'yalla-lms' ) . '</label></th><td><input type="number" min="0" class="small-text" name="yl_photo" id="yl_photo" value="' . esc_attr( (int) get_user_meta( $user->ID, 'yalla_photo', true ) ) . '"></td></tr>';
		}
		foreach ( self::NETWORKS as $k => $label ) {
			if ( 'website' === $k ) {
				continue; // WordPress's own Website field above.
			}
			echo '<tr><th><label for="yl_social_' . esc_attr( $k ) . '">' . esc_html( $label ) . '</label></th><td><input type="url" class="regular-text" dir="ltr" name="yl_social[' . esc_attr( $k ) . ']" id="yl_social_' . esc_attr( $k ) . '" value="' . esc_attr( isset( $links[ $k ] ) ? $links[ $k ] : '' ) . '" placeholder="https://"></td></tr>';
		}
		echo '<tr><th>' . esc_html__( 'Student profile', 'yalla-lms' ) . '</th><td><label><input type="checkbox" name="yl_public_profile" value="1" ' . checked( (bool) get_user_meta( $user->ID, self::PUBLIC_META, true ), true, false ) . '> ' . esc_html__( 'Show a public page with completed courses and certificates', 'yalla-lms' ) . '</label></td></tr>';
		echo '</table>';
	}

	/**
	 * Saves the user screen fields.
	 *
	 * @param int $user_id User.
	 */
	public function save_user_fields( $user_id ) {
		if ( ! current_user_can( 'edit_user', $user_id ) || ! isset( $_POST['yalla_lms_profile_nonce'] ) || ! wp_verify_nonce( sanitize_key( wp_unslash( $_POST['yalla_lms_profile_nonce'] ) ), 'yalla_lms_profile' ) ) {
			return;
		}
		if ( isset( $_POST['yl_headline'] ) ) {
			update_user_meta( $user_id, 'yalla_headline', sanitize_text_field( wp_unslash( $_POST['yl_headline'] ) ) );
		}
		if ( isset( $_POST['yl_photo'] ) ) {
			update_user_meta( $user_id, 'yalla_photo', absint( $_POST['yl_photo'] ) );
		}
		$given = isset( $_POST['yl_social'] ) && is_array( $_POST['yl_social'] ) ? array_map( 'sanitize_text_field', wp_unslash( $_POST['yl_social'] ) ) : array();
		$keep  = (array) get_user_meta( $user_id, self::SOCIAL_META, true );
		$links = self::clean_links( array_merge( $given, isset( $keep['website'] ) ? array( 'website' => $keep['website'] ) : array() ) );
		update_user_meta( $user_id, self::SOCIAL_META, $links );
		update_user_meta( $user_id, self::PUBLIC_META, empty( $_POST['yl_public_profile'] ) ? 0 : 1 );
	}

	/** POST yalla-lms/v1/account/public-profile: the account page's public profile panel. */
	public function routes() {
		register_rest_route(
			'yalla-lms/v1',
			'/account/public-profile',
			array(
				'methods'             => 'POST',
				'permission_callback' => function () {
					return is_user_logged_in();
				},
				'callback'            => function ( \WP_REST_Request $r ) {
					$uid = get_current_user_id();
					if ( null !== $r->get_param( 'public' ) ) {
						update_user_meta( $uid, self::PUBLIC_META, $r->get_param( 'public' ) && '0' !== (string) $r->get_param( 'public' ) ? 1 : 0 );
					}
					if ( null !== $r->get_param( 'headline' ) ) {
						update_user_meta( $uid, 'yalla_headline', sanitize_text_field( (string) $r->get_param( 'headline' ) ) );
					}
					if ( null !== $r->get_param( 'bio' ) ) {
						wp_update_user(
							array(
								'ID'          => $uid,
								'description' => sanitize_textarea_field( (string) $r->get_param( 'bio' ) ),
							)
						);
					}
					if ( is_array( $r->get_param( 'links' ) ) ) {
						$links = self::clean_links( array_map( 'strval', array_filter( (array) $r->get_param( 'links' ), 'is_scalar' ) ) );
						update_user_meta( $uid, self::SOCIAL_META, $links );
					}
					$url = self::is_instructor( $uid ) ? self::instructor_url( $uid ) : self::student_url( $uid );
					return array(
						'ok'      => true,
						'message' => __( 'Saved.', 'yalla-lms' ),
						'url'     => $url,
					);
				},
			)
		);
	}

	/**
	 * The account page panel: the public profile switch for students, the
	 * headline, bio and links for instructors.
	 *
	 * @param \WP_User $user User.
	 */
	public static function account_panel( $user ) {
		$teach   = self::is_instructor( $user->ID );
		$stu_on  = 'private' !== self::layout( 'student' );
		$ins_on  = 'private' !== self::layout( 'instructor' );
		$show_me = $teach ? $ins_on : $stu_on;
		if ( ! $show_me ) {
			return;
		}
		$p   = self::person( $user->ID );
		$url = $teach ? self::instructor_url( $user->ID ) : self::student_url( $user->ID );
		UI::template( 'profile/account-panel', compact( 'user', 'teach', 'p', 'url' ) );
	}
}
