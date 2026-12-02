<?php
/**
 * Ready-made campaign designs. Each is a list of builder blocks (fully
 * editable once picked) with short sample text for an online academy, in the
 * site's language. They take the brand colour and logo from Settings ›
 * Design, the academy's own courses when it has them, and otherwise the
 * plugin's own CC0 photos (assets/email).
 *
 * @package YallaLMS
 */

namespace YallaLMS\Marketing;

defined( 'ABSPATH' ) || exit;

final class Templates {

	/** Template keys, in gallery order. */
	const KEYS = array( 'launch', 'offer', 'digest', 'welcome', 'bundle', 'live', 'event', 'comeback', 'certificate', 'testimonial', 'letter' );

	/** @var callable|null Finds published courses (tests replace it). */
	public static $courses = null;

	/**
	 * Names and one-line descriptions for the gallery.
	 *
	 * @return array<string, array{name:string, desc:string}>
	 */
	public static function catalog() {
		return array(
			'launch'      => array(
				'name' => __( 'New course launch', 'yalla-lms' ),
				'desc' => __( 'Large image, what students will learn, price and button.', 'yalla-lms' ),
			),
			'offer'       => array(
				'name' => __( 'Limited offer', 'yalla-lms' ),
				'desc' => __( 'A big discount figure, a coupon code and an end date.', 'yalla-lms' ),
			),
			'digest'      => array(
				'name' => __( 'Weekly digest', 'yalla-lms' ),
				'desc' => __( 'A newsletter with three short stories.', 'yalla-lms' ),
			),
			'welcome'     => array(
				'name' => __( 'Welcome', 'yalla-lms' ),
				'desc' => __( 'Three steps to get started.', 'yalla-lms' ),
			),
			'bundle'      => array(
				'name' => __( 'Course bundle', 'yalla-lms' ),
				'desc' => __( 'Courses side by side, one price.', 'yalla-lms' ),
			),
			'live'        => array(
				'name' => __( 'Live class invitation', 'yalla-lms' ),
				'desc' => __( 'Date, time and a join button.', 'yalla-lms' ),
			),
			'event'       => array(
				'name' => __( 'Announcement', 'yalla-lms' ),
				'desc' => __( 'Centred and minimal, for news that matters.', 'yalla-lms' ),
			),
			'comeback'    => array(
				'name' => __( 'We miss you', 'yalla-lms' ),
				'desc' => __( 'Bring students back to their course.', 'yalla-lms' ),
			),
			'certificate' => array(
				'name' => __( 'Congratulations', 'yalla-lms' ),
				'desc' => __( 'Celebrate a finished course and a certificate.', 'yalla-lms' ),
			),
			'testimonial' => array(
				'name' => __( 'Student stories', 'yalla-lms' ),
				'desc' => __( 'A student’s words, a rating and the course.', 'yalla-lms' ),
			),
			'letter'      => array(
				'name' => __( 'Personal letter', 'yalla-lms' ),
				'desc' => __( 'A plain note from the founder, signed.', 'yalla-lms' ),
			),
		);
	}

	/**
	 * A template's blocks.
	 *
	 * @param string $key Template.
	 * @return array[] Clean blocks.
	 */
	public static function blocks( $key ) {
		$key = in_array( $key, self::KEYS, true ) ? $key : 'launch';
		return Email_Builder::clean_blocks( call_user_func( array( __CLASS__, 'tpl_' . $key ) ) );
	}

	/**
	 * A suggested subject and preheader.
	 *
	 * @param string $key Template.
	 * @return array{subject:string, preheader:string}
	 */
	public static function subject( $key ) {
		$map = array(
			'launch'      => array( __( 'A new course is open', 'yalla-lms' ), __( 'See what you will learn and join today.', 'yalla-lms' ) ),
			'offer'       => array( __( 'An offer for you, this week only', 'yalla-lms' ), __( 'Use your code at checkout before it ends.', 'yalla-lms' ) ),
			'digest'      => array( __( 'This week at {site_name}', 'yalla-lms' ), __( 'Three short reads for your week.', 'yalla-lms' ) ),
			'welcome'     => array( __( 'Welcome to {site_name}', 'yalla-lms' ), __( 'Three steps to get started.', 'yalla-lms' ) ),
			'bundle'      => array( __( 'Three courses, one price', 'yalla-lms' ), __( 'Learn more and pay less with a bundle.', 'yalla-lms' ) ),
			'live'        => array( __( 'You are invited to a live class', 'yalla-lms' ), __( 'Save the date and join us live.', 'yalla-lms' ) ),
			'event'       => array( __( 'News from {site_name}', 'yalla-lms' ), __( 'Something new is coming.', 'yalla-lms' ) ),
			'comeback'    => array( __( 'Your course is waiting for you', 'yalla-lms' ), __( 'Pick up where you left off.', 'yalla-lms' ) ),
			'certificate' => array( __( 'Congratulations, {first_name}', 'yalla-lms' ), __( 'You finished the course. Your certificate is ready.', 'yalla-lms' ) ),
			'testimonial' => array( __( 'What our students say', 'yalla-lms' ), __( 'Real words from people who took the course.', 'yalla-lms' ) ),
			'letter'      => array( __( 'A note from our founder', 'yalla-lms' ), __( 'Why we started, and what comes next.', 'yalla-lms' ) ),
		);
		$s   = $map[ in_array( $key, self::KEYS, true ) ? $key : 'launch' ];
		return array(
			'subject'   => $s[0],
			'preheader' => $s[1],
		);
	}

	/* --------------------------------------------------------------- helpers */

	/**
	 * One of the plugin's email photos.
	 *
	 * @param string $name File name without .jpg.
	 * @return string
	 */
	public static function photo( $name ) {
		return defined( 'YALLA_LMS_URL' ) ? YALLA_LMS_URL . 'assets/email/' . $name . '.jpg' : 'https://example.com/assets/email/' . $name . '.jpg';
	}

	/**
	 * Up to $n published courses with their details (the newest first).
	 *
	 * @param int $n How many.
	 * @return array[] { id, title, excerpt, image, url, price }
	 */
	private static function courses( $n ) {
		if ( self::$courses ) {
			return array_slice( (array) call_user_func( self::$courses ), 0, $n );
		}
		if ( ! function_exists( 'get_posts' ) ) {
			return array();
		}
		$out = array();
		foreach ( get_posts(
			array(
				'post_type'      => 'yl_course',
				'post_status'    => 'publish',
				'posts_per_page' => 12,
				'orderby'        => 'date',
				'order'          => 'DESC',
				'fields'         => 'ids',
			)
		) as $id ) {
			$c = Email_Builder::course_data( $id );
			if ( $c && '' !== $c['image'] ) {
				$out[] = array( 'id' => (int) $id ) + $c;
			}
			if ( count( $out ) >= $n ) {
				break;
			}
		}
		return $out;
	}

	/**
	 * A date some days ahead, in parts.
	 *
	 * @param int $days Days ahead.
	 * @return array{day:string, month:string, full:string}
	 */
	private static function date_ahead( $days ) {
		$ts = time() + $days * DAY_IN_SECONDS;
		if ( function_exists( 'wp_date' ) ) {
			return array(
				'day'   => wp_date( 'j', $ts ),
				'month' => wp_date( 'M', $ts ),
				'full'  => wp_date( 'l, j F', $ts ),
			);
		}
		return array(
			'day'   => gmdate( 'j', $ts ),
			'month' => gmdate( 'M', $ts ),
			'full'  => gmdate( 'l, j F', $ts ),
		);
	}

	/**
	 * Logo header and the footer note every template shares.
	 *
	 * @param array[] $blocks Middle blocks.
	 * @param string  $align  Logo alignment.
	 * @return array[]
	 */
	private static function frame( array $blocks, $align = 'start' ) {
		return array_merge(
			array(
				array(
					'type'  => 'logo',
					'align' => $align,
				),
			),
			$blocks
		);
	}

	/* ------------------------------------------------------------- designs */

	/** @return array[] New course launch. */
	private static function tpl_launch() {
		$c     = self::courses( 1 );
		$c     = $c ? $c[0] : null;
		$title = $c ? $c['title'] : __( 'Design your first app', 'yalla-lms' );
		return self::frame(
			array(
				array(
					'type'    => 'hero',
					'layout'  => 'below',
					'src'     => $c ? $c['image'] : self::photo( 'launch' ),
					'alt'     => $title,
					'eyebrow' => __( 'New course', 'yalla-lms' ),
					'title'   => $title,
					'text'    => __( 'Hi {first_name}, a new course just opened. Learn step by step, at your own pace, with a certificate at the end.', 'yalla-lms' ),
				),
				array(
					'type'  => 'heading',
					'text'  => __( 'What you will learn', 'yalla-lms' ),
					'level' => 3,
				),
				array(
					'type'  => 'list',
					'style' => 'check',
					'items' => implode(
						"\n",
						array(
							__( 'The basics, explained simply', 'yalla-lms' ),
							__( 'Real projects you can show', 'yalla-lms' ),
							__( 'Short lessons you can watch on your phone', 'yalla-lms' ),
							__( 'A certificate when you finish', 'yalla-lms' ),
						)
					),
				),
				array(
					'type'  => 'stats',
					'tone'  => 'soft',
					'items' => implode(
						"\n",
						array(
							'24 | ' . __( 'lessons', 'yalla-lms' ),
							'6 | ' . __( 'hours', 'yalla-lms' ),
							'4.9 | ' . __( 'rating', 'yalla-lms' ),
						)
					),
				),
				array(
					'type' => 'text',
					'text' => __( 'Taught by **Sara Adel**, product designer with ten years of experience.', 'yalla-lms' ),
				),
				array(
					'type'  => 'button',
					'label' => __( 'Join the course', 'yalla-lms' ),
					'url'   => $c ? $c['url'] : '{site_url}',
					'full'  => true,
				),
			)
		);
	}

	/** @return array[] Limited offer. */
	private static function tpl_offer() {
		$end = self::date_ahead( 7 );
		return self::frame(
			array(
				array(
					'type'  => 'image',
					'src'   => self::photo( 'offer' ),
					'alt'   => __( 'Colour pencils', 'yalla-lms' ),
					'bleed' => true,
				),
				array(
					'type'    => 'heading',
					'eyebrow' => __( 'This week only', 'yalla-lms' ),
					'text'    => __( 'Save on every course', 'yalla-lms' ),
					'level'   => 1,
					'align'   => 'center',
				),
				array(
					'type'  => 'stats',
					'tone'  => 'brand',
					/* translators: the discount line in the offer template: "30% | off every course" */
					'items' => '30% | ' . __( 'off every course', 'yalla-lms' ),
				),
				array(
					'type'  => 'text',
					'text'  => __( 'Hi {first_name}, use this code at checkout. It works on any course, including bundles.', 'yalla-lms' ),
					'align' => 'center',
				),
				array(
					'type' => 'coupon',
					'code' => 'LEARN30',
					/* translators: %s: a date */
					'note' => sprintf( __( 'Ends on %s', 'yalla-lms' ), $end['full'] ),
				),
				array(
					'type'  => 'button',
					'label' => __( 'Browse courses', 'yalla-lms' ),
					'url'   => '{site_url}',
				),
				array(
					'type'  => 'text',
					'size'  => 'small',
					'text'  => __( 'One use per student. Cannot be combined with other offers.', 'yalla-lms' ),
					'align' => 'center',
				),
			),
			'center'
		);
	}

	/** @return array[] Weekly digest. */
	private static function tpl_digest() {
		$d      = self::date_ahead( 0 );
		$items  = array(
			array( 'news-1', __( 'How to study 20 minutes a day', 'yalla-lms' ), __( 'A small routine that adds up over a month.', 'yalla-lms' ) ),
			array( 'news-2', __( 'Five books our teachers love', 'yalla-lms' ), __( 'Short, practical and easy to start.', 'yalla-lms' ) ),
			array( 'news-3', __( 'From student to freelancer', 'yalla-lms' ), __( 'How Omar found his first clients.', 'yalla-lms' ) ),
		);
		$blocks = array(
			array(
				'type'    => 'heading',
				'eyebrow' => $d['full'],
				'text'    => __( 'This week at {site_name}', 'yalla-lms' ),
				'level'   => 1,
			),
			array(
				'type' => 'text',
				'text' => __( 'Hi {first_name}, here are three short reads picked for you.', 'yalla-lms' ),
			),
			array( 'type' => 'divider' ),
		);
		foreach ( $items as $i => $it ) {
			$blocks[] = array(
				'type'  => 'article',
				'src'   => self::photo( $it[0] ),
				'title' => $it[1],
				'text'  => $it[2],
				'url'   => '{site_url}',
				'label' => __( 'Read more', 'yalla-lms' ),
				'meta'  => array( __( 'Study tips', 'yalla-lms' ), __( 'Reading', 'yalla-lms' ), __( 'Success story', 'yalla-lms' ) )[ $i ],
			);
		}
		$blocks[] = array( 'type' => 'divider' );
		$blocks[] = array(
			'type'  => 'social',
			'links' => "Facebook | https://facebook.com\nInstagram | https://instagram.com\nYouTube | https://youtube.com",
		);
		return self::frame( $blocks );
	}

	/** @return array[] Welcome. */
	private static function tpl_welcome() {
		return self::frame(
			array(
				array(
					'type'    => 'hero',
					'layout'  => 'overlay',
					'src'     => self::photo( 'welcome' ),
					'alt'     => __( 'A desk by a window', 'yalla-lms' ),
					'eyebrow' => __( 'Welcome', 'yalla-lms' ),
					'title'   => __( 'Glad you are here, {first_name}', 'yalla-lms' ),
					'text'    => __( 'Your account is ready. Here is how to get the most from it.', 'yalla-lms' ),
				),
				array(
					'type'  => 'heading',
					'text'  => __( 'Get started in three steps', 'yalla-lms' ),
					'level' => 2,
				),
				array(
					'type'  => 'list',
					'style' => 'number',
					'items' => implode(
						"\n",
						array(
							__( 'Complete your profile | Add a photo and choose your language.', 'yalla-lms' ),
							__( 'Pick your first course | Start with a free one if you like.', 'yalla-lms' ),
							__( 'Learn a little every day | Ten minutes is enough to keep going.', 'yalla-lms' ),
						)
					),
				),
				array(
					'type'  => 'button',
					'label' => __( 'Get started', 'yalla-lms' ),
					'url'   => '{site_url}',
					'full'  => true,
				),
				array(
					'type' => 'text',
					'size' => 'small',
					'text' => __( 'Questions? Just reply to this email. A real person reads every message.', 'yalla-lms' ),
				),
			)
		);
	}

	/** @return array[] Course bundle. */
	private static function tpl_bundle() {
		$real  = self::courses( 3 );
		$cards = array();
		if ( count( $real ) >= 2 ) {
			foreach ( $real as $c ) {
				$cards[] = array( 'id' => $c['id'] );
			}
		} else {
			$cards = array(
				array(
					'title' => __( 'Web basics', 'yalla-lms' ),
					'text'  => __( 'HTML and CSS from zero.', 'yalla-lms' ),
					'src'   => self::photo( 'course-1' ),
					'url'   => '{site_url}',
					'meta'  => __( '12 lessons', 'yalla-lms' ),
				),
				array(
					'title' => __( 'Speak with confidence', 'yalla-lms' ),
					'text'  => __( 'Everyday English, step by step.', 'yalla-lms' ),
					'src'   => self::photo( 'course-2' ),
					'url'   => '{site_url}',
					'meta'  => __( '18 lessons', 'yalla-lms' ),
				),
				array(
					'title' => __( 'Money for freelancers', 'yalla-lms' ),
					'text'  => __( 'Price, invoice and save.', 'yalla-lms' ),
					'src'   => self::photo( 'course-3' ),
					'url'   => '{site_url}',
					'meta'  => __( '9 lessons', 'yalla-lms' ),
				),
			);
		}
		return self::frame(
			array(
				array(
					'type'    => 'heading',
					'eyebrow' => __( 'Bundle', 'yalla-lms' ),
					'text'    => __( 'Three courses, one price', 'yalla-lms' ),
					'level'   => 1,
					'align'   => 'center',
				),
				array(
					'type'  => 'text',
					'size'  => 'large',
					'text'  => __( 'Hi {first_name}, these courses work best together. Take all three and save.', 'yalla-lms' ),
					'align' => 'center',
				),
				array(
					'type'   => 'cards',
					'cards'  => $cards,
					'button' => __( 'Details', 'yalla-lms' ),
				),
				array(
					'type'  => 'stats',
					'tone'  => 'soft',
					'items' => implode(
						"\n",
						array(
							'3 | ' . __( 'courses', 'yalla-lms' ),
							'39 | ' . __( 'lessons', 'yalla-lms' ),
							'40% | ' . __( 'saved', 'yalla-lms' ),
						)
					),
				),
				array(
					'type'  => 'button',
					'label' => __( 'Get the bundle', 'yalla-lms' ),
					'url'   => '{site_url}',
				),
			),
			'center'
		);
	}

	/** @return array[] Live class invitation. */
	private static function tpl_live() {
		$d = self::date_ahead( 6 );
		return self::frame(
			array(
				array(
					'type'    => 'hero',
					'layout'  => 'above',
					'src'     => self::photo( 'live' ),
					'alt'     => __( 'Learning online in the evening', 'yalla-lms' ),
					'eyebrow' => __( 'Live class', 'yalla-lms' ),
					'title'   => __( 'Ask your questions, live', 'yalla-lms' ),
					'text'    => __( 'Join our teachers for an hour of answers, examples and tips.', 'yalla-lms' ),
				),
				array(
					'type'  => 'datetime',
					'day'   => $d['day'],
					'month' => $d['month'],
					'title' => $d['full'],
					/* translators: time of the live class */
					'time'  => __( '7:00 PM to 8:00 PM', 'yalla-lms' ),
					'place' => __( 'Online. The link opens 10 minutes before.', 'yalla-lms' ),
				),
				array(
					'type'  => 'list',
					'style' => 'bullet',
					'items' => implode(
						"\n",
						array(
							__( 'Bring one question you are stuck on', 'yalla-lms' ),
							__( 'The recording goes to your dashboard after', 'yalla-lms' ),
						)
					),
				),
				array(
					'type'  => 'button',
					'label' => __( 'Save my seat', 'yalla-lms' ),
					'url'   => '{site_url}',
					'full'  => true,
				),
				array(
					'type'  => 'button',
					'label' => __( 'Add to calendar', 'yalla-lms' ),
					'url'   => '{site_url}',
					'style' => 'outline',
				),
			)
		);
	}

	/** @return array[] Announcement. */
	private static function tpl_event() {
		return self::frame(
			array(
				array(
					'type' => 'spacer',
					'size' => 24,
				),
				array(
					'type'    => 'heading',
					'eyebrow' => __( 'Announcement', 'yalla-lms' ),
					'text'    => __( 'Our new learning app is here', 'yalla-lms' ),
					'level'   => 1,
					'align'   => 'center',
				),
				array(
					'type'  => 'text',
					'size'  => 'large',
					'text'  => __( 'Download your lessons, learn offline and get reminders. Free for every student.', 'yalla-lms' ),
					'align' => 'center',
				),
				array(
					'type'  => 'image',
					'src'   => self::photo( 'event' ),
					'alt'   => __( 'A classroom', 'yalla-lms' ),
					'width' => 100,
				),
				array(
					'type'  => 'button',
					'label' => __( 'Learn more', 'yalla-lms' ),
					'url'   => '{site_url}',
				),
				array(
					'type' => 'spacer',
					'size' => 16,
				),
			),
			'center'
		);
	}

	/** @return array[] We miss you. */
	private static function tpl_comeback() {
		$c = self::courses( 1 );
		return self::frame(
			array(
				array(
					'type'    => 'hero',
					'layout'  => 'below',
					'src'     => self::photo( 'comeback' ),
					'alt'     => __( 'A cup of coffee and a phone', 'yalla-lms' ),
					'eyebrow' => __( 'We miss you', 'yalla-lms' ),
					'title'   => __( 'Ready for ten minutes, {first_name}?', 'yalla-lms' ),
					'text'    => __( 'You were doing well. One short lesson today keeps your progress going.', 'yalla-lms' ),
				),
				array(
					'type'  => 'stats',
					'tone'  => 'soft',
					'items' => '45% | ' . __( 'of your course done', 'yalla-lms' ),
				),
				$c ? array(
					'type'   => 'course',
					'id'     => $c[0]['id'],
					'button' => __( 'Continue learning', 'yalla-lms' ),
				) : array(
					'type'   => 'cards',
					'button' => __( 'Continue learning', 'yalla-lms' ),
					'cards'  => array(
						array(
							'title' => __( 'Speak with confidence', 'yalla-lms' ),
							'text'  => __( 'Next: Lesson 7, ordering at a café.', 'yalla-lms' ),
							'src'   => self::photo( 'course-2' ),
							'url'   => '{site_url}',
							'meta'  => __( 'Your course', 'yalla-lms' ),
						),
					),
				),
				array(
					'type' => 'text',
					'size' => 'small',
					'text' => __( 'Not the right time? You can change how often we write in your account.', 'yalla-lms' ),
				),
			)
		);
	}

	/** @return array[] Congratulations. */
	private static function tpl_certificate() {
		return self::frame(
			array(
				array(
					'type'    => 'hero',
					'layout'  => 'overlay',
					'src'     => self::photo( 'certificate' ),
					'alt'     => __( 'A happy graduate', 'yalla-lms' ),
					'eyebrow' => __( 'Course finished', 'yalla-lms' ),
					'title'   => __( 'Congratulations, {first_name}', 'yalla-lms' ),
				),
				array(
					'type'  => 'text',
					'size'  => 'large',
					'text'  => __( 'You did it. Every lesson, every quiz, done. Your certificate is ready to download and share.', 'yalla-lms' ),
					'align' => 'center',
				),
				array(
					'type'  => 'stats',
					'tone'  => 'soft',
					'items' => implode(
						"\n",
						array(
							'24 | ' . __( 'lessons', 'yalla-lms' ),
							'92% | ' . __( 'final score', 'yalla-lms' ),
							'31 | ' . __( 'days', 'yalla-lms' ),
						)
					),
				),
				array(
					'type'  => 'button',
					'label' => __( 'Get my certificate', 'yalla-lms' ),
					'url'   => '{site_url}',
				),
				array(
					'type'  => 'text',
					'size'  => 'small',
					'text'  => __( 'Share it on your profile, or add it to your CV.', 'yalla-lms' ),
					'align' => 'center',
				),
			),
			'center'
		);
	}

	/** @return array[] Student stories. */
	private static function tpl_testimonial() {
		$c = self::courses( 1 );
		return self::frame(
			array(
				array(
					'type'    => 'heading',
					'eyebrow' => __( 'Student stories', 'yalla-lms' ),
					'text'    => __( 'In their own words', 'yalla-lms' ),
					'level'   => 1,
				),
				array(
					'type'   => 'quote',
					'rating' => 5,
					'text'   => __( 'I tried to learn on my own for a year. Six weeks here and I built my first real project.', 'yalla-lms' ),
					'name'   => __( 'Mona Hassan', 'yalla-lms' ),
					'role'   => __( 'Student, Cairo', 'yalla-lms' ),
				),
				array(
					'type'  => 'stats',
					'tone'  => 'plain',
					'items' => implode(
						"\n",
						array(
							'12,000+ | ' . __( 'students', 'yalla-lms' ),
							'4.8 | ' . __( 'average rating', 'yalla-lms' ),
							'94% | ' . __( 'would recommend', 'yalla-lms' ),
						)
					),
				),
				$c ? array(
					'type'   => 'course',
					'id'     => $c[0]['id'],
					'button' => __( 'See the course', 'yalla-lms' ),
				) : array(
					'type'  => 'button',
					'label' => __( 'See the course', 'yalla-lms' ),
					'url'   => '{site_url}',
				),
			)
		);
	}

	/** @return array[] Personal letter. */
	private static function tpl_letter() {
		return self::frame(
			array(
				array(
					'type' => 'spacer',
					'size' => 12,
				),
				array(
					'type' => 'text',
					'size' => 'large',
					'text' => __( 'Dear {first_name},', 'yalla-lms' ) . "\n\n" . __( 'When we started {site_name}, we wanted one thing: good courses that anyone can afford and finish.', 'yalla-lms' ) . "\n\n" . __( 'Thank you for learning with us. This year we are adding live classes, more teachers and a mobile app. If there is a course you wish we had, reply and tell me. I read every answer.', 'yalla-lms' ),
				),
				array(
					'type' => 'signature',
					'sign' => __( 'With thanks,', 'yalla-lms' ),
					'name' => __( 'Ahmed Samir', 'yalla-lms' ),
					'role' => __( 'Founder, {site_name}', 'yalla-lms' ),
				),
				array(
					'type' => 'footer',
					'text' => __( 'You can reply to this email directly.', 'yalla-lms' ),
				),
			)
		);
	}
}
