<?php
/**
 * Demo text to HTML (Demo::html()): paragraphs, headings and lists as
 * before, and now image lines, **bold**, links and numbered steps, all escaped.
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\Demo\Demo;

// phpcs:disable WordPress.NamingConventions.PrefixAllGlobals, Universal.Files.SeparateFunctionsFromOO -- test doubles of WordPress functions.
if ( ! function_exists( 'esc_html' ) ) {
	function esc_html( $t ) {
		return htmlspecialchars( (string) $t, ENT_QUOTES, 'UTF-8' );
	}
}
if ( ! function_exists( 'esc_attr' ) ) {
	function esc_attr( $t ) {
		return htmlspecialchars( (string) $t, ENT_QUOTES, 'UTF-8' );
	}
}
if ( ! function_exists( 'esc_url' ) ) {
	function esc_url( $url ) {
		return preg_match( '#^https?://#i', (string) $url ) ? htmlspecialchars( (string) $url, ENT_QUOTES, 'UTF-8' ) : '';
	}
}

final class DemoHtmlTest extends TestCase {

	/** Demo::html() as it was before images, bold, links and numbered lists. */
	private static function legacy( array $blocks ) {
		$out  = array();
		$list = array();
		foreach ( $blocks as $b ) {
			$b = (string) $b;
			if ( 0 === strpos( $b, '- ' ) ) {
				$list[] = '<li>' . esc_html( substr( $b, 2 ) ) . '</li>';
				continue;
			}
			if ( $list ) {
				$out[] = '<ul>' . implode( '', $list ) . '</ul>';
				$list  = array();
			}
			$out[] = 0 === strpos( $b, '## ' ) ? '<h2>' . esc_html( substr( $b, 3 ) ) . '</h2>' : '<p>' . esc_html( $b ) . '</p>';
		}
		if ( $list ) {
			$out[] = '<ul>' . implode( '', $list ) . '</ul>';
		}
		return implode( "\n\n", $out );
	}

	public function test_paragraphs_headings_and_lists_as_before() {
		$this->assertSame(
			"<p>Intro &amp; more</p>\n\n<h2>A &lt;heading&gt;</h2>\n\n<ul><li>one</li><li>two</li></ul>\n\n<p>End</p>",
			Demo::html( array( 'Intro & more', '## A <heading>', '- one', '- two', 'End' ) )
		);
	}

	public function test_every_other_template_imports_exactly_as_before() {
		foreach ( Demo::templates() as $slug ) {
			if ( 'yalla-academy' === $slug ) {
				continue;
			}
			foreach ( array( 'en', 'ar' ) as $lang ) {
				$d     = Demo::data( $lang, $slug );
				$lists = array( $d['path']['content'] );
				foreach ( $d['courses'] as $c ) {
					$lists[] = $c['content'];
					foreach ( $c['topics'] as $t ) {
						foreach ( $t['items'] as $it ) {
							if ( isset( $it['body'] ) ) {
								$lists[] = $it['body'];
							}
						}
					}
				}
				foreach ( $d['assignments'] as $a ) {
					$lists[] = $a['body'];
				}
				foreach ( $d['posts'] as $p ) {
					$lists[] = $p['body'];
				}
				foreach ( $d['exams'] as $e ) {
					$lists[] = array( $e['content'] );
				}
				foreach ( $lists as $blocks ) {
					$this->assertSame( self::legacy( $blocks ), Demo::html( $blocks ), "$slug/$lang" );
				}
			}
		}
	}

	public function test_text_is_escaped() {
		$this->assertSame( '<p>&lt;script&gt;alert(1)&lt;/script&gt; &quot;x&quot;</p>', Demo::html( array( '<script>alert(1)</script> "x"' ) ) );
		$this->assertSame( '<ul><li>&lt;b&gt;</li></ul>', Demo::html( array( '- <b>' ) ) );
	}

	public function test_bold() {
		$this->assertSame( '<p>Select <strong>Create my app</strong> and <strong>&lt;b&gt;</strong>.</p>', Demo::html( array( 'Select **Create my app** and **<b>**.' ) ) );
		$this->assertSame( '<h2>Step <strong>one</strong></h2>', Demo::html( array( '## Step **one**' ) ) );
		$this->assertSame( '<p>Not ** bold</p>', Demo::html( array( 'Not ** bold' ) ) );
	}

	public function test_links_to_yallapp_pages_go_to_the_yallapp_site_in_a_new_tab() {
		$this->assertSame(
			'<p>Guide: <a href="https://yallapp.com.tr/docs/yallapp-studio" target="_blank" rel="noopener">Yallapp Studio</a>.</p>',
			Demo::html( array( 'Guide: [Yallapp Studio](/docs/yallapp-studio).' ) )
		);
		$this->assertSame(
			'<p><a href="https://yallapp.com.tr/ar/docs/builds" target="_blank" rel="noopener">الإصدارات</a></p>',
			Demo::html( array( '[الإصدارات](/ar/docs/builds)' ) )
		);
		$this->assertSame(
			'<p>At <a href="https://community.yallapp.com.tr" target="_blank" rel="noopener">community.yallapp.com.tr</a></p>',
			Demo::html( array( 'At [community.yallapp.com.tr](https://community.yallapp.com.tr)' ) )
		);
	}

	public function test_bold_inside_links_and_links_inside_bold() {
		$this->assertSame(
			'<p><a href="https://yallapp.com.tr/docs/x" target="_blank" rel="noopener"><strong>X</strong></a></p>',
			Demo::html( array( '[**X**](/docs/x)' ) )
		);
		$this->assertSame(
			'<p><strong>See <a href="https://yallapp.com.tr/docs/x" target="_blank" rel="noopener">X</a></strong></p>',
			Demo::html( array( '**See [X](/docs/x)**' ) )
		);
	}

	public function test_unsafe_or_odd_links_keep_only_their_text() {
		$this->assertSame( '<p>Click me</p>', Demo::html( array( '[Click me](javascript:void)' ) ) );
		$this->assertSame( '<p>[Click me](javascript:alert(1))</p>', Demo::html( array( '[Click me](javascript:alert(1))' ) ) );
		$this->assertSame( '<p>Click me</p>', Demo::html( array( '[Click me](data:text/html,x)' ) ) );
		$this->assertSame( '<p>Click &lt;me&gt;</p>', Demo::html( array( '[Click <me>](//evil.example)' ) ) );
		$this->assertSame( '<p><a href="https://yallapp.com.tr/docs/a?b=&quot;c" target="_blank" rel="noopener">q</a></p>', Demo::html( array( '[q](/docs/a?b="c)' ) ) );
	}

	public function test_numbered_steps_become_an_ordered_list() {
		$this->assertSame(
			"<p>Do this:</p>\n\n<ol><li>Open <strong>Branding</strong>.</li><li>Save.</li></ol>\n\n<ul><li>A note</li></ul>\n\n<p>Done.</p>",
			Demo::html( array( 'Do this:', '1. Open **Branding**.', '2. Save.', '- A note', 'Done.' ) )
		);
	}

	public function test_image_lines_become_figures_from_the_callback() {
		$asked = array();
		$image = function ( $key, $alt ) use ( &$asked ) {
			$asked[] = array( $key, $alt );
			return 'missing' === $key ? null : array(
				'id'     => 42,
				'url'    => 'https://site.example/wp-content/uploads/yalla-demo-' . $key . '.jpg',
				'width'  => 1024,
				'height' => 640,
			);
		};
		$html  = Demo::html( array( 'Before', '![The "Studio" editor](shot-start-editor.jpg)', '![Gone](missing.jpg)', 'After' ), $image );
		$this->assertSame(
			"<p>Before</p>\n\n<figure class=\"wp-block-image size-large\"><img src=\"https://site.example/wp-content/uploads/yalla-demo-shot-start-editor.jpg\" alt=\"The &quot;Studio&quot; editor\" width=\"1024\" height=\"640\" class=\"wp-image-42\" /></figure>\n\n<p>After</p>",
			$html
		);
		$this->assertSame(
			array(
				array( 'shot-start-editor', 'The "Studio" editor' ),
				array( 'missing', 'Gone' ),
			),
			$asked
		);
	}

	public function test_image_lines_without_a_photo_are_left_out() {
		$this->assertSame( "<p>A</p>\n\n<p>B</p>", Demo::html( array( 'A', '![Alt](shot-x.jpg)', 'B' ) ) );
		$never = function () {
			throw new \RuntimeException( 'a bad key must not reach the callback' );
		};
		$this->assertSame( '', Demo::html( array( '![Alt](x"y.jpg)' ), $never ) );
		// An image inside a sentence is not an image line: no image, and no link to a file name.
		$this->assertSame( '<p>See !Alt here</p>', Demo::html( array( 'See ![Alt](shot-x.jpg) here' ), $never ) );
	}
}
