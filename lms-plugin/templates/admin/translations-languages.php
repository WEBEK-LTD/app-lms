<?php
/**
 * Translations › Languages (administrators): which languages the site is
 * read in and the code each one has in addresses.
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\I18n\Languages;
use YallaLMS\I18n\Overrides;

defined( 'ABSPATH' ) || exit;

$yl_set      = Languages::settings();
$yl_def      = Languages::default_locale();
$yl_pool     = Overrides::languages();
$yl_home     = untrailingslashit( (string) get_option( 'home' ) );
$yl_def_name = $yl_pool[ $yl_def ] ?? $yl_def;
?>
<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" class="yl-tile yl-card yli-langform">
	<input type="hidden" name="action" value="yalla_lms_tr_langs">
	<?php wp_nonce_field( 'yalla_lms_tr_langs' ); ?>
	<label class="yli-switch">
		<input type="checkbox" name="on" value="1" <?php checked( $yl_set['on'] ); ?>>
		<span><b><?php esc_html_e( 'Translate the site’s content', 'yalla-lms' ); ?></b><small><?php esc_html_e( 'Pages, posts, courses, lessons, products, categories, menus and the site’s name, each in every language you choose. Visitors switch language from the header; each language has its own address for search engines.', 'yalla-lms' ); ?></small></span>
	</label>

	<div class="yli-deflang">
		<?php UI::e_icon( 'globe', 18 ); ?>
		<div>
			<b>
			<?php
			/* translators: %s: language name */
			echo esc_html( sprintf( __( 'Main language: %s', 'yalla-lms' ), $yl_def_name ) );
			?>
			</b>
			<small><?php esc_html_e( 'The language you write the site in (Settings › General › Site Language). Its addresses have no language code.', 'yalla-lms' ); ?> <bdi dir="ltr"><?php echo esc_html( $yl_home . '/' ); ?></bdi></small>
		</div>
	</div>

	<h3 class="yli-h3"><?php esc_html_e( 'Other languages', 'yalla-lms' ); ?></h3>
	<div class="yli-langrows">
		<?php
		foreach ( $yl_pool as $yl_loc => $yl_name ) :
			if ( $yl_loc === $yl_def ) {
				continue;
			}
			$yl_on   = isset( $yl_set['langs'][ $yl_loc ] );
			$yl_slug = $yl_on ? $yl_set['langs'][ $yl_loc ] : strtolower( (string) strtok( $yl_loc, '_' ) );
			?>
		<div class="yli-langrow">
			<label class="yli-check"><input type="checkbox" name="langs[]" value="<?php echo esc_attr( $yl_loc ); ?>" <?php checked( $yl_on ); ?>><b><?php echo esc_html( $yl_name ); ?></b> <span class="yl-mut" dir="ltr"><?php echo esc_html( $yl_loc ); ?></span></label>
			<label class="yli-slug"><span><?php esc_html_e( 'Code in addresses', 'yalla-lms' ); ?></span><span class="yli-url" dir="ltr"><?php echo esc_html( $yl_home . '/' ); ?><input class="yl-field" name="slug[<?php echo esc_attr( $yl_loc ); ?>]" value="<?php echo esc_attr( $yl_slug ); ?>" pattern="[a-z][a-z0-9\-]{1,9}" maxlength="10" aria-label="<?php esc_attr_e( 'Code in addresses', 'yalla-lms' ); ?>">/</span></label>
		</div>
		<?php endforeach; ?>
		<div class="yli-langrow">
			<label class="yli-slug"><span><?php esc_html_e( 'Another language', 'yalla-lms' ); ?></span><input class="yl-field" name="new_locale" dir="ltr" placeholder="de_DE" pattern="[a-z]{2,3}(_[A-Z]{2})?" aria-label="<?php esc_attr_e( 'Language code', 'yalla-lms' ); ?>"></label>
			<p class="yl-mut"><?php esc_html_e( 'Write its code (for example de_DE or es_ES) and save; it is added and turned on.', 'yalla-lms' ); ?></p>
		</div>
	</div>
	<p class="yl-mut"><?php esc_html_e( 'When you save, WordPress’s own texts for a new language are downloaded where the server allows it. Yalla LMS and the Yalla theme come in Arabic, English and Turkish; other languages start from English and you translate them in Interface texts.', 'yalla-lms' ); ?></p>
	<div><button class="yl-btn pri" type="submit"><?php esc_html_e( 'Save languages', 'yalla-lms' ); ?></button></div>
</form>
