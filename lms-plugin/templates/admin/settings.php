<?php
/**
 * Settings: every tab and field comes from includes/settings/schema.json.
 *
 * @var \YallaLMS\Core\Settings          $settings
 * @var \YallaLMS\License\License_Client $license
 * @var string                           $state
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Core\Settings;
use YallaLMS\Admin\Yalla_Admin;
use YallaLMS\Admin\Dashboard_Data;

defined( 'ABSPATH' ) || exit;

$schema = $settings->display_schema();
$tab_id = isset( $_GET['tab'] ) ? sanitize_key( $_GET['tab'] ) : 'general'; // phpcs:ignore WordPress.Security.NonceVerification
$tab    = null;
foreach ( $schema as $t ) {
	if ( $t['id'] === $tab_id ) {
		$tab = $t;
	}
}
if ( ! $tab ) {
	$tab    = $schema[0];
	$tab_id = $tab['id'];
}
$readonly = ! yalla_lms()->gate()->can_write();
$v        = function ( $k ) use ( $settings ) {
	return $settings->get( $k );
};
$name     = function ( $k ) {
	return 's[' . $k . ']';
};

/**
 * Live status text for status-type fields that the plugin knows about.
 */
$live = function ( array $f ) use ( $license, $settings ) {
	switch ( $f['key'] ) {
		case 'license.status':
			$s     = $license->status();
			$label = array(
				'active'    => __( 'Active', 'yalla-lms' ),
				'grace'     => __( 'Active — can’t reach Yallapp, retrying', 'yalla-lms' ),
				'expired'   => __( 'Plan ended', 'yalla-lms' ),
				'suspended' => __( 'Account paused', 'yalla-lms' ),
			);
			$st    = $license->state();
			$plan  = $s['plan'] ? ucfirst( $s['plan'] ) . ' · ' : '';
			if ( isset( $s['source'] ) && 'addon' === $s['source'] ) {
				$plan .= __( 'Add-on', 'yalla-lms' ) . ' · ';
			} elseif ( isset( $s['source'] ) && 'plan' === $s['source'] ) {
				$plan .= __( 'Included in plan', 'yalla-lms' ) . ' · ';
			}
			$when = $s['checked_at'] ? human_time_diff( (int) $s['checked_at'] ) : '—';
			/* translators: 1: state 2: plan 3: host 4: time ago */
			return array( 'active' === $st ? 'ok' : 'w', sprintf( __( '%1$s · %2$s%3$s · checked %4$s ago', 'yalla-lms' ), isset( $label[ $st ] ) ? $label[ $st ] : $st, $plan, wp_parse_url( home_url(), PHP_URL_HOST ), $when ), 'yalla_check', __( 'Check now', 'yalla-lms' ) );
		case 'license.move_to_another_site':
			return array( 'w', $f['text'], 'yalla_deactivate', __( 'Deactivate', 'yalla-lms' ) );
		case 'login.connection':
			if ( '' === (string) $settings->get( 'login.waabek_api_key' ) ) {
				return array( 'w', __( 'Not connected. Paste your Waabek API key above, save, then send a test code.', 'yalla-lms' ), '', '' );
			}
			$c = Dashboard_Data::codes_today();
			/* translators: %d codes */
			return array( 'ok', sprintf( __( 'Key saved. %d codes sent in the last 24 hours.', 'yalla-lms' ), $c['sent'] ), '', '' );
		case 'login.failure_log':
			$c = Dashboard_Data::codes_today();
			/* translators: %d failures */
			return array( $c['failed'] ? 'w' : 'ok', sprintf( __( '%d failures in the last 24 hours, each with the provider’s answer and a plain-English explanation. Codes and keys are never logged.', 'yalla-lms' ), $c['failed'] ), '', '' );
		case 'yallapp.yallapp':
			$on = class_exists( '\Yallapp\Plugin' );
			return array( $on ? 'ok' : 'w', $on ? __( 'Yallapp plugin found. The Yalla LMS integration API 1.0 is available to it.', 'yalla-lms' ) : __( 'The Yallapp plugin is not installed on this site yet. Install it from your Yallapp dashboard to build your apps.', 'yalla-lms' ), '', '' );
	}
	return array( isset( $f['kind'] ) ? $f['kind'] : 'ok', isset( $f['text'] ) ? (string) $f['text'] : '', '', '' );
};
?>
<div class="yl-hd"><div><div class="yl-mut" style="font-size:14px"><?php esc_html_e( 'Settings', 'yalla-lms' ); ?></div><h1 class="yl-h1"><?php echo esc_html( $tab['title'] ); ?></h1></div></div>
<div class="yl-set">
<nav class="yl-tile yl-tabs" aria-label="<?php esc_attr_e( 'Settings tabs', 'yalla-lms' ); ?>">
	<?php
	$g = '';
	foreach ( $schema as $t ) :
		if ( $t['group'] !== $g ) :
			$g = $t['group'];
			?>
		<h6><?php echo esc_html( $g ); ?></h6>
		<?php endif; ?>
	<a class="<?php echo esc_attr( ( $t['id'] === $tab_id ? 'on ' : '' ) . ( $t['sub'] ? 'sub' : '' ) ); ?>" href="<?php echo esc_url( Yalla_Admin::url( 'settings', array( 'tab' => $t['id'] ) ) ); ?>">
		<?php
		if ( ! $t['sub'] ) {
			UI::e_icon( $t['icon'], 17 ); }
		?>
		<?php echo esc_html( $t['title'] ); ?></a>
	<?php endforeach; ?>
</nav>
<form class="yl-tile yl-form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" data-yl-settings>
	<input type="hidden" name="action" value="yalla_save_settings">
	<input type="hidden" name="tab" value="<?php echo esc_attr( $tab_id ); ?>">
	<?php wp_nonce_field( 'yalla_save_settings' ); ?>
	<div class="th"><p><?php echo esc_html( $tab['en'] ); ?></p></div>
	<?php if ( 'general' === $tab_id && current_user_can( 'manage_options' ) ) : ?>
	<div class="yl-sec"><h2 class="yl-h2"><?php esc_html_e( 'Demo content', 'yalla-lms' ); ?></h2></div>
	<div class="yl-f" data-k="<?php esc_attr_e( 'Demo content import remove sample courses', 'yalla-lms' ); ?>">
		<div class="lb"><b><?php echo \YallaLMS\Demo\Demo::exists() ? esc_html__( 'Demo content is on this site', 'yalla-lms' ) : esc_html__( 'Import demo content', 'yalla-lms' ); ?></b><span><?php esc_html_e( 'Sample courses, exams, instructors and pages to try the site with. Remove them in one click before you go live.', 'yalla-lms' ); ?></span></div>
		<a class="yl-btn" href="<?php echo esc_url( Yalla_Admin::url( 'demo' ) ); ?>"><?php UI::e_icon( \YallaLMS\Demo\Demo::exists() ? 'trash-2' : 'import', 16 ); ?><?php echo \YallaLMS\Demo\Demo::exists() ? esc_html__( 'Review or remove', 'yalla-lms' ) : esc_html__( 'Import or review', 'yalla-lms' ); ?></a>
	</div>
	<?php endif; ?>
	<fieldset style="border:0;padding:0;margin:0" <?php disabled( $readonly ); ?>>
	<?php foreach ( $tab['sections'] as $sec ) : ?>
	<div class="yl-sec"><h2 class="yl-h2"><?php echo esc_html( $sec['title'] ); ?></h2>
		<?php
		if ( $sec['desc'] ) :
			?>
		<div class="sd"><?php echo esc_html( $sec['desc'] ); ?></div><?php endif; ?></div>
		<?php
		foreach ( $sec['fields'] as $f ) :
			$type  = $f['type'];
			$label = '<div class="lb"><b>' . esc_html( $f['label'] ) . '</b>' . ( $f['desc'] && 'note' !== $type ? '<span>' . esc_html( $f['desc'] ) . '</span>' : '' ) . '</div>';
			$id    = isset( $f['key'] ) ? 'yl-' . str_replace( '.', '-', $f['key'] ) : '';
			switch ( $type ) {
				case 'toggle':
					echo '<div class="yl-f" data-k="' . esc_attr( $f['label'] . ' ' . $f['desc'] ) . '">' . $label . '<input type="hidden" name="' . esc_attr( $name( $f['key'] ) ) . '" value="0"><input class="yl-tg" type="checkbox" role="switch" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name( $f['key'] ) ) . '" value="1" ' . checked( (bool) $v( $f['key'] ), true, false ) . ' aria-label="' . esc_attr( $f['label'] ) . '"></div>'; // phpcs:ignore WordPress.Security.EscapeOutput
					break;
				case 'select':
					echo '<div class="yl-f" data-k="' . esc_attr( $f['label'] . ' ' . $f['desc'] ) . '">' . $label . '<select class="yl-field" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name( $f['key'] ) ) . '" aria-label="' . esc_attr( $f['label'] ) . '">'; // phpcs:ignore WordPress.Security.EscapeOutput
					foreach ( $f['options'] as $i => $o ) {
						echo '<option value="' . esc_attr( $o ) . '" ' . selected( $v( $f['key'] ), $o, false ) . '>' . esc_html( $f['option_labels'][ $i ] ) . '</option>';
					}
					echo '</select></div>';
					break;
				case 'seg':
				case 'cards':
					echo '<div class="yl-f" data-k="' . esc_attr( $f['label'] . ' ' . $f['desc'] ) . '">' . $label . '<div class="yl-seg" role="radiogroup" aria-label="' . esc_attr( $f['label'] ) . '">'; // phpcs:ignore WordPress.Security.EscapeOutput
					foreach ( $f['options'] as $i => $o ) {
						echo '<label><input type="radio" name="' . esc_attr( $name( $f['key'] ) ) . '" value="' . esc_attr( $o ) . '" ' . checked( $v( $f['key'] ), $o, false ) . '><span>' . esc_html( $f['option_labels'][ $i ] ) . '</span></label>';
					}
					echo '</div></div>';
					break;
				case 'checks':
					echo '<div class="yl-f" data-k="' . esc_attr( $f['label'] . ' ' . $f['desc'] ) . '">' . $label . '<div class="yl-chips">'; // phpcs:ignore WordPress.Security.EscapeOutput
					foreach ( $f['options'] as $i => $o ) {
						echo '<label><input type="checkbox" name="' . esc_attr( $name( $f['key'] ) ) . '[]" value="' . esc_attr( $o ) . '" ' . checked( in_array( $o, (array) $v( $f['key'] ), true ), true, false ) . '>' . esc_html( $f['option_labels'][ $i ] ) . '</label>';
					}
					echo '</div></div>';
					break;
				case 'number':
					echo '<div class="yl-f" data-k="' . esc_attr( $f['label'] . ' ' . $f['desc'] ) . '">' . $label . '<div class="yl-unit"><input class="yl-field" type="number" step="any" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name( $f['key'] ) ) . '" value="' . esc_attr( $v( $f['key'] ) ) . '" aria-label="' . esc_attr( $f['label'] ) . '">' . ( ! empty( $f['unit'] ) ? '<span>' . esc_html( $f['unit'] ) . '</span>' : '' ) . '</div></div>'; // phpcs:ignore WordPress.Security.EscapeOutput
					break;
				case 'text':
					echo '<div class="yl-f" data-k="' . esc_attr( $f['label'] . ' ' . $f['desc'] ) . '">' . $label . '<input class="yl-field' . ( ! empty( $f['mono'] ) ? ' mono' : '' ) . '" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name( $f['key'] ) ) . '" value="' . esc_attr( $v( $f['key'] ) ) . '" aria-label="' . esc_attr( $f['label'] ) . '"></div>'; // phpcs:ignore WordPress.Security.EscapeOutput
					break;
				case 'secret':
					$val = 'license.activation_code' === $f['key'] ? $license->key() : (string) $v( $f['key'] );
					$ro  = 'license.activation_code' === $f['key'] ? ' readonly' : '';
					echo '<div class="yl-f" data-k="' . esc_attr( $f['label'] . ' ' . $f['desc'] ) . '">' . $label . '<input class="yl-field mono" autocomplete="off" id="' . esc_attr( $id ) . '"' . ( $ro ? '' : ' name="' . esc_attr( $name( $f['key'] ) ) . '"' ) . ' value="' . esc_attr( Settings::mask( $val ) ) . '" placeholder="' . esc_attr__( 'Paste key', 'yalla-lms' ) . '" aria-label="' . esc_attr( $f['label'] ) . '"' . $ro . '></div>'; // phpcs:ignore WordPress.Security.EscapeOutput
					break;
				case 'textarea':
					echo '<div class="yl-f" data-k="' . esc_attr( $f['label'] . ' ' . $f['desc'] ) . '">' . $label . '<textarea class="yl-field" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name( $f['key'] ) ) . '" aria-label="' . esc_attr( $f['label'] ) . '">' . esc_textarea( $v( $f['key'] ) ) . '</textarea></div>'; // phpcs:ignore WordPress.Security.EscapeOutput
					break;
				case 'color':
					echo '<div class="yl-f" data-k="' . esc_attr( $f['label'] . ' ' . $f['desc'] ) . '">' . $label . '<div class="yl-unit"><input type="color" value="' . esc_attr( $v( $f['key'] ) ) . '" data-yl-color="' . esc_attr( $id ) . '" aria-label="' . esc_attr( $f['label'] ) . '" style="width:44px;height:40px;border:0;background:none;padding:0"><input class="yl-field mono" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name( $f['key'] ) ) . '" value="' . esc_attr( $v( $f['key'] ) ) . '"></div></div>'; // phpcs:ignore WordPress.Security.EscapeOutput
					break;
				case 'pair':
					echo '<div class="yl-f" data-k="' . esc_attr( $f['label'] ) . '">' . $label . '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">'; // phpcs:ignore WordPress.Security.EscapeOutput
					foreach ( array( 'a', 'b' ) as $side ) {
						echo '<label style="font-size:12.5px;display:grid;gap:4px" class="yl-mut">' . esc_html( $f[ $side ]['label'] ) . '<input class="yl-field" name="' . esc_attr( $name( $f[ $side ]['key'] ) ) . '" value="' . esc_attr( $v( $f[ $side ]['key'] ) ) . '"></label>';
					}
					echo '</div></div>';
					break;
				case 'grid':
					echo '<div class="yl-f wide" data-k="' . esc_attr( $f['label'] . ' ' . implode( ' ', wp_list_pluck( $f['items'], 'label' ) ) ) . '">' . $label . '<div class="yl-grid-tg">'; // phpcs:ignore WordPress.Security.EscapeOutput
					foreach ( $f['items'] as $it ) {
						echo '<label><span>' . esc_html( $it['label'] ) . '</span><input type="hidden" name="' . esc_attr( $name( $it['key'] ) ) . '" value="0"><input class="yl-tg" type="checkbox" role="switch" name="' . esc_attr( $name( $it['key'] ) ) . '" value="1" ' . checked( (bool) $v( $it['key'] ), true, false ) . '></label>';
					}
					echo '</div></div>';
					break;
				case 'gateways':
					echo '<div class="yl-f wide" data-k="' . esc_attr( implode( ' ', wp_list_pluck( $f['items'], 'name' ) ) ) . '"><div class="yl-gws">';
					foreach ( $f['items'] as $gw ) {
						echo '<div class="yl-gw"><div class="hd"><b>' . esc_html( $gw['name'] ) . '</b><input type="hidden" name="' . esc_attr( $name( $gw['key'] . '.enabled' ) ) . '" value="0"><input class="yl-tg" type="checkbox" role="switch" name="' . esc_attr( $name( $gw['key'] . '.enabled' ) ) . '" value="1" ' . checked( (bool) $v( $gw['key'] . '.enabled' ), true, false ) . ' aria-label="' . esc_attr( $gw['name'] ) . '"></div><div class="yl-mut" style="font-size:13px">' . esc_html( $gw['desc'] ) . '</div>';
						foreach ( $gw['fields'] as $gf ) {
							echo '<label>' . esc_html( $gf['label'] ) . '<input class="yl-field mono" autocomplete="off" name="' . esc_attr( $name( $gf['key'] ) ) . '" value="' . esc_attr( Settings::mask( $v( $gf['key'] ) ) ) . '"></label>';
						}
						echo '</div>';
					}
					echo '</div></div>';
					break;
				case 'status':
					list( $kind, $text, $action, $btn ) = $live( $f );
					echo '<div class="yl-f wide" data-k="' . esc_attr( $f['label'] ) . '">' . $label . '<div class="yl-alert ' . esc_attr( 'ok' === $kind ? 'ok' : 'w' ) . '" style="margin:0;align-items:center">' . UI::icon( 'ok' === $kind ? 'circle-check' : 'triangle-alert', 18 ) . '<span style="flex:1">' . esc_html( $text ) . '</span>'; // phpcs:ignore WordPress.Security.EscapeOutput
					if ( $action && current_user_can( 'manage_options' ) ) {
						echo '<button class="yl-btn" type="submit" form="yl-act-' . esc_attr( $action ) . '"' . ( 'yalla_deactivate' === $action ? ' data-yl-confirm="' . esc_attr__( 'Release the code from this site? Yalla LMS stops working here until it is activated again.', 'yalla-lms' ) . '"' : '' ) . '>' . esc_html( $btn ) . '</button>';
					}
					if ( 'login.connection' === $f['key'] && '' !== (string) $v( 'login.waabek_api_key' ) ) {
						echo '<button class="yl-btn" type="button" data-yl-test-otp>' . esc_html__( 'Send test code', 'yalla-lms' ) . '</button>';
					}
					echo '</div></div>';
					break;
				case 'note':
					echo '<div class="yl-f wide">' . $label . '<div class="yl-alert" style="margin:0">' . UI::icon( 'info', 17 ) . '<span>' . esc_html( $f['desc'] ) . '</span></div></div>'; // phpcs:ignore WordPress.Security.EscapeOutput
					break;
				case 'table':
					echo '<div class="yl-f wide" data-k="' . esc_attr( $f['label'] ) . '">' . $label . '<div style="overflow-x:auto;border:1px solid var(--line);border-radius:12px"><table style="width:100%;border-collapse:collapse;font-size:13.5px"><thead><tr>'; // phpcs:ignore WordPress.Security.EscapeOutput
					foreach ( $f['cols'] as $c ) {
						echo '<th style="text-align:start;padding:10px 12px;color:var(--mut);font-weight:500">' . esc_html( $c ) . '</th>';
					}
					echo '</tr></thead><tbody>';
					foreach ( $f['rows'] as $r ) {
						echo '<tr>';
						foreach ( $r as $c ) {
							echo '<td style="padding:10px 12px;border-top:1px solid var(--line-2)">' . esc_html( $c ) . '</td>';
						}
						echo '</tr>';
					}
					echo '</tbody></table></div><span class="yl-faint" style="font-size:12.5px">' . esc_html__( 'Editing this list arrives with the next update.', 'yalla-lms' ) . '</span></div>';
					break;
				case 'order':
					echo '<div class="yl-f wide">' . $label . '<div style="display:grid;gap:6px">'; // phpcs:ignore WordPress.Security.EscapeOutput
					foreach ( $f['rows'] as $r ) {
						echo '<div class="yl-alert" style="margin:0">' . esc_html( $r ) . '</div>';
					}
					echo '</div></div>';
					break;
				case 'uploads':
					echo '<div class="yl-f" data-k="' . esc_attr( $f['label'] ) . '">' . $label . '<span class="yl-faint" style="font-size:13px">' . esc_html__( 'Uploads arrive with the next update.', 'yalla-lms' ) . '</span></div>'; // phpcs:ignore WordPress.Security.EscapeOutput
					break;
			}
	endforeach;
		?>
	<?php endforeach; ?>
	</fieldset>
	<?php if ( ! $readonly ) : ?>
	<div class="yl-savebar"><span class="note"><?php esc_html_e( 'Changes apply to the whole site as soon as you save.', 'yalla-lms' ); ?></span><button class="yl-btn pri" type="submit"><?php esc_html_e( 'Save changes', 'yalla-lms' ); ?></button></div>
	<?php endif; ?>
</form>
</div>
<?php foreach ( array( 'yalla_check', 'yalla_deactivate' ) as $a ) : ?>
<form id="yl-act-<?php echo esc_attr( $a ); ?>" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" hidden><input type="hidden" name="action" value="<?php echo esc_attr( $a ); ?>"><?php wp_nonce_field( $a ); ?></form>
<?php endforeach; ?>
