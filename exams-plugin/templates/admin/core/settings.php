<?php
/**
 * General settings: every tab and field comes from the registry
 * (includes/settings/general/*.php and the filter yalla_exams_general_settings).
 *
 * @package YallaExams
 */

use YallaExams\Core\Admin;
use YallaExams\Core\Registry;
use YallaExams\Core\Settings;
use YallaExams\Core\UI;
use YallaExams\Settings\Fields;

defined( 'ABSPATH' ) || exit;

$ye_tabs   = Registry::general_tabs();
$ye_tab    = isset( $_GET['tab'] ) ? sanitize_key( wp_unslash( $_GET['tab'] ) ) : 'general'; // phpcs:ignore WordPress.Security.NonceVerification
$ye_tab    = isset( $ye_tabs[ $ye_tab ] ) ? $ye_tab : (string) key( $ye_tabs );
$ye_fields = Registry::general_fields();
$ye_values = Settings::for_screen();
$ye_ro     = ! yalla_exams()->gate()->can_write();

// Every field on every tab, for the search box.
$ye_index = array();
foreach ( $ye_fields as $ye_k => $ye_f ) {
	if ( isset( $ye_tabs[ $ye_f['tab'] ] ) ) {
		$ye_index[] = array(
			'tab'   => $ye_f['tab'],
			'title' => $ye_tabs[ $ye_f['tab'] ][0],
			'label' => $ye_f['label'],
			'k'     => trim( $ye_f['label'] . ' ' . $ye_f['help'] . ' ' . $ye_f['group'] ),
			'url'   => Admin::url( 'exams-settings', array( 'tab' => $ye_f['tab'] ) ),
		);
	}
}
?>
<script type="application/json" id="yl-set-index"><?php echo wp_json_encode( $ye_index, JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_UNICODE ); // phpcs:ignore WordPress.Security.EscapeOutput -- JSON with < and & escaped, read with textContent. ?></script>
<div class="yl-hd"><div><div class="yl-mut" style="font-size:14px"><?php esc_html_e( 'Exam settings', 'yalla-exams' ); ?></div><h1 class="yl-h1"><?php echo esc_html( $ye_tabs[ $ye_tab ][0] ); ?></h1></div>
<?php if ( Admin::can_open( 'exams-import' ) ) : ?>
<div class="yl-hd-act" style="display:flex;gap:8px;flex-wrap:wrap">
	<a class="yl-btn" href="<?php echo esc_url( Admin::url( 'exams-import' ) ); ?>"><?php UI::e_icon( 'import', 16 ); ?><?php esc_html_e( 'Import', 'yalla-exams' ); ?></a>
	<?php if ( Admin::in_lms() && Admin::can_open( 'exams-license' ) ) : ?>
	<a class="yl-btn ghost" href="<?php echo esc_url( Admin::url( 'exams-license' ) ); ?>"><?php UI::e_icon( 'key-round', 16 ); ?><?php esc_html_e( 'Activation', 'yalla-exams' ); ?></a>
	<?php endif; ?>
</div>
<?php endif; ?>
</div>
<div class="yl-set">
<nav class="yl-tile yl-tabs" aria-label="<?php esc_attr_e( 'Settings tabs', 'yalla-exams' ); ?>">
	<?php foreach ( $ye_tabs as $ye_id => $ye_t ) : ?>
	<a class="<?php echo $ye_id === $ye_tab ? 'on' : ''; ?>" href="<?php echo esc_url( Admin::url( 'exams-settings', array( 'tab' => $ye_id ) ) ); ?>"<?php echo $ye_id === $ye_tab ? ' aria-current="page"' : ''; ?>><?php UI::e_icon( $ye_t[1], 17 ); ?><?php echo esc_html( $ye_t[0] ); ?></a>
	<?php endforeach; ?>
</nav>
<form class="yl-tile yl-form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" data-yl-settings data-ye-settings>
	<input type="hidden" name="action" value="yalla_exams_save_settings">
	<input type="hidden" name="tab" value="<?php echo esc_attr( $ye_tab ); ?>">
	<?php wp_nonce_field( 'yalla_exams_save_settings' ); ?>
	<div class="yl-set-found" data-yl-found hidden><b><?php esc_html_e( 'Also found on other tabs', 'yalla-exams' ); ?></b><ul></ul></div>
	<div class="yl-empty" data-yl-nomatch hidden><b><?php esc_html_e( 'No settings match', 'yalla-exams' ); ?></b></div>
	<fieldset style="border:0;padding:0;margin:0" <?php disabled( $ye_ro ); ?>>
	<?php
	foreach ( Registry::grouped( $ye_fields, $ye_tab ) as $ye_group => $ye_rows ) :
		?>
	<div class="yl-sec"><h2 class="yl-h2"><?php echo esc_html( $ye_group ); ?></h2></div>
		<?php
		foreach ( $ye_rows as $ye_k => $ye_f ) {
			echo Fields::row( $ye_k, $ye_f, $ye_values[ $ye_k ] ?? $ye_f['default'] ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside Fields::row().
		}
	endforeach;
	if ( 'variables' === $ye_tab ) :
		/**
		 * Message variables listed on the settings screen: {name} => what it shows.
		 *
		 * @param array $vars Variables.
		 */
		$ye_vars = (array) apply_filters(
			'yalla_exams_message_variables',
			array(
				'user_name'           => __( 'The taker’s name', 'yalla-exams' ),
				'score'               => __( 'Score in percent', 'yalla-exams' ),
				'points'              => __( 'Points out of the maximum', 'yalla-exams' ),
				'pass_score'          => __( 'The pass mark', 'yalla-exams' ),
				'correct_count'       => __( 'Right answers', 'yalla-exams' ),
				'question_count'      => __( 'Questions in the attempt', 'yalla-exams' ),
				'time_taken'          => __( 'Time taken', 'yalla-exams' ),
				'certificate_link'    => __( 'Address of the certificate', 'yalla-exams' ),
				'results_by_category' => __( 'Score per question category', 'yalla-exams' ),
				'keyword'             => __( 'Top keyword (personality exams)', 'yalla-exams' ),
			)
		);
		?>
	<div class="yl-sec"><h2 class="yl-h2"><?php esc_html_e( 'Variables', 'yalla-exams' ); ?></h2></div>
	<div class="yl-f wide"><table class="yl-tbl" style="width:100%"><thead><tr><th><?php esc_html_e( 'Variable', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Shows', 'yalla-exams' ); ?></th></tr></thead><tbody>
		<?php foreach ( $ye_vars as $ye_v => $ye_d ) : ?>
		<tr><td><code dir="ltr"><?php echo esc_html( '{' . $ye_v . '}' ); ?></code></td><td><?php echo esc_html( $ye_d ); ?></td></tr>
		<?php endforeach; ?>
	</tbody></table></div>
	<?php endif; ?>
	</fieldset>
	<?php if ( 'variables' !== $ye_tab ) : ?>
	<div class="yl-form-foot" style="display:flex;gap:8px;justify-content:flex-end;padding-top:12px">
		<button class="yl-btn pri" type="submit" <?php disabled( $ye_ro ); ?>><?php UI::e_icon( 'check', 16 ); ?><?php esc_html_e( 'Save', 'yalla-exams' ); ?></button>
	</div>
	<?php endif; ?>
</form>
</div>
<?php
// Fields shown only when another field has a given value (show_if).
wp_add_inline_script(
	'yalla-exams-admin',
	'(function(){var f=document.querySelector("[data-ye-settings]");if(!f)return;' .
	'function val(k){var els=f.querySelectorAll("[name=\"s["+k+"]\"]"),v=null;els.forEach(function(e){if(e.type==="checkbox"||e.type==="radio"){if(e.checked)v=e.type==="checkbox"?true:e.value;else if(v===null&&e.type==="checkbox")v=false;}else if(v===null)v=e.type==="hidden"?(e.value==="1"?true:(e.value==="0"?false:e.value)):e.value;});return v;}' .
	'function run(){f.querySelectorAll("[data-ye-show-if]").forEach(function(row){var c={};try{c=JSON.parse(row.getAttribute("data-ye-show-if"))||{};}catch(e){}var ok=true;Object.keys(c).forEach(function(k){var v=val(k);if(typeof c[k]==="boolean"){if(!!v!==c[k])ok=false;}else if(String(v)!==String(c[k]))ok=false;});row.hidden=!ok;});}' .
	'f.addEventListener("change",run);run();})();'
);
