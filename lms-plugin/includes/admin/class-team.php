<?php
/**
 * Yalla Admin › People › Team & Permissions: the administrator's screen for
 * team roles (built from Access areas) and the people who hold them.
 *
 * Admin actions (admin-post, nonce, administrators only):
 * yalla_team_role_save, yalla_team_role_delete, yalla_team_member_add,
 * yalla_team_member_roles, yalla_team_member_remove.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Admin;

defined( 'ABSPATH' ) || exit;

final class Team {

	public function register() {
		foreach ( array( 'role_save', 'role_delete', 'member_add', 'member_roles', 'member_remove' ) as $a ) {
			add_action( 'admin_post_yalla_team_' . $a, array( $this, 'handle_' . $a ) );
		}
		add_filter( 'login_redirect', array( $this, 'login_redirect' ), 30, 3 );
	}

	/**
	 * Team members land in Yalla Admin after signing in.
	 *
	 * @param string            $redirect_to Where to.
	 * @param string            $requested   Asked for.
	 * @param \WP_User|\WP_Error $user       Person.
	 * @return string
	 */
	public function login_redirect( $redirect_to, $requested, $user ) {
		if ( $user instanceof \WP_User && ! user_can( $user, 'manage_options' ) && Access::is_team( $user ) && ( '' === (string) $requested || admin_url() === $redirect_to || admin_url( 'profile.php' ) === $redirect_to ) ) {
			return Yalla_Admin::url();
		}
		return $redirect_to;
	}

	/** Administrators only, with the action's nonce. */
	private static function guard( $action ) {
		if ( ! current_user_can( 'manage_options' ) || ! current_user_can( 'promote_users' ) ) {
			wp_die( esc_html__( 'Only administrators can manage the team.', 'yalla-lms' ), 403 );
		}
		check_admin_referer( $action );
	}

	/**
	 * Back to the screen with a message.
	 *
	 * @param string $kind ok | w | b.
	 * @param string $text Message.
	 * @param array  $args Query arguments.
	 */
	private static function done( $kind, $text, array $args = array() ) {
		set_transient( 'yalla_flash_' . get_current_user_id(), array( $kind, $text ), 60 );
		wp_safe_redirect( Yalla_Admin::url( 'team', $args ) );
		exit;
	}

	/**
	 * Team roles posted as role[] (only existing team roles).
	 *
	 * @return string[]
	 */
	private static function posted_roles() {
		$raw = isset( $_POST['roles'] ) && is_array( $_POST['roles'] ) ? array_map( 'sanitize_key', wp_unslash( $_POST['roles'] ) ) : array(); // phpcs:ignore WordPress.Security.NonceVerification -- the caller ran guard().
		return array_values( array_intersect( array_keys( Access::roles() ), $raw ) );
	}

	public function handle_role_save() {
		self::guard( 'yalla_team_role_save' );
		// phpcs:disable WordPress.Security.NonceVerification.Missing -- guard() checked it.
		$role  = isset( $_POST['role'] ) ? sanitize_key( wp_unslash( $_POST['role'] ) ) : '';
		$name  = isset( $_POST['name'] ) ? sanitize_text_field( wp_unslash( $_POST['name'] ) ) : '';
		$areas = isset( $_POST['areas'] ) && is_array( $_POST['areas'] ) ? array_map( 'sanitize_key', wp_unslash( $_POST['areas'] ) ) : array();
		// phpcs:enable
		$res = Access::save_role( $name, $areas, $role );
		if ( is_wp_error( $res ) ) {
			self::done(
				'b',
				$res->get_error_message(),
				array(
					'tab'  => 'roles',
					'edit' => '' !== $role ? $role : 'new',
				)
			);
		}
		/* translators: %s: role name */
		self::done( 'ok', sprintf( '' !== $role ? __( '“%s” saved. Everyone with this role has the new permissions now.', 'yalla-lms' ) : __( '“%s” added. Give it to people in Members.', 'yalla-lms' ), $name ), array( 'tab' => 'roles' ) );
	}

	public function handle_role_delete() {
		self::guard( 'yalla_team_role_delete' );
		$role = isset( $_POST['role'] ) ? sanitize_key( wp_unslash( $_POST['role'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Missing -- guard() checked it.
		$all  = Access::roles();
		$name = isset( $all[ $role ] ) ? $all[ $role ]['name'] : '';
		if ( ! Access::delete_role( $role ) ) {
			self::done( 'b', __( 'That role no longer exists.', 'yalla-lms' ), array( 'tab' => 'roles' ) );
		}
		/* translators: %s: role name */
		self::done( 'ok', sprintf( __( '“%s” removed. People who had it lost its permissions.', 'yalla-lms' ), $name ), array( 'tab' => 'roles' ) );
	}

	public function handle_member_add() {
		self::guard( 'yalla_team_member_add' );
		// phpcs:disable WordPress.Security.NonceVerification.Missing -- guard() checked it.
		$email  = isset( $_POST['email'] ) ? sanitize_email( wp_unslash( $_POST['email'] ) ) : '';
		$name   = isset( $_POST['name'] ) ? sanitize_text_field( wp_unslash( $_POST['name'] ) ) : '';
		$notify = ! empty( $_POST['notify'] );
		// phpcs:enable
		$roles = self::posted_roles();
		if ( ! is_email( $email ) ) {
			self::done( 'b', __( 'Type a valid email address.', 'yalla-lms' ), array( 'add' => 1 ) );
		}
		if ( ! $roles ) {
			self::done( 'b', __( 'Choose at least one role.', 'yalla-lms' ), array( 'add' => 1 ) );
		}
		$u = get_user_by( 'email', $email );
		if ( $u && user_can( $u, 'manage_options' ) ) {
			self::done( 'b', __( 'Administrators can already do everything.', 'yalla-lms' ) );
		}
		if ( ! $u ) {
			if ( ! current_user_can( 'create_users' ) ) {
				self::done( 'b', __( 'You can’t create accounts on this site.', 'yalla-lms' ) );
			}
			$login = sanitize_user( strtolower( (string) strstr( $email, '@', true ) ), true );
			$login = '' !== $login ? $login : 'team';
			$base  = $login;
			$i     = 2;
			while ( username_exists( $login ) ) {
				$login = $base . $i;
				++$i;
			}
			$parts = preg_split( '/\s+/u', trim( $name ), 2 );
			$id    = wp_insert_user(
				array(
					'user_login'   => $login,
					'user_email'   => $email,
					'user_pass'    => wp_generate_password( 24 ),
					'first_name'   => isset( $parts[0] ) ? $parts[0] : '',
					'last_name'    => isset( $parts[1] ) ? $parts[1] : '',
					'display_name' => '' !== $name ? $name : $login,
					'role'         => $roles[0],
				)
			);
			if ( is_wp_error( $id ) ) {
				self::done( 'b', $id->get_error_message(), array( 'add' => 1 ) );
			}
			$u = get_userdata( $id );
			if ( $notify ) {
				wp_new_user_notification( $id, null, 'user' );
			}
		}
		foreach ( $roles as $r ) {
			Access::give_role( $u, $r );
		}
		/* translators: %s: name */
		self::done( 'ok', sprintf( __( '%s is on the team now.', 'yalla-lms' ), $u->display_name ), array( 'user' => $u->ID ) );
	}

	public function handle_member_roles() {
		self::guard( 'yalla_team_member_roles' );
		$uid = isset( $_POST['user'] ) ? absint( $_POST['user'] ) : 0; // phpcs:ignore WordPress.Security.NonceVerification.Missing -- guard() checked it.
		$u   = get_userdata( $uid );
		if ( ! $u || user_can( $u, 'manage_options' ) ) {
			self::done( 'b', __( 'You can’t change this account here.', 'yalla-lms' ) );
		}
		$want = self::posted_roles();
		if ( ! $want ) {
			self::done( 'b', __( 'Choose at least one role, or remove the person from the team.', 'yalla-lms' ), array( 'user' => $uid ) );
		}
		foreach ( Access::team_roles_of( $u ) as $r ) {
			if ( ! in_array( $r, $want, true ) ) {
				$u->remove_role( $r );
			}
		}
		foreach ( $want as $r ) {
			Access::give_role( $u, $r );
		}
		self::done( 'ok', __( 'Roles saved.', 'yalla-lms' ), array( 'user' => $uid ) );
	}

	public function handle_member_remove() {
		self::guard( 'yalla_team_member_remove' );
		$uid = isset( $_POST['user'] ) ? absint( $_POST['user'] ) : 0; // phpcs:ignore WordPress.Security.NonceVerification.Missing -- guard() checked it.
		$u   = get_userdata( $uid );
		if ( ! $u ) {
			self::done( 'b', __( 'That account no longer exists.', 'yalla-lms' ) );
		}
		foreach ( Access::team_roles_of( $u ) as $r ) {
			Access::take_role( $u, $r );
		}
		/* translators: %s: name */
		self::done( 'ok', sprintf( __( '%s is no longer on the team. Their account stays.', 'yalla-lms' ), $u->display_name ) );
	}

	/**
	 * Everyone holding a team role.
	 *
	 * @return \WP_User[]
	 */
	public static function members() {
		$roles = array_keys( Access::roles() );
		if ( ! $roles ) {
			return array();
		}
		return get_users(
			array(
				'role__in' => $roles,
				'orderby'  => 'display_name',
				'number'   => 500,
			)
		);
	}
}
