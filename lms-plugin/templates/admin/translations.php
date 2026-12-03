<?php
/**
 * Yalla Admin › Translations: the site's content in every language, the
 * interface texts, and (administrators) the site's languages.
 *
 * @package YallaLMS
 */

use YallaLMS\Admin\Yalla_Admin;
use YallaLMS\I18n\Languages;

defined( 'ABSPATH' ) || exit;

// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- which tab to show.
$yl_tab  = isset( $_GET['tab'] ) ? sanitize_key( wp_unslash( $_GET['tab'] ) ) : 'content';
$yl_tabs = array(
	'content' => __( 'Content', 'yalla-lms' ),
	'texts'   => __( 'Interface texts', 'yalla-lms' ),
);
if ( current_user_can( 'manage_options' ) ) {
	$yl_tabs['languages'] = __( 'Languages', 'yalla-lms' );
}
if ( 'edit' !== $yl_tab && ! isset( $yl_tabs[ $yl_tab ] ) ) {
	$yl_tab = 'content';
}
?>
<div class="yl-hd">
<div><div class="yl-mut" style="font-size:14px"><?php esc_html_e( 'Your site, in every language', 'yalla-lms' ); ?></div><h1 class="yl-h1"><?php esc_html_e( 'Translations', 'yalla-lms' ); ?></h1></div>
<?php if ( Languages::active() ) : ?>
<div class="yli-on"><span class="yl-tag ok"><?php esc_html_e( 'Content in several languages', 'yalla-lms' ); ?></span>
	<?php
	foreach ( Languages::all() as $yl_l ) {
		echo '<span class="yl-tag" dir="ltr">' . esc_html( $yl_l['default'] ? $yl_l['name'] : '/' . $yl_l['slug'] . '/ ' . $yl_l['name'] ) . '</span>';
	}
	?>
</div>
<?php endif; ?>
</div>
<div class="yl-tabsbar"><nav class="yl-ptabs">
	<?php foreach ( $yl_tabs as $yl_k => $yl_label ) : ?>
	<a class="<?php echo ( $yl_k === $yl_tab || ( 'edit' === $yl_tab && 'content' === $yl_k ) ) ? 'on' : ''; ?>" href="<?php echo esc_url( Yalla_Admin::url( 'translations', array( 'tab' => $yl_k ) ) ); ?>"><?php echo esc_html( $yl_label ); ?></a>
	<?php endforeach; ?>
</nav></div>
<?php
$yl_part = array(
	'content'   => 'translations-content',
	'edit'      => 'translations-edit',
	'texts'     => 'translations-texts',
	'languages' => 'translations-languages',
);
require __DIR__ . '/' . $yl_part[ $yl_tab ] . '.php';
