<?php
/**
 * 121 A Yallapp Studio project's sign-in screen and account menu, from the license check.
 *
 * @package Yallapp
 */

use PHPUnit\Framework\TestCase;
use Yallapp\Pages\Studio_Screens;

class StudioScreens121Test extends TestCase {

	public function test_keeps_the_sign_in_screen_and_the_menu_as_designed() {
		$screens = Studio_Screens::of_status(
			array(
				'screens' => array(
					'sign_in'      => array(
						'style'     => 'photo',
						'image_url' => 'https://yallapp.test/m/hero.jpg',
						'title'     => array(
							'en' => ' Welcome back ',
							'ar' => 'أهلا بعودتك',
						),
						'subtitle'  => array( 'en' => 'Sign in to keep learning.' ),
						'show_logo' => false,
					),
					'account_menu' => array(
						'header' => 'night',
						'accent' => '#d9b36c',
						'items'  => array(
							array(
								'key'    => 'certificates',
								'hidden' => false,
								'label'  => array( 'en' => 'My certificates' ),
								'icon'   => 'workspace_premium',
							),
							array(
								'key'    => 'link',
								'hidden' => false,
								'label'  => array( 'en' => 'Our blog' ),
								'icon'   => null,
								'url'    => 'https://academy.test/blog',
							),
						),
					),
				),
			)
		);
		$this->assertSame( 'photo', $screens['sign_in']['style'] );
		$this->assertSame( 'https://yallapp.test/m/hero.jpg', $screens['sign_in']['image_url'] );
		$this->assertSame(
			array(
				'en' => 'Welcome back',
				'ar' => 'أهلا بعودتك',
			),
			$screens['sign_in']['title']
		);
		$this->assertFalse( $screens['sign_in']['show_logo'] );
		$this->assertSame( 'night', $screens['account_menu']['header'] );
		$this->assertSame( '#D9B36C', $screens['account_menu']['accent'] );
		$this->assertSame( array( 'certificates', 'link' ), array_column( $screens['account_menu']['items'], 'key' ) );
		$this->assertSame( 'https://academy.test/blog', $screens['account_menu']['items'][1]['url'] );
		// 123 The premium academy's sign-in.
		$premium = Studio_Screens::of_status( array( 'screens' => array( 'sign_in' => array( 'style' => 'premium' ) ) ) );
		$this->assertSame( 'premium', $premium['sign_in']['style'] );
		// 258 The band (Bedo Pro's template).
		$band = Studio_Screens::of_status( array( 'screens' => array( 'sign_in' => array( 'style' => 'band' ) ) ) );
		$this->assertSame( 'band', $band['sign_in']['style'] );
		$this->assertArrayNotHasKey( 'register_url', $band['sign_in'] );
		// 258 Its first field's name and its Create account page; not https, none.
		$own = Studio_Screens::of_status(
			array(
				'screens' => array(
					'sign_in' => array(
						'style'        => 'band',
						'email_label'  => array(
							'en' => 'Email or username',
							'ar' => 'البريد الإلكتروني أو اسم المستخدم',
						),
						'register_url' => 'https://academy.test/student-registration/',
					),
				),
			)
		);
		$this->assertSame( 'Email or username', $own['sign_in']['email_label']['en'] );
		$this->assertSame( 'https://academy.test/student-registration/', $own['sign_in']['register_url'] );
		$plain = Studio_Screens::of_status(
			array(
				'screens' => array(
					'sign_in' => array(
						'style'        => 'band',
						'register_url' => 'http://academy.test/register',
					),
				),
			)
		);
		$this->assertArrayNotHasKey( 'register_url', $plain['sign_in'] );
		// 258 Only a page on this site that doesn't sell or take payments.
		foreach ( array( 'https://evil.test/register/', 'https://academy.test/checkout/', 'https://academy.test/?page_id=12', 'https://academy.test/%D8%A7%D9%84%D8%AF%D9%81%D8%B9/' ) as $url ) {
			$other = Studio_Screens::of_status(
				array(
					'screens' => array(
						'sign_in' => array(
							'style'        => 'band',
							'register_url' => $url,
						),
					),
				)
			);
			$this->assertArrayNotHasKey( 'register_url', $other['sign_in'], $url );
		}
		// 123 The premium academy's account header.
		$academy = Studio_Screens::of_status( array( 'screens' => array( 'account_menu' => array( 'header' => 'academy' ) ) ) );
		$this->assertSame( 'academy', $academy['account_menu']['header'] );
	}

	public function test_leaves_out_what_isnt_well_formed_and_sends_nothing_without_screens() {
		$screens = Studio_Screens::of_status(
			array(
				'screens' => array(
					'sign_in'      => array(
						'style'     => 'hologram',
						'image_url' => 'https://x.test/a.jpg',
					),
					'account_menu' => array(
						'header' => 'cover',
						'accent' => 'gold',
						'items'  => array(
							array( 'key' => 'teleport' ),
							array(
								'key' => 'link',
								'url' => 'javascript:alert(1)',
							),
							array(
								'key'   => 'settings',
								'icon'  => '<b>',
								'label' => array( 'en' => '<script>x</script>Settings' ),
							),
						),
					),
				),
			)
		);
		$this->assertArrayNotHasKey( 'sign_in', $screens );
		$this->assertArrayNotHasKey( 'accent', $screens['account_menu'] );
		$this->assertSame( array( 'settings' ), array_column( $screens['account_menu']['items'], 'key' ) );
		$this->assertNull( $screens['account_menu']['items'][0]['icon'] );
		$this->assertStringNotContainsString( '<', $screens['account_menu']['items'][0]['label']['en'] );
		$this->assertNull( Studio_Screens::of_status( array() ) );
		// 122 The courses' card: known looks and facts only.
		$card = Studio_Screens::of_status(
			array(
				'screens' => array(
					'course_card' => array(
						'style'  => 'cover',
						'radius' => 20,
						'hide'   => array( 'lessons', 'teleport', 'lessons' ),
					),
				),
			)
		);
		$this->assertSame(
			array(
				'style'  => 'cover',
				'hide'   => array( 'lessons' ),
				'radius' => 20,
			),
			$card['course_card']
		);
		$this->assertNull( Studio_Screens::of_status( array( 'screens' => array( 'course_card' => array( 'style' => 'hologram' ) ) ) ) );
		// 122 A course's page.
		$page = Studio_Screens::of_status(
			array(
				'screens' => array(
					'course_page' => array(
						'cover'     => 'full',
						'bar'       => 'neon',
						'first_tab' => 'curriculum',
						'hide'      => array( 'reviews', 'x' ),
					),
				),
			)
		);
		$this->assertSame(
			array(
				'cover'     => 'full',
				'bar'       => 'classic',
				'hide'      => array( 'reviews' ),
				'first_tab' => 'curriculum',
			),
			$page['course_page']
		);
		$this->assertNull( Studio_Screens::of_status( array( 'screens' => 'none' ) ) );
		// 123 The screens' own looks: the known ones with their one look.
		$looks = Studio_Screens::of_status(
			array(
				'screens' => array(
					'course_card' => array( 'style' => 'premium' ),
					'looks'       => array(
						'catalog'    => 'explore',
						'my_courses' => 'premium',
						'lesson'     => 'neon',
						'teleport'   => 'premium',
					),
				),
			)
		);
		$this->assertSame( 'premium', $looks['course_card']['style'] );
		$this->assertSame(
			array(
				'catalog'    => 'explore',
				'my_courses' => 'premium',
			),
			$looks['looks']
		);
		// 258 B Or the catalog as a contact sheet.
		$sheet = Studio_Screens::of_status( array( 'screens' => array( 'looks' => array( 'catalog' => 'sheet' ) ) ) );
		$this->assertSame( array( 'catalog' => 'sheet' ), $sheet['looks'] );
	}

	public function test_keeps_the_settings_cards_the_menu_groups_the_grouped_notifications_and_the_search_page() {
		$out = Studio_Screens::of_status(
			array(
				'screens' => array(
					'account_menu' => array(
						'header' => 'ledger',
						'list'   => 'tiles',
						'items'  => array(
							array(
								'key'     => 'my_courses',
								'hidden'  => false,
								'section' => array( 'en' => 'Learning' ),
							),
							array(
								'key'    => 'devices',
								'hidden' => false,
							),
						),
					),
					'looks'        => array( 'notifications' => 'grouped' ),
					'settings'     => array(
						'look'   => 'cards',
						'alerts' => array(
							array(
								'key'    => 'daily_reminder',
								'hidden' => false,
								'title'  => array( 'en' => 'Study reminders' ),
								'line'   => array( 'en' => 'A nudge.' ),
							),
							array(
								'key'    => 'daily_reminder',
								'hidden' => true,
							),
							array( 'key' => 'nope' ),
						),
					),
					'search'       => array( 'suggestions' => array( array( 'en' => 'OSCE' ), array( 'en' => '' ) ) ),
				),
			)
		);
		$this->assertSame( 'tiles', $out['account_menu']['list'] );
		$this->assertSame( array( 'en' => 'Learning' ), $out['account_menu']['items'][0]['section'] );
		$this->assertArrayNotHasKey( 'section', $out['account_menu']['items'][1] );
		$this->assertSame( 'devices', $out['account_menu']['items'][1]['key'] );
		$this->assertSame( array( 'notifications' => 'grouped' ), $out['looks'] );
		$this->assertCount( 1, $out['settings']['alerts'] );
		$this->assertSame( array( 'en' => 'Study reminders' ), $out['settings']['alerts'][0]['title'] );
		$this->assertSame( array( array( 'en' => 'OSCE' ) ), $out['search']['suggestions'] );
	}
}
