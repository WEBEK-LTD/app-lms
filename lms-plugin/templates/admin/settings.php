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
			} elseif ( isset( $s['source'] ) && 'purchase' === $s['source'] ) {
				$plan .= __( 'Bought on Yallapp', 'yalla-lms' ) . ' · ';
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
				return array( 'ok', sprintf( __( 'The Yalla theme %s is active. The options below are the same as in Appearance › Customize › Yalla theme: a change in one place shows in the other.', 'yalla-lms' ), $theme->get( 'Version' ) ), '', '' );
			}
			/* translators: %s: name of the active theme */
			return array( 'w', sprintf( __( 'The Yalla theme is not active (the site uses %s), so the options below do nothing for now. They stay saved and apply as soon as you activate the Yalla theme. Yalla LMS works with any theme; course pages then use that theme’s header and footer.', 'yalla-lms' ), $theme->get( 'Name' ) ), '', '' );
		case 'theme.offers':
			if ( ! function_exists( 'yalla_theme_offer_product_ids' ) ) {
				return array( 'w', __( 'Offers are set on each product (Products › Edit › Product data › Better together) while the Yalla theme and WooCommerce are active.', 'yalla-lms' ), '', '' );
			}
			$yl_names = array();
			foreach ( yalla_theme_offer_product_ids() as $yl_pid ) {
				$yl_names[] = get_the_title( $yl_pid );
			}
			if ( ! $yl_names ) {
				return array( 'w', __( 'No offers yet. Add one on a product: Products › Edit › Product data › Better together. A course’s offer goes on the product that sells it.', 'yalla-lms' ), '', '' );
			}
			/* translators: 1: number of products, 2: their names */
			return array( 'ok', sprintf( _n( '%1$d product has an offer: %2$s. Change offers on each product: Products › Edit › Product data › Better together.', '%1$d products have an offer: %2$s. Change offers on each product: Products › Edit › Product data › Better together.', count( $yl_names ), 'yalla-lms' ), count( $yl_names ), implode( ', ', array_slice( $yl_names, 0, 8 ) ) . ( count( $yl_names ) > 8 ? ' …' : '' ) ), '', '' );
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
	/**
	 * Filters a status field's live state: [ kind ok|w, text, action, button ].
	 *
	 * @param array $state Default state from the schema.
	 * @param array $f     Schema field.
	 */
	return (array) apply_filters( 'yalla_lms_settings_status', array( isset( $f['kind'] ) ? $f['kind'] : 'ok', isset( $f['text'] ) ? (string) $f['text'] : '', '', '' ), $f );
};
?>
<?php
// Every field on every tab, so the search can point to matches on other tabs.
$yl_index = array();
foreach ( $schema as $t ) {
	foreach ( $t['sections'] as $sec ) {
		foreach ( $sec['fields'] as $f ) {
			$words = array( $f['label'], $f['desc'] );
			if ( 'grid' === $f['type'] || 'plan' === $f['type'] ) {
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
			if ( ! empty( $f['app_pending'] ) ) {
				// App push (yalla_lms_app_push): the Yallapp app doesn't receive these yet, so the option says so (off by default).
				$label = substr( $label, 0, -6 ) . '<span class="yl-app-pending" data-yl-app-pending>' . UI::icon( 'info', 14 ) . '<span>' . ( is_string( $f['app_pending'] ) ? '<b>' . esc_html( Settings::t( $f['app_pending'] ) ) . ':</b> ' : '' ) . esc_html__( 'Needs the Yallapp app update that receives these. Until then nothing is sent to phones.', 'yalla-lms' ) . '</span></span></div>';
			}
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
							// Shared with a WordPress setting (Privacy Policy): drafts are listed too, as in Settings › Privacy.
							'post_status'       => ! empty( $f['wp_option'] ) ? array( 'publish', 'draft', 'private' ) : 'publish',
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
					if ( ! empty( $f['multiline'] ) ) {
						// A key file (Apple's .p8): only a mask is shown; leaving it as it is keeps the saved key.
						echo '<div class="yl-f" data-k="' . esc_attr( $f['label'] . ' ' . $f['desc'] ) . '">' . $label . '<textarea class="yl-field mono" rows="4" autocomplete="off" spellcheck="false" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name( $f['key'] ) ) . '" placeholder="' . esc_attr__( 'Paste the whole file, including the BEGIN and END lines', 'yalla-lms' ) . '" aria-label="' . esc_attr( $f['label'] ) . '">' . esc_textarea( '' !== $val ? str_repeat( '•', 12 ) . ' ' . __( 'saved', 'yalla-lms' ) : '' ) . '</textarea></div>'; // phpcs:ignore WordPress.Security.EscapeOutput
						break;
					}
					echo '<div class="yl-f" data-k="' . esc_attr( $f['label'] . ' ' . $f['desc'] ) . '">' . $label . '<input class="yl-field mono" autocomplete="off" id="' . esc_attr( $id ) . '"' . ( $ro ? '' : ' name="' . esc_attr( $name( $f['key'] ) ) . '"' ) . ' value="' . esc_attr( Settings::mask( $val ) ) . '" placeholder="' . esc_attr__( 'Paste key', 'yalla-lms' ) . '" aria-label="' . esc_attr( $f['label'] ) . '"' . $ro . '></div>'; // phpcs:ignore WordPress.Security.EscapeOutput
					break;
				case 'json':
					echo \YallaLMS\Integrations\Settings_Fields::json_field( $f, $label, (string) $v( $f['key'] ), $name( $f['key'] ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside.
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
						$yl_sec = isset( $f['secret'] ) && $side === $f['secret'];
						echo '<label style="font-size:12.5px;display:grid;gap:4px" class="yl-mut">' . esc_html( $f[ $side ]['label'] ) . '<input class="yl-field' . ( $yl_sec ? ' mono' : '' ) . '" autocomplete="off" name="' . esc_attr( $name( $f[ $side ]['key'] ) ) . '" value="' . esc_attr( $yl_sec ? Settings::mask( $v( $f[ $side ]['key'] ) ) : $v( $f[ $side ]['key'] ) ) . '"' . ( $yl_sec ? ' placeholder="' . esc_attr__( 'Paste key', 'yalla-lms' ) . '"' : '' ) . '></label>';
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
							echo \YallaLMS\Integrations\Settings_Fields::gateway_field( $gf, $v( $gf['key'] ), $name( $gf['key'] ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside.
						}
						echo \YallaLMS\Integrations\Settings_Fields::gateway_foot( $gw ) . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside.
					}
					echo '</div></div>';
					break;
				case 'status':
					list( $kind, $text, $action, $btn ) = $live( $f );
					echo '<div class="yl-f wide" data-k="' . esc_attr( $f['label'] ) . '">' . $label . '<div class="yl-alert ' . esc_attr( 'ok' === $kind ? 'ok' : 'w' ) . '" style="margin:0;align-items:center">' . UI::icon( 'ok' === $kind ? 'circle-check' : 'triangle-alert', 18 ) . '<span style="flex:1">' . esc_html( $text ) . '</span>'; // phpcs:ignore WordPress.Security.EscapeOutput
					if ( $action && current_user_can( 'manage_options' ) ) {
						echo '<button class="yl-btn" type="submit" form="yl-act-' . esc_attr( $action ) . '"' . ( 'yalla_deactivate' === $action ? ' data-yl-confirm="' . esc_attr__( 'Release the code from this site? Yalla LMS stops working here until it is activated again.', 'yalla-lms' ) . '"' : '' ) . '>' . esc_html( $btn ) . '</button>';
					}
					echo \YallaLMS\Integrations\Settings_Fields::status_extra( $f ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside.
					if ( 'login.connection' === $f['key'] && '' !== (string) $v( 'login.waabek_api_key' ) ) {
						echo '<button class="yl-btn" type="button" data-yl-test-otp>' . esc_html__( 'Send test code', 'yalla-lms' ) . '</button>';
					}
					echo '</div></div>';
					break;
				case 'note':
					// License › Connect with Yallapp: the one-click connect (the claim flow) is off until
					// Yallapp's connect page and POST /licenses/claim are live (filter yalla_lms_show_connect).
					$yl_connect = isset( $f['key'] ) && 'license.connect_with_yallapp' === $f['key'];
					$yl_conn_on = $yl_connect && apply_filters( 'yalla_lms_show_connect', false );
					echo '<div class="yl-f wide">' . $label . '<div class="yl-alert" style="margin:0;align-items:center">' . UI::icon( 'info', 17 ) . '<span style="flex:1">' . esc_html( $f['desc'] ); // phpcs:ignore WordPress.Security.EscapeOutput
					if ( $yl_connect && ! $yl_conn_on ) {
						echo '<span class="yl-mut" data-yl-connect-later style="display:block;margin-top:6px;font-size:13px">' . esc_html__( 'One-click connect arrives with a Yallapp update. For now, paste your activation code above.', 'yalla-lms' ) . '</span>';
					}
					echo '</span>';
					if ( $yl_conn_on && current_user_can( 'manage_options' ) ) {
						echo '<a class="yl-btn" style="flex:none" href="' . esc_url( $license->connect_url( Yalla_Admin::url( 'settings', array( 'tab' => 'license' ) ) ) ) . '">' . UI::icon( 'link', 16 ) . esc_html__( 'Connect with my Yallapp account', 'yalla-lms' ) . '</a>'; // phpcs:ignore WordPress.Security.EscapeOutput
					}
					echo '</div></div>';
					break;
				case 'plan':
					// License › Included in Your Plan: read-only, from the licence check's features.
					$feats = array_filter( (array) $license->status()['features'] );
					$on    = $license->is_active();
					if ( ! $feats ) {
						// Yallapp sent no features list (today's /licenses/check): one line from the
						// licence's source, and everything is available while the licence is active.
						$yl_src = isset( $license->status()['source'] ) ? (string) $license->status()['source'] : '';
						echo '<div class="yl-f wide" data-k="' . esc_attr( $f['label'] ) . '">' . $label . '<ul class="yl-plan-feats" style="list-style:none;margin:0;padding:0;display:grid;gap:8px"><li data-yl-plan-source="' . esc_attr( $yl_src ) . '" style="display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--line);border-radius:12px"' . ( $on ? '' : ' class="yl-mut"' ) . '>' . UI::icon( $on ? 'circle-check' : 'lock', 17 ) . '<span style="flex:1">' . ( 'addon' === $yl_src ? esc_html__( 'Bought as an add-on', 'yalla-lms' ) : ( 'purchase' === $yl_src ? esc_html__( 'Bought on Yallapp', 'yalla-lms' ) : esc_html__( 'Included in your Yallapp plan', 'yalla-lms' ) ) ) . '</span>' . ( $on ? '' : '<span class="yl-tag">' . esc_html__( 'Plan ended', 'yalla-lms' ) . '</span>' ) . '</li></ul></div>'; // phpcs:ignore WordPress.Security.EscapeOutput
						if ( current_user_can( 'manage_options' ) ) {
							echo '<div class="yl-f wide">';
							\YallaLMS\License\Offer::render( $license->key() );
							echo '</div>';
						}
						break;
					}
					echo '<div class="yl-f wide" data-k="' . esc_attr( $f['label'] . ' ' . implode( ' ', wp_list_pluck( $f['items'], 'label' ) ) ) . '">' . $label . '<ul class="yl-plan-feats" style="list-style:none;margin:0;padding:0;display:grid;gap:8px">'; // phpcs:ignore WordPress.Security.EscapeOutput
					$missing = 0;
					foreach ( $f['items'] as $it ) {
						$has      = $on && array_intersect( (array) $it['feature'], $feats );
						$missing += $has ? 0 : 1;
						echo '<li style="display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--line);border-radius:12px"' . ( $has ? '' : ' class="yl-mut"' ) . '>' . UI::icon( $has ? 'circle-check' : 'lock', 17 ) . '<span style="flex:1">' . esc_html( $it['label'] ) . '</span><span class="yl-tag ' . ( $has ? 'ok' : '' ) . '">' . ( $has ? esc_html__( 'Included', 'yalla-lms' ) : esc_html__( 'Not included', 'yalla-lms' ) ) . '</span></li>'; // phpcs:ignore WordPress.Security.EscapeOutput
					}
					echo '</ul>';
					if ( $missing ) {
						echo '<p class="yl-mut" style="font-size:13px;margin:10px 0 0">' . esc_html__( 'To add what isn’t included, upgrade your plan in your Yallapp dashboard, then press “Check now” above.', 'yalla-lms' ) . ' <a href="' . esc_url( \YallaLMS\License\License_Client::site_url() ) . '" target="_blank" rel="noopener">' . esc_html__( 'Open the Yallapp dashboard', 'yalla-lms' ) . '</a></p>';
					}
					echo '</div>';
					if ( current_user_can( 'manage_options' ) ) {
						echo '<div class="yl-f wide">';
						\YallaLMS\License\Offer::render( $license->key() );
						echo '</div>';
					}
					break;
				case 'table':
					// Editable rows: each cell is a text field; rows can be added and removed.
					$rows = (array) $v( $f['key'] );
					$ncol = count( $f['cols'] );
					$cell = function ( $ri, $ci, $val ) use ( $f, $name ) {
						if ( ! empty( $f['col_options'][ $ci ] ) && is_array( $f['col_options'][ $ci ] ) ) {
							// A column with fixed choices (e.g. Consent List › Method).
							$opts = '';
							foreach ( $f['col_options'][ $ci ] as $o ) {
								$opts .= '<option value="' . esc_attr( $o ) . '"' . selected( (string) $val, (string) $o, false ) . '>' . esc_html( Settings::t( $o ) ) . '</option>';
							}
							return '<td style="padding:6px 8px;border-top:1px solid var(--line-2)"><select class="yl-field" style="min-width:110px" name="' . esc_attr( $name( $f['key'] ) . '[' . $ri . '][' . $ci . ']' ) . '" aria-label="' . esc_attr( $f['cols'][ $ci ] ) . '">' . $opts . '</select></td>';
						}
						return '<td style="padding:6px 8px;border-top:1px solid var(--line-2)"><input class="yl-field" style="min-width:64px" name="' . esc_attr( $name( $f['key'] ) . '[' . $ri . '][' . $ci . ']' ) . '" value="' . esc_attr( $val ) . '" aria-label="' . esc_attr( $f['cols'][ $ci ] ) . '"></td>';
					};
					$rm   = '<td style="padding:6px 8px;border-top:1px solid var(--line-2);width:1%"><button class="yl-btn ghost yl-icon-btn" type="button" data-yl-row-rm aria-label="' . esc_attr__( 'Remove row', 'yalla-lms' ) . '">' . UI::icon( 'x', 16 ) . '</button></td>';
					if ( ! empty( $f['fixed'] ) ) {
						// A fixed list (Settings › Exams › Button texts): the first column names the row and can't change.
						$rows = Settings::fixed_rows( Settings::clean_rows( $rows, $ncol ), (array) $f['rows'] );
						$rm   = '';
						$cell = function ( $ri, $ci, $val ) use ( $f, $name, &$rows ) {
							if ( 0 === $ci ) {
								return '<td style="padding:6px 12px;border-top:1px solid var(--line-2);white-space:nowrap"><input type="hidden" name="' . esc_attr( $name( $f['key'] ) . '[' . $ri . '][0]' ) . '" value="' . esc_attr( $val ) . '">' . esc_html( Settings::t( $val ) ) . '</td>';
							}
							return '<td style="padding:6px 8px;border-top:1px solid var(--line-2)"><input class="yl-field" style="min-width:64px" name="' . esc_attr( $name( $f['key'] ) . '[' . $ri . '][' . $ci . ']' ) . '" value="' . esc_attr( $val ) . '" placeholder="' . esc_attr( \YallaLMS\Exams\Exam_Extras::button_default( isset( $rows[ $ri ][0] ) ? (string) $rows[ $ri ][0] : '', $ci ) ) . '" aria-label="' . esc_attr( $f['cols'][ $ci ] ) . '"' . ( 2 === $ci ? ' dir="rtl"' : '' ) . '></td>';
						};
					}
					$blank = '';
					for ( $ci = 0; $ci < $ncol; $ci++ ) {
						$blank .= $cell( '__i__', $ci, '' );
					}
					echo '<div class="yl-f wide" data-k="' . esc_attr( $f['label'] . ' ' . $f['desc'] ) . '">' . $label . '<div data-yl-rows><input type="hidden" name="' . esc_attr( $name( $f['key'] ) . '[]' ) . '" value=""><div style="overflow-x:auto;border:1px solid var(--line);border-radius:12px"><table style="width:100%;border-collapse:collapse;font-size:13.5px"><thead><tr>'; // phpcs:ignore WordPress.Security.EscapeOutput
					foreach ( $f['cols'] as $c ) {
						echo '<th style="text-align:start;padding:10px 12px;color:var(--mut);font-weight:500">' . esc_html( $c ) . '</th>';
					}
					echo ( empty( $f['fixed'] ) ? '<th></th>' : '' ) . '</tr></thead><tbody>';
					foreach ( array_values( $rows ) as $ri => $r ) {
						$r = array_values( (array) $r );
						echo '<tr>';
						for ( $ci = 0; $ci < $ncol; $ci++ ) {
							echo $cell( $ri, $ci, isset( $r[ $ci ] ) ? (string) $r[ $ci ] : '' ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped in $cell.
						}
						echo $rm . '</tr>'; // phpcs:ignore WordPress.Security.EscapeOutput -- built above.
					}
					echo '</tbody></table></div>' . ( empty( $f['fixed'] ) ? '<template><tr>' . $blank . $rm . '</tr></template><button class="yl-btn" type="button" data-yl-row-add style="margin-top:8px">' . UI::icon( 'plus', 16 ) . esc_html__( 'Add row', 'yalla-lms' ) . '</button>' : '' ) . '</div></div>'; // phpcs:ignore WordPress.Security.EscapeOutput
					break;
				case 'order':
					// A list to drag into order (or move with the arrow buttons); posted as the rows in their new order.
					$yl_order = Settings::clean_order( (array) $v( $f['key'] ), (array) $f['rows'] );
					// Lists with a "shown" key also switch each row on or off.
					$yl_shown = ! empty( $f['shown'] ) ? (array) $v( $f['shown'] ) : null;
					echo '<div class="yl-f wide" data-k="' . esc_attr( $f['label'] . ' ' . $f['desc'] . ' ' . implode( ' ', array_map( array( Settings::class, 't' ), $f['rows'] ) ) ) . '">' . $label . ( null !== $yl_shown ? '<input type="hidden" name="' . esc_attr( $name( $f['shown'] ) . '[]' ) . '" value="">' : '' ) . '<ol class="yl-order" data-yl-order aria-label="' . esc_attr( $f['label'] ) . '">'; // phpcs:ignore WordPress.Security.EscapeOutput
					foreach ( $yl_order as $r ) {
						/* translators: %s: name of a list row, e.g. a home page section */
						$yl_tg = null !== $yl_shown ? '<input class="yl-tg" type="checkbox" role="switch" name="' . esc_attr( $name( $f['shown'] ) . '[]' ) . '" value="' . esc_attr( $r ) . '" ' . checked( in_array( $r, $yl_shown, true ), true, false ) . ' aria-label="' . esc_attr( sprintf( __( 'Show: %s', 'yalla-lms' ), Settings::t( $r ) ) ) . '">' : '';
						echo '<li class="yl-order-i"><input type="hidden" name="' . esc_attr( $name( $f['key'] ) . '[]' ) . '" value="' . esc_attr( $r ) . '"><span class="yl-order-grip" aria-hidden="true">' . UI::icon( 'grip-vertical', 16 ) . '</span><span>' . esc_html( Settings::t( $r ) ) . '</span>' . $yl_tg . '<button class="yl-btn ghost yl-icon-btn" type="button" data-yl-order-mv="-1" aria-label="' . esc_attr__( 'Move up', 'yalla-lms' ) . '">' . UI::icon( 'chevron-up', 16 ) . '</button><button class="yl-btn ghost yl-icon-btn" type="button" data-yl-order-mv="1" aria-label="' . esc_attr__( 'Move down', 'yalla-lms' ) . '">' . UI::icon( 'chevron-down', 16 ) . '</button></li>'; // phpcs:ignore WordPress.Security.EscapeOutput
					}
					echo '</ol></div>';
					break;
				case 'qcat':
					// Settings › Exams › Default question category: the question bank's categories.
					echo '<div class="yl-f" data-k="' . esc_attr( $f['label'] . ' ' . $f['desc'] ) . '">' . $label . '<select class="yl-field" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name( $f['key'] ) ) . '" aria-label="' . esc_attr( $f['label'] ) . '"><option value="0">' . esc_html__( 'Uncategorised', 'yalla-lms' ) . '</option>'; // phpcs:ignore WordPress.Security.EscapeOutput
					foreach ( \YallaLMS\Exams\Questions::categories() as $yl_c ) {
						echo '<option value="' . esc_attr( $yl_c['id'] ) . '" ' . selected( (int) $v( $f['key'] ), (int) $yl_c['id'], false ) . '>' . esc_html( $yl_c['path'] ) . '</option>';
					}
					echo '</select></div>';
					break;
				case 'audio':
					// Sound files from the media library (attachment id), the built-in sound (0) or none (-1).
					echo '<div class="yl-f wide" data-k="' . esc_attr( $f['label'] . ' ' . $f['desc'] ) . '">' . $label . '<div style="display:grid;gap:8px">'; // phpcs:ignore WordPress.Security.EscapeOutput
					foreach ( $f['items'] as $it ) {
						$snd  = (int) $v( $it['key'] );
						$src  = $snd > 0 ? (string) wp_get_attachment_url( $snd ) : ( 0 === $snd ? \YallaLMS\Exams\Exam_Extras::default_sound_url( $it['key'] ) : '' );
						$what = $snd > 0 ? get_the_title( $snd ) : ( 0 === $snd ? __( 'Default sound', 'yalla-lms' ) : __( 'No sound', 'yalla-lms' ) );
						echo '<div class="yl-snd" data-yl-snd data-default="' . esc_attr( \YallaLMS\Exams\Exam_Extras::default_sound_url( $it['key'] ) ) . '"><input type="hidden" name="' . esc_attr( $name( $it['key'] ) ) . '" value="' . esc_attr( $snd ) . '"><b>' . esc_html( $it['label'] ) . '</b><span class="yl-mut" data-yl-snd-name>' . esc_html( $what ) . '</span><audio preload="none" src="' . esc_url( $src ) . '"></audio><button class="yl-btn ghost yl-icon-btn" type="button" data-yl-snd-play aria-label="' . esc_attr__( 'Play', 'yalla-lms' ) . '"' . ( '' === $src ? ' disabled' : '' ) . '>' . UI::icon( 'play', 16 ) . '</button><button class="yl-btn" type="button" data-yl-snd-pick data-title="' . esc_attr( $it['label'] ) . '">' . UI::icon( 'upload', 16 ) . esc_html__( 'Upload or choose', 'yalla-lms' ) . '</button><button class="yl-btn ghost" type="button" data-yl-snd-set="0">' . esc_html__( 'Default', 'yalla-lms' ) . '</button><button class="yl-btn ghost" type="button" data-yl-snd-set="-1">' . esc_html__( 'None', 'yalla-lms' ) . '</button></div>'; // phpcs:ignore WordPress.Security.EscapeOutput
					}
					echo '</div></div>';
					break;
				case 'image':
					// An image from the media library, stored as its attachment id.
					$img = (int) $v( $f['key'] );
					$src = $img ? (string) wp_get_attachment_image_url( $img, 'medium' ) : '';
					echo '<div class="yl-f" data-k="' . esc_attr( $f['label'] . ' ' . $f['desc'] ) . '">' . $label . '<div data-yl-img style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><input type="hidden" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name( $f['key'] ) ) . '" value="' . esc_attr( $img ? $img : '' ) . '"><img data-yl-img-view alt="" src="' . esc_url( $src ) . '"' . ( $src ? '' : ' hidden' ) . ' style="max-height:64px;max-width:200px;border-radius:8px;border:1px solid var(--line);background:#fff;padding:4px"><button class="yl-btn" type="button" data-yl-img-pick data-title="' . esc_attr( $f['label'] ) . '">' . UI::icon( 'image', 16 ) . esc_html__( 'Choose image', 'yalla-lms' ) . '</button><button class="yl-btn ghost" type="button" data-yl-img-rm' . ( $img ? '' : ' hidden' ) . '>' . esc_html__( 'Remove', 'yalla-lms' ) . '</button></div></div>'; // phpcs:ignore WordPress.Security.EscapeOutput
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
<?php foreach ( array_merge( array( 'yalla_check', 'yalla_deactivate', 'yalla_reset_settings' ), \YallaLMS\Integrations\Settings_Fields::ACTIONS ) as $a ) : ?>
<form id="yl-act-<?php echo esc_attr( $a ); ?>" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" hidden><input type="hidden" name="action" value="<?php echo esc_attr( $a ); ?>"><input type="hidden" name="tab" value="<?php echo esc_attr( $tab_id ); ?>"><?php wp_nonce_field( $a ); ?></form>
<?php endforeach; ?>
