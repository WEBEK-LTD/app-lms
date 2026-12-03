<?php
/**
 * Yalla Admin › Translations: keys, cleaning of the site's wording, language
 * codes and plural rules.
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\I18n\Overrides;

if ( ! function_exists( 'wp_check_invalid_utf8' ) ) {
	function wp_check_invalid_utf8( $text ) {
		return mb_check_encoding( (string) $text, 'UTF-8' ) ? (string) $text : '';
	}
}

final class TranslationsTest extends TestCase {

	public function test_key_joins_context_like_gettext() {
		$this->assertSame( 'Save', Overrides::key( 'Save' ) );
		$this->assertSame( "button\4Save", Overrides::key( 'Save', 'button' ) );
	}

	public function test_language_codes() {
		$this->assertSame( 'fr_FR', Overrides::clean_locale( 'fr_FR' ) );
		$this->assertSame( 'ar', Overrides::clean_locale( 'ar' ) );
		$this->assertSame( 'de_DE_formal', Overrides::clean_locale( 'de_DE_formal' ) );
		$this->assertSame( '', Overrides::clean_locale( 'fr-FR' ) );
		$this->assertSame( '', Overrides::clean_locale( '../etc' ) );
		$this->assertSame( '', Overrides::clean_locale( 'FR_fr' ) );
	}

	public function test_wording_is_cleaned_without_touching_plain_text() {
		$this->assertSame( 'Tom & Jerry: 5 > 3', Overrides::clean_text( 'Tom & Jerry: 5 > 3' ) );
		$this->assertSame( 'ab', Overrides::clean_text( "a\x00b" ) );
		$this->assertSame( "line\nnext", Overrides::clean_text( "line\nnext" ) );
		$this->assertSame( 4000, mb_strlen( Overrides::clean_text( str_repeat( 'ب', 5000 ) ) ) );
	}

	public function test_plural_rules() {
		$this->assertSame( 6, Overrides::plural_count( 'yalla-lms', 'ar' ) );
		$this->assertSame( 2, Overrides::plural_count( 'yalla-lms', 'fr_FR' ) );
		$this->assertSame( 2, Overrides::plural_count( 'yalla-lms', 'en_US' ) );
		$this->assertSame( 3, Overrides::plural_count( 'yalla-lms', 'ru_RU' ) );
		$this->assertSame( 2, Overrides::plural_count( 'yalla-lms', 'xx_YY' ) );
		$this->assertSame( 'n > 1', Overrides::plural_rule( 'fr_FR' )[1] );
		$this->assertSame( 'n != 1', Overrides::plural_rule( 'pt_PT' )[1] );
		$this->assertSame( 'n > 1', Overrides::plural_rule( 'pt_BR' )[1] );
	}

	public function test_plural_pick_follows_the_language() {
		if ( ! class_exists( 'Plural_Forms' ) ) {
			$file = getenv( 'YALLA_LMS_WP_LOAD' ) ? dirname( (string) getenv( 'YALLA_LMS_WP_LOAD' ) ) . '/wp-includes/pomo/plural-forms.php' : '/tmp/wp/wp-includes/pomo/plural-forms.php';
			if ( ! is_readable( $file ) ) {
				$this->assertSame( 0, Overrides::plural_index( 'en_US', 1 ) );
				$this->assertSame( 1, Overrides::plural_index( 'en_US', 5 ) );
				return;
			}
			require_once $file;
		}
		$ar = array();
		foreach ( array( 0, 1, 2, 3, 10, 11, 99, 100, 102 ) as $n ) {
			$ar[] = Overrides::plural_index( 'ar', $n );
		}
		$this->assertSame( array( 0, 1, 2, 3, 3, 4, 4, 5, 5 ), $ar );
		$this->assertSame( 0, Overrides::plural_index( 'fr_FR', 0 ) );
		$this->assertSame( 1, Overrides::plural_index( 'fr_FR', 2 ) );
		$this->assertSame( 1, Overrides::plural_index( 'en_US', 0 ) );
		$this->assertSame( 0, Overrides::plural_index( 'en_US', 1 ) );
	}
}
