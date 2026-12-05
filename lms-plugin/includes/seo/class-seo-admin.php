<?php
/**
 * Yalla Admin › SEO: saving the settings of each tab, the one-click fixes,
 * instant indexing by hand, redirects, the 404 log, keyword drafts, and the
 * site's SEO health (the checks and score on the Overview tab). The screen
 * itself is templates/admin/seo.php.
 *
 * Every action needs an administrator and its own nonce.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Seo;

use YallaLMS\Admin\Yalla_Admin;

defined( 'ABSPATH' ) || exit;

final class Seo_Admin {

	/** Tab => settings it saves (a switch left off on a tab saves 0). */
	const TAB_KEYS = array(
		'auto'      => array( 'auto_on_save', 'auto_alt_upload', 'auto_daily', 'auto_types', 'auto_fields' ),
		'keywords'  => array( 'keywords' ),
		'engines'   => array( 'verify_google', 'verify_bing', 'verify_yandex', 'verify_baidu', 'verify_naver', 'verify_seznam', 'verify_pinterest', 'verify_facebook', 'verify_extra', 'indexnow', 'indexnow_publish', 'indexnow_update', 'indexnow_delete', 'baidu_token' ),
		'titles'    => array( 'separator', 'home_title', 'home_desc', 'tpl_post', 'tpl_page', 'tpl_yl_course', 'tpl_yalla_path', 'tpl_product', 'tpl_term', 'tpl_archive', 'tpl_author', 'noindex_category', 'noindex_tag', 'noindex_author', 'noindex_date', 'noindex_search', 'noindex_attachment', 'noindex_paged', 'noindex_empty_terms' ),
		'social'    => array( 'og_image', 'twitter_site', 'facebook_page', 'facebook_app' ),
		'sitemaps'  => array( 'sitemap', 'sitemap_types', 'sitemap_tax', 'sitemap_images', 'sitemap_video', 'sitemap_people', 'sitemap_exclude' ),
		'robots'    => array( 'robots_private', 'robots_training', 'robots_custom', 'llms', 'llms_intro' ),
		'schema'    => array( 'org_type', 'org_name', 'org_legal', 'org_logo', 'org_email', 'org_phone', 'org_founded', 'org_same_as', 'org_locations', 'course_mode' ),
		'redirects' => array( 'auto_redirect_slug', 'monitor_404' ),
		'analytics' => array( 'ga4', 'gtm', 'yandex_metrica', 'clarity', 'analytics_skip_admin' ),
		'settings'  => array( 'enabled', 'step_aside' ),
	);

	/**
	 * Tabs only administrators save: analytics loads outside scripts (a tag
	 * manager container can run any code) on every page an administrator opens.
	 */
	const ADMIN_TABS = array( 'analytics' );

	/** Settings only administrators change on tabs the SEO team area can save: raw head markup. */
	const ADMIN_KEYS = array( 'verify_extra', 'ga4', 'gtm', 'yandex_metrica', 'clarity', 'analytics_skip_admin' );

	/**
	 * Whether the current person may make a redirect lead to this target:
	 * administrators anywhere, the team only within this site.
	 *
	 * @param string $to Target (a path, or a full address).
	 * @return bool
	 */
	public static function target_allowed( $to ) {
		if ( current_user_can( 'manage_options' ) || '' === (string) $to ) {
			return true;
		}
		$to = (string) $to;
		if ( 0 === strpos( $to, '/' ) ) {
			return 0 !== strpos( $to, '//' ) && 0 !== strpos( $to, '/\\' );
		}
		$host = strtolower( (string) wp_parse_url( $to, PHP_URL_HOST ) );
		return '' !== $host && strtolower( (string) wp_parse_url( home_url(), PHP_URL_HOST ) ) === $host;
	}

	/** Separators a title can use. */
	const SEPARATORS = array( '|', '–', '—', '·', '•', ':', '/' );

	/** Organisation types for structured data. */
	const ORG_TYPES = array( 'Organization', 'EducationalOrganization', 'CollegeOrUniversity', 'School', 'HighSchool', 'LocalBusiness', 'Corporation', 'OnlineBusiness', 'Person' );

	/** Settings that hold an attachment id. */
	const IMAGE_KEYS = array( 'og_image', 'org_logo' );

	public function register() {
		foreach ( array( 'save', 'fix', 'submit_all', 'submit_urls', 'new_key', 'log_clear', 'redirect_add', 'redirect_delete', '404_clear', 'draft', 'keywords_add' ) as $a ) {
			add_action( 'admin_post_yalla_lms_seo_' . $a, array( $this, 'handle_' . str_replace( '404', 'log404', $a ) ) );
		}
	}

	/* --------------------------------------------------------------- helpers */

	/**
	 * Address of a tab.
	 *
	 * @param string $tab  Tab.
	 * @param array  $args More query.
	 * @return string
	 */
	public static function url( $tab = 'overview', array $args = array() ) {
		return Yalla_Admin::url( 'seo', array_merge( array( 'tab' => $tab ), $args ) );
	}

	/**
	 * Checks the user and the nonce of an action.
	 *
	 * @param string $action Action (without the prefix).
	 */
	private function guard( $action ) {
		if ( ! \YallaLMS\Admin\Access::can( 'seo' ) ) {
			wp_die( esc_html__( 'You do not have permission to do this.', 'yalla-lms' ), 403 );
		}
		check_admin_referer( 'yalla_lms_seo_' . $action );
	}

	/**
	 * A message for the next screen (Yalla Admin shows it at the top).
	 *
	 * @param string $kind ok | w | b.
	 * @param string $text Text.
	 */
	public static function flash( $kind, $text ) {
		set_transient( 'yalla_flash_' . get_current_user_id(), array( $kind, $text ), 60 );
	}

	/**
	 * Back to a tab.
	 *
	 * @param string $tab  Tab.
	 * @param array  $args More query.
	 */
	private function back( $tab, array $args = array() ) {
		wp_safe_redirect( self::url( $tab, $args ) );
		exit;
	}

	/**
	 * A posted text field.
	 *
	 * @param string $key Field.
	 * @return string
	 */
	private static function post( $key ) {
		return isset( $_POST[ $key ] ) && is_scalar( $_POST[ $key ] ) ? (string) wp_unslash( $_POST[ $key ] ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Missing, WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- the caller checked the nonce; callers sanitise for their use.
	}

	/** @return string[] Public taxonomies for the sitemap. */
	public static function taxonomy_choices() {
		$out = array();
		foreach ( get_taxonomies( array( 'public' => true ), 'objects' ) as $tax ) {
			if ( 'post_format' !== $tax->name && is_taxonomy_viewable( $tax ) ) {
				$out[ $tax->name ] = $tax->labels->name;
			}
		}
		return $out;
	}

	/** @return array<string, string> Public content types and their names. */
	public static function type_choices() {
		$out = array();
		foreach ( Seo::post_types() as $type ) {
			$obj = get_post_type_object( $type );
			if ( $obj ) {
				$out[ $type ] = $obj->labels->name;
			}
		}
		return $out;
	}

	/**
	 * Cleans one setting by the type of its default.
	 *
	 * @param string $key   Setting.
	 * @param mixed  $value Posted value.
	 * @param array  $bad   Fields that were not valid (filled in).
	 * @return mixed
	 */
	public static function clean( $key, $value, array &$bad ) {
		$defaults = Seo::defaults();
		$def      = $defaults[ $key ] ?? '';
		if ( 'keywords' === $key ) {
			$out = array();
			foreach ( Seo::KEYWORD_GROUPS as $g ) {
				$out[ $g ] = implode( "\n", Auto::lines( is_array( $value ) && isset( $value[ $g ] ) && is_string( $value[ $g ] ) ? sanitize_textarea_field( $value[ $g ] ) : '' ) );
			}
			return $out;
		}
		if ( is_array( $def ) ) {
			$allowed = array();
			if ( in_array( $key, array( 'sitemap_types', 'auto_types' ), true ) ) {
				$allowed = array_keys( self::type_choices() );
			} elseif ( 'sitemap_tax' === $key ) {
				$allowed = array_keys( self::taxonomy_choices() );
			} elseif ( 'auto_fields' === $key ) {
				$allowed = array( 'title', 'desc', 'kw', 'alt' );
			}
			$list = is_array( $value ) ? array_map( 'sanitize_key', array_filter( $value, 'is_string' ) ) : array();
			return array_values( array_intersect( $list, $allowed ) );
		}
		if ( in_array( $key, self::IMAGE_KEYS, true ) ) {
			$id = absint( $value );
			return $id && wp_attachment_is_image( $id ) ? $id : 0;
		}
		if ( is_int( $def ) ) {
			return empty( $value ) ? 0 : 1;
		}
		$raw = is_scalar( $value ) ? trim( (string) $value ) : '';
		if ( 0 === strpos( $key, 'verify_' ) && 'verify_extra' !== $key ) {
			$code = Head::verify_code( $raw );
			if ( '' !== $raw && '' === $code ) {
				$bad[] = $key;
			}
			return $code;
		}
		switch ( $key ) {
			case 'verify_extra':
				return trim(
					wp_kses(
						$raw,
						array(
							'meta' => array(
								'name'     => true,
								'content'  => true,
								'property' => true,
							),
						)
					)
				);
			case 'separator':
				return in_array( $raw, self::SEPARATORS, true ) ? $raw : '|';
			case 'org_type':
				return in_array( $raw, self::ORG_TYPES, true ) ? $raw : 'EducationalOrganization';
			case 'course_mode':
				return in_array( $raw, array( 'Online', 'Onsite', 'Blended' ), true ) ? $raw : 'Online';
			case 'ga4':
			case 'gtm':
			case 'yandex_metrica':
			case 'clarity':
				$id = Analytics::id( $key, $raw );
				if ( '' !== $raw && '' === $id ) {
					$bad[] = $key;
				}
				return $id;
			case 'facebook_page':
				return esc_url_raw( $raw, array( 'https', 'http' ) );
			case 'org_same_as':
				$urls = array_filter( array_map( fn( $l ) => esc_url_raw( trim( $l ), array( 'https', 'http' ) ), preg_split( '/\r?\n/', $raw ) ) );
				return implode( "\n", array_unique( $urls ) );
			case 'org_email':
				return sanitize_email( $raw );
			case 'twitter_site':
				$h = ltrim( $raw, '@' );
				if ( preg_match( '#(?:twitter|x)\.com/([A-Za-z0-9_]{1,15})#', $raw, $m ) ) {
					$h = $m[1];
				}
				if ( '' !== $h && ! preg_match( '/^[A-Za-z0-9_]{1,15}$/', $h ) ) {
					$bad[] = $key;
					return '';
				}
				return $h;
			case 'facebook_app':
				return preg_replace( '/\D/', '', $raw );
			case 'baidu_token':
				if ( '' !== $raw && ! preg_match( '/^[A-Za-z0-9]{8,64}$/', $raw ) ) {
					$bad[] = $key;
					return '';
				}
				return $raw;
			case 'sitemap_exclude':
				return implode( ', ', array_unique( array_filter( array_map( 'absint', preg_split( '/[\s,]+/', $raw ) ) ) ) );
			case 'org_founded':
				return preg_match( '/^\d{4}(-\d{2}(-\d{2})?)?$/', $raw ) ? $raw : '';
			case 'robots_custom':
			case 'llms_intro':
			case 'home_desc':
			case 'org_locations':
				return sanitize_textarea_field( $raw );
		}
		return sanitize_text_field( $raw );
	}

	/** @return array<string, string> Names of fields for messages. */
	private static function field_names() {
		return array(
			'verify_google'    => 'Google',
			'verify_bing'      => 'Bing',
			'verify_yandex'    => 'Yandex',
			'verify_baidu'     => 'Baidu',
			'verify_naver'     => 'Naver',
			'verify_seznam'    => 'Seznam',
			'verify_pinterest' => 'Pinterest',
			'verify_facebook'  => 'Facebook',
			'ga4'              => 'Google Analytics 4',
			'gtm'              => 'Google Tag Manager',
			'yandex_metrica'   => 'Yandex Metrica',
			'clarity'          => 'Microsoft Clarity',
			'twitter_site'     => 'X',
			'baidu_token'      => 'Baidu',
		);
	}

	/* -------------------------------------------------------------- handlers */

	/** Saves one tab. */
	public function handle_save() {
		$this->guard( 'save' );
		$tab = sanitize_key( self::post( 'tab' ) );
		if ( ! isset( self::TAB_KEYS[ $tab ] ) ) {
			$this->back( 'overview' );
		}
		if ( in_array( $tab, self::ADMIN_TABS, true ) && ! current_user_can( 'manage_options' ) ) {
			self::flash( 'b', __( 'Only administrators can change this.', 'yalla-lms' ) );
			$this->back( 'overview' );
		}
		$in     = isset( $_POST['seo'] ) && is_array( $_POST['seo'] ) ? wp_unslash( $_POST['seo'] ) : array(); // phpcs:ignore WordPress.Security.NonceVerification.Missing, WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- nonce checked in guard(); every value is cleaned in clean().
		$before = Seo::all();
		$bad    = array();
		$save   = array();
		foreach ( self::TAB_KEYS[ $tab ] as $key ) {
			if ( in_array( $key, self::ADMIN_KEYS, true ) && ! current_user_can( 'manage_options' ) ) {
				continue; // Code that runs or is printed on every page stays with administrators.
			}
			$save[ $key ] = self::clean( $key, $in[ $key ] ?? ( is_array( Seo::defaults()[ $key ] ) ? array() : '' ), $bad );
		}
		Seo::save( $save );
		foreach ( array( 'sitemap', 'enabled', 'llms' ) as $k ) {
			if ( array_key_exists( $k, $save ) && (int) $save[ $k ] !== (int) $before[ $k ] ) {
				Seo::request_flush();
			}
		}
		delete_transient( 'yalla_lms_seo_llms' );
		if ( $bad ) {
			$names = self::field_names();
			self::flash(
				'w',
				sprintf(
					/* translators: %s: list of fields */
					__( 'Saved. These were not valid and were left empty: %s.', 'yalla-lms' ),
					implode( ', ', array_map( fn( $k ) => $names[ $k ] ?? $k, array_unique( $bad ) ) )
				)
			);
		} else {
			self::flash( 'ok', __( 'Saved.', 'yalla-lms' ) );
		}
		$this->back( $tab );
	}

	/** One-click fixes from the Overview. */
	public function handle_fix() {
		$this->guard( 'fix' );
		$fix = sanitize_key( self::post( 'fix' ) );
		switch ( $fix ) {
			case 'sitemap':
				Seo::save( array( 'sitemap' => 1 ) );
				Seo::request_flush();
				break;
			case 'public':
				// Reading › Search engine visibility is a WordPress setting: administrators only.
				if ( ! current_user_can( 'manage_options' ) ) {
					self::flash( 'b', __( 'Only administrators can change this.', 'yalla-lms' ) );
					$this->back( 'overview' );
				}
				update_option( 'blog_public', '1' );
				break;
			case 'robots_reset':
				Seo::save( array( 'robots_custom' => '' ) );
				break;
			case 'indexnow':
				Seo::save( array( 'indexnow' => 1 ) );
				break;
			case 'attachment':
				Seo::save( array( 'noindex_attachment' => 1 ) );
				break;
			case 'redirect_chains':
				Redirects::fix_chains();
				break;
			case 'enable':
				Seo::save( array( 'enabled' => 1 ) );
				Seo::request_flush();
				break;
			default:
				$this->back( 'overview' );
		}
		self::flash( 'ok', __( 'Fixed.', 'yalla-lms' ) );
		$this->back( 'overview' );
	}

	/**
	 * Message for what the engines answered.
	 *
	 * @param array $res Engine => answer.
	 */
	private static function submit_notice( array $res ) {
		if ( ! $res ) {
			self::flash( 'w', Seo::site_public() ? __( 'Nothing was sent: turn on IndexNow or add a Baidu token first.', 'yalla-lms' ) : __( 'Nothing was sent: the site asks search engines not to index it (Settings › Reading).', 'yalla-lms' ) );
			return;
		}
		$parts = array();
		$ok    = true;
		foreach ( $res as $engine => $code ) {
			$parts[] = $engine . ': ' . $code;
			$ok      = $ok && is_numeric( $code ) && (int) $code >= 200 && (int) $code < 300;
		}
		self::flash( $ok ? 'ok' : 'w', __( 'Sent.', 'yalla-lms' ) . ' ' . implode( ' · ', $parts ) );
	}

	/** Sends every address in the sitemaps. */
	public function handle_submit_all() {
		$this->guard( 'submit_all' );
		self::submit_notice( Index_Now::submit( Sitemap::all_urls() ) );
		$this->back( 'engines' );
	}

	/** Sends addresses typed by hand (this site's only). */
	public function handle_submit_urls() {
		$this->guard( 'submit_urls' );
		$host = (string) wp_parse_url( home_url(), PHP_URL_HOST );
		$urls = array();
		foreach ( preg_split( '/\s+/', self::post( 'urls' ) ) as $u ) {
			$u = esc_url_raw( trim( $u ), array( 'https', 'http' ) );
			if ( '' !== $u && wp_parse_url( $u, PHP_URL_HOST ) === $host ) {
				$urls[] = $u;
			}
		}
		if ( ! $urls ) {
			self::flash( 'w', __( 'Add one or more addresses of this site, one per line.', 'yalla-lms' ) );
		} else {
			self::submit_notice( Index_Now::submit( array_slice( $urls, 0, 500 ) ) );
		}
		$this->back( 'engines' );
	}

	/** A new IndexNow key. */
	public function handle_new_key() {
		$this->guard( 'new_key' );
		Index_Now::new_key();
		self::flash( 'ok', __( 'A new key was made. Search engines check it the next time an address is sent.', 'yalla-lms' ) );
		$this->back( 'engines' );
	}

	/** Clears the indexing log. */
	public function handle_log_clear() {
		$this->guard( 'log_clear' );
		delete_option( Seo::LOG );
		self::flash( 'ok', __( 'The log is empty.', 'yalla-lms' ) );
		$this->back( 'engines' );
	}

	/** Adds a redirect. */
	public function handle_redirect_add() {
		$this->guard( 'redirect_add' );
		$from = trim( sanitize_text_field( self::post( 'from' ) ) );
		$to   = trim( sanitize_text_field( self::post( 'to' ) ) );
		$code = absint( self::post( 'code' ) );
		if ( '' !== $to && 0 !== strpos( $to, '/' ) ) {
			$to = esc_url_raw( $to, array( 'https', 'http' ) );
		}
		if ( '' === $from || ( 410 !== $code && '' === $to ) ) {
			self::flash( 'b', __( 'Fill in the old address and where it should go (or choose 410 Gone).', 'yalla-lms' ) );
		} elseif ( 410 !== $code && ! self::target_allowed( $to ) ) {
			self::flash( 'b', __( 'Not added: only administrators can send visitors to another website.', 'yalla-lms' ) );
		} elseif ( 410 !== $code && '*' === substr( $to, -1 ) && ! Redirects::star_safe( substr( $to, 0, -1 ) ) ) {
			self::flash( 'b', __( 'Not added: put the full address before the * (for example /new/* or https://example.com/new/*).', 'yalla-lms' ) );
		} elseif ( Redirects::add( $from, $to, $code ) ) {
			self::flash( 'ok', __( 'Redirect added.', 'yalla-lms' ) );
		} else {
			self::flash( 'b', __( 'Not added: an address cannot lead to itself.', 'yalla-lms' ) );
		}
		$this->back( 'redirects' );
	}

	/** Removes a redirect. */
	public function handle_redirect_delete() {
		$this->guard( 'redirect_delete' );
		Redirects::remove( sanitize_text_field( self::post( 'from' ) ) );
		self::flash( 'ok', __( 'Redirect removed.', 'yalla-lms' ) );
		$this->back( 'redirects' );
	}

	/** Clears one address, or the whole 404 log. */
	public function handle_log404_clear() {
		$this->guard( '404_clear' );
		$path = sanitize_text_field( self::post( 'path' ) );
		if ( '' === $path ) {
			delete_option( Seo::LOG_404 );
		} else {
			$log = get_option( Seo::LOG_404, array() );
			if ( is_array( $log ) ) {
				unset( $log[ $path ] );
				update_option( Seo::LOG_404, $log, false );
			}
		}
		self::flash( 'ok', __( 'Cleared.', 'yalla-lms' ) );
		$this->back( 'redirects' );
	}

	/** A draft post for a keyword no page targets yet. */
	public function handle_draft() {
		$this->guard( 'draft' );
		if ( ! current_user_can( 'edit_posts' ) ) {
			self::flash( 'b', __( 'Writing articles needs the Pages, blog and media permission.', 'yalla-lms' ) );
			$this->back( 'keywords' );
		}
		$kw    = trim( sanitize_text_field( self::post( 'kw' ) ) );
		$group = sanitize_key( self::post( 'group' ) );
		if ( '' === $kw || ! isset( Auto::index()[ mb_strtolower( $kw ) ] ) ) {
			self::flash( 'b', __( 'That keyword is not in the library.', 'yalla-lms' ) );
			$this->back( 'keywords' );
		}
		$id = Auto::create_draft( $kw, in_array( $group, Seo::KEYWORD_GROUPS, true ) ? $group : 'custom' );
		if ( is_wp_error( $id ) ) {
			self::flash( 'b', $id->get_error_message() );
			$this->back( 'keywords' );
		}
		wp_safe_redirect( (string) get_edit_post_link( (int) $id, 'raw' ) );
		exit;
	}

	/** Adds the site's own course, path and category names to the library. */
	public function handle_keywords_add() {
		$this->guard( 'keywords_add' );
		$add = Auto::suggestions();
		if ( $add ) {
			$kw            = (array) Seo::opt( 'keywords' );
			$kw['courses'] = implode( "\n", Auto::lines( array_merge( Auto::lines( (string) ( $kw['courses'] ?? '' ) ), $add ) ) );
			Seo::save( array( 'keywords' => $kw ) );
			/* translators: %d: number of keywords */
			self::flash( 'ok', sprintf( _n( '%d keyword added to "Courses and topics".', '%d keywords added to "Courses and topics".', count( $add ), 'yalla-lms' ), count( $add ) ) );
		} else {
			self::flash( 'ok', __( 'The library already has every course, path and category name.', 'yalla-lms' ) );
		}
		$this->back( 'keywords' );
	}

	/* ---------------------------------------------------------------- health */

	/** @return string The robots.txt the site serves now. */
	public static function robots_live() {
		if ( ! Seo::site_public() ) {
			return "User-agent: *\nDisallow: /\n";
		}
		if ( ! Seo::owns_head() ) {
			return (string) apply_filters( 'robots_txt', "User-agent: *\nDisallow: /wp-admin/\nAllow: /wp-admin/admin-ajax.php\n", true ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WordPress's own filter: what the other SEO plugin serves.
		}
		$custom = trim( (string) Seo::opt( 'robots_custom' ) );
		$out    = '' !== $custom ? $custom . "\n" : Robots::default_robots();
		if ( Seo::opt( 'sitemap' ) && false === stripos( $out, 'sitemap:' ) ) {
			$out .= "\nSitemap: " . Sitemap::index_url() . "\n";
		}
		return $out;
	}

	/**
	 * The site's checks.
	 *
	 * @return array<int, array{id:string,ok:bool,label:string,detail:string,weight:float,fix:array}>
	 */
	public static function checks() {
		static $checks = null;
		if ( null !== $checks ) {
			return $checks;
		}
		$st     = Auto::stats();
		$owns   = Seo::owns_head();
		$link   = fn( $tab, $label ) => array(
			'type'  => 'link',
			'tab'   => $tab,
			'label' => $label,
		);
		$post   = fn( $fix, $label, $confirm = '' ) => array(
			'type'    => 'post',
			'fix'     => $fix,
			'label'   => $label,
			'confirm' => $confirm,
		);
		$scan   = fn( $fields, $label ) => array(
			'type'   => 'scan',
			'fields' => $fields,
			'label'  => $label,
		);
		$checks = array();
		if ( $owns ) {
			$sm       = Seo::opt( 'sitemap' ) ? Sitemap::stats() : array(
				'files' => 0,
				'urls'  => 0,
			);
			$on       = (bool) Seo::opt( 'sitemap' );
			$checks[] = array(
				'id'     => 'sitemap',
				'ok'     => $on,
				'label'  => $on ? __( 'The XML sitemap is live', 'yalla-lms' ) : __( 'The XML sitemap is off', 'yalla-lms' ),
				/* translators: 1: sitemap files, 2: addresses */
				'detail' => $on ? sprintf( _n( '%1$d sitemap, %2$s addresses', '%1$d sitemaps, %2$s addresses', $sm['files'], 'yalla-lms' ), $sm['files'], number_format_i18n( $sm['urls'] ) ) : __( 'Search engines find new pages much more slowly without it.', 'yalla-lms' ),
				'weight' => 2,
				'fix'    => $post( 'sitemap', __( 'Turn on', 'yalla-lms' ) ),
			);
		}
		$public   = Seo::site_public();
		$blocked  = Robots::blocks_all( self::robots_live() );
		$checks[] = array(
			'id'     => 'robots',
			'ok'     => $public && ! $blocked,
			'label'  => ! $public ? __( 'The site asks search engines not to index it', 'yalla-lms' ) : ( $blocked ? __( 'robots.txt blocks every search engine', 'yalla-lms' ) : __( 'robots.txt lets search engines in', 'yalla-lms' ) ),
			'detail' => ! $public ? __( 'Settings › Reading › "Discourage search engines" is on.', 'yalla-lms' ) : ( $blocked ? __( 'The custom robots.txt has "Disallow: /" for every crawler.', 'yalla-lms' ) : '' ),
			'weight' => 3,
			'fix'    => ! $public ? ( ! current_user_can( 'manage_options' ) ? null : $post( 'public', __( 'Let them in', 'yalla-lms' ), __( 'Let search engines index this site? Only do this on the live site.', 'yalla-lms' ) ) ) : $post( 'robots_reset', __( 'Use automatic', 'yalla-lms' ) ),
		);
		$g        = '' !== (string) Seo::opt( 'verify_google' );
		$b        = '' !== (string) Seo::opt( 'verify_bing' );
		$y        = '' !== (string) Seo::opt( 'verify_yandex' );
		$missing  = array_keys(
			array_filter(
				array(
					'Google' => ! $g,
					'Bing'   => ! $b,
					'Yandex' => ! $y,
				)
			)
		);
		$checks[] = array(
			'id'     => 'verify',
			'ok'     => ! $missing,
			/* translators: %s: search engine names */
			'label'  => ! $missing ? __( 'Google, Bing and Yandex know the site is yours', 'yalla-lms' ) : sprintf( __( 'Not verified: %s', 'yalla-lms' ), implode( ', ', $missing ) ),
			'detail' => ! $missing ? '' : __( 'Add the codes on the Search engines tab to see your pages in their tools.', 'yalla-lms' ),
			'weight' => $g && $b ? 0.5 : 2,
			'fix'    => $link( 'engines', __( 'Add codes', 'yalla-lms' ) ),
		);
		$in_on    = (bool) Seo::opt( 'indexnow' );
		$week     = Index_Now::sent_since( 7 );
		$checks[] = array(
			'id'     => 'indexnow',
			'ok'     => $in_on,
			/* translators: %d: number of addresses */
			'label'  => $in_on ? sprintf( _n( 'Instant indexing sent %d address this week', 'Instant indexing sent %d addresses this week', $week, 'yalla-lms' ), $week ) : __( 'Instant indexing (IndexNow) is off', 'yalla-lms' ),
			'detail' => $in_on ? '' : __( 'With it, Bing, Yandex, Yahoo and DuckDuckGo learn about new pages in minutes.', 'yalla-lms' ),
			'weight' => 1.5,
			'fix'    => $post( 'indexnow', __( 'Turn on', 'yalla-lms' ) ),
		);
		if ( $owns ) {
			$home     = '' !== trim( (string) Seo::opt( 'home_title' ) ) || '' !== trim( (string) Seo::opt( 'home_desc' ) ) || '' !== trim( wp_strip_all_tags( get_bloginfo( 'description' ) ) );
			$checks[] = array(
				'id'     => 'home',
				'ok'     => $home,
				'label'  => $home ? __( 'The home page has a title and a description', 'yalla-lms' ) : __( 'The home page has no description', 'yalla-lms' ),
				'detail' => $home ? '' : __( 'Search results show it under your site name.', 'yalla-lms' ),
				'weight' => 1.5,
				'fix'    => $link( 'titles', __( 'Write it', 'yalla-lms' ) ),
			);
			$checks[] = array(
				'id'     => 'desc',
				'ok'     => 0 === $st['no_desc'],
				/* translators: %d: number of pages */
				'label'  => 0 === $st['no_desc'] ? __( 'Every page has a meta description', 'yalla-lms' ) : sprintf( _n( '%d page has no meta description', '%d pages have no meta description', $st['no_desc'], 'yalla-lms' ), $st['no_desc'] ),
				'detail' => 0 === $st['no_desc'] ? '' : __( 'Auto SEO writes one from the text.', 'yalla-lms' ),
				'weight' => 2,
				'fix'    => $scan( 'desc', __( 'Fill in', 'yalla-lms' ) ),
			);
			$checks[] = array(
				'id'     => 'title',
				'ok'     => 0 === $st['no_title'],
				/* translators: %d: number of pages */
				'label'  => 0 === $st['no_title'] ? __( 'Every page has an SEO title', 'yalla-lms' ) : sprintf( _n( '%d page uses only its type\'s title template', '%d pages use only their type\'s title template', $st['no_title'], 'yalla-lms' ), $st['no_title'] ),
				'detail' => '',
				'weight' => 0.5,
				'fix'    => $scan( 'title', __( 'Fill in', 'yalla-lms' ) ),
			);
			$checks[] = array(
				'id'     => 'focus',
				'ok'     => $st['keywords'] > 0 && 0 === $st['no_focus'],
				/* translators: %d: number of pages */
				'label'  => ! $st['keywords'] ? __( 'The keyword library is empty', 'yalla-lms' ) : ( 0 === $st['no_focus'] ? __( 'Every page targets a keyword', 'yalla-lms' ) : sprintf( _n( '%d page has no focus keyword', '%d pages have no focus keyword', $st['no_focus'], 'yalla-lms' ), $st['no_focus'] ) ),
				'detail' => ! $st['keywords'] ? __( 'Add the phrases your students search for; Auto SEO matches them with your pages.', 'yalla-lms' ) : '',
				'weight' => $st['keywords'] ? 1 : 0.5,
				'fix'    => ! $st['keywords'] ? $link( 'keywords', __( 'Add keywords', 'yalla-lms' ) ) : $scan( 'kw', __( 'Fill in', 'yalla-lms' ) ),
			);
		}
		$checks[] = array(
			'id'     => 'alt',
			'ok'     => 0 === $st['no_alt'],
			/* translators: %d: number of images */
			'label'  => 0 === $st['no_alt'] ? __( 'Every image has alt text', 'yalla-lms' ) : sprintf( _n( '%d image has no alt text', '%d images have no alt text', $st['no_alt'], 'yalla-lms' ), $st['no_alt'] ),
			'detail' => 0 === $st['no_alt'] ? '' : __( 'Image search and screen readers rely on it.', 'yalla-lms' ),
			'weight' => 1,
			'fix'    => $scan( 'alt', __( 'Fill in', 'yalla-lms' ) ),
		);
		$checks[] = array(
			'id'     => 'cannibal',
			'ok'     => 0 === $st['cannibal'],
			/* translators: %d: number of keywords */
			'label'  => 0 === $st['cannibal'] ? __( 'No two pages chase the same keyword', 'yalla-lms' ) : sprintf( _n( '%d keyword is the focus of two or more pages', '%d keywords are the focus of two or more pages', $st['cannibal'], 'yalla-lms' ), $st['cannibal'] ),
			'detail' => '',
			'weight' => 1,
			'fix'    => $link( 'keywords', __( 'Review', 'yalla-lms' ) ),
		);
		if ( $owns ) {
			$logo     = (int) Seo::opt( 'org_logo' ) || (int) get_theme_mod( 'custom_logo' );
			$contact  = '' !== (string) Seo::opt( 'org_email' ) || '' !== (string) Seo::opt( 'org_phone' );
			$need     = array_keys(
				array_filter(
					array(
						__( 'logo', 'yalla-lms' ) => ! $logo,
						__( 'email or phone', 'yalla-lms' ) => ! $contact,
						__( 'social profiles', 'yalla-lms' ) => '' === trim( (string) Seo::opt( 'org_same_as' ) ) && '' === (string) Seo::opt( 'facebook_page' ),
					)
				)
			);
			$checks[] = array(
				'id'     => 'schema',
				'ok'     => ! $need,
				'label'  => ! $need ? __( 'The organisation\'s details are complete', 'yalla-lms' ) : __( 'The organisation\'s details are not complete', 'yalla-lms' ),
				/* translators: %s: missing details */
				'detail' => $need ? sprintf( __( 'Missing: %s. Google shows them in its knowledge panel.', 'yalla-lms' ), implode( ', ', $need ) ) : '',
				'weight' => 1,
				'fix'    => $link( 'schema', __( 'Complete', 'yalla-lms' ) ),
			);
			$checks[] = array(
				'id'     => 'attachment',
				'ok'     => (bool) Seo::opt( 'noindex_attachment' ),
				'label'  => Seo::opt( 'noindex_attachment' ) ? __( 'Media pages lead straight to the file', 'yalla-lms' ) : __( 'Thin media pages can be indexed', 'yalla-lms' ),
				'detail' => '',
				'weight' => 0.5,
				'fix'    => $post( 'attachment', __( 'Fix', 'yalla-lms' ) ),
			);
		}
		$chains   = Redirects::chains();
		$checks[] = array(
			'id'     => 'redirects',
			'ok'     => 0 === $chains,
			/* translators: %d: number of redirects */
			'label'  => 0 === $chains ? __( 'No redirect leads to another redirect', 'yalla-lms' ) : sprintf( _n( '%d redirect leads to another redirect', '%d redirects lead to another redirect', $chains, 'yalla-lms' ), $chains ),
			'detail' => '',
			'weight' => 1,
			'fix'    => $post( 'redirect_chains', __( 'Straighten', 'yalla-lms' ) ),
		);
		$n404     = count( Redirects::log() );
		$checks[] = array(
			'id'     => '404',
			'ok'     => 0 === $n404,
			/* translators: %d: number of addresses */
			'label'  => 0 === $n404 ? __( 'No missing pages asked for', 'yalla-lms' ) : sprintf( _n( '%d missing address was asked for', '%d missing addresses were asked for', $n404, 'yalla-lms' ), $n404 ),
			'detail' => 0 === $n404 ? '' : __( 'Redirect them to a page that works.', 'yalla-lms' ),
			'weight' => 0.5,
			'fix'    => $link( 'redirects', __( 'Open', 'yalla-lms' ) ),
		);
		$tags     = Analytics::measured();
		$checks[] = array(
			'id'     => 'analytics',
			'ok'     => $tags,
			'label'  => $tags ? __( 'Visits are measured', 'yalla-lms' ) : __( 'No analytics tag is set', 'yalla-lms' ),
			'detail' => $tags ? '' : __( 'Add Google Analytics, Tag Manager, Yandex Metrica or Clarity.', 'yalla-lms' ),
			'weight' => 0.5,
			'fix'    => $link( 'analytics', __( 'Add', 'yalla-lms' ) ),
		);
		return $checks;
	}

	/** @return array{score:int,passed:int,total:int} Health score 0 to 100. */
	public static function score() {
		$sum  = 0;
		$got  = 0;
		$pass = 0;
		$all  = self::checks();
		foreach ( $all as $c ) {
			$sum += $c['weight'];
			if ( $c['ok'] ) {
				$got += $c['weight'];
				++$pass;
			}
		}
		return array(
			'score'  => $sum ? (int) round( 100 * $got / $sum ) : 100,
			'passed' => $pass,
			'total'  => count( $all ),
		);
	}

	/**
	 * Status of each search engine for the Overview.
	 *
	 * @return array<int, array{0:string,1:string,2:bool,3:string}> Letter, name, ok, detail.
	 */
	public static function engines() {
		$in   = (bool) Seo::opt( 'indexnow' );
		$set  = fn( $k ) => '' !== (string) Seo::opt( $k );
		$smap = (bool) Seo::opt( 'sitemap' );
		$gsk  = ! $set( 'verify_google' ) && Site_Kit::search_console();
		return array(
			array( 'G', 'Google', $set( 'verify_google' ) || $gsk, $gsk ? __( 'Connected through Site Kit by Google', 'yalla-lms' ) : ( $set( 'verify_google' ) ? ( $smap ? __( 'Verified, sitemap in robots.txt', 'yalla-lms' ) : __( 'Verified', 'yalla-lms' ) ) : __( 'Verification code not set', 'yalla-lms' ) ) ),
			array( 'B', 'Bing', $set( 'verify_bing' ), $set( 'verify_bing' ) ? ( $in ? __( 'Verified, instant indexing on', 'yalla-lms' ) : __( 'Verified', 'yalla-lms' ) ) : __( 'Verification code not set', 'yalla-lms' ) ),
			array( 'Y!', 'Yahoo', $set( 'verify_bing' ) || $in, __( 'Uses Bing\'s index', 'yalla-lms' ) ),
			array( 'D', 'DuckDuckGo', $set( 'verify_bing' ) || $in, __( 'Uses Bing\'s index and IndexNow', 'yalla-lms' ) ),
			array( 'Я', 'Yandex', $set( 'verify_yandex' ), $set( 'verify_yandex' ) ? ( $in ? __( 'Verified, instant indexing on', 'yalla-lms' ) : __( 'Verified', 'yalla-lms' ) ) : __( 'Verification code not set', 'yalla-lms' ) ),
			array( 'N', 'Naver', $set( 'verify_naver' ) || $in, $set( 'verify_naver' ) ? __( 'Verified', 'yalla-lms' ) : ( $in ? __( 'Reached through IndexNow', 'yalla-lms' ) : __( 'Verification code not set', 'yalla-lms' ) ) ),
			array( 'S', 'Seznam', $set( 'verify_seznam' ) || $in, $set( 'verify_seznam' ) ? __( 'Verified', 'yalla-lms' ) : ( $in ? __( 'Reached through IndexNow', 'yalla-lms' ) : __( 'Verification code not set', 'yalla-lms' ) ) ),
			array( '百', 'Baidu', $set( 'verify_baidu' ), $set( 'verify_baidu' ) ? ( $set( 'baidu_token' ) ? __( 'Verified, link push on', 'yalla-lms' ) : __( 'Verified', 'yalla-lms' ) ) : __( 'Optional: for visitors in China', 'yalla-lms' ) ),
		);
	}
}
