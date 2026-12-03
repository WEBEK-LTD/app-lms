<?php
/**
 * Translations › Interface texts: the site's own wording for Yalla LMS and the
 * Yalla theme, in every language. The list is filled by assets/js/translations.js.
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\I18n\Overrides;

defined( 'ABSPATH' ) || exit;

$yl_langs   = Overrides::languages();
$yl_domains = Overrides::domains();
// phpcs:disable WordPress.Security.NonceVerification.Recommended -- the screen's starting choice.
$yl_locale = isset( $_GET['locale'] ) ? Overrides::clean_locale( sanitize_text_field( wp_unslash( $_GET['locale'] ) ) ) : '';
$yl_domain = isset( $_GET['domain'] ) ? sanitize_key( wp_unslash( $_GET['domain'] ) ) : 'yalla-lms';
// phpcs:enable
if ( ! isset( $yl_langs[ $yl_locale ] ) ) {
	$site      = (string) get_option( 'WPLANG', '' );
	$yl_locale = isset( $yl_langs[ $site ] ) && 'en_US' !== $site && '' !== $site ? $site : 'ar';
}
$yl_domain = isset( $yl_domains[ $yl_domain ] ) ? $yl_domain : 'yalla-lms';
$yl_form   = function ( $action, $fields = array(), $button = '', $btn_class = 'yl-btn', $ask = '', $file = false ) use ( &$yl_locale, &$yl_domain ) {
	echo '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '"' . ( $file ? ' enctype="multipart/form-data"' : '' ) . ' class="yli-inline" data-yli-form="' . esc_attr( $action ) . '">';
	echo '<input type="hidden" name="action" value="yalla_lms_i18n_' . esc_attr( $action ) . '">';
	echo '<input type="hidden" name="locale" value="' . esc_attr( $yl_locale ) . '" data-yli-locale><input type="hidden" name="domain" value="' . esc_attr( $yl_domain ) . '" data-yli-domain>';
	wp_nonce_field( 'yalla_lms_i18n_' . $action );
	foreach ( $fields as $f ) {
		echo $f; // phpcs:ignore WordPress.Security.EscapeOutput -- fields built below with escaping.
	}
	if ( '' !== $button ) {
		echo '<button class="' . esc_attr( $btn_class ) . '" type="submit"' . ( '' !== $ask ? ' data-yl-confirm="' . esc_attr( $ask ) . '"' : '' ) . '>' . esc_html( $button ) . '</button>';
	}
	echo '</form>';
};
?>
<div class="yli-texthd">
	<p class="yl-mut"><?php esc_html_e( 'The words of buttons, menus, messages and emails of Yalla LMS and the Yalla theme.', 'yalla-lms' ); ?></p>
	<div class="yli-acts">
		<?php
		$yl_form( 'export', array(), __( 'Export', 'yalla-lms' ) );
		$yl_form( 'import', array( '<label class="yl-btn yli-file"><input type="file" name="file" accept=".json,application/json" required data-yli-import>' . esc_html__( 'Import', 'yalla-lms' ) . '</label>' ), '', 'yl-btn', '', true );
		?>
	</div>
</div>

<div class="yl-alert"><?php UI::e_icon( 'info', 17 ); ?><div><?php esc_html_e( 'Change any text of Yalla LMS and the Yalla theme: buttons, menus, emails, messages. Your wording replaces the original at once, in this language only, and stays through updates. Clear a field to go back to the original.', 'yalla-lms' ); ?></div></div>

<div class="yl-tile yl-card yli-bar">
	<div class="yli-langs" role="tablist" aria-label="<?php esc_attr_e( 'Language', 'yalla-lms' ); ?>">
		<?php foreach ( $yl_langs as $code => $name ) : ?>
		<button type="button" class="yli-lang<?php echo $code === $yl_locale ? ' on' : ''; ?>" data-yli-lang="<?php echo esc_attr( $code ); ?>" role="tab" aria-selected="<?php echo $code === $yl_locale ? 'true' : 'false'; ?>"><b><?php echo esc_html( $name ); ?></b><span dir="ltr"><?php echo esc_html( $code ); ?></span></button>
		<?php endforeach; ?>
		<details class="yli-add">
			<summary class="yl-btn ghost"><?php UI::e_icon( 'plus', 15 ); ?><?php esc_html_e( 'Add a language', 'yalla-lms' ); ?></summary>
			<?php $yl_form( 'lang', array( '<input class="yl-field" name="new_locale" dir="ltr" placeholder="fr_FR" required pattern="[a-z]{2,3}(_[A-Z]{2})?" aria-label="' . esc_attr__( 'Language code', 'yalla-lms' ) . '">' ), __( 'Add', 'yalla-lms' ), 'yl-btn pri' ); ?>
		</details>
	</div>
	<div class="yli-tools">
		<div class="yl-seg" role="tablist" aria-label="<?php esc_attr_e( 'Part', 'yalla-lms' ); ?>">
			<?php foreach ( $yl_domains as $d => $info ) : ?>
			<button type="button" class="<?php echo $d === $yl_domain ? 'on' : ''; ?>" data-yli-domain-pick="<?php echo esc_attr( $d ); ?>"><?php echo esc_html( $info['label'] ); ?></button>
			<?php endforeach; ?>
		</div>
		<input class="yl-field yli-search" type="search" placeholder="<?php esc_attr_e( 'Find a text, in any language', 'yalla-lms' ); ?>" aria-label="<?php esc_attr_e( 'Find a text', 'yalla-lms' ); ?>" data-yli-search>
		<select class="yl-field yli-show" data-yli-show aria-label="<?php esc_attr_e( 'Show', 'yalla-lms' ); ?>">
			<option value="all"><?php esc_html_e( 'All texts', 'yalla-lms' ); ?></option>
			<option value="edited"><?php esc_html_e( 'Changed by you', 'yalla-lms' ); ?></option>
			<option value="untranslated"><?php esc_html_e( 'Not translated yet', 'yalla-lms' ); ?></option>
		</select>
	</div>
	<div class="yli-stats" data-yli-stats aria-live="polite"></div>
</div>

<div class="yl-tile yl-card">
	<div class="yli-list" data-yli-list aria-live="polite"></div>
	<div class="yli-pager" data-yli-pager></div>
</div>

<div class="yli-foot">
	<?php $yl_form( 'reset', array(), __( 'Remove all my changes in this language', 'yalla-lms' ), 'yl-btn ghost', __( 'Remove every change you made in this language? The original translation comes back.', 'yalla-lms' ) ); ?>
</div>
<script type="application/json" id="yli-start">
<?php
echo wp_json_encode(
	array(
		'locale' => $yl_locale,
		'domain' => $yl_domain,
	)
);
?>
</script>
