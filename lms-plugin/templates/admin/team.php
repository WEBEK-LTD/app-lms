<?php
/**
 * Team & Permissions: team members with their roles, and the roles
 * themselves (each built from areas of the academy). Administrators only.
 *
 * @var \YallaLMS\Core\Settings $settings
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Admin\Access;
use YallaLMS\Admin\Team;
use YallaLMS\Admin\Yalla_Admin;

defined( 'ABSPATH' ) || exit;

// phpcs:disable WordPress.Security.NonceVerification -- read-only screen state.
$team_tab = isset( $_GET['tab'] ) && 'roles' === $_GET['tab'] ? 'roles' : 'members';
$edit     = isset( $_GET['edit'] ) ? sanitize_key( $_GET['edit'] ) : '';
$preset   = isset( $_GET['preset'] ) ? sanitize_key( $_GET['preset'] ) : '';
$user_id  = isset( $_GET['user'] ) ? absint( $_GET['user'] ) : 0;
$adding   = ! empty( $_GET['add'] );
// phpcs:enable
$roles   = Access::roles();
$areas   = Access::areas();
$presets = Access::presets();
$members = Team::members();
$counts  = array_fill_keys( array_keys( $roles ), 0 );
foreach ( $members as $m ) {
	foreach ( Access::team_roles_of( $m ) as $r ) {
		if ( isset( $counts[ $r ] ) ) {
			++$counts[ $r ];
		}
	}
}
$initials   = function ( WP_User $u ) {
	$w = preg_split( '/\s+/u', trim( $u->display_name ) );
	return mb_strtoupper( mb_substr( (string) $w[0], 0, 1 ) . ( isset( $w[1] ) ? "\u{200C}" . mb_substr( $w[1], 0, 1 ) : '' ) );
};
$role_tags  = function ( array $names ) use ( $roles ) {
	foreach ( $names as $r ) {
		if ( isset( $roles[ $r ] ) ) {
			echo '<span class="yl-tag brand">' . esc_html( $roles[ $r ]['name'] ) . '</span> ';
		}
	}
};
$role_boxes = function ( array $checked, $idp ) use ( $roles, $areas ) {
	echo '<div class="yl-team-pick">';
	foreach ( $roles as $r => $def ) {
		$labels = array();
		foreach ( (array) $def['areas'] as $a ) {
			if ( isset( $areas[ $a ] ) ) {
				$labels[] = $areas[ $a ]['label'];
			}
		}
		echo '<label class="yl-team-opt" for="' . esc_attr( $idp . $r ) . '"><input type="checkbox" id="' . esc_attr( $idp . $r ) . '" name="roles[]" value="' . esc_attr( $r ) . '"' . checked( in_array( $r, $checked, true ), true, false ) . '><span><b>' . esc_html( $def['name'] ) . '</b><small>' . esc_html( implode( ' · ', $labels ) ) . '</small></span></label>';
	}
	echo '</div>';
};
?>
<div class="yl-hd">
<div><div class="yl-mut" style="font-size:14px"><?php echo esc_html( sprintf( /* translators: %s: number */ _n( '%s team member', '%s team members', count( $members ), 'yalla-lms' ), number_format( count( $members ) ) ) ); ?></div><h1 class="yl-h1"><?php esc_html_e( 'Team & Permissions', 'yalla-lms' ); ?></h1></div>
<div style="display:flex;gap:8px;flex-wrap:wrap">
	<a class="yl-btn" href="
	<?php
	echo esc_url(
		Yalla_Admin::url(
			'team',
			array(
				'tab'  => 'roles',
				'edit' => 'new',
			)
		)
	);
	?>
	"><?php UI::e_icon( 'plus', 15 ); ?><?php esc_html_e( 'New role', 'yalla-lms' ); ?></a>
	<?php if ( $roles ) : ?>
	<a class="yl-btn pri" href="<?php echo esc_url( Yalla_Admin::url( 'team', array( 'add' => 1 ) ) ); ?>"><?php UI::e_icon( 'user-plus', 16 ); ?><?php esc_html_e( 'Add team member', 'yalla-lms' ); ?></a>
	<?php endif; ?>
</div>
</div>

<div class="yl-alert"><?php UI::e_icon( 'info', 17 ); ?><div><?php esc_html_e( 'Give people only what their work needs. A role can cover one thing (sending emails, say) or many; someone with several roles can do everything those roles allow together. Settings, the licence, withdrawals and this screen stay with administrators.', 'yalla-lms' ); ?></div></div>

<?php
/* ---------------------------------------------------------- one member */
$u = $user_id ? get_userdata( $user_id ) : false;
if ( $u && 'members' === $team_tab && ! $adding ) :
	$mine = Access::team_roles_of( $u );
	$can  = array();
	foreach ( array_keys( $areas ) as $a ) {
		if ( Access::can( $a, $u ) ) {
			$can[] = $a;
		}
	}
	?>
<div class="yl-grid2 yl-student">
<div class="yl-tile yl-card">
	<a class="yl-mut" style="font-size:14px" href="<?php echo esc_url( Yalla_Admin::url( 'team' ) ); ?>">← <?php esc_html_e( 'Team', 'yalla-lms' ); ?></a>
	<div class="yl-person" style="margin-top:12px">
	<span class="yl-av lg"><?php echo esc_html( $initials( $u ) ); ?></span>
	<div class="t"><b><?php echo esc_html( $u->display_name ); ?></b><span><?php echo esc_html( $u->user_email ); ?></span></div>
	</div>
	<?php if ( user_can( $u, 'manage_options' ) ) : ?>
	<div class="yl-alert" style="margin-top:16px"><?php UI::e_icon( 'shield-check', 17 ); ?><div><?php esc_html_e( 'This is an administrator: they can already do everything.', 'yalla-lms' ); ?></div></div>
	<?php else : ?>
	<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" style="margin-top:18px">
		<input type="hidden" name="action" value="yalla_team_member_roles"><input type="hidden" name="user" value="<?php echo (int) $u->ID; ?>"><?php wp_nonce_field( 'yalla_team_member_roles' ); ?>
		<div class="yl-h2"><?php esc_html_e( 'Roles', 'yalla-lms' ); ?></div>
		<?php $role_boxes( $mine, 'yl-mr-' ); ?>
		<div class="yl-lsave" style="justify-content:space-between">
			<button class="yl-btn pri" type="submit"><?php esc_html_e( 'Save roles', 'yalla-lms' ); ?></button>
		</div>
	</form>
		<?php if ( $mine ) : ?>
	<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" style="margin-top:12px">
		<input type="hidden" name="action" value="yalla_team_member_remove"><input type="hidden" name="user" value="<?php echo (int) $u->ID; ?>"><?php wp_nonce_field( 'yalla_team_member_remove' ); ?>
		<button class="yl-btn danger" type="submit" data-yl-confirm="<?php esc_attr_e( 'Remove this person from the team? Their account stays, without the team permissions.', 'yalla-lms' ); ?>"><?php UI::e_icon( 'trash-2', 15 ); ?><?php esc_html_e( 'Remove from team', 'yalla-lms' ); ?></button>
	</form>
	<?php endif; ?>
	<?php endif; ?>
</div>
<div class="yl-tile yl-card">
	<div class="yl-h2"><?php esc_html_e( 'What they can do', 'yalla-lms' ); ?></div>
	<?php if ( ! $can ) : ?>
	<div class="yl-empty"><b><?php esc_html_e( 'Nothing yet', 'yalla-lms' ); ?></b><?php esc_html_e( 'Give them a role to open parts of Yalla Admin.', 'yalla-lms' ); ?></div>
	<?php else : ?>
		<?php foreach ( $can as $a ) : ?>
	<div class="yl-li"><span class="yl-tag"><?php UI::e_icon( $areas[ $a ]['icon'], 13 ); ?></span><div class="t"><b><?php echo esc_html( $areas[ $a ]['label'] ); ?></b><span><?php echo esc_html( $areas[ $a ]['desc'] ); ?></span></div></div>
		<?php endforeach; ?>
	<?php endif; ?>
</div>
</div>
	<?php
	return;
endif;

/* ---------------------------------------------------------- add member */
if ( $adding && $roles ) :
	?>
<form class="yl-tile yl-card yl-ins-add" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
	<input type="hidden" name="action" value="yalla_team_member_add"><?php wp_nonce_field( 'yalla_team_member_add' ); ?>
	<div class="yl-h2"><?php esc_html_e( 'Add a team member', 'yalla-lms' ); ?><a href="<?php echo esc_url( Yalla_Admin::url( 'team' ) ); ?>"><?php esc_html_e( 'Cancel', 'yalla-lms' ); ?></a></div>
	<p class="yl-mut" style="margin:-6px 0 16px;font-size:14px"><?php esc_html_e( 'If the email already has an account, that person gets the roles and keeps their other roles. Otherwise a new account is made.', 'yalla-lms' ); ?></p>
	<div class="yl-lrow">
	<div class="yl-lf"><label class="yl-lab2" for="yl-team-email"><?php esc_html_e( 'Email', 'yalla-lms' ); ?></label><input class="yl-field" id="yl-team-email" type="email" name="email" required autocomplete="off"></div>
	<div class="yl-lf"><label class="yl-lab2" for="yl-team-name"><?php esc_html_e( 'Full name', 'yalla-lms' ); ?> <span class="yl-mut" style="font-weight:500"><?php esc_html_e( 'for new accounts', 'yalla-lms' ); ?></span></label><input class="yl-field" id="yl-team-name" name="name" autocomplete="off"></div>
	</div>
	<div class="yl-lab2" style="margin-top:8px"><?php esc_html_e( 'Roles', 'yalla-lms' ); ?></div>
	<?php $role_boxes( array(), 'yl-ar-' ); ?>
	<label class="yl-check2"><input type="checkbox" name="notify" value="1" checked><span><?php esc_html_e( 'Email new accounts a link to set their password', 'yalla-lms' ); ?></span></label>
	<div class="yl-lsave"><button class="yl-btn pri" type="submit"><?php esc_html_e( 'Add to team', 'yalla-lms' ); ?></button></div>
</form>
	<?php
endif;

/* ---------------------------------------------------------- role form */
if ( 'roles' === $team_tab && '' !== $edit ) :
	$is_new = 'new' === $edit || ! isset( $roles[ $edit ] );
	$def    = $is_new ? ( isset( $presets[ $preset ] ) ? $presets[ $preset ] : array(
		'name'  => '',
		'areas' => array(),
	) ) : $roles[ $edit ];
	?>
<form class="yl-tile yl-card" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
	<input type="hidden" name="action" value="yalla_team_role_save"><input type="hidden" name="role" value="<?php echo esc_attr( $is_new ? '' : $edit ); ?>"><?php wp_nonce_field( 'yalla_team_role_save' ); ?>
	<div class="yl-h2"><?php echo $is_new ? esc_html__( 'New role', 'yalla-lms' ) : esc_html__( 'Edit role', 'yalla-lms' ); ?><a href="<?php echo esc_url( Yalla_Admin::url( 'team', array( 'tab' => 'roles' ) ) ); ?>"><?php esc_html_e( 'Cancel', 'yalla-lms' ); ?></a></div>
	<?php if ( $is_new ) : ?>
	<div class="yl-team-presets">
		<span class="yl-mut"><?php esc_html_e( 'Start from:', 'yalla-lms' ); ?></span>
		<?php foreach ( $presets as $k => $p ) : ?>
		<a class="yl-btn sm <?php echo $preset === $k ? 'pri' : 'ghost'; ?>" href="
			<?php
			echo esc_url(
				Yalla_Admin::url(
					'team',
					array(
						'tab'    => 'roles',
						'edit'   => 'new',
						'preset' => $k,
					)
				)
			);
			?>
							"><?php echo esc_html( $p['name'] ); ?></a>
		<?php endforeach; ?>
	</div>
	<?php endif; ?>
	<div class="yl-lf" style="max-width:420px"><label class="yl-lab2" for="yl-role-name"><?php esc_html_e( 'Role name', 'yalla-lms' ); ?></label><input class="yl-field" id="yl-role-name" name="name" required maxlength="60" value="<?php echo esc_attr( $def['name'] ); ?>" placeholder="<?php esc_attr_e( 'Course manager', 'yalla-lms' ); ?>"></div>
	<div class="yl-lab2" style="margin-top:14px"><?php esc_html_e( 'What this role can do', 'yalla-lms' ); ?></div>
	<div class="yl-team-areas">
	<?php foreach ( $areas as $a => $info ) : ?>
		<label class="yl-team-opt" for="yl-area-<?php echo esc_attr( $a ); ?>"><input type="checkbox" id="yl-area-<?php echo esc_attr( $a ); ?>" name="areas[]" value="<?php echo esc_attr( $a ); ?>" <?php checked( in_array( $a, (array) $def['areas'], true ) ); ?>><span class="ic"><?php UI::e_icon( $info['icon'], 16 ); ?></span><span><b><?php echo esc_html( $info['label'] ); ?></b><small><?php echo esc_html( $info['desc'] ); ?></small></span></label>
	<?php endforeach; ?>
	</div>
	<div class="yl-lsave"><button class="yl-btn pri" type="submit"><?php echo $is_new ? esc_html__( 'Add role', 'yalla-lms' ) : esc_html__( 'Save role', 'yalla-lms' ); ?></button></div>
</form>
	<?php
endif;
?>

<div class="yl-tabsbar">
<nav class="yl-ptabs" aria-label="<?php esc_attr_e( 'Team', 'yalla-lms' ); ?>">
	<a class="<?php echo 'members' === $team_tab ? 'on' : ''; ?>" href="<?php echo esc_url( Yalla_Admin::url( 'team' ) ); ?>"><?php esc_html_e( 'Members', 'yalla-lms' ); ?> <span><?php echo esc_html( (string) count( $members ) ); ?></span></a>
	<a class="<?php echo 'roles' === $team_tab ? 'on' : ''; ?>" href="<?php echo esc_url( Yalla_Admin::url( 'team', array( 'tab' => 'roles' ) ) ); ?>"><?php esc_html_e( 'Roles', 'yalla-lms' ); ?> <span><?php echo esc_html( (string) count( $roles ) ); ?></span></a>
</nav>
</div>

<div class="yl-tile yl-card">
<?php if ( 'roles' === $team_tab ) : ?>
	<?php if ( ! $roles ) : ?>
	<div class="yl-empty yl-empty-lg"><span class="yl-empty-ic"><?php UI::e_icon( 'shield-check', 24 ); ?></span><b><?php esc_html_e( 'No roles yet', 'yalla-lms' ); ?></b><?php esc_html_e( 'Make a role for each kind of work: managing courses, sending emails, editing the theme. Start from a ready-made one and change it.', 'yalla-lms' ); ?><a class="yl-btn pri" style="margin-top:14px" href="
		<?php
		echo esc_url(
			Yalla_Admin::url(
				'team',
				array(
					'tab'  => 'roles',
					'edit' => 'new',
				)
			)
		);
		?>
																"><?php esc_html_e( 'New role', 'yalla-lms' ); ?></a></div>
	<?php else : ?>
<div class="yl-tbl-wrap">
<table class="yl-tbl yl-tbl-min">
	<thead><tr><th><?php esc_html_e( 'Role', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Can do', 'yalla-lms' ); ?></th><th class="r"><?php esc_html_e( 'Members', 'yalla-lms' ); ?></th><th></th></tr></thead>
	<tbody>
		<?php foreach ( $roles as $r => $def ) : ?>
	<tr>
	<td><b><?php echo esc_html( $def['name'] ); ?></b></td>
	<td><div class="yl-team-chips">
			<?php foreach ( (array) $def['areas'] as $a ) : ?>
				<?php if ( isset( $areas[ $a ] ) ) : ?>
		<span class="yl-tag"><?php UI::e_icon( $areas[ $a ]['icon'], 12 ); ?><?php echo esc_html( $areas[ $a ]['label'] ); ?></span>
				<?php endif; ?>
			<?php endforeach; ?>
	</div></td>
	<td class="num r"><?php echo esc_html( (string) $counts[ $r ] ); ?></td>
	<td class="yl-actions"><div class="yl-row-acts">
		<a class="yl-btn ghost" href="
			<?php
			echo esc_url(
				Yalla_Admin::url(
					'team',
					array(
						'tab'  => 'roles',
						'edit' => $r,
					)
				)
			);
			?>
										"><?php esc_html_e( 'Edit', 'yalla-lms' ); ?></a>
		<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
			<input type="hidden" name="action" value="yalla_team_role_delete"><input type="hidden" name="role" value="<?php echo esc_attr( $r ); ?>"><?php wp_nonce_field( 'yalla_team_role_delete' ); ?>
			<button class="yl-btn ghost" type="submit" aria-label="<?php esc_attr_e( 'Delete role', 'yalla-lms' ); ?>" data-yl-confirm="<?php echo esc_attr( $counts[ $r ] ? sprintf( /* translators: %d: people */ _n( 'Delete this role? %d person loses its permissions.', 'Delete this role? %d people lose its permissions.', $counts[ $r ], 'yalla-lms' ), $counts[ $r ] ) : __( 'Delete this role?', 'yalla-lms' ) ); ?>"><?php UI::e_icon( 'trash-2', 15 ); ?></button>
		</form>
	</div></td>
	</tr>
		<?php endforeach; ?>
	</tbody>
</table>
</div>
	<?php endif; ?>
<?php elseif ( ! $members ) : ?>
	<div class="yl-empty yl-empty-lg"><span class="yl-empty-ic"><?php UI::e_icon( 'users', 24 ); ?></span><b><?php esc_html_e( 'No team members yet', 'yalla-lms' ); ?></b><?php echo $roles ? esc_html__( 'Add people and choose what each one can do.', 'yalla-lms' ) : esc_html__( 'Make a role first, then add people to it.', 'yalla-lms' ); ?></div>
<?php else : ?>
<div class="yl-tbl-wrap">
<table class="yl-tbl yl-tbl-min">
	<thead><tr><th><?php esc_html_e( 'Member', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Roles', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Joined', 'yalla-lms' ); ?></th><th></th></tr></thead>
	<tbody>
	<?php foreach ( $members as $m ) : ?>
	<tr>
	<td><a class="yl-person sm" href="<?php echo esc_url( Yalla_Admin::url( 'team', array( 'user' => $m->ID ) ) ); ?>"><span class="yl-av"><?php echo esc_html( $initials( $m ) ); ?></span><span class="t"><b><?php echo esc_html( $m->display_name ); ?></b><span><?php echo esc_html( $m->user_email ); ?></span></span></a></td>
	<td><div class="yl-team-chips"><?php $role_tags( Access::team_roles_of( $m ) ); ?></div></td>
	<td><?php echo esc_html( wp_date( 'j M Y', strtotime( $m->user_registered . ' UTC' ) ) ); ?></td>
	<td class="yl-actions"><a class="yl-btn ghost" href="<?php echo esc_url( Yalla_Admin::url( 'team', array( 'user' => $m->ID ) ) ); ?>"><?php esc_html_e( 'Manage', 'yalla-lms' ); ?></a></td>
	</tr>
	<?php endforeach; ?>
	</tbody>
</table>
</div>
<?php endif; ?>
</div>
