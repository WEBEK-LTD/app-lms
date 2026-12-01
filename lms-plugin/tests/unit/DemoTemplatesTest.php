<?php
/**
 * Starter templates: every demo data set is complete, the English and Arabic
 * versions match, and every photo the import asks for is shipped.
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\Demo\Demo;
use YallaLMS\Demo\Photos;

final class DemoTemplatesTest extends TestCase {

	/** The shape of a data set that must be the same in both languages. */
	private static function shape( array $d ) {
		$out = array();
		foreach ( $d['courses'] as $slug => $c ) {
			$out[] = implode( ':', array( 'course', $slug, $c['category'], $c['instructor'], $c['co'], $c['level'], (string) $c['price'], (string) $c['sale'] ) );
			foreach ( $c['topics'] as $t ) {
				foreach ( $t['items'] as $it ) {
					$out[] = $it['type'] . ':' . ( isset( $it['slug'] ) ? $it['slug'] : $it['key'] );
				}
			}
		}
		foreach ( $d['exams'] as $key => $e ) {
			foreach ( $e['questions'] as $q ) {
				$out[] = 'q:' . $key . ':' . $q['type'] . ':' . $q['points'] . ':' . ( isset( $q['answers'] ) ? count( $q['answers'] ) : 0 );
			}
		}
		$out[] = 'assignments:' . implode( ',', array_keys( $d['assignments'] ) );
		$out[] = 'path:' . $d['path']['slug'] . ':' . implode( ',', $d['path']['courses'] );
		foreach ( $d['posts'] as $p ) {
			$out[] = 'post:' . $p['slug'] . ':' . $p['author'];
		}
		$out[] = 'people:' . implode( ',', array_keys( $d['instructors'] ) );
		$out[] = 'categories:' . implode( ',', array_keys( $d['categories'] ) );
		$out[] = 'faq:' . implode( ',', array_map( 'count', array_column( $d['faq'], 'items' ) ) );
		return $out;
	}

	public function test_there_are_at_least_six_templates_and_the_default_comes_first() {
		$t = Demo::templates();
		$this->assertGreaterThanOrEqual( 6, count( $t ) );
		$this->assertSame( Demo::DEFAULT_TEMPLATE, $t[0] );
		$this->assertSame( 'code', Demo::template( 'CODE' ) );
		$this->assertSame( Demo::DEFAULT_TEMPLATE, Demo::template( '../etc' ), 'unknown slugs fall back to the default' );
	}

	public function test_english_and_arabic_have_the_same_structure() {
		foreach ( Demo::templates() as $slug ) {
			$this->assertSame( self::shape( Demo::data( 'en', $slug ) ), self::shape( Demo::data( 'ar', $slug ) ), $slug );
		}
	}

	public function test_every_reference_resolves_and_every_photo_is_shipped() {
		foreach ( Demo::templates() as $slug ) {
			foreach ( array( 'en', 'ar' ) as $lang ) {
				$d = Demo::data( $lang, $slug );
				$this->assertNotEmpty( $d['story']['paragraphs'], "$slug/$lang story" );
				$this->assertCount( 4, $d['values']['items'], "$slug/$lang values" );
				foreach ( $d['courses'] as $c ) {
					$this->assertArrayHasKey( $c['instructor'], $d['instructors'] );
					$this->assertArrayHasKey( $c['category'], $d['categories'] );
					foreach ( $c['topics'] as $t ) {
						foreach ( $t['items'] as $it ) {
							if ( 'exam' === $it['type'] ) {
								$this->assertArrayHasKey( $it['key'], $d['exams'] );
							} elseif ( 'assignment' === $it['type'] ) {
								$this->assertArrayHasKey( $it['key'], $d['assignments'] );
							}
						}
					}
				}
				foreach ( $d['path']['courses'] as $c ) {
					$this->assertArrayHasKey( $c, $d['courses'] );
				}
				// Western digits only, in every language.
				$this->assertSame( 0, preg_match( '/[\x{0660}-\x{0669}\x{06F0}-\x{06F9}]/u', (string) json_encode( $d, JSON_UNESCAPED_UNICODE ) ), "$slug/$lang digits" );
			}
			$d    = Demo::data( 'en', $slug );
			$keys = array_merge( array_keys( $d['courses'] ), array( $d['path']['slug'], 'hero', 'why', 'about-1', 'about-2', 'about-3' ), array_column( $d['posts'], 'slug' ) );
			foreach ( $keys as $k ) {
				$this->assertNotSame( '', Photos::path( $k, $slug ), "$slug photo $k" );
			}
			$files = (array) glob( Photos::dir( $slug ) . '*.jpg' );
			$bytes = array_sum( array_map( 'filesize', $files ) );
			// About 250 KB a photo: near 3 MB for the usual 13, more for a template whose lessons show screenshots.
			$this->assertLessThan( 250000 * max( 13, count( $files ) ), $bytes, "$slug photos stay near 250 KB each" );
			foreach ( $files as $f ) {
				$this->assertLessThan( Photos::MAX_PHOTO, filesize( $f ), "$slug: a download keeps " . basename( $f ) );
			}
			$this->assertFileExists( Photos::dir( $slug ) . 'CREDITS.md' );
		}
	}

	/** Every text block of a data set the importer turns into HTML. */
	private static function texts( array $d ) {
		$out = array();
		foreach ( $d['courses'] as $c ) {
			$out = array_merge( $out, $c['content'] );
			foreach ( $c['topics'] as $t ) {
				foreach ( $t['items'] as $it ) {
					if ( isset( $it['body'] ) ) {
						$out = array_merge( $out, $it['body'] );
					}
				}
			}
		}
		foreach ( $d['assignments'] as $a ) {
			$out = array_merge( $out, $a['body'] );
		}
		$out = array_merge( $out, $d['path']['content'] );
		foreach ( $d['posts'] as $p ) {
			$out = array_merge( $out, $p['body'] );
		}
		return $out;
	}

	public function test_every_photo_shown_inside_a_lesson_or_post_is_shipped() {
		foreach ( Demo::templates() as $slug ) {
			foreach ( array( 'en', 'ar' ) as $lang ) {
				$lines = preg_grep( '/^!\[/', self::texts( Demo::data( $lang, $slug ) ) );
				foreach ( $lines as $line ) {
					$this->assertSame( 1, preg_match( '/^!\[[^\]]+\]\(([a-z0-9-]+)\.jpg\)$/', $line, $m ), "$slug/$lang: $line" );
					$this->assertNotSame( '', Photos::path( $m[1], $slug ), "$slug/$lang photo {$m[1]}" );
				}
			}
		}
		$this->assertNotEmpty( preg_grep( '/^!\[/', self::texts( Demo::data( 'ar', 'yalla-academy' ) ) ), 'Yalla Academy lessons show screenshots' );
	}

	public function test_photo_keys_cannot_leave_the_folder() {
		$this->assertSame( '', Photos::path( '../../yalla-lms', 'code' ) );
		$this->assertStringEndsWith( 'includes/demo/templates/code/photos/', Photos::dir( 'code' ) );
		$this->assertStringEndsWith( 'includes/demo/photos/', Photos::dir( Demo::DEFAULT_TEMPLATE ) );
	}

	public function test_every_template_but_the_default_has_a_photo_download_in_the_manifest() {
		foreach ( Demo::templates() as $slug ) {
			if ( Demo::DEFAULT_TEMPLATE === $slug ) {
				$this->assertNull( Photos::entry( $slug ), 'the default template ships its photos' );
				continue;
			}
			$e = Photos::entry( $slug );
			$this->assertNotNull( $e, "$slug is in includes/demo/templates/photos-manifest.php" );
			$this->assertMatchesRegularExpression( '/^[a-f0-9]{64}$/', $e['sha256'] );
			$this->assertSame( 'yalla-lms-template-photos-' . $slug . '.zip', $e['file'] );
			$this->assertGreaterThan( 0, $e['size'] );
			// The source keeps the photos; the manifest counts them.
			$this->assertCount( $e['photos'], (array) glob( Photos::bundled_dir( $slug ) . '*.jpg' ), "$slug photo count" );
		}
	}

	public function test_the_manifest_matches_the_built_photo_zips() {
		$json = YALLA_LMS_DIR . 'dist/template-photos/manifest.json';
		if ( ! is_readable( $json ) ) {
			$this->markTestSkipped( 'Run bin/build-template-photos.sh first.' );
		}
		foreach ( json_decode( (string) file_get_contents( $json ), true ) as $row ) {
			$e = Photos::entry( $row['slug'] );
			$this->assertSame( $row['sha256'], $e['sha256'], $row['slug'] );
			$this->assertSame( $row['size'], $e['size'], $row['slug'] );
		}
	}
}
