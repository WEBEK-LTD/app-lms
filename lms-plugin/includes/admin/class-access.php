<?php
/**
 * Team permissions. An administrator builds team roles (Yalla Admin › People ›
 * Team) from areas of the academy: courses, students, instructors, email
 * campaigns, reports, orders, products and coupons, memberships, pages and
 * media, the theme, and SEO. Each team role is a WordPress role named
 * yl_team_{slug}; a person may hold several, and gets everything their roles
 * allow together.
 *
 * Each area is a capability, yalla_lms_area_{area}, plus the WordPress and
 * WooCommerce capabilities its screens need. No area grants manage_options,
 * user editing or promotion, plugin or theme installation, or unfiltered
 * HTML, so a team member can never make themselves (or anyone) an
 * administrator. Settings, the licence, withdrawals, templates import and the
 * team itself stay with administrators.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Admin;

defined( 'ABSPATH' ) || exit;

final class Access {

	const ROLE_PREFIX = 'yl_team_';
	const ROLES       = 'yalla_lms_team_roles';
	const SYNCED      = 'yalla_lms_team_caps';
	const MARKER      = 'yalla_lms_team';
	const CAP_PREFIX  = 'yalla_lms_area_';

	/** Areas a team role can be given, in the order they are listed. */
	const AREAS = array( 'courses', 'students', 'instructors', 'campaigns', 'reports', 'orders', 'products', 'memberships', 'pages', 'theme', 'seo', 'translations' );

	/** Capabilities WordPress may never hand to a team role, whatever an area asks for. */
	const NEVER = array( 'manage_options', 'manage_yalla_lms', 'edit_users', 'create_users', 'delete_users', 'promote_users', 'list_users', 'remove_users', 'unfiltered_html', 'unfiltered_upload', 'edit_plugins', 'activate_plugins', 'install_plugins', 'update_plugins', 'delete_plugins', 'edit_themes', 'install_themes', 'update_themes', 'delete_themes', 'switch_themes', 'edit_files', 'update_core', 'export', 'import', 'manage_woocommerce', 'manage_network', 'manage_sites' );

	public function register() {
		add_action( 'admin_init', array( __CLASS__, 'maybe_sync' ) );
		add_filter( 'woocommerce_prevent_admin_access', array( $this, 'wp_admin_access' ) );
		add_filter( 'woocommerce_disable_admin_bar', array( $this, 'wp_admin_access' ) );
		add_filter( 'user_has_cap', array( $this, 'guard' ), 999, 4 );
	}

	/**
	 * Labels and descriptions, for the team screen.
	 *
	 * @return array<string, array{label:string, desc:string, icon:string}>
	 */
	public static function areas() {
		return array(
			'courses'      => array(
				'label' => __( 'Courses and learning', 'yalla-lms' ),
				'desc'  => __( 'Add, edit, publish and delete any course and its lessons, exams, question bank, assignments, grades, live classes, certificates, Q&A and announcements.', 'yalla-lms' ),
				'icon'  => 'book-open',
			),
			'students'     => array(
				'label' => __( 'Students', 'yalla-lms' ),
				'desc'  => __( 'See students with their sign-ins and devices, sign them out of devices and trace leaked screenshots.', 'yalla-lms' ),
				'icon'  => 'users',
			),
			'instructors'  => array(
				'label' => __( 'Instructors', 'yalla-lms' ),
				'desc'  => __( 'Add instructors, approve or turn down applications, and suspend or remove instructors.', 'yalla-lms' ),
				'icon'  => 'graduation-cap',
			),
			'campaigns'    => array(
				'label' => __( 'Email campaigns', 'yalla-lms' ),
				'desc'  => __( 'Write, test and send promotional emails to students who agreed to receive them.', 'yalla-lms' ),
				'icon'  => 'mail',
			),
			'reports'      => array(
				'label' => __( 'Reports', 'yalla-lms' ),
				'desc'  => __( 'Sales, enrolment and progress reports for the whole academy, with exports.', 'yalla-lms' ),
				'icon'  => 'chart-line',
			),
			'orders'       => array(
				'label' => __( 'Orders', 'yalla-lms' ),
				'desc'  => __( 'See and update store orders, including refunds.', 'yalla-lms' ),
				'icon'  => 'receipt',
			),
			'products'     => array(
				'label' => __( 'Products and coupons', 'yalla-lms' ),
				'desc'  => __( 'Add and edit products, bundles and coupons.', 'yalla-lms' ),
				'icon'  => 'package',
			),
			'memberships'  => array(
				'label' => __( 'Memberships', 'yalla-lms' ),
				'desc'  => __( 'Create and edit membership plans and manage members.', 'yalla-lms' ),
				'icon'  => 'repeat',
			),
			'pages'        => array(
				'label' => __( 'Pages, blog and media', 'yalla-lms' ),
				'desc'  => __( 'Write and publish pages and articles, upload media and moderate comments.', 'yalla-lms' ),
				'icon'  => 'file-text',
			),
			'theme'        => array(
				'label' => __( 'Theme', 'yalla-lms' ),
				'desc'  => __( 'Change the theme’s look, menus, widgets and header and footer.', 'yalla-lms' ),
				'icon'  => 'palette',
			),
			'seo'          => array(
				'label' => __( 'SEO', 'yalla-lms' ),
				'desc'  => __( 'Yalla SEO settings, redirects, sitemaps and search engine tools.', 'yalla-lms' ),
				'icon'  => 'search',
			),
			'translations' => array(
				'label' => __( 'Translations', 'yalla-lms' ),
				'desc'  => __( 'Translate pages, courses, products, categories, menus and the site’s texts into the site’s languages, and change interface texts. Choosing the languages stays with administrators.', 'yalla-lms' ),
				'icon'  => 'globe',
			),
		);
	}

	/**
	 * Ready-made roles offered when adding one (the administrator can change them).
	 *
	 * @return array<string, array{name:string, areas:string[]}>
	 */
	public static function presets() {
		return array(
			'course_manager' => array(
				'name'  => __( 'Course manager', 'yalla-lms' ),
				'areas' => array( 'courses', 'students', 'reports' ),
			),
			'marketer'       => array(
				'name'  => __( 'Email marketer', 'yalla-lms' ),
				'areas' => array( 'campaigns' ),
			),
			'designer'       => array(
				'name'  => __( 'Designer', 'yalla-lms' ),
				'areas' => array( 'theme', 'pages' ),
			),
			'support'        => array(
				'name'  => __( 'Student support', 'yalla-lms' ),
				'areas' => array( 'students', 'orders' ),
			),
			'store'          => array(
				'name'  => __( 'Store manager', 'yalla-lms' ),
				'areas' => array( 'orders', 'products', 'memberships', 'reports' ),
			),
			'manager'        => array(
				'name'  => __( 'Academy manager', 'yalla-lms' ),
				'areas' => self::AREAS,
			),
		);
	}

	/**
	 * WordPress and WooCommerce capabilities each area needs for its screens.
	 *
	 * @param string $area Area.
	 * @return string[]
	 */
	public static function wp_caps( $area ) {
		$pages = array( 'edit_pages', 'edit_others_pages', 'edit_published_pages', 'edit_private_pages', 'read_private_pages', 'publish_pages', 'delete_pages', 'delete_others_pages', 'delete_published_pages', 'delete_private_pages', 'edit_posts', 'edit_others_posts', 'edit_published_posts', 'edit_private_posts', 'read_private_posts', 'publish_posts', 'delete_posts', 'delete_others_posts', 'delete_published_posts', 'delete_private_posts', 'manage_categories', 'moderate_comments', 'upload_files' );
		$map   = array(
			'courses'      => array_merge( \YallaLMS\Courses\Post_Types::caps( true ), array( 'teach_yalla_lms', 'manage_categories' ) ),
			'students'     => array(),
			'instructors'  => array(),
			'campaigns'    => array( 'upload_files' ),
			'reports'      => array( 'view_woocommerce_reports' ),
			'orders'       => array( 'edit_shop_orders', 'edit_others_shop_orders', 'edit_published_shop_orders', 'edit_private_shop_orders', 'read_private_shop_orders', 'publish_shop_orders', 'read_shop_order', 'view_woocommerce_reports' ),
			'products'     => array( 'edit_products', 'edit_others_products', 'edit_published_products', 'edit_private_products', 'read_private_products', 'publish_products', 'delete_products', 'delete_others_products', 'delete_published_products', 'delete_private_products', 'manage_product_terms', 'edit_product_terms', 'delete_product_terms', 'assign_product_terms', 'edit_shop_coupons', 'edit_others_shop_coupons', 'edit_published_shop_coupons', 'edit_private_shop_coupons', 'read_private_shop_coupons', 'publish_shop_coupons', 'delete_shop_coupons', 'delete_others_shop_coupons', 'delete_published_shop_coupons', 'delete_private_shop_coupons', 'upload_files' ),
			'memberships'  => array(),
			'pages'        => $pages,
			'theme'        => array( 'edit_theme_options' ),
			'seo'          => array(),
			'translations' => array(),
		);
		return isset( $map[ $area ] ) ? array_values( array_diff( $map[ $area ], self::NEVER ) ) : array();
	}

	/**
	 * Where each of the current person's areas opens, for the team member's
	 * dashboard card.
	 *
	 * @return array<string, array{label:string, desc:string, icon:string, url:string}>
	 */
	public static function my_links() {
		$hpos = class_exists( '\Automattic\WooCommerce\Utilities\OrderUtil' ) && \Automattic\WooCommerce\Utilities\OrderUtil::custom_orders_table_usage_is_enabled();
		$urls = array(
			'courses'      => Yalla_Admin::url( 'courses' ),
			'students'     => Yalla_Admin::url( 'students' ),
			'instructors'  => Yalla_Admin::url( 'instructors' ),
			'campaigns'    => Yalla_Admin::url( 'campaigns' ),
			'reports'      => Yalla_Admin::url( 'reports' ),
			'orders'       => $hpos ? admin_url( 'admin.php?page=wc-orders' ) : admin_url( 'edit.php?post_type=shop_order' ),
			'products'     => admin_url( 'edit.php?post_type=product' ),
			'memberships'  => Yalla_Admin::url( 'memberships' ),
			'pages'        => admin_url( 'edit.php?post_type=page' ),
			'theme'        => Yalla_Admin::theme_url(),
			'seo'          => Yalla_Admin::url( 'seo' ),
			'translations' => Yalla_Admin::url( 'translations' ),
		);
		$out  = array();
		foreach ( self::areas() as $a => $info ) {
			if ( self::can( $a ) && ( ! in_array( $a, array( 'orders', 'products' ), true ) || class_exists( 'WooCommerce' ) ) ) {
				$out[ $a ] = $info + array( 'url' => $urls[ $a ] );
			}
		}
		return $out;
	}

	/**
	 * Whether a person may work in an area: administrators always, a team
	 * member when one of their team roles has it.
	 *
	 * @param string            $area Area.
	 * @param int|\WP_User|null $user Person (default: the current one).
	 * @return bool
	 */
	public static function can( $area, $user = null ) {
		$user = null === $user ? wp_get_current_user() : ( $user instanceof \WP_User ? $user : get_userdata( (int) $user ) );
		if ( ! $user instanceof \WP_User || ! $user->exists() ) {
			return false;
		}
		if ( user_can( $user, 'manage_options' ) ) {
			return true;
		}
		return in_array( (string) $area, self::AREAS, true ) && user_can( $user, self::CAP_PREFIX . $area );
	}

	/**
	 * Whether a person is on the team (holds a team role).
	 *
	 * @param int|\WP_User|null $user Person.
	 * @return bool
	 */
	public static function is_team( $user = null ) {
		$user = null === $user ? wp_get_current_user() : ( $user instanceof \WP_User ? $user : get_userdata( (int) $user ) );
		return $user instanceof \WP_User && $user->exists() && (bool) self::team_roles_of( $user );
	}

	/**
	 * The team roles a person holds.
	 *
	 * @param \WP_User $user Person.
	 * @return string[] Role names (yl_team_…).
	 */
	public static function team_roles_of( \WP_User $user ) {
		return array_values(
			array_filter(
				(array) $user->roles,
				function ( $r ) {
					return 0 === strpos( (string) $r, self::ROLE_PREFIX );
				}
			)
		);
	}

	/** @return array<string, array{name:string, areas:string[]}> Saved team roles by role name. */
	public static function roles() {
		$out = array();
		// Only yl_team_* entries with a list of areas: a damaged option can never name a WordPress role such as administrator.
		foreach ( (array) get_option( self::ROLES, array() ) as $k => $v ) {
			if ( is_string( $k ) && 0 === strpos( $k, self::ROLE_PREFIX ) && is_array( $v ) && isset( $v['areas'] ) && is_array( $v['areas'] ) ) {
				$out[ $k ] = array(
					'name'  => isset( $v['name'] ) && '' !== (string) $v['name'] ? (string) $v['name'] : $k,
					'areas' => self::clean_areas( $v['areas'] ),
				);
			}
		}
		// Team roles WordPress still has but the list lost (the option was deleted): rebuilt from their capabilities, so they stay visible and editable.
		foreach ( wp_roles()->roles as $k => $def ) {
			if ( 0 === strpos( (string) $k, self::ROLE_PREFIX ) && ! isset( $out[ $k ] ) ) {
				$areas = array();
				foreach ( self::AREAS as $a ) {
					if ( ! empty( $def['capabilities'][ self::CAP_PREFIX . $a ] ) ) {
						$areas[] = $a;
					}
				}
				$out[ $k ] = array(
					'name'  => (string) $def['name'],
					'areas' => $areas,
				);
			}
		}
		return $out;
	}

	/**
	 * Keeps only known areas.
	 *
	 * @param array $areas Areas.
	 * @return string[]
	 */
	public static function clean_areas( array $areas ) {
		return array_values( array_intersect( self::AREAS, array_map( 'strval', $areas ) ) );
	}

	/**
	 * Every capability a role with these areas gets.
	 *
	 * @param string[] $areas Areas.
	 * @return array<string, bool>
	 */
	public static function caps_for( array $areas ) {
		$caps = array(
			'read'                 => true,
			'view_admin_dashboard' => true,
			self::MARKER           => true,
		);
		foreach ( self::clean_areas( $areas ) as $a ) {
			$caps[ self::CAP_PREFIX . $a ] = true;
			foreach ( self::wp_caps( $a ) as $c ) {
				$caps[ $c ] = true;
			}
		}
		foreach ( self::NEVER as $c ) {
			unset( $caps[ $c ] );
		}
		return $caps;
	}

	/**
	 * Adds or changes a team role.
	 *
	 * @param string   $name  Display name.
	 * @param string[] $areas Areas.
	 * @param string   $role  Existing role name, or '' for a new one.
	 * @return string|\WP_Error The role name.
	 */
	public static function save_role( $name, array $areas, $role = '' ) {
		$name  = trim( wp_strip_all_tags( (string) $name ) );
		$areas = self::clean_areas( $areas );
		if ( '' === $name ) {
			return new \WP_Error( 'name', __( 'Give the role a name.', 'yalla-lms' ) );
		}
		if ( ! $areas ) {
			return new \WP_Error( 'areas', __( 'Choose at least one thing this role can do.', 'yalla-lms' ) );
		}
		$all = self::roles();
		if ( '' === $role ) {
			$base = trim( sanitize_key( preg_replace( '/[\s-]+/', '_', remove_accents( $name ) ) ), '_' );
			$base = '' !== $base ? substr( $base, 0, 40 ) : 'role';
			$role = self::ROLE_PREFIX . $base;
			$i    = 2;
			while ( isset( $all[ $role ] ) || get_role( $role ) ) {
				$role = self::ROLE_PREFIX . $base . '_' . $i;
				++$i;
			}
		} elseif ( ! isset( $all[ $role ] ) || 0 !== strpos( $role, self::ROLE_PREFIX ) ) {
			return new \WP_Error( 'role', __( 'That role no longer exists.', 'yalla-lms' ) );
		}
		$all[ $role ] = array(
			'name'  => $name,
			'areas' => $areas,
		);
		update_option( self::ROLES, $all, false );
		self::apply_role( $role, $all[ $role ] );
		return $role;
	}

	/**
	 * Removes a team role; its members keep their other roles (or become subscribers).
	 *
	 * @param string $role Role name.
	 * @return bool
	 */
	public static function delete_role( $role ) {
		$all = self::roles();
		if ( ! isset( $all[ $role ] ) || 0 !== strpos( (string) $role, self::ROLE_PREFIX ) ) {
			return false;
		}
		foreach ( get_users(
			array(
				'role'   => $role,
				'fields' => 'all',
			)
		) as $u ) {
			self::take_role( $u, $role );
		}
		unset( $all[ $role ] );
		update_option( self::ROLES, $all, false );
		remove_role( $role );
		return true;
	}

	/**
	 * Gives a person a team role (never to an administrator, who has everything already).
	 *
	 * @param \WP_User $user Person.
	 * @param string   $role Team role.
	 * @return bool
	 */
	public static function give_role( \WP_User $user, $role ) {
		if ( ! isset( self::roles()[ $role ] ) || user_can( $user, 'manage_options' ) ) {
			return false;
		}
		$user->add_role( $role );
		return true;
	}

	/**
	 * Takes a team role away; a person left without any role becomes a subscriber.
	 *
	 * @param \WP_User $user Person.
	 * @param string   $role Team role.
	 */
	public static function take_role( \WP_User $user, $role ) {
		if ( 0 !== strpos( (string) $role, self::ROLE_PREFIX ) ) {
			return;
		}
		$user->remove_role( $role );
		if ( ! array_filter( (array) $user->roles ) ) {
			$user->add_role( get_role( 'customer' ) ? 'customer' : 'subscriber' );
		}
	}

	/**
	 * Writes a team role's capabilities to WordPress.
	 *
	 * @param string $role Role name.
	 * @param array  $def  { name, areas }.
	 */
	private static function apply_role( $role, array $def ) {
		if ( 0 !== strpos( (string) $role, self::ROLE_PREFIX ) ) {
			return; // Never touch a role that is not a team role.
		}
		$caps = self::caps_for( (array) $def['areas'] );
		$obj  = get_role( $role );
		if ( ! $obj ) {
			add_role( $role, (string) $def['name'], $caps );
			return;
		}
		foreach ( array_keys( (array) $obj->capabilities ) as $c ) {
			if ( ! isset( $caps[ $c ] ) ) {
				$obj->remove_cap( $c );
			}
		}
		foreach ( $caps as $c => $on ) {
			$obj->add_cap( $c, $on );
		}
		// The display name lives in the roles option; keep WordPress's copy in step.
		$names = wp_roles();
		if ( isset( $names->roles[ $role ] ) && $names->roles[ $role ]['name'] !== $def['name'] ) {
			$names->roles[ $role ]['name'] = (string) $def['name'];
			if ( $names->use_db ) {
				update_option( $names->role_key, $names->roles );
			}
			$names->role_names[ $role ] = (string) $def['name'];
		}
	}

	/** Re-applies every team role when the area map changes (an update of Yalla LMS). */
	public static function maybe_sync() {
		$map = array();
		foreach ( self::AREAS as $a ) {
			$map[ $a ] = self::wp_caps( $a );
		}
		$hash = md5( (string) wp_json_encode( $map ) );
		if ( get_option( self::SYNCED ) === $hash ) {
			return;
		}
		foreach ( self::roles() as $role => $def ) {
			self::apply_role( $role, $def );
		}
		update_option( self::SYNCED, $hash, false );
	}

	/**
	 * Team members reach wp-admin (WooCommerce turns away people without edit_posts).
	 *
	 * @param bool $prevent Prevent.
	 * @return bool
	 */
	public function wp_admin_access( $prevent ) {
		return $prevent && ! self::is_team();
	}

	/**
	 * A last guard: whatever a team role's stored capabilities say (an older
	 * version, another plugin editing roles), a person whose power comes only
	 * from team roles never has the capabilities in NEVER.
	 *
	 * @param array    $allcaps The person's capabilities.
	 * @param array    $caps    Asked for.
	 * @param array    $args    Arguments.
	 * @param \WP_User $user    The person.
	 * @return array
	 */
	public function guard( $allcaps, $caps, $args, $user ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundInExtendedClassBeforeLastUsed,Generic.CodeAnalysis.UnusedFunctionParameter.FoundBeforeLastUsed -- the user_has_cap filter's arguments.
		if ( empty( $allcaps[ self::MARKER ] ) || ! $user instanceof \WP_User ) {
			return $allcaps;
		}
		foreach ( self::NEVER as $c ) {
			if ( ! empty( $allcaps[ $c ] ) && ! $this->from_other_role( $user, $c ) ) {
				$allcaps[ $c ] = false;
			}
		}
		return $allcaps;
	}

	/** @var array<string, bool> */
	private $other = array();

	/**
	 * Whether a person has a capability from a role that is not a team role, or given to them directly.
	 *
	 * @param \WP_User $user Person.
	 * @param string   $cap  Capability.
	 * @return bool
	 */
	private function from_other_role( \WP_User $user, $cap ) {
		$key = $user->ID . ':' . $cap;
		if ( ! isset( $this->other[ $key ] ) ) {
			$found = ! empty( $user->caps[ $cap ] );
			foreach ( (array) $user->roles as $r ) {
				if ( 0 === strpos( (string) $r, self::ROLE_PREFIX ) ) {
					continue;
				}
				$obj   = get_role( $r );
				$found = $found || ( $obj && $obj->has_cap( $cap ) );
			}
			$this->other[ $key ] = $found;
		}
		return $this->other[ $key ];
	}
}
