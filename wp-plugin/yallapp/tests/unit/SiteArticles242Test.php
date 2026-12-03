<?php
/**
 * 242.9 The articles written in the Yallapp dashboard, merged with the site's posts.
 *
 * @package Yallapp
 */

use PHPUnit\Framework\TestCase;
use Yallapp\News\Articles;
use Yallapp\News\Site_Articles;

class SiteArticles242Test extends TestCase {

	private static function dashboard( $id, $date, array $extra = array() ) {
		return array_merge(
			array(
				'id'           => 'y-' . $id,
				'title'        => 'Dashboard ' . $id,
				'excerpt'      => 'Written in Yallapp',
				'author'       => 'Nour',
				'published_at' => $date,
				'image_url'    => 'https://yallapp.com.tr/api/v1/assets/a' . $id,
				'categories'   => array(
					array(
						'id'   => 'y-7',
						'name' => 'Campus',
					),
				),
				'url'          => null,
				'featured'     => false,
				'render_mode'  => 'native',
				'html'         => '<p>Hi</p>',
				'webview_url'  => null,
				'embeds'       => array(),
			),
			$extra
		);
	}

	private static function post( $id, $date ) {
		return array(
			'id'           => (string) $id,
			'title'        => 'Post ' . $id,
			'published_at' => $date,
		);
	}

	public function test_ids() {
		$this->assertTrue( Site_Articles::is_id( 'y-12' ) );
		foreach ( array( '12', 'y-', 'y-0', 'y-1a', 'x-12', 12, null, 'y-12 ' ) as $bad ) {
			$this->assertFalse( Site_Articles::is_id( $bad ), var_export( $bad, true ) );
		}
	}

	public function test_keeps_well_formed_articles_newest_first() {
		$clean = Site_Articles::clean(
			array(
				self::dashboard( 1, '2026-12-01T10:00:00.000Z' ),
				self::dashboard( 2, '2026-12-03T10:00:00.000Z', array( 'image_url' => 'http://insecure.test/a.jpg' ) ),
				array( 'id' => '99', 'title' => 'A post ID' ),
				array( 'id' => 'y-3' ),
				'nonsense',
			)
		);
		$this->assertSame( array( 'y-2', 'y-1' ), array_column( $clean, 'id' ) );
		$this->assertSame( '2026-12-03T10:00:00Z', $clean[0]['published_at'] );
		$this->assertNull( $clean[0]['image_url'] );
		$this->assertSame( 'native', $clean[0]['render_mode'] );
		$this->assertNull( $clean[0]['webview_url'] );
		$this->assertNull( $clean[0]['url'] );
	}

	public function test_matches_what_a_list_asks_for() {
		$all = Site_Articles::clean(
			array(
				self::dashboard( 1, '2026-12-01T10:00:00Z', array( 'title' => 'Open day' ) ),
				self::dashboard( 2, '2026-12-02T10:00:00Z', array( 'featured' => true ) ),
			)
		);
		$this->assertSame( array( 'y-2', 'y-1' ), array_column( Site_Articles::matching( $all, array() ), 'id' ) );
		$this->assertArrayNotHasKey( 'html', Site_Articles::matching( $all, array() )[0] );
		// A site category: the site's posts only.
		$this->assertSame( array(), Site_Articles::matching( $all, array( 'category' => 4 ) ) );
		$this->assertSame( array( 'y-1' ), array_column( Site_Articles::matching( $all, array( 'search' => 'OPEN' ) ), 'id' ) );
		$this->assertSame( array( 'y-2' ), array_column( Site_Articles::matching( $all, array( 'featured' => true ) ), 'id' ) );
		$this->assertSame( array( 'y-1' ), array_column( Site_Articles::matching( $all, array( 'ids' => array( '5', 'y-1' ) ) ), 'id' ) );
		$this->assertSame( array(), Site_Articles::matching( $all, array( 'ids' => array( '5' ) ) ) );
	}

	public function test_merges_pages_newest_first() {
		$posts = array( self::post( 30, '2026-12-05T00:00:00Z' ), self::post( 20, '2026-12-03T00:00:00Z' ), self::post( 10, '2026-12-01T00:00:00Z' ) );
		$extra = array( self::dashboard( 2, '2026-12-04T00:00:00Z' ), self::dashboard( 1, '2026-12-02T00:00:00Z' ) );
		$first = Site_Articles::merge( $posts, 3, $extra, 1, 2 );
		$this->assertSame( array( '30', 'y-2' ), array_column( $first['items'], 'id' ) );
		$this->assertSame( 5, $first['total'] );
		$this->assertSame( array( '20', 'y-1' ), array_column( Site_Articles::merge( $posts, 3, $extra, 2, 2 )['items'], 'id' ) );
		$this->assertSame( array( '10' ), array_column( Site_Articles::merge( $posts, 3, $extra, 3, 2 )['items'], 'id' ) );
		$this->assertSame( array(), Site_Articles::merge( $posts, 3, $extra, 4, 2 )['items'] );
	}

	public function test_finds_one_by_its_id_and_nothing_else() {
		$site = new Site_Articles( null, array( self::dashboard( 4, '2026-12-01T00:00:00Z' ) ) );
		$this->assertSame( 'y-4', $site->find( 'y-4' )['id'] );
		$this->assertNull( $site->find( 'y-5' ) );
		$this->assertNull( $site->find( '4' ) );
		// No license client and nothing given: nothing, and no call.
		$this->assertSame( array(), ( new Site_Articles() )->all() );
	}

	public function test_a_merged_page_reads_more_posts_than_a_page() {
		$this->assertSame( 50, Articles::query_args( array( 'per_page' => 200 ) )['posts_per_page'] );
		$this->assertSame( 200, Articles::query_args( array( 'per_page' => 200, 'merging' => true ) )['posts_per_page'] );
		$this->assertSame( Articles::MERGE_MAX, Articles::query_args( array( 'per_page' => 9999, 'merging' => true ) )['posts_per_page'] );
	}
}
