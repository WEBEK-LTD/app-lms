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
 * Sending Number: the numbers on the Waabek account, read from Waabek. Without
 * a key, or when Waabek can't list them, the Instance ID is typed instead.
 */
$sender = function ( array $f, $label, $id ) use ( $settings, $name ) {
	$saved  = trim( (string) $settings->get( 'login.sending_number', '' ) );
	$saved  = 'Automatic' === $saved ? '' : $saved;
	$client = yalla_lms()->waabek();
	$list   = $client ? $client->instances() : new WP_Error( 'locked', '' );
	$out    = '<div class="yl-f" data-k="' . esc_attr( $f['label'] . ' ' . $f['desc'] . ' Instance ID' ) . '">' . $label . '<div style="display:flex;flex-direction:column;gap:6px;min-width:0">';
	if ( is_array( $list ) && $list ) {
		$out  .= '<select class="yl-field" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name( $f['key'] ) ) . '" aria-label="' . esc_attr( $f['label'] ) . '">';
		$out  .= '<option value="">' . esc_html__( 'Default connected number (automatic)', 'yalla-lms' ) . '</option>';
		$found = false;
		foreach ( $list as $n ) {
			$found = $found || $n['id'] === $saved;
			$bits  = array_filter( array( $n['name'], $n['phone'] ? '+' . ltrim( $n['phone'], '+' ) : '' ) );
			$state = 'connected' === $n['status'] ? __( 'connected', 'yalla-lms' ) : __( 'not connected', 'yalla-lms' );
			$text  = ( $bits ? implode( ' · ', $bits ) : $n['id'] ) . ' (' . $state . ( $n['default'] ? ', ' . __( 'default', 'yalla-lms' ) : '' ) . ')';
			$out  .= '<option value="' . esc_attr( $n['id'] ) . '"' . selected( $saved, $n['id'], false ) . '>' . esc_html( $text ) . '</option>';
		}
		if ( '' !== $saved && ! $found ) {
			/* translators: %s: Waabek instance ID */
			$out .= '<option value="' . esc_attr( $saved ) . '" selected>' . esc_html( sprintf( __( 'Saved number not found in Waabek: %s', 'yalla-lms' ), $saved ) ) . '</option>';
		}
		$out .= '</select>';
		$out .= '<a class="yl-mut" style="font-size:13px" href="' . esc_url( wp_nonce_url( admin_url( 'admin-post.php?action=yalla_waabek_numbers' ), 'yalla_waabek_numbers' ) ) . '">' . esc_html__( 'Refresh the list from Waabek', 'yalla-lms' ) . '</a>';
	} else {
		$why  = is_wp_error( $list ) ? $list->get_error_message() : __( 'There are no WhatsApp numbers on your Waabek account yet.', 'yalla-lms' );
		$out .= '<input class="yl-field mono" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name( $f['key'] ) ) . '" value="' . esc_attr( $saved ) . '" placeholder="' . esc_attr__( 'Instance ID', 'yalla-lms' ) . '" aria-label="' . esc_attr( $f['label'] ) . '" autocomplete="off">';
		$out .= '<span class="yl-mut" style="font-size:13px">' . esc_html( trim( $why . ' ' . __( 'Copy the Instance ID from waabek.com › WhatsApp, or leave it empty to use your default number.', 'yalla-lms' ) ) ) . '</span>';
		if ( $client && $client->is_configured() ) {
			$out .= '<a class="yl-mut" style="font-size:13px" href="' . esc_url( wp_nonce_url( admin_url( 'admin-post.php?action=yalla_waabek_numbers' ), 'yalla_waabek_numbers' ) ) . '">' . esc_html__( 'Try loading the list again', 'yalla-lms' ) . '</a>';
		}
	}
	return $out . '</div></div>';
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
		case 'theme.yalla_theme':
			$theme = wp_get_theme( get_template() );
			if ( 'yalla' === get_template() || 'Yalla' === $theme->get( 'Name' ) ) {
				/* translators: %s: theme version */
				return array( 'ok', sprintf( __( 'The Yalla theme %s is active. Its options are in Appearance › Customize › Yalla theme.', 'yalla-lms' ), $theme->get( 'Version' ) ), '', '' );
			}
			/* translators: %s: name of the active theme */
			return array( 'w', sprintf( __( 'The Yalla theme is not active (the site uses %s). Yalla LMS works with any theme; course pages then use that theme’s header and footer.', 'yalla-lms' ), $theme->get( 'Name' ) ), '', '' );
		case 'account.delete_account_page_link':
			$url = \YallaLMS\Auth\Account::public_url();
			/* translators: %s: page address */
			return array( $url ? 'ok' : 'w', $url ? sprintf( __( 'Give this address to Google Play and Apple: %s', 'yalla-lms' ), $url ) : __( 'The page is off. Turn on Public Delete-account Page and save.', 'yalla-lms' ), '', '' );
		case 'yallapp.yallapp':
			$on = class_exists( '\Yallapp\Plugin' ) || class_exists( '\Yallapp\Lms\Base_Adapter' );
			if ( $on && ! $settings->enabled( 'yallapp.allow_yallapp_to_connect' ) ) {
				return array( 'w', __( 'Yallapp plugin found, but it can’t read Yalla LMS: “Allow Yallapp to Connect” is off.', 'yalla-lms' ), '', '' );
			}
			return array( $on ? 'ok' : 'w', $on ? __( 'Yallapp plugin found. The Yalla LMS integration API 1.0 is available to it.', 'yalla-lms' ) : __( 'The Yallapp plugin is not installed on this site yet. Install it from your Yallapp dashboard to build your apps.', 'yalla-lms' ), '', '' );
	}
	return array( isset( $f['kind'] ) ? $f['kind'] : 'ok', isset( $f['text'] ) ? (string) $f['text'] : '', '', '' );
};
?>
<?php
// Every field on every tab, so the search can point to matches on other tabs.
$yl_index = array();
foreach ( $schema as $t ) {
	foreach ( $t['sections'] as $sec ) {
		foreach ( $sec['fields'] as $f ) {
			$words = array( $f['label'], $f['desc'] );
			if ( 'grid' === $f['type'] ) {
				$words = array_merge( $words, wp_list_pluck( $f['items'], 'label' ) );
			}
			$yl_index[] = array(
				'tab'   => $t['id'],
				'title' => $t['title'],
				'label' => $f['label'],
				'k'     => implode( ' ', array_filter( $words ) ),
				'url'   => Yalla_Admin::url( 'settings', array( 'tab' => $t['id'] ) ),
			);
		}
	}
}
?>
<script type="application/json" id="yl-set-index"><?php echo wp_json_encode( $yl_index, JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_UNICODE ); // phpcs:ignore WordPress.Security.EscapeOutput -- JSON with < and & escaped, read with textContent. ?></script>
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
	<div class="yl-set-found" data-yl-found hidden><b><?php esc_html_e( 'Also found on other tabs', 'yalla-lms' ); ?></b><ul></ul></div>
	<div class="yl-empty" data-yl-nomatch hidden><b><?php esc_html_e( 'No settings match', 'yalla-lms' ); ?></b><?php esc_html_e( 'Try another word, like “watermark” or “WhatsApp”.', 'yalla-lms' ); ?></div>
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
			if ( isset( $f['key'] ) && 'login.sending_number' === $f['key'] ) {
				echo $sender( $f, $label, $id ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside.
				continue;
			}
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
					echo '<div class="yl-f" data-k="' . esc_attr( $f['label'] . ' ' . $f['desc'] ) . '">' . $label . '<div class="yl-unit"><input class="yl-field" type="number" step="any" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name( $f['key'] ) ) . '" value="' . esc_attr( $v( $f['key'] ) ) . '"' . ( isset( $f['min'] ) ? ' min="' . esc_attr( $f['min'] ) . '"' : '' ) . ( isset( $f['max'] ) ? ' max="' . esc_attr( $f['max'] ) . '"' : '' ) . ' aria-label="' . esc_attr( $f['label'] ) . '">' . ( ! empty( $f['unit'] ) ? '<span>' . esc_html( $f['unit'] ) . '</span>' : '' ) . '</div></div>'; // phpcs:ignore WordPress.Security.EscapeOutput
					break;
				case 'page':
					echo '<div class="yl-f" data-k="' . esc_attr( $f['label'] . ' ' . $f['desc'] ) . '">' . $label; // phpcs:ignore WordPress.Security.EscapeOutput
					wp_dropdown_pages(
						array(
							'name'              => esc_attr( $name( $f['key'] ) ),
							'id'                => esc_attr( $id ),
							'class'             => 'yl-field',
							'selected'          => (int) $v( $f['key'] ),
							'show_option_none'  => esc_html__( '— Not set —', 'yalla-lms' ),
							'option_none_value' => '0',
						)
					);
					echo '</div>';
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
					echo '<div class="yl-f" data-k="' . esc_attr( $f['label'] . ' ' . $f['desc'] ) . '">' . $label . '<div class="yl-unit"><input type="color" value="' . esc_attr( $v( $f['key'] ) ) . '" data-yl-color="' . esc_attr( $id ) . '" aria-label="' . esc_attr( $f['label'] ) . '" style="width:44px;height:40px;border:0;background:none;padding:0"><input class="yl-field mono" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name( $f['key'] ) ) . '" value="' . esc_attr( $v( $f['key'] ) ) . '" pattern="#[0-9A-Fa-f]{6}" title="' . esc_attr__( 'A colour like #3DDC97', 'yalla-lms' ) . '" aria-label="' . esc_attr( $f['label'] ) . '"></div></div>'; // phpcs:ignore WordPress.Security.EscapeOutput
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
					// Editable rows: each cell is a text field; rows can be added and removed.
					$rows  = (array) $v( $f['key'] );
					$ncol  = count( $f['cols'] );
					$cell  = function ( $ri, $ci, $val ) use ( $f, $name ) {
						return '<td style="padding:6px 8px;border-top:1px solid var(--line-2)"><input class="yl-field" style="min-width:64px" name="' . esc_attr( $name( $f['key'] ) . '[' . $ri . '][' . $ci . ']' ) . '" value="' . esc_attr( $val ) . '" aria-label="' . esc_attr( $f['cols'][ $ci ] ) . '"></td>';
					};
					$rm    = '<td style="padding:6px 8px;border-top:1px solid var(--line-2);width:1%"><button class="yl-btn ghost yl-icon-btn" type="button" data-yl-row-rm aria-label="' . esc_attr__( 'Remove row', 'yalla-lms' ) . '">' . UI::icon( 'x', 16 ) . '</button></td>';
					$blank = '';
					for ( $ci = 0; $ci < $ncol; $ci++ ) {
						$blank .= $cell( '__i__', $ci, '' );
					}
					echo '<div class="yl-f wide" data-k="' . esc_attr( $f['label'] . ' ' . $f['desc'] ) . '">' . $label . '<div data-yl-rows><input type="hidden" name="' . esc_attr( $name( $f['key'] ) . '[]' ) . '" value=""><div style="overflow-x:auto;border:1px solid var(--line);border-radius:12px"><table style="width:100%;border-collapse:collapse;font-size:13.5px"><thead><tr>'; // phpcs:ignore WordPress.Security.EscapeOutput
					foreach ( $f['cols'] as $c ) {
						echo '<th style="text-align:start;padding:10px 12px;color:var(--mut);font-weight:500">' . esc_html( $c ) . '</th>';
					}
					echo '<th></th></tr></thead><tbody>';
					foreach ( array_values( $rows ) as $ri => $r ) {
						$r = array_values( (array) $r );
						echo '<tr>';
						for ( $ci = 0; $ci < $ncol; $ci++ ) {
							echo $cell( $ri, $ci, isset( $r[ $ci ] ) ? (string) $r[ $ci ] : '' ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped in $cell.
						}
						echo $rm . '</tr>'; // phpcs:ignore WordPress.Security.EscapeOutput -- built above.
					}
					echo '</tbody></table></div><template><tr>' . $blank . $rm . '</tr></template><button class="yl-btn" type="button" data-yl-row-add style="margin-top:8px">' . UI::icon( 'plus', 16 ) . esc_html__( 'Add row', 'yalla-lms' ) . '</button></div></div>'; // phpcs:ignore WordPress.Security.EscapeOutput
					break;
				case 'order':
					echo '<div class="yl-f wide">' . $label . '<div style="display:grid;gap:6px">'; // phpcs:ignore WordPress.Security.EscapeOutput
					foreach ( $f['rows'] as $r ) {
						echo '<div class="yl-alert" style="margin:0">' . esc_html( $r ) . '</div>';
					}
					echo '</div></div>';
					break;
				case 'image':
					// An image from the media library, stored as its attachment id.
					$img = (int) $v( $f['key'] );
					$src = $img ? (string) wp_get_attachment_image_url( $img, 'medium' ) : '';
					echo '<div class="yl-f" data-k="' . esc_attr( $f['label'] . ' ' . $f['desc'] ) . '">' . $label . '<div data-yl-img style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><input type="hidden" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name( $f['key'] ) ) . '" value="' . esc_attr( $img ? $img : '' ) . '"><img data-yl-img-view alt="" src="' . esc_url( $src ) . '"' . ( $src ? '' : ' hidden' ) . ' style="max-height:64px;max-width:200px;border-radius:8px;border:1px solid var(--line);background:#fff;padding:4px"><button class="yl-btn" type="button" data-yl-img-pick data-title="' . esc_attr( $f['label'] ) . '">' . UI::icon( 'image', 16 ) . esc_html__( 'Choose image', 'yalla-lms' ) . '</button><button class="yl-btn ghost" type="button" data-yl-img-rm' . ( $img ? '' : ' hidden' ) . '>' . esc_html__( 'Remove', 'yalla-lms' ) . '</button></div></div>'; // phpcs:ignore WordPress.Security.EscapeOutput
					break;
				case 'uploads':
					echo '<div class="yl-f" data-k="' . esc_attr( $f['label'] ) . '">' . $label . '<span class="yl-faint" style="font-size:13px">' . esc_html__( 'Uploads arrive with the next update.', 'yalla-lms' ) . '</span></div>'; // phpcs:ignore WordPress.Security.EscapeOutput
					break;
			}
	endforeach;
		?>
	<?php endforeach; ?>
	</fieldset>
	<?php if ( ! $readonly && 'license' !== $tab_id ) : // The License tab has nothing to save: its buttons act at once. ?>
	<div class="yl-savebar"><span class="note"><?php esc_html_e( 'Changes apply to the whole site as soon as you save.', 'yalla-lms' ); ?></span>
		<?php
		if ( 'license' !== $tab_id ) :
			?>
		<button class="yl-btn ghost" type="submit" form="yl-act-yalla_reset_settings" data-yl-confirm="<?php esc_attr_e( 'Put every option on this tab back to its default? Saved keys and codes are kept.', 'yalla-lms' ); ?>"><?php esc_html_e( 'Reset to defaults', 'yalla-lms' ); ?></button><?php endif; ?><button class="yl-btn pri" type="submit"><?php esc_html_e( 'Save changes', 'yalla-lms' ); ?></button></div>
	<?php endif; ?>
</form>
</div>
<?php foreach ( array( 'yalla_check', 'yalla_deactivate', 'yalla_reset_settings' ) as $a ) : ?>
<form id="yl-act-<?php echo esc_attr( $a ); ?>" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" hidden><input type="hidden" name="action" value="<?php echo esc_attr( $a ); ?>"><input type="hidden" name="tab" value="<?php echo esc_attr( $tab_id ); ?>"><?php wp_nonce_field( $a ); ?></form>
<?php endforeach; ?>
