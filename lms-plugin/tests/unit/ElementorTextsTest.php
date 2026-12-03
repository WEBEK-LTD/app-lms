<?php
/**
 * The words of an Elementor page: which settings are texts, their places,
 * putting translated texts back and keeping the original's element ids.
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\I18n\Content_Admin;
use YallaLMS\I18n\Elementor_Texts;

final class ElementorTextsTest extends TestCase {

	/** A small page: a container with a heading, a text and a repeater. */
	private static function page( $heading = 'Learn to build apps', $id = 'a1' ) {
		return array(
			array(
				'id'       => $id,
				'elType'   => 'container',
				'settings' => array(
					'content_width' => 'boxed',
					'_css_classes'  => 'yl-hero',
				),
				'elements' => array(
					array(
						'id'         => $id . 'h',
						'elType'     => 'widget',
						'widgetType' => 'heading',
						'settings'   => array(
							'title'       => $heading,
							'header_size' => 'h2',
							'title_color' => '#112233',
							'align'       => 'center',
						),
						'elements'   => array(),
					),
					array(
						'id'         => $id . 't',
						'elType'     => 'widget',
						'widgetType' => 'text-editor',
						'settings'   => array( 'editor' => '<p>Start from a <b>demo</b>.</p>' ),
						'elements'   => array(),
					),
					array(
						'id'         => $id . 'r',
						'elType'     => 'widget',
						'widgetType' => 'yalla-faq',
						'settings'   => array(
							'items' => array(
								array(
									'_id'      => 'q1',
									'question' => 'Is it free?',
									'answer'   => 'Yes, every course is free.',
								),
								array(
									'_id'      => 'q2',
									'question' => 'Do I need a Mac?',
									'answer'   => 'No.',
								),
							),
							'link'  => array( 'url' => 'https://example.com/x' ),
						),
						'elements'   => array(),
					),
				),
			),
		);
	}

	public function test_only_words_count_as_texts() {
		$this->assertTrue( Elementor_Texts::is_text( 'title', 'Learn to build apps' ) );
		$this->assertTrue( Elementor_Texts::is_text( 'btn1', 'Start' ) );
		$this->assertTrue( Elementor_Texts::is_text( 'title', 'ابدأ الآن' ) );
		$this->assertFalse( Elementor_Texts::is_text( 'header_size', 'h2' ) );
		$this->assertFalse( Elementor_Texts::is_text( 'title_color', 'Dark blue' ) );
		$this->assertFalse( Elementor_Texts::is_text( '_css_classes', 'yl hero' ) );
		$this->assertFalse( Elementor_Texts::is_text( 'title', 'center' ) );
		$this->assertFalse( Elementor_Texts::is_text( 'title', 'https://example.com/a b' ) );
		$this->assertFalse( Elementor_Texts::is_text( 'title', '#fff' ) );
		$this->assertFalse( Elementor_Texts::is_text( 'title', '12px' ) );
		$this->assertFalse( Elementor_Texts::is_text( 'title', '2026' ) );
		$this->assertFalse( Elementor_Texts::is_text( 'title', array( 'x' ) ) );
	}

	public function test_texts_have_places_in_page_order() {
		$this->assertSame(
			array(
				'a1h/title'                => 'Learn to build apps',
				'a1t/editor'               => '<p>Start from a <b>demo</b>.</p>',
				'a1r/items#q1/question'    => 'Is it free?',
				'a1r/items#q1/answer'      => 'Yes, every course is free.',
				'a1r/items#q2/question'    => 'Do I need a Mac?',
				'a1r/items#q2/answer'      => 'No.',
			),
			Elementor_Texts::texts( self::page() )
		);
	}

	public function test_translated_texts_go_back_in_their_places() {
		$page = Elementor_Texts::apply(
			self::page(),
			array(
				'a1h/title'             => 'تعلّم بناء التطبيقات',
				'a1r/items#q2/answer'   => 'لا.',
				'a1t/editor'            => '   ',
				'not/there'             => 'x',
			)
		);
		$t    = Elementor_Texts::texts( $page );
		$this->assertSame( 'تعلّم بناء التطبيقات', $t['a1h/title'] );
		$this->assertSame( 'لا.', $t['a1r/items#q2/answer'] );
		// Empty keeps the original; everything that isn't a text is untouched.
		$this->assertSame( '<p>Start from a <b>demo</b>.</p>', $t['a1t/editor'] );
		$this->assertSame( '#112233', $page[0]['elements'][0]['settings']['title_color'] );
		$this->assertSame( array( 'url' => 'https://example.com/x' ), $page[0]['elements'][2]['settings']['link'] );
		$this->assertSame( 'yl-hero', $page[0]['settings']['_css_classes'] );
	}

	public function test_a_copy_built_again_takes_the_original_ids() {
		$copy = Elementor_Texts::adopt_ids( self::page(), self::page( 'تعلّم بناء التطبيقات', 'zz' ) );
		$this->assertSame( Elementor_Texts::ids( self::page() ), Elementor_Texts::ids( $copy ) );
		$this->assertSame( array( 'a1', 'a1h', 'a1t', 'a1r' ), Elementor_Texts::ids( $copy ) );
		$this->assertSame( 'تعلّم بناء التطبيقات', $copy[0]['elements'][0]['settings']['title'] );
	}

	public function test_a_different_layout_keeps_its_own_ids() {
		$other = self::page( 'X', 'zz' );
		array_pop( $other[0]['elements'] );
		$this->assertSame( $other, Elementor_Texts::adopt_ids( self::page(), $other ) );
	}

	public function test_a_posted_layout_is_never_taken_as_is() {
		$posted = array(
			'title'     => 'تعلّم',
			'elementor' => '[{"id":"a1","elType":"widget","settings":{"link":{"url":"javascript:alert(1)"}}}]',
		);
		$this->assertSame( array( 'title' => 'تعلّم' ), Content_Admin::form_fields( $posted ) );
		$this->assertSame( array(), Content_Admin::form_fields( array( 'elementor' => '[]' ) ) );
	}
}
