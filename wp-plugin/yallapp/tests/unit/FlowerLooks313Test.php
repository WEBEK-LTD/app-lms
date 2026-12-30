<?php
/**
 * 313 The flower shop's looks on a WordPress shop: the gift sentence, the products shown off on a
 * stage or as a flower to turn, the round Add to cart and a photo without its white backdrop
 * reach the app as the contract says; known values only, and the first two only where the site
 * sells products.
 *
 * @package Yallapp
 */

use PHPUnit\Framework\TestCase;
use Yallapp\Pages\Block_Resolver;
use Yallapp\Plugin;

class FlowerLooks313Test extends TestCase {

	/**
	 * The element served for this one, on a site that sells products or not.
	 *
	 * @param array $node Element as stored.
	 * @param bool  $shop Whether the site sells products.
	 * @return array|null
	 */
	private function served( array $node, $shop = true ) {
		$plugin         = ( new ReflectionClass( Plugin::class ) )->newInstanceWithoutConstructor();
		$resolver       = new class( $plugin ) extends Block_Resolver {
			/**
			 * Whether the site sells products.
			 *
			 * @var bool
			 */
			public $shop = true;

			public function serves( $source ) {
				return $this->shop && 'products' === $source;
			}

			public function items( $source, array $query, $fallback = false ) {
				return array(
					array(
						'source' => 'products',
						'id'     => '7',
						'title'  => 'Roses',
					),
				);
			}

			public function categories( $source ) {
				return array();
			}
		};
		$resolver->shop = $shop;
		$page           = $resolver->studio(
			array(
				'body' => array(
					'id'       => 'root',
					'type'     => 'column',
					'children' => array( array( 'id' => 'n' ) + $node ),
				),
			),
			'android',
			0,
			'en'
		);
		return $page['body']['children'][0] ?? null;
	}

	public function test_serves_the_gift_sentence_to_a_shop_only() {
		$this->assertSame( array( 'part' => 'bar' ), $this->served( array( 'type' => 'gift_sentence', 'gift_sentence' => array( 'part' => 'bar' ), 'pin' => 'bottom' ) )['gift_sentence'] );
		$this->assertSame( array( 'part' => 'sentence' ), $this->served( array( 'type' => 'gift_sentence', 'gift_sentence' => array( 'part' => 'poem' ) ) )['gift_sentence'] );
		$this->assertNull( $this->served( array( 'type' => 'gift_sentence' ), false ) );
	}

	public function test_serves_a_showcase_with_known_values() {
		$list = array(
			'type'   => 'items',
			'source' => 'products',
			'title'  => 'Blooms',
			'query'  => array( 'limit' => 5 ),
		);
		$node = $this->served(
			$list + array(
				'add_button' => 'compact',
				'showcase'   => array(
					'style'       => 'stage',
					'height'      => 9000,
					'petals'      => false,
					'accent'      => '#D94A72',
					'dark_accent' => 'red',
				),
			)
		);
		$this->assertSame(
			array(
				'style'  => 'stage',
				'height' => 640,
				'petals' => false,
				'accent' => '#D94A72',
			),
			$node['showcase']
		);
		$this->assertSame( 'Blooms', $node['title'] );
		$this->assertSame( 'compact', $node['add_button'] );
		$this->assertCount( 1, $node['items'] );
		$plain = $this->served( $list + array( 'showcase' => array( 'style' => 'wheel' ), 'add_button' => 'huge' ) );
		$this->assertArrayNotHasKey( 'showcase', $plain );
		$this->assertArrayNotHasKey( 'add_button', $plain );
	}

	public function test_serves_a_photo_without_its_backdrop() {
		$image = array(
			'type'      => 'image',
			'image_url' => 'https://shop.test/a.jpg',
		);
		$this->assertTrue( $this->served( $image + array( 'cutout' => true ) )['cutout'] );
		$this->assertArrayNotHasKey( 'cutout', $this->served( $image + array( 'cutout' => 'yes' ) ) );
	}
}
