<?php
/**
 * What the Yallapp app gets from Yalla LMS: every shape the adapter returns has the
 * contract's required fields with the contract's JSON types (tests/contract/schemas.php,
 * from Yallapp's docs/api/openapi.yaml). Runs against a real site; makes its own course,
 * people and exam, and removes them afterwards.
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\Core\Installer;
use YallaLMS\Courses\Course;
use YallaLMS\Courses\Curriculum;
use YallaLMS\Courses\Enrolments;
use YallaLMS\Courses\Lesson;
use YallaLMS\Exams\Exam;
use YallaLMS\Exams\Questions;
use YallaLMS\Protection\Signed_Url;

final class AdapterContractTest extends TestCase {

	/** @var array */
	private static $schemas;

	/** @var \Yallapp\Lms\Lms_Adapter */
	private static $a;

	/** @var array<string,int> */
	private static $f = array();

	public static function setUpBeforeClass(): void {
		if ( ! defined( 'YALLA_LMS_CONTRACT_WP' ) || ! interface_exists( '\Yallapp\Lms\Lms_Adapter' ) ) {
			return;
		}
		self::$schemas = require __DIR__ . '/schemas.php';
		self::$a       = apply_filters( 'yallapp_lms_adapter', null, null );
		$tag           = 'ylct' . wp_rand( 1000, 9999 );

		self::$f['teacher'] = wp_insert_user( array( 'user_login' => $tag . 't', 'user_email' => $tag . 't@example.com', 'user_pass' => wp_generate_password(), 'display_name' => 'Contract Teacher', 'role' => 'administrator' ) );
		self::$f['student'] = wp_insert_user( array( 'user_login' => $tag . 's', 'user_email' => $tag . 's@example.com', 'user_pass' => wp_generate_password(), 'display_name' => 'Contract Student' ) );
		self::$f['outsider'] = wp_insert_user( array( 'user_login' => $tag . 'o', 'user_email' => $tag . 'o@example.com', 'user_pass' => wp_generate_password(), 'display_name' => 'Contract Outsider' ) );

		self::$f['course'] = wp_insert_post( array( 'post_type' => 'yl_course', 'post_status' => 'publish', 'post_title' => 'Contract course ' . $tag, 'post_content' => 'About the course.', 'post_author' => self::$f['teacher'] ) );
		Course::save_settings( self::$f['course'], array( 'price_type' => 'free', 'level' => 'beginner', 'benefits' => "One\nTwo" ) );

		$upload = wp_upload_dir();
		$files  = array();
		foreach ( array( 'video' => array( 'contract.mp4', 'video/mp4' ), 'pdf' => array( 'contract.pdf', 'application/pdf' ) ) as $k => $file ) {
			$path = trailingslashit( $upload['path'] ) . $tag . '-' . $file[0];
			file_put_contents( $path, str_repeat( 'x', 2048 ) ); // phpcs:ignore WordPress.WP.AlternativeFunctions
			$files[ $k ]     = wp_insert_attachment( array( 'post_mime_type' => $file[1], 'post_title' => $file[0], 'post_status' => 'inherit' ), $path );
			self::$f[ $k ] = $files[ $k ];
		}

		self::$f['lesson1'] = wp_insert_post( array( 'post_type' => 'yl_lesson', 'post_status' => 'publish', 'post_title' => 'Lesson one', 'post_content' => '<p>Read this.</p>' ) );
		self::$f['lesson2'] = wp_insert_post( array( 'post_type' => 'yl_lesson', 'post_status' => 'publish', 'post_title' => 'Lesson two' ) );
		Lesson::save_settings(
			self::$f['lesson1'],
			array(
				'video'       => array( 'source' => 'html5', 'id' => $files['video'], 'runtime' => 120 ),
				'attachments' => array( $files['pdf'] ),
			)
		);

		$q1 = Questions::save( array( 'type' => 'single', 'content' => 'Pick B', 'points' => 1, 'answers' => array( array( 'text' => 'A' ), array( 'text' => 'B', 'correct' => 1 ) ) ) );
		$q2 = Questions::save( array( 'type' => 'true_false', 'content' => 'True?', 'settings' => array( 'correct' => 'true' ) ) );
		self::$f['q1']   = (int) $q1['id'];
		self::$f['q2']   = (int) $q2['id'];
		self::$f['exam'] = wp_insert_post( array( 'post_type' => Exam::TYPE, 'post_status' => 'publish', 'post_title' => 'Contract exam' ) );
		Exam::save_settings( self::$f['exam'], array( 'pass_mark' => 50 ) );
		Exam::save_items( self::$f['exam'], array( array( 'q' => self::$f['q1'] ), array( 'q' => self::$f['q2'] ) ) );

		Curriculum::save(
			self::$f['course'],
			array(
				array(
					'title' => 'Topic one',
					'items' => array(
						array( 'type' => 'lesson', 'id' => self::$f['lesson1'] ),
						array( 'type' => 'lesson', 'id' => self::$f['lesson2'] ),
						array( 'type' => 'exam', 'id' => self::$f['exam'] ),
					),
				),
			)
		);
	}

	public static function tearDownAfterClass(): void {
		if ( empty( self::$f ) ) {
			return;
		}
		global $wpdb;
		foreach ( array( 'enrolments', 'progress', 'attempts', 'certificates' ) as $t ) {
			foreach ( array( 'student', 'outsider' ) as $who ) {
				$wpdb->delete( Installer::table( $t ), array( 'user_id' => self::$f[ $who ] ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			}
		}
		$wpdb->delete( Installer::table( 'curriculum' ), array( 'course_id' => self::$f['course'] ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		foreach ( array( 'q1', 'q2' ) as $q ) {
			Questions::delete( self::$f[ $q ] );
		}
		foreach ( array( 'course', 'lesson1', 'lesson2', 'exam' ) as $p ) {
			wp_delete_post( self::$f[ $p ], true );
		}
		foreach ( array( 'video', 'pdf' ) as $p ) {
			wp_delete_attachment( self::$f[ $p ], true );
		}
		require_once ABSPATH . 'wp-admin/includes/user.php';
		foreach ( array( 'teacher', 'student', 'outsider' ) as $u ) {
			wp_delete_user( self::$f[ $u ] );
		}
	}

	protected function setUp(): void {
		if ( ! self::$a ) {
			$this->markTestSkipped( 'Needs a WordPress site with Yalla LMS and the Yallapp plugin (YALLA_LMS_WP_LOAD).' );
		}
	}

	/* -------------------------------------------------------------- helpers */

	/**
	 * Asserts a value has a schema's required fields, each with the contract's JSON type.
	 *
	 * @param mixed    $value  Shape.
	 * @param string   $schema Schema name.
	 * @param string[] $skip   Required fields another layer adds (Yallapp adds CourseDetail.purchase).
	 */
	private function shape( $value, $schema, array $skip = array() ) {
		$this->assertIsArray( $value, "$schema is an object" );
		$def = self::$schemas[ $schema ];
		foreach ( array_diff( $def['required'], $skip ) as $field ) {
			$this->assertArrayHasKey( $field, $value, "$schema.$field is present" );
		}
		foreach ( $value as $field => $v ) {
			if ( ! isset( $def['types'][ $field ] ) ) {
				continue;
			}
			$this->assertTrue( self::is_type( $v, $def['types'][ $field ] ), "$schema.$field is " . implode( '|', $def['types'][ $field ] ) . ', got ' . wp_json_encode( $v ) );
		}
	}

	private static function is_type( $v, array $types ) {
		foreach ( $types as $t ) {
			$ok = ( 'null' === $t && null === $v )
				|| ( 'string' === $t && is_string( $v ) )
				|| ( 'integer' === $t && is_int( $v ) )
				|| ( 'number' === $t && ( is_int( $v ) || is_float( $v ) ) )
				|| ( 'boolean' === $t && is_bool( $v ) )
				|| ( 'array' === $t && is_array( $v ) && array_values( $v ) === $v )
				|| ( 'object' === $t && ( is_array( $v ) || null === $v ) )
				|| 'any' === $t;
			if ( $ok ) {
				return true;
			}
		}
		return false;
	}

	private static function iso_in_future( $s ) {
		return is_string( $s ) && strtotime( $s ) > time();
	}

	/* ---------------------------------------------------------------- tests */

	public function test_the_adapter_is_offered_through_yallapp_lms_adapter() {
		$this->assertInstanceOf( '\Yallapp\Lms\Lms_Adapter', self::$a );
		$this->assertInstanceOf( '\Yallapp\Lms\Store_Enrolment', self::$a );
		$this->assertSame( 'yalla', self::$a->id() );
		$this->assertSame( YALLA_LMS_VERSION, self::$a->version() );
	}

	public function test_course_list_and_detail() {
		$list = self::$a->courses( array( 'ids' => array( self::$f['course'] ) ), self::$f['student'] );
		$this->assertSame( 1, count( $list['items'] ) );
		$this->assertIsInt( $list['total'] );
		$this->shape( $list['items'][0], 'CourseSummary' );
		$this->shape( $list['items'][0]['price'], 'Price' );
		$this->shape( $list['items'][0]['instructor'], 'Instructor' );
		$this->assertSame( 'Contract Teacher', $list['items'][0]['instructor']['name'] );
		$this->assertSame( 2, $list['items'][0]['lesson_count'] );

		$detail = self::$a->course( self::$f['course'], self::$f['student'] );
		$this->shape( $detail, 'CourseDetail', array( 'purchase' ) );
		$this->assertTrue( $detail['price']['is_free'] );
		$this->assertSame( array( 'One', 'Two' ), $detail['about']['learn'] );
		$this->assertNull( self::$a->course( 999999999, self::$f['student'] ) );
	}

	public function test_curriculum_for_a_visitor_is_locked() {
		$topics = self::$a->curriculum( self::$f['course'], 0 );
		$this->shape( $topics[0], 'Topic' );
		$this->assertCount( 3, $topics[0]['items'] );
		foreach ( $topics[0]['items'] as $item ) {
			$this->shape( $item, 'CurriculumItem' );
			$this->assertTrue( $item['locked'] );
			$this->assertSame( 'not_enrolled', $item['locked_reason'] );
		}
		$this->assertSame( array( 'lesson', 'lesson', 'quiz' ), wp_list_pluck( $topics[0]['items'], 'type' ) );
	}

	public function test_enrolment() {
		$e = self::$a->enroll_free( self::$f['course'], self::$f['student'] );
		$this->shape( $e, 'Enrollment' );
		$this->assertSame( self::$f['course'], $e['course_id'] );
		$this->assertTrue( self::$a->is_enrolled( self::$f['course'], self::$f['student'] ) );
		$this->assertFalse( self::$a->is_enrolled( self::$f['course'], self::$f['outsider'] ) );
		$this->assertContains( self::$f['student'], self::$a->student_ids( self::$f['course'] ) );
		$again = self::$a->enroll_free( self::$f['course'], self::$f['student'] );
		$this->assertSame( $e['enrolled_at'], $again['enrolled_at'], 'enrolling twice keeps the first enrolment' );
	}

	/** @depends test_enrolment */
	public function test_lesson_with_signed_media_and_expiry() {
		$l = self::$a->lesson( self::$f['lesson1'], self::$f['student'] );
		$this->assertInstanceOf( 'WP_Post', $l['post'] );
		$this->assertSame( self::$f['course'], $l['course_id'] );
		$this->assertNull( $l['previous_id'] );
		$this->assertSame( self::$f['lesson2'], $l['next_id'] );

		$this->shape( $l['video'], 'Video' );
		$this->assertSame( 'upload', $l['video']['source'] );
		$this->assertSame( self::$f['video'], $l['video']['attachment_id'], 'Yallapp signs uploads by attachment_id' );
		$this->assertSame( 120, $l['video']['duration_seconds'] );
		$this->assertTrue( self::iso_in_future( $l['video']['expires_at'] ) );
		$this->assertLessThanOrEqual( time() + 4 * HOUR_IN_SECONDS + 60, strtotime( $l['video']['expires_at'] ) );

		$this->assertCount( 1, $l['attachments'] );
		$this->shape( $l['attachments'][0], 'Attachment' );
		parse_str( (string) wp_parse_url( $l['attachments'][0]['url'], PHP_URL_QUERY ), $q );
		$link = Signed_Url::parse( $q[ Signed_Url::QUERY ] );
		$this->assertIsArray( $link );
		$this->assertSame( self::$f['student'], $link['user'], 'the file link is signed for this student' );
		$this->assertSame( self::$f['pdf'], $link['attachment'] );
		$this->assertGreaterThan( time(), $link['expires'] );

		$this->assertTrue( self::$a->can_view_lesson( self::$f['lesson1'], self::$f['student'] ) );
		$this->assertFalse( self::$a->can_view_lesson( self::$f['lesson1'], self::$f['outsider'] ) );
		$this->assertNull( self::$a->lesson( 999999999, self::$f['student'] ) );
	}

	/** @depends test_enrolment */
	public function test_progress_write() {
		$p = self::$a->complete_lesson( self::$f['lesson1'], self::$f['student'] );
		$this->shape( $p, 'Progress' );
		$this->assertSame( 1, $p['completed_items'] );
		$this->assertSame( 3, $p['total_items'] );
		$this->assertSame( 33, $p['percent'] );
		$this->assertFalse( $p['course_completed'] );

		$no = self::$a->complete_lesson( self::$f['lesson1'], self::$f['outsider'] );
		$this->assertInstanceOf( 'WP_Error', $no );
		$this->assertSame( 'not_enrolled', $no->get_error_code() );
		$this->assertSame( 403, $no->get_error_data()['status'] );

		$items = self::$a->curriculum( self::$f['course'], self::$f['student'] )[0]['items'];
		$this->assertTrue( $items[0]['completed'] );
		$this->assertFalse( $items[0]['locked'] );
	}

	/** @depends test_progress_write */
	public function test_exam_attempt_and_result() {
		$quiz = self::$a->quiz( self::$f['exam'], self::$f['student'] );
		$this->shape( $quiz, 'Quiz' );
		$this->assertSame( 2, $quiz['question_count'] );

		$attempt = self::$a->start_attempt( self::$f['exam'], self::$f['student'] );
		$this->shape( $attempt, 'Attempt' );
		$answers = array();
		foreach ( $attempt['questions'] as $q ) {
			$this->shape( $q, 'Question' );
			$this->assertSame( 'native', $q['render_mode'] );
			$this->assertStringNotContainsString( '"correct"', wp_json_encode( $q ), 'no correct answers reach the app' );
			foreach ( $q['options'] as $o ) {
				// The true/false labels follow the site language.
				if ( in_array( $o['label'], array( 'B', 'True', __( 'True', 'yalla-lms' ) ), true ) ) {
					$answers[] = array(
						'question_id' => $q['id'],
						'option_ids'  => array( $o['id'] ),
					);
				}
			}
		}
		$result = self::$a->submit_attempt( self::$f['exam'], $attempt['id'], self::$f['student'], $answers );
		$this->shape( $result, 'AttemptResult' );
		$this->assertSame( 'passed', $result['status'] );
		$this->assertEquals( 100, $result['score_percent'] );

		$twice = self::$a->submit_attempt( self::$f['exam'], $attempt['id'], self::$f['student'], $answers );
		$this->assertSame( 409, $twice->get_error_data()['status'] );
		$this->assertInstanceOf( 'WP_Error', self::$a->submit_attempt( self::$f['exam'], $attempt['id'], self::$f['outsider'], $answers ) );

		$history = self::$a->attempts( self::$f['student'], 1, 10 );
		$this->assertSame( 1, $history['total'] );
		$this->shape( $history['items'][0], 'AttemptResult' );
	}

	/** @depends test_exam_attempt_and_result */
	public function test_exams_with_a_whatsapp_identity_check_open_on_the_website() {
		$set  = yalla_lms()->settings();
		$was  = $set->get( 'exams.verify_identity_by_whatsapp_before_proctored_exams' );
		$keep = Exam::settings( self::$f['exam'] );
		$set->update( array( 'exams.verify_identity_by_whatsapp_before_proctored_exams' => true ) );
		Exam::save_settings( self::$f['exam'], array( 'max_violations' => 3 ) );
		try {
			$attempt = self::$a->start_attempt( self::$f['exam'], self::$f['student'] );
			$this->shape( $attempt, 'Attempt' );
			$this->assertSame( 0, $attempt['id'], 'no attempt starts without the code' );
			$this->assertSame( 'webview', $attempt['questions'][0]['render_mode'] );
			$this->assertNull( \YallaLMS\Exams\Attempts::open_attempt( self::$f['student'], self::$f['exam'] ) );
		} finally {
			$set->update( array( 'exams.verify_identity_by_whatsapp_before_proctored_exams' => $was ) );
			Exam::save_settings( self::$f['exam'], array( 'max_violations' => (int) $keep['max_violations'] ) );
		}
	}

	/** @depends test_exam_attempt_and_result */
	public function test_web_only_exams_hidden_in_the_app_when_set() {
		$set  = yalla_lms()->settings();
		$was  = $set->get( 'yallapp.exams_with_question_types_the_app_can_t_show_yet' );
		$keep = Exam::settings( self::$f['exam'] );
		Exam::save_settings( self::$f['exam'], array( 'full_screen' => true ) );
		try {
			// Default "Open in the browser": the exam stays, its attempt opens as a web view.
			$set->update( array( 'yallapp.exams_with_question_types_the_app_can_t_show_yet' => 'Open in the browser' ) );
			$ids = $this->item_ids( self::$a->curriculum( self::$f['course'], self::$f['student'] ) );
			$this->assertContains( self::$f['exam'], $ids );
			$this->shape( self::$a->quiz( self::$f['exam'], self::$f['student'] ), 'Quiz' );
			// "Hide in the app": left out of the content list, and 403 when asked for.
			$set->update( array( 'yallapp.exams_with_question_types_the_app_can_t_show_yet' => 'Hide in the app' ) );
			$ids = $this->item_ids( self::$a->curriculum( self::$f['course'], self::$f['student'] ) );
			$this->assertNotContains( self::$f['exam'], $ids );
			$this->assertContains( self::$f['lesson1'], $ids );
			$quiz = self::$a->quiz( self::$f['exam'], self::$f['student'] );
			$this->assertInstanceOf( 'WP_Error', $quiz );
			$this->assertSame( 403, $quiz->get_error_data()['status'] );
			$this->assertInstanceOf( 'WP_Error', self::$a->start_attempt( self::$f['exam'], self::$f['student'] ) );
		} finally {
			$set->update( array( 'yallapp.exams_with_question_types_the_app_can_t_show_yet' => $was ) );
			Exam::save_settings( self::$f['exam'], array( 'full_screen' => (bool) $keep['full_screen'] ) );
		}
	}

	/** @depends test_exam_attempt_and_result */
	public function test_content_the_app_can_read_switches() {
		$set   = yalla_lms()->settings();
		$parts = array( 'course_catalog_categories_and_bundl', 'curriculum_lessons_and_attachments', 'video_with_watermark', 'exams_with_all_question_types', 'progress_completion_and_certificate', 'orders_and_subscriptions', 'brand_colors_logo_and_fonts', 'sign_in_methods_and_whatsapp_codes', 'wishlist_reviews_and_q_and_a' );
		$was   = array();
		foreach ( $parts as $p ) {
			$was[ 'yallapp.content_the_app_can_read_' . $p ] = $set->get( 'yallapp.content_the_app_can_read_' . $p );
		}
		try {
			$this->assertIsArray( self::$a->brand() );
			$this->assertIsArray( self::$a->sign_in_methods() );
			$off = array();
			foreach ( $parts as $p ) {
				$off[ 'yallapp.content_the_app_can_read_' . $p ] = false;
			}
			$set->update( $off );
			$this->assertSame( 0, self::$a->courses( array(), self::$f['student'] )['total'], 'catalog left out' );
			$this->assertSame( array(), self::$a->categories() );
			$this->assertSame( 403, self::$a->course( self::$f['course'], self::$f['outsider'] )->get_error_data()['status'], 'not enrolled: no course page' );
			$this->shape( self::$a->course( self::$f['course'], self::$f['student'] ), 'CourseDetail', array( 'purchase' ) );
			$this->assertSame( 403, self::$a->curriculum( self::$f['course'], self::$f['student'] )->get_error_data()['status'] );
			$this->assertSame( 403, self::$a->lesson( self::$f['lesson1'], self::$f['student'] )->get_error_data()['status'] );
			$this->assertSame( 403, self::$a->quiz( self::$f['exam'], self::$f['student'] )->get_error_data()['status'] );
			$this->assertSame( 403, self::$a->progress( self::$f['course'], self::$f['student'] )->get_error_data()['status'] );
			$this->assertSame( array(), self::$a->certificates( self::$f['student'] ) );
			$this->assertSame( 0, self::$a->orders( self::$f['student'], 1, 10 )['total'] );
			$this->assertSame( 0, self::$a->attempts( self::$f['student'], 1, 10 )['total'] );
			$this->assertFalse( self::$a->features()['reviews'] );
			$this->assertInstanceOf( 'WP_Error', self::$a->brand() );
			$this->assertInstanceOf( 'WP_Error', self::$a->sign_in_methods() );
			$mine = self::$a->my_courses( self::$f['student'], 'in_progress', 1, 10 );
			foreach ( $mine['items'] as $it ) {
				$this->shape( $it, 'MyCourse' );
			}
			// Curriculum back on, exams still off: the exam is left out.
			$set->update( array( 'yallapp.content_the_app_can_read_curriculum_lessons_and_attachments' => true ) );
			$ids = $this->item_ids( self::$a->curriculum( self::$f['course'], self::$f['student'] ) );
			$this->assertNotContains( self::$f['exam'], $ids );
			$this->assertNull( self::$a->lesson( self::$f['lesson1'], self::$f['student'] )['video'], 'video off' );
		} finally {
			$set->update( $was );
		}
	}

	/** Item ids of a curriculum. */
	private function item_ids( $topics ) {
		$ids = array();
		foreach ( (array) $topics as $t ) {
			foreach ( $t['items'] as $i ) {
				$ids[] = (int) $i['id'];
			}
		}
		return $ids;
	}

	/** @depends test_exam_attempt_and_result */
	public function test_courses_sold_as_woocommerce_products() {
		if ( ! function_exists( 'wc_get_product' ) ) {
			$this->markTestSkipped( 'WooCommerce is not active.' );
		}
		$this->assertInstanceOf( '\Yallapp\Lms\Woo_Course_Products', self::$a );
		$this->assertTrue( self::$a->sells_with_woocommerce() );
		$this->assertSame( 0, self::$a->course_product_id( self::$f['course'] ), 'A free course has no product' );

		$paid = wp_insert_post( array( 'post_type' => 'yl_course', 'post_status' => 'publish', 'post_title' => 'Contract paid course', 'post_author' => self::$f['teacher'] ) );
		Course::save_settings( $paid, array( 'price_type' => 'paid', 'price' => '149', 'sale_price' => '89' ) );
		$pid     = self::$a->course_product_id( $paid );
		$product = $pid ? wc_get_product( $pid ) : null;
		try {
			$this->assertIsInt( $pid );
			$this->assertNotNull( $product, 'The paid course has a product' );
			$this->assertSame( 'publish', $product->get_status() );
			$this->assertTrue( $product->is_purchasable() && $product->is_virtual() );
			$this->assertSame( Course::price( $paid ), (float) $product->get_price() );
			$this->assertSame( 149.0, (float) $product->get_regular_price() );
			$this->assertStringContainsString( 'yl_buy=' . $pid, self::$a->checkout_url( $paid ) );
		} finally {
			wp_delete_post( $paid, true );
			if ( $product ) {
				$product->delete( true );
			}
		}
	}

	public function test_course_completion_and_certificates() {
		self::$a->complete_lesson( self::$f['lesson2'], self::$f['student'] );
		Enrolments::complete_course( self::$f['student'], self::$f['course'] );
		$p = self::$a->progress( self::$f['course'], self::$f['student'] );
		$this->shape( $p, 'Progress' );
		$this->assertTrue( $p['course_completed'] );
		$this->assertSame( 100, $p['percent'] );
		$this->assertTrue( self::iso_in_future( gmdate( 'c', strtotime( $p['completed_at'] ) + 60 ) ) );

		$certs = self::$a->certificates( self::$f['student'] );
		$this->assertCount( 1, $certs );
		$this->shape( $certs[0], 'Certificate' );
		$this->assertSame( self::$f['course'], $certs[0]['course_id'] );
		$this->assertSame( array(), self::$a->certificates( self::$f['outsider'] ) );

		$mine = self::$a->my_courses( self::$f['student'], 'completed', 1, 10 );
		$this->assertSame( 1, $mine['total'] );
		$this->shape( $mine['items'][0], 'MyCourse' );
		$this->shape( $mine['items'][0]['course'], 'CourseSummary' );
		$this->shape( $mine['items'][0]['progress'], 'Progress' );
		$this->assertSame( $certs[0]['url'], $mine['items'][0]['certificate_url'] );
	}
}
