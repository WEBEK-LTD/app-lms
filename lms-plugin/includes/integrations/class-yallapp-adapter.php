<?php
/**
 * Yalla LMS for the Yallapp app: the Lms_Adapter the Yallapp plugin's REST API
 * (docs/api/openapi.yaml) reads courses, lessons, progress, exams, certificates,
 * reviews and Q&A through. Only loaded when the Yallapp plugin is active.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Integrations;

use WP_Error;
use WP_Post;
use Yallapp\Lms\Base_Adapter;
use Yallapp\Lms\Store_Enrolment;
use Yallapp\Lms\Course_Visibility;
use YallaLMS\Core\Installer;
use YallaLMS\Courses\Post_Types;
use YallaLMS\Courses\Course;
use YallaLMS\Courses\Curriculum;
use YallaLMS\Courses\Enrolments;
use YallaLMS\Courses\Learning;
use YallaLMS\Courses\Lesson;
use YallaLMS\Courses\Community;
use YallaLMS\Courses\Certificates;
use YallaLMS\Exams\Exam;
use YallaLMS\Exams\Exams;
use YallaLMS\Exams\Attempts;
use YallaLMS\Exams\Questions;
use YallaLMS\Exams\Question_Types;

defined( 'ABSPATH' ) || exit;

// Yallapp's Woo_Course_Products (the app's course cart) when its plugin has it; otherwise the autoloader's empty stand-in.
if ( interface_exists( '\\Yallapp\\Lms\\Woo_Course_Products' ) && ! interface_exists( __NAMESPACE__ . '\\Woo_Course_Products', false ) ) {
	class_alias( '\\Yallapp\\Lms\\Woo_Course_Products', __NAMESPACE__ . '\\Woo_Course_Products' );
}

/**
 * Yalla LMS adapter.
 */
class Yallapp_Adapter extends Base_Adapter implements Store_Enrolment, Woo_Course_Products {

	const ADAPTER_VERSION = '1.0.0';

	/** How the Yallapp plugin names this LMS on its screen and to Yallapp (site LMS id and display name). */
	const ADAPTER_ID   = 'yalla_lms';
	const ADAPTER_NAME = 'Yalla LMS';

	/** Exam question types the app answers natively; any other type opens the exam on the website. */
	const NATIVE = array(
		'single'     => 'single_choice',
		'dropdown'   => 'single_choice',
		'multiple'   => 'multiple_choice',
		'true_false' => 'true_false',
		'short_text' => 'short_answer',
		'number'     => 'short_answer',
		'long_text'  => 'open_ended',
		'essay'      => 'open_ended',
		'info'       => 'other',
	);

	/**
	 * The three courses with the most students, once read.
	 *
	 * @var int[]|null
	 */
	private $bestsellers = null;

	/* ------------------------------------------------------------------ about */

	public function id() {
		return 'yalla';
	}

	public function version() {
		return defined( 'YALLA_LMS_VERSION' ) ? (string) YALLA_LMS_VERSION : '';
	}

	public function is_pro() {
		return true;
	}

	public function features() {
		$set    = yalla_lms()->settings();
		$social = self::reads( 'wishlist_reviews_and_q_and_a' );
		return array(
			'certificates' => self::reads( 'progress_completion_and_certificate' ),
			'quizzes'      => self::reads( 'exams_with_all_question_types' ),
			'wishlist'     => $social && $set->enabled( 'design.page_features_wishlist' ),
			'reviews'      => $social && $set->enabled( 'design.page_features_review' ),
			'qna'          => $social && $set->enabled( 'design.page_features_q_and_a' ),
		);
	}

	/* ------------------------------------------- Settings › Mobile App sharing */

	/**
	 * Settings › Mobile App › Content the App Can Read: is this part shared?
	 *
	 * @param string $part Key after "yallapp.content_the_app_can_read_".
	 * @return bool
	 */
	public static function reads( $part ) {
		return (bool) yalla_lms()->settings()->get( 'yallapp.content_the_app_can_read_' . $part, true );
	}

	/** The 403 the app shows as "not available in the app". */
	private static function off() {
		return self::disabled( __( 'This isn’t available in the app. Open it on the website.', 'yalla-lms' ) );
	}

	/** Settings › Mobile App › Exams With Question Types the App Can’t Show Yet: hide them. */
	public static function hides_web_exams() {
		return 'Hide in the app' === yalla_lms()->settings()->get( 'yallapp.exams_with_question_types_the_app_can_t_show_yet', 'Open in the browser' );
	}

	/**
	 * Whether an exam needs the website: a question type the app can't draw (also in
	 * its random pools), full screen or violation counting, a password or a WhatsApp
	 * identity check.
	 *
	 * @param int $exam_id Exam.
	 * @return bool
	 */
	public static function needs_web( $exam_id ) {
		$s = Exam::settings( $exam_id );
		if ( $s['full_screen'] || $s['max_violations'] || '' !== (string) $s['password'] || Exams::needs_identity( $exam_id ) ) {
			return true;
		}
		$ids  = array();
		$cats = array();
		foreach ( Exam::items( $exam_id ) as $it ) {
			if ( ! empty( $it['q'] ) ) {
				$ids[] = (int) $it['q'];
			} elseif ( isset( $it['pool'] ) ) {
				$cats = array_merge( $cats, Questions::category_tree_ids( (int) $it['pool'] ) );
			}
		}
		$types = wp_list_pluck( Questions::many( $ids ), 'type' );
		if ( $cats ) {
			global $wpdb;
			$types = array_merge( $types, (array) $wpdb->get_col( 'SELECT DISTINCT type FROM ' . Installer::table( 'questions' ) . ' WHERE category_id IN (' . implode( ',', array_map( 'intval', $cats ) ) . ')' ) ); // phpcs:ignore WordPress.DB
		}
		foreach ( $types as $t ) {
			if ( ! isset( self::NATIVE[ $t ] ) ) {
				return true;
			}
		}
		return false;
	}

	/** An exam the app leaves out: exams aren't shared, or it needs the website and those are hidden. */
	public static function exam_hidden( $exam_id ) {
		return ! self::reads( 'exams_with_all_question_types' ) || ( self::hides_web_exams() && self::needs_web( $exam_id ) );
	}

	/**
	 * Settings › Mobile App › Brand colors, logo and fonts.
	 *
	 * @return array|WP_Error { brand_color, accent_color, logo_url, fonts { latin, arabic }, name }
	 */
	public function brand() {
		if ( ! self::reads( 'brand_colors_logo_and_fonts' ) ) {
			return self::off();
		}
		$set  = yalla_lms()->settings();
		$logo = (int) $set->get( 'design.brand_logo', 0 );
		$logo = $logo ? $logo : (int) get_theme_mod( 'custom_logo' );
		return array(
			'name'         => get_bloginfo( 'name' ),
			'brand_color'  => \YallaLMS\Core\Design::brand(),
			'accent_color' => (string) $set->get( 'design.secondary_color', '' ),
			'logo_url'     => $logo ? (string) wp_get_attachment_image_url( $logo, 'medium' ) : null,
			'fonts'        => array(
				'latin'  => (string) $set->get( 'design.latin_font', '' ),
				'arabic' => (string) $set->get( 'design.arabic_font', '' ),
			),
		);
	}

	/**
	 * Settings › Mobile App › Sign-in methods and WhatsApp codes: the site's
	 * sign-in options for the app (codes go out through Waabek from the server).
	 *
	 * @return array|WP_Error
	 */
	public function sign_in_methods() {
		if ( ! self::reads( 'sign_in_methods_and_whatsapp_codes' ) ) {
			return self::off();
		}
		$set = yalla_lms()->settings();
		return array(
			'methods'              => array_values(
				array_filter(
					array(
						$set->get( 'login.allowed_methods_email_password', true ) ? 'email_password' : '',
						$set->get( 'login.allowed_methods_email_code_sent_by_email', true ) ? 'email_code' : '',
						$set->get( 'login.allowed_methods_phone_password', true ) ? 'phone_password' : '',
						$set->get( 'login.allowed_methods_phone_code_sent_on_whatsapp', true ) ? 'phone_code' : '',
					)
				)
			),
			'shown_first'          => (string) $set->get( 'login.method_shown_first', '' ),
			'default_country_code' => (string) $set->get( 'login.default_country_code', '' ),
			'whatsapp_codes'       => (bool) ( yalla_lms()->waabek() && yalla_lms()->waabek()->is_configured() ),
		);
	}

	public function listen( callable $on_enrolled, callable $on_answered ) {
		add_action(
			'yalla_lms_enrolled',
			static function ( $user_id, $course_id ) use ( $on_enrolled ) {
				call_user_func( $on_enrolled, (int) $course_id, (int) $user_id );
			},
			10,
			2
		);
		add_action(
			'yalla_lms_qa_posted',
			static function ( $id, $course_id, $parent_id ) use ( $on_answered ) {
				if ( ! $parent_id ) {
					return;
				}
				$question = self::qa_row( $parent_id );
				$reply    = self::qa_row( $id );
				if ( $question && $reply && 'answered' === $question['status'] ) {
					call_user_func( $on_answered, (int) $parent_id, (int) $question['user_id'], (int) $course_id, (int) $reply['user_id'] );
				}
			},
			10,
			3
		);
	}

	public function post_types() {
		return array(
			'course'       => Post_Types::COURSE,
			'lesson'       => Post_Types::LESSON,
			'quiz'         => Exam::TYPE,
			'announcement' => Community::ANNOUNCEMENT,
		);
	}

	public function categories() {
		return self::reads( 'course_catalog_categories_and_bundl' ) ? $this->terms( Post_Types::CATEGORY ) : array();
	}

	/* ---------------------------------------------------------------- courses */

	public function courses( array $args, $user_id ) {
		if ( ! self::reads( 'course_catalog_categories_and_bundl' ) ) {
			return self::empty_page();
		}
		$query = self::course_query( $args, Post_Types::COURSE, Post_Types::CATEGORY );
		$price = $args['price'] ?? 'all';
		if ( in_array( $price, array( 'free', 'paid' ), true ) ) {
			$query['meta_query'] = array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query -- the app's free / paid filter.
				'free' === $price
					? array(
						'relation' => 'OR',
						array(
							'key'     => '_yl_price',
							'compare' => 'NOT EXISTS',
						),
						array(
							'key'   => '_yl_price',
							'value' => '0',
						),
					)
					: array(
						'key'     => '_yl_price',
						'value'   => 0,
						'compare' => '>',
						'type'    => 'DECIMAL(10,2)',
					),
			);
		}
		$q     = new \WP_Query( $query );
		$items = array();
		foreach ( $q->posts as $post ) {
			$items[] = $this->summary( $post, $user_id );
		}
		return array(
			'items' => $items,
			'total' => (int) $q->found_posts,
		);
	}

	public function course( $course_id, $user_id ) {
		$post = $this->course_post( $course_id, $user_id );
		if ( ! $post ) {
			return null;
		}
		if ( ! self::reads( 'course_catalog_categories_and_bundl' ) && ! ( $user_id && Enrolments::is_enrolled( (int) $user_id, $post->ID ) ) ) {
			return self::off();
		}
		$s       = Course::settings( $post->ID );
		$levels  = array(
			'all'          => __( 'All levels', 'yalla-lms' ),
			'beginner'     => __( 'Beginner', 'yalla-lms' ),
			'intermediate' => __( 'Intermediate', 'yalla-lms' ),
			'expert'       => __( 'Expert', 'yalla-lms' ),
		);
		$row     = $user_id ? Enrolments::get( $user_id, $post->ID ) : null;
		$missing = $user_id ? Enrolments::missing_prerequisites( $user_id, $post->ID ) : array_map( 'intval', (array) $s['prerequisites'] );
		$prereqs = array();
		foreach ( array_map( 'intval', (array) $s['prerequisites'] ) as $pid ) {
			$prereqs[] = array(
				'id'        => $pid,
				'title'     => get_the_title( $pid ),
				'completed' => ! in_array( $pid, array_map( 'intval', (array) $missing ), true ),
			);
		}
		$out = array_merge(
			$this->summary( $post, $user_id ),
			array(
				'description_html'   => wp_kses_post( wpautop( do_shortcode( $post->post_content ) ) ),
				'intro_video'        => self::reads( 'video_with_watermark' ) ? $this->video( (array) $s['intro_video'], $user_id, true ) : null,
				'duration_minutes'   => $s['duration_minutes'] ? (int) $s['duration_minutes'] : null,
				'level'              => $levels[ $s['level'] ] ?? null,
				'has_certificate'    => '' !== Certificates::template_for( $post->ID ),
				'student_count'      => Course::student_count( $post->ID ),
				'about'              => array(
					'learn'        => Course::lines( $post->ID, 'benefits' ),
					'requirements' => Course::lines( $post->ID, 'requirements' ),
					'audience'     => Course::lines( $post->ID, 'audience' ),
					'includes'     => Course::lines( $post->ID, 'materials' ),
				),
				'categories'         => $this->terms( Post_Types::CATEGORY, $post->ID ),
				'has_checkout'       => ! $this->is_free( $post->ID ) && 'Open website checkout' === yalla_lms()->settings()->get( 'yallapp.buying_from_the_app', 'Open website checkout' ),
				'qna'                => $this->qna_enabled( $post->ID ),
				'website_url'        => get_permalink( $post ),
				'can_restart'        => $user_id ? $this->can_reset_progress( $post->ID, $user_id ) : false,
				'prerequisites'      => $prereqs,
				'prerequisites_met'  => ! $missing,
				'password_protected' => post_password_required( $post ) && ! ( $user_id && Enrolments::can_learn( $user_id, $post->ID ) ),
			)
		);
		if ( $row && in_array( $row['status'], Enrolments::ACTIVE, true ) ) {
			$out['progress']        = self::reads( 'progress_completion_and_certificate' ) ? $this->progress( $post->ID, $user_id ) : self::progress_shape( $post->ID, 0, 0, false );
			$out['certificate_url'] = $this->certificate_url( $post->ID, $user_id );
			$out['access_ends_at']  = self::iso( $row['expires_at'] );
		}
		return $out;
	}

	public function curriculum( $course_id, $user_id ) {
		$post = $this->course_post( $course_id, $user_id );
		if ( ! $post ) {
			return null;
		}
		if ( ! self::reads( 'curriculum_lessons_and_attachments' ) ) {
			return self::off();
		}
		// Parts the app doesn't read are left out of the content list.
		$skip   = array(
			'exam'       => ! self::reads( 'exams_with_all_question_types' ),
			'assignment' => ! self::reads( 'assignments' ),
			'live'       => ! self::reads( 'live_classes_zoom_and_meet' ),
		);
		$map    = $user_id ? Enrolments::progress_map( $user_id, $post->ID ) : array();
		$learn  = Enrolments::can_learn( $user_id, $post->ID );
		$row    = $user_id ? Enrolments::get( $user_id, $post->ID ) : null;
		$ended  = $row && 'expired' === $row['status'];
		$topics = array();
		foreach ( Curriculum::tree( $post->ID ) as $topic ) {
			$items = array();
			foreach ( $topic['items'] as $item ) {
				if ( 'publish' !== $item['status'] || ! empty( $skip[ $item['type'] ] ) || ( 'exam' === $item['type'] && self::exam_hidden( (int) $item['id'] ) ) ) {
					continue;
				}
				$items[] = $this->curriculum_item( $post->ID, $item, $user_id, $learn, $ended, $map );
			}
			if ( $items ) {
				$topics[] = array(
					'id'    => (int) $topic['id'],
					'title' => (string) $topic['title'],
					'items' => $items,
				);
			}
		}
		return $topics;
	}

	public function is_enrolled( $course_id, $user_id ) {
		return Enrolments::is_enrolled( (int) $user_id, (int) $course_id );
	}

	public function is_free( $course_id ) {
		return Course::is_free( (int) $course_id );
	}

	public function enroll_free( $course_id, $user_id ) {
		if ( ! $this->course_post( $course_id, $user_id ) ) {
			return self::not_found( __( 'Course not found.', 'yalla-lms' ) );
		}
		if ( ! $this->is_free( $course_id ) ) {
			return new WP_Error( 'purchase_required', __( 'This course isn’t free.', 'yalla-lms' ), array( 'status' => 403 ) );
		}
		if ( Enrolments::missing_prerequisites( $user_id, $course_id ) ) {
			return new WP_Error( 'prerequisites_not_met', __( 'Finish the required courses first.', 'yalla-lms' ), array( 'status' => 403 ) );
		}
		$row = $this->is_enrolled( $course_id, $user_id ) ? Enrolments::get( $user_id, $course_id ) : Enrolments::enrol( (int) $user_id, (int) $course_id, 'app' );
		if ( is_wp_error( $row ) ) {
			return new WP_Error( 'enrollment_failed', $row->get_error_message(), array( 'status' => 403 ) );
		}
		return $this->enrollment_shape( $row );
	}

	public function grant_course( $course_id, $user_id ) {
		if ( ! Course_Visibility::live( get_post( (int) $course_id ), Post_Types::COURSE ) ) {
			return self::not_found( __( 'Course not found.', 'yalla-lms' ) );
		}
		if ( $this->is_enrolled( $course_id, $user_id ) ) {
			return true;
		}
		$row = Enrolments::enrol( (int) $user_id, (int) $course_id, 'store', 0, true );
		return is_wp_error( $row ) ? new WP_Error( 'enrollment_failed', $row->get_error_message(), array( 'status' => 503 ) ) : true;
	}

	public function revoke_course( $course_id, $user_id ) {
		if ( $this->is_enrolled( $course_id, $user_id ) ) {
			Enrolments::cancel( (int) $user_id, (int) $course_id, 'cancelled' );
		}
		return true;
	}

	public function my_courses( $user_id, $status, $page, $per_page ) {
		return $this->my_course_page( Enrolments::courses_of( $user_id, 'all' ), Enrolments::courses_of( $user_id, 'completed' ), $status, $user_id, $page, $per_page );
	}

	public function my_course_by_id( $course_id, $user_id ) {
		$post = $this->course_post( $course_id, $user_id );
		return $post ? $this->my_course( $post, $user_id ) : null;
	}

	protected function my_course( WP_Post $post, $user_id ) {
		if ( self::reads( 'progress_completion_and_certificate' ) && self::reads( 'curriculum_lessons_and_attachments' ) ) {
			$out = parent::my_course( $post, $user_id );
		} else {
			// Parts the app doesn't read stay empty (Settings › Mobile App).
			$tree = self::reads( 'curriculum_lessons_and_attachments' ) ? $this->curriculum( $post->ID, $user_id ) : null;
			$out  = array(
				'course'          => $this->summary( $post, $user_id ),
				'progress'        => self::reads( 'progress_completion_and_certificate' ) ? $this->progress( $post->ID, $user_id ) : self::progress_shape( $post->ID, 0, 0, false ),
				'next_item'       => is_array( $tree ) ? \Yallapp\Lms\Next_Item::pick( $tree ) : null,
				'certificate_url' => $this->certificate_url( $post->ID, $user_id ),
			);
		}
		$row = Enrolments::get( $user_id, $post->ID );
		if ( $row ) {
			$out['access_ends_at'] = self::iso( $row['expires_at'] );
		}
		return $out;
	}

	public function wishlist( $user_id ) {
		$items = array();
		foreach ( Community::wishlist( $user_id ) as $course_id ) {
			$post = $this->course_post( $course_id, $user_id );
			if ( $post ) {
				$items[] = $this->summary( $post, $user_id );
			}
		}
		return $items;
	}

	public function set_wishlist( $user_id, $course_id, $on ) {
		if ( ! $this->features()['wishlist'] ) {
			return parent::set_wishlist( $user_id, $course_id, $on );
		}
		if ( ! $this->course_post( $course_id, $user_id ) ) {
			return self::not_found( __( 'Course not found.', 'yalla-lms' ) );
		}
		if ( in_array( (int) $course_id, array_map( 'intval', Community::wishlist( $user_id ) ), true ) !== (bool) $on ) {
			Community::toggle_wish( $user_id, (int) $course_id );
		}
		return true;
	}

	/* ---------------------------------------------------------------- lessons */

	public function lesson( $lesson_id, $user_id ) {
		if ( ! self::reads( 'curriculum_lessons_and_attachments' ) ) {
			return self::off();
		}
		$post = $this->published( $lesson_id, Post_Types::LESSON );
		if ( ! $post ) {
			return null;
		}
		$course_id     = Curriculum::course_of( 'lesson', $post->ID );
		$s             = Lesson::settings( $post->ID );
		list( $p, $n ) = $this->neighbours( $course_id, $post->ID, $user_id );
		$files         = array();
		foreach ( (array) $s['attachments'] as $att ) {
			$shape = $this->file_shape( (int) $att, $user_id );
			if ( $shape ) {
				$files[] = $shape;
			}
		}
		return array(
			'id'          => (int) $post->ID,
			'course_id'   => (int) $course_id,
			'title'       => (string) $post->post_title,
			'post'        => $post,
			'video'       => self::reads( 'video_with_watermark' ) ? $this->video( (array) $s['video'], $user_id ) : null,
			'attachments' => $files,
			'preview'     => (bool) $s['preview'],
			'completed'   => $user_id > 0 && 'completed' === Enrolments::item_status( $user_id, 'lesson', $post->ID ),
			'previous_id' => $p,
			'next_id'     => $n,
			'protection'  => yalla_lms()->protection() ? yalla_lms()->protection()->app_policy( (int) $user_id ) : null,
		);
	}

	public function can_view_lesson( $lesson_id, $user_id ) {
		$course_id = Curriculum::course_of( 'lesson', (int) $lesson_id );
		return $course_id > 0 && true === Learning::can_open( (int) $user_id, $course_id, 'lesson', (int) $lesson_id );
	}

	public function complete_lesson( $lesson_id, $user_id ) {
		if ( ! self::reads( 'progress_completion_and_certificate' ) || ! self::reads( 'curriculum_lessons_and_attachments' ) ) {
			return self::off();
		}
		$course_id = Curriculum::course_of( 'lesson', (int) $lesson_id );
		if ( ! $course_id || ! $this->is_enrolled( $course_id, $user_id ) ) {
			return self::not_enrolled();
		}
		$open = Enrolments::unlocked( $user_id, $course_id, 'lesson', (int) $lesson_id );
		if ( is_wp_error( $open ) ) {
			return new WP_Error( 'locked_sequence' === $open->get_error_code() ? 'previous_not_done' : 'not_available_yet', $open->get_error_message(), array( 'status' => 403 ) );
		}
		Enrolments::complete_item( (int) $user_id, $course_id, 'lesson', (int) $lesson_id );
		return $this->progress( $course_id, $user_id );
	}

	public function progress( $course_id, $user_id ) {
		if ( ! self::reads( 'progress_completion_and_certificate' ) ) {
			return self::off();
		}
		$items = Curriculum::items( $course_id );
		$map   = $user_id ? Enrolments::progress_map( $user_id, $course_id ) : array();
		$done  = 0;
		foreach ( $items as $i ) {
			if ( 'completed' === ( $map[ $i['type'] . ':' . $i['id'] ] ?? '' ) ) {
				++$done;
			}
		}
		$row                    = $user_id ? Enrolments::get( $user_id, $course_id ) : null;
		$shape                  = self::progress_shape( $course_id, $done, count( $items ), $row && 'completed' === $row['status'] );
		$shape['completed_at']  = $row ? self::iso( $row['completed_at'] ) : null;
		$shape['complete_when'] = 'all';
		return $shape;
	}

	public function can_reset_progress( $course_id, $user_id ) {
		return \YallaLMS\Courses\Learning::can_restart( (int) $user_id, (int) $course_id );
	}

	public function reset_progress( $course_id, $user_id ) {
		if ( ! $this->can_reset_progress( $course_id, $user_id ) ) {
			return parent::reset_progress( $course_id, $user_id );
		}
		Enrolments::reset_progress( (int) $user_id, (int) $course_id );
		return true;
	}

	/* ------------------------------------------------------------------ exams */

	public function quiz( $quiz_id, $user_id ) {
		if ( self::exam_hidden( (int) $quiz_id ) ) {
			return self::off();
		}
		$exam = $this->exam_access( $quiz_id, $user_id );
		if ( is_wp_error( $exam ) ) {
			return $exam;
		}
		$s    = Exam::settings( $exam->ID );
		$tot  = Exam::totals( $exam->ID );
		$all  = Attempts::of( $user_id, $exam->ID );
		$done = array_values(
			array_filter(
				$all,
				static function ( $a ) {
					return 'in_progress' !== $a['status'];
				}
			)
		);
		$out  = array(
			'id'                 => (int) $exam->ID,
			'course_id'          => Curriculum::course_of( 'exam', $exam->ID ),
			'title'              => (string) $exam->post_title,
			'question_count'     => (int) $tot['questions'],
			'time_limit_seconds' => 'question' === $s['time_mode'] ? ( $s['question_time'] ? (int) $s['question_time'] * (int) $tot['questions'] : null ) : ( $s['time_limit'] ? (int) $s['time_limit'] * MINUTE_IN_SECONDS : null ),
			'pass_percent'       => (int) $s['pass_mark'],
			'attempts_allowed'   => $s['max_attempts'] ? (int) $s['max_attempts'] : null,
			'attempts_used'      => count( $all ),
			'last_result'        => $done ? $this->attempt_result( $done[0] ) : null,
		);
		if ( $s['starts_at'] || $s['ends_at'] || $s['time_limit'] ) {
			$open        = Attempts::open_attempt( $user_id, $exam->ID );
			$off         = (int) ( get_option( 'gmt_offset' ) * HOUR_IN_SECONDS );
			$state       = Exam::open( $exam->ID );
			$out['exam'] = array(
				'opens_at'            => $s['starts_at'] ? gmdate( 'Y-m-d\TH:i:s\Z', strtotime( $s['starts_at'] ) - $off ) : null,
				'closes_at'           => $s['ends_at'] ? gmdate( 'Y-m-d\TH:i:s\Z', strtotime( $s['ends_at'] ) - $off ) : null,
				'status'              => true === $state ? 'open' : ( 'not_open' === $state->get_error_code() ? 'upcoming' : 'closed' ),
				'results_after_close' => 'closed' === $s['review'],
				'in_progress'         => $open ? array(
					'attempt_id' => (int) $open['id'],
					'ends_at'    => self::iso( $open['deadline_at'] ),
				) : null,
			);
		}
		return $out;
	}

	public function start_attempt( $quiz_id, $user_id ) {
		if ( self::exam_hidden( (int) $quiz_id ) ) {
			return self::off();
		}
		$exam = $this->exam_access( $quiz_id, $user_id );
		if ( is_wp_error( $exam ) ) {
			return $exam;
		}
		$s = Exam::settings( $exam->ID );
		if ( ( '' !== (string) $s['password'] || Exams::needs_identity( $exam->ID ) ) && ! Attempts::open_attempt( $user_id, $exam->ID ) ) {
			// The app never asks for passwords or WhatsApp identity codes: the exam opens on the website.
			return $this->webview_attempt( $exam );
		}
		$a = Attempts::start( (int) $user_id, $exam->ID, Curriculum::course_of( 'exam', $exam->ID ) );
		if ( is_wp_error( $a ) ) {
			$map  = array(
				'no_attempts' => array( 'attempts_exhausted', 409 ),
				'not_open'    => array( 'exam_not_open', 403 ),
				'closed'      => array( 'exam_closed', 403 ),
			);
			$code = $map[ $a->get_error_code() ] ?? array( $a->get_error_code(), 403 );
			return new WP_Error( $code[0], $a->get_error_message(), array( 'status' => $code[1] ) );
		}
		$state     = Exams::state( $a );
		$native    = ! $s['full_screen'] && ! $s['max_violations'];
		$questions = array();
		foreach ( $state['questions'] as $q ) {
			if ( ! isset( self::NATIVE[ $q['type'] ] ) ) {
				$native = false;
			}
		}
		foreach ( $state['questions'] as $q ) {
			$questions[] = $this->question_shape( $q, $native, $exam );
		}
		return array(
			'id'         => (int) $a['id'],
			'quiz_id'    => (int) $exam->ID,
			'started_at' => self::iso( $a['started_at'] ),
			'ends_at'    => self::iso( $a['deadline_at'] ),
			'exam'       => (bool) ( $s['starts_at'] || $s['ends_at'] || $s['time_limit'] ),
			'questions'  => $questions,
		);
	}

	public function submit_attempt( $quiz_id, $attempt_id, $user_id, array $answers ) {
		if ( self::exam_hidden( (int) $quiz_id ) ) {
			return self::off();
		}
		$a = Attempts::get( (int) $attempt_id );
		if ( ! $a || (int) $a['user_id'] !== (int) $user_id || (int) $a['exam_id'] !== (int) $quiz_id ) {
			return self::not_found( __( 'Exam attempt not found.', 'yalla-lms' ) );
		}
		$a = Attempts::expire_if_needed( $a );
		if ( 'in_progress' !== $a['status'] ) {
			return 'timeout' === $a['note'] || 'expired' === $a['status']
				? new WP_Error( 'time_up', __( 'Time is up. Your answers were submitted when the clock ran out.', 'yalla-lms' ), array( 'status' => 409 ) )
				: new WP_Error( 'attempt_finished', __( 'This attempt has already been submitted.', 'yalla-lms' ), array( 'status' => 409 ) );
		}
		$served = array();
		foreach ( Questions::many( wp_list_pluck( $a['questions'], 'id' ) ) as $q ) {
			$served[ (int) $q['id'] ] = $q;
		}
		$save = array();
		foreach ( $answers as $in ) {
			$qid = (int) ( $in['question_id'] ?? 0 );
			if ( ! isset( $served[ $qid ] ) ) {
				continue;
			}
			$type = $served[ $qid ]['type'];
			$ids  = array_values( array_map( 'strval', (array) ( $in['option_ids'] ?? array() ) ) );
			if ( 'multiple' === $type ) {
				$v = $ids;
			} elseif ( in_array( $type, array( 'single', 'dropdown', 'true_false' ), true ) ) {
				$v = $ids ? $ids[0] : null;
			} else {
				$v = isset( $in['text'] ) ? (string) $in['text'] : null;
			}
			$save[ $qid ] = array( 'v' => $v );
		}
		if ( $save ) {
			$a = Attempts::save( $a, $save );
			if ( is_wp_error( $a ) ) {
				return new WP_Error( 'time_up', $a->get_error_message(), array( 'status' => 409 ) );
			}
		}
		$done = Attempts::finish( $a, 'submit' );
		if ( is_wp_error( $done ) ) {
			return new WP_Error( $done->get_error_code(), $done->get_error_message(), array( 'status' => 400 ) );
		}
		return $this->attempt_result( $done, true );
	}

	public function attempts( $user_id, $page, $per_page ) {
		if ( ! self::reads( 'exams_with_all_question_types' ) ) {
			return self::empty_page();
		}
		global $wpdb;
		$t     = Installer::table( 'attempts' );
		$total = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM {$t} WHERE user_id = %d AND status NOT IN ('in_progress','abandoned')", $user_id ) ); // phpcs:ignore WordPress.DB
		$ids   = $wpdb->get_col( $wpdb->prepare( "SELECT id FROM {$t} WHERE user_id = %d AND status NOT IN ('in_progress','abandoned') ORDER BY id DESC LIMIT %d OFFSET %d", $user_id, $per_page, ( max( 1, $page ) - 1 ) * $per_page ) ); // phpcs:ignore WordPress.DB
		$items = array();
		foreach ( (array) $ids as $id ) {
			$a = Attempts::get( (int) $id );
			if ( $a ) {
				$items[] = $this->attempt_result( $a );
			}
		}
		return array(
			'items' => $items,
			'total' => $total,
		);
	}

	/* ----------------------------------------------------------- certificates */

	public function certificates( $user_id ) {
		if ( ! self::reads( 'progress_completion_and_certificate' ) ) {
			return array();
		}
		$items = array();
		foreach ( Certificates::for_user( $user_id ) as $row ) {
			$title   = get_the_title( (int) $row['course_id'] );
			$items[] = array(
				'course_id'    => (int) $row['course_id'],
				'course_title' => $title,
				'kind'         => Certificates::is_exam( $row ) ? 'exam' : 'course',
				'title'        => $title,
				'code'         => (string) $row['code'],
				'url'          => Certificates::url( $row['code'] ),
				'issued_at'    => self::iso( $row['issued_at'] ),
			);
		}
		return $items;
	}

	protected function certificate_url( $course_id, $user_id ) {
		if ( ! self::reads( 'progress_completion_and_certificate' ) ) {
			return null;
		}
		$row = $user_id ? Certificates::of( $user_id, $course_id ) : null;
		return $row ? Certificates::url( $row['code'] ) : null;
	}

	/* --------------------------------------------------------- store and urls */

	public function checkout_url( $course_id ) {
		/** Filters where the website sells a course (the payments module). */
		return (string) apply_filters( 'yalla_lms_checkout_url', get_permalink( (int) $course_id ), (int) $course_id );
	}

	public function course_of( $post_id ) {
		$type = get_post_type( (int) $post_id );
		$map  = array(
			Post_Types::LESSON     => 'lesson',
			Post_Types::ASSIGNMENT => 'assignment',
			Exam::TYPE             => 'exam',
		);
		if ( Post_Types::COURSE === $type ) {
			return (int) $post_id;
		}
		return isset( $map[ $type ] ) ? Curriculum::course_of( $map[ $type ], (int) $post_id ) : ( Community::ANNOUNCEMENT === $type ? (int) wp_get_post_parent_id( (int) $post_id ) : 0 );
	}

	public function student_ids( $course_id ) {
		global $wpdb;
		return array_map( 'intval', (array) $wpdb->get_col( $wpdb->prepare( 'SELECT user_id FROM ' . Installer::table( 'enrolments' ) . " WHERE course_id = %d AND status IN ('active','completed')", $course_id ) ) ); // phpcs:ignore WordPress.DB
	}

	public function enrolled_course_ids( $user_id ) {
		return Enrolments::courses_of( (int) $user_id, 'all' );
	}

	public function sells_courses() {
		return (bool) apply_filters( 'yalla_lms_sells_courses', false );
	}

	/** Woo_Course_Products: the courses are sold as WooCommerce products now. */
	public function sells_with_woocommerce() {
		return \YallaLMS\Payments\WooCommerce::selling();
	}

	/** Woo_Course_Products: the product that sells a course, or 0. */
	public function course_product_id( $course_id ) {
		return $this->sells_with_woocommerce() ? \YallaLMS\Payments\WooCommerce::product_of( (int) $course_id ) : 0;
	}

	public function orders( $user_id, $page, $per_page ) {
		if ( ! self::reads( 'orders_and_subscriptions' ) ) {
			return self::empty_page();
		}
		/** The payments module's orders, as Order shapes, newest first. */
		$all = (array) apply_filters( 'yalla_lms_user_orders', array(), (int) $user_id );
		return array(
			'items' => self::slice( $all, $page, $per_page ),
			'total' => count( $all ),
		);
	}

	/* ---------------------------------------------------------------- reviews */

	public function reviews( $course_id, $user_id, $page, $per_page ) {
		if ( ! $this->features()['reviews'] ) {
			return parent::reviews( $course_id, $user_id, $page, $per_page );
		}
		$total = (int) get_comments(
			array(
				'post_id' => $course_id,
				'type'    => Community::REVIEW,
				'status'  => 'approve',
				'count'   => true,
			)
		);
		$rows  = get_comments(
			array(
				'post_id' => $course_id,
				'type'    => Community::REVIEW,
				'status'  => 'approve',
				'number'  => $per_page,
				'offset'  => ( max( 1, $page ) - 1 ) * $per_page,
			)
		);
		$r     = Community::rating( $course_id );
		return array(
			'items'   => array_map(
				function ( $c ) use ( $user_id ) {
					return $this->review_shape( $c, $user_id );
				},
				$rows
			),
			'total'   => $total,
			'summary' => self::rating_summary( (array) $r['dist'] ),
		);
	}

	public function my_review( $course_id, $user_id ) {
		$c = $user_id ? Community::review_of( $user_id, $course_id ) : null;
		return $c ? $this->review_shape( $c, $user_id ) : null;
	}

	public function save_review( $course_id, $user_id, $rating, $text ) {
		if ( ! $this->features()['reviews'] ) {
			return parent::save_review( $course_id, $user_id, $rating, $text );
		}
		$res = Community::save_review( (int) $user_id, (int) $course_id, (int) $rating, (string) $text );
		if ( is_wp_error( $res ) ) {
			return new WP_Error( $res->get_error_code(), $res->get_error_message(), array( 'status' => 400 ) );
		}
		return $this->my_review( $course_id, $user_id );
	}

	private function review_shape( $c, $user_id ) {
		return array(
			'id'         => (int) $c->comment_ID,
			'rating'     => max( 1, min( 5, (int) get_comment_meta( (int) $c->comment_ID, 'rating', true ) ) ),
			'text'       => self::plain_text( (string) $c->comment_content ),
			'author'     => $this->person( (int) $c->user_id, $this->teaches( (int) $c->user_id, (int) $c->comment_post_ID ) ),
			'created_at' => mysql2date( 'Y-m-d\TH:i:s\Z', $c->comment_date_gmt, false ),
			'status'     => '1' === (string) $c->comment_approved ? 'approved' : 'pending',
			'mine'       => $user_id > 0 && (int) $c->user_id === (int) $user_id,
		);
	}

	/* -------------------------------------------------------------------- Q&A */

	public function qna_enabled( $course_id ) {
		return $this->features()['qna'] && (bool) Course::get( $course_id, 'qa' );
	}

	public function questions( $course_id, $user_id, $page, $per_page ) {
		if ( ! $this->qna_enabled( $course_id ) ) {
			return self::empty_page();
		}
		global $wpdb;
		$t     = Installer::table( 'qa' );
		$total = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM {$t} WHERE course_id = %d AND parent_id = 0", $course_id ) ); // phpcs:ignore WordPress.DB
		$rows  = (array) $wpdb->get_results( $wpdb->prepare( "SELECT q.*, ( SELECT COUNT(*) FROM {$t} r WHERE r.parent_id = q.id ) AS answer_count FROM {$t} q WHERE q.course_id = %d AND q.parent_id = 0 ORDER BY q.id DESC LIMIT %d OFFSET %d", $course_id, $per_page, ( max( 1, $page ) - 1 ) * $per_page ), ARRAY_A ); // phpcs:ignore WordPress.DB
		return array(
			'items' => array_map(
				function ( $r ) use ( $user_id ) {
					return $this->question_row_shape( $r, $user_id );
				},
				$rows
			),
			'total' => $total,
		);
	}

	public function question( $question_id, $user_id ) {
		$q = self::qa_row( $question_id );
		if ( ! $q || (int) $q['parent_id'] ) {
			return null;
		}
		global $wpdb;
		$answers           = (array) $wpdb->get_results( $wpdb->prepare( 'SELECT * FROM ' . Installer::table( 'qa' ) . ' WHERE parent_id = %d ORDER BY id ASC', $question_id ), ARRAY_A ); // phpcs:ignore WordPress.DB
		$q['answer_count'] = count( $answers );
		$out               = $this->question_row_shape( $q, $user_id );
		$out['answers']    = array();
		foreach ( $answers as $r ) {
			$out['answers'][] = array(
				'id'         => (int) $r['id'],
				'text'       => self::plain_text( (string) $r['body'] ),
				'author'     => $this->person( (int) $r['user_id'], $this->teaches( (int) $r['user_id'], (int) $q['course_id'] ) ),
				'created_at' => self::iso( $r['created_at'] ),
				'mine'       => (int) $r['user_id'] === (int) $user_id,
			);
		}
		return $out;
	}

	public function ask( $course_id, $user_id, $text ) {
		if ( ! $this->qna_enabled( $course_id ) ) {
			return parent::ask( $course_id, $user_id, $text );
		}
		$id = Community::post_qa( (int) $user_id, (int) $course_id, sanitize_textarea_field( (string) $text ) );
		if ( is_wp_error( $id ) ) {
			return new WP_Error( $id->get_error_code(), $id->get_error_message(), array( 'status' => 400 ) );
		}
		$row                 = self::qa_row( $id );
		$row['answer_count'] = 0;
		return $this->question_row_shape( $row, $user_id );
	}

	public function answer( $question_id, $user_id, $text ) {
		$q = self::qa_row( $question_id );
		if ( ! $q || (int) $q['parent_id'] ) {
			return self::not_found( __( 'That question no longer exists.', 'yalla-lms' ) );
		}
		if ( ! $this->qna_enabled( (int) $q['course_id'] ) ) {
			return parent::answer( $question_id, $user_id, $text );
		}
		$id = Community::post_qa( (int) $user_id, (int) $q['course_id'], sanitize_textarea_field( (string) $text ), (int) $q['item_id'], (int) $question_id );
		if ( is_wp_error( $id ) ) {
			return new WP_Error( $id->get_error_code(), $id->get_error_message(), array( 'status' => 400 ) );
		}
		$r = self::qa_row( $id );
		return array(
			'id'         => (int) $id,
			'text'       => self::plain_text( (string) $r['body'] ),
			'author'     => $this->person( (int) $user_id, $this->teaches( (int) $user_id, (int) $q['course_id'] ) ),
			'created_at' => self::iso( $r['created_at'] ),
			'mine'       => true,
		);
	}

	private static function qa_row( $id ) {
		global $wpdb;
		return $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . Installer::table( 'qa' ) . ' WHERE id = %d', $id ), ARRAY_A ); // phpcs:ignore WordPress.DB
	}

	private function question_row_shape( array $r, $user_id ) {
		$lesson = (int) $r['item_id'];
		return array(
			'id'           => (int) $r['id'],
			'course_id'    => (int) $r['course_id'],
			'text'         => self::plain_text( (string) $r['body'] ),
			'author'       => $this->person( (int) $r['user_id'], $this->teaches( (int) $r['user_id'], (int) $r['course_id'] ) ),
			'created_at'   => self::iso( $r['created_at'] ),
			'answer_count' => (int) ( $r['answer_count'] ?? 0 ),
			'mine'         => (int) $r['user_id'] === (int) $user_id,
			'lesson_id'    => $lesson ? $lesson : null,
			'lesson_title' => $lesson ? get_the_title( $lesson ) : null,
		);
	}

	/* ---------------------------------------------------------------- shapes */

	protected function summary( WP_Post $post, $user_id ) {
		$r     = Community::rating( $post->ID );
		$image = get_the_post_thumbnail_url( $post->ID, 'medium_large' );
		$stats = Curriculum::stats( $post->ID );
		$team  = Course::team( $post->ID );
		return array(
			'id'           => (int) $post->ID,
			'title'        => (string) $post->post_title,
			'image_url'    => $image ? $image : null,
			'instructor'   => $this->instructor( (int) $team[0] ),
			'price'        => $this->price( $post->ID ),
			'lesson_count' => (int) $stats['lessons'],
			'rating'       => $r['count'] ? (float) $r['avg'] : null,
			'rating_count' => (int) $r['count'],
			'enrolled'     => $user_id > 0 && $this->is_enrolled( $post->ID, $user_id ),
			'wishlisted'   => $user_id > 0 && in_array( (int) $post->ID, array_map( 'intval', Community::wishlist( $user_id ) ), true ),
			'badge'        => $this->badge( $post ),
		);
	}

	protected function teaches( $user_id, $course_id ) {
		return $user_id > 0 && ( user_can( $user_id, 'manage_yalla_lms' ) || in_array( (int) $user_id, Course::team( $course_id ), true ) );
	}

	private function price( $course_id ) {
		if ( $this->is_free( $course_id ) ) {
			return self::price_shape( true );
		}
		$s = Course::settings( $course_id );
		if ( function_exists( 'get_woocommerce_currency' ) ) {
			// WooCommerce sells the course: its currency is what the student pays in.
			$currency = (string) get_woocommerce_currency();
			$symbol   = html_entity_decode( (string) get_woocommerce_currency_symbol( $currency ), ENT_QUOTES, 'UTF-8' );
		} else {
			// Courses are sold only through WooCommerce; without it the price is shown as the course page shows it.
			$symbol   = (string) apply_filters( 'yalla_lms_currency_symbol', '$' );
			$currency = (string) apply_filters( 'yalla_lms_currency_code', 'USD' );
		}
		$regular = (float) $s['price'];
		$sale    = '' !== $s['sale_price'] ? (float) $s['sale_price'] : 0.0;
		$product = function_exists( 'wc_get_product' ) ? wc_get_product( $this->course_product_id( $course_id ) ) : null;
		if ( $product ) {
			// The product sold for the course decides what checkout charges.
			$regular = (float) $product->get_regular_price();
			$sale    = '' !== (string) $product->get_sale_price() ? (float) $product->get_sale_price() : 0.0;
		}
		$now    = $sale > 0 && $sale < $regular ? $sale : $regular;
		$amount = number_format( $now, floor( $now ) === $now ? 0 : 2, '.', ',' );
		$text   = $symbol . $amount;
		if ( function_exists( 'wc_price' ) ) {
			// As the store shows it (position, separators, decimals). The text of its HTML, without tags.
			$text = trim( html_entity_decode( wp_strip_all_tags( wc_price( $now ) ), ENT_QUOTES, 'UTF-8' ) );
		}
		return self::price_shape( false, $regular, $sale, $currency, $text );
	}

	private function badge( WP_Post $post ) {
		global $wpdb;
		if ( null === $this->bestsellers ) {
			$this->bestsellers = array_map( 'intval', (array) $wpdb->get_col( 'SELECT course_id FROM ' . Installer::table( 'enrolments' ) . " WHERE status IN ('active','completed') GROUP BY course_id ORDER BY COUNT(*) DESC, course_id DESC LIMIT 3" ) ); // phpcs:ignore WordPress.DB
		}
		if ( in_array( (int) $post->ID, $this->bestsellers, true ) ) {
			return 'bestseller';
		}
		$published = strtotime( (string) $post->post_date_gmt . ' UTC' );
		return $published && $published > time() - 30 * DAY_IN_SECONDS ? 'new' : null;
	}

	private function enrollment_shape( array $row ) {
		return array(
			'course_id'      => (int) $row['course_id'],
			'enrolled_at'    => self::iso( $row['enrolled_at'] ),
			'access_ends_at' => self::iso( $row['expires_at'] ),
		);
	}

	private function curriculum_item( $course_id, array $item, $user_id, $learn, $ended, array $map ) {
		$types   = array(
			'lesson'     => 'lesson',
			'exam'       => 'quiz',
			'assignment' => 'assignment',
			'live'       => 'live',
		);
		$preview = ! empty( $item['preview'] );
		$shape   = array(
			'id'               => (int) $item['id'],
			'type'             => $types[ $item['type'] ] ?? 'lesson',
			'title'            => (string) $item['title'],
			'duration_minutes' => ! empty( $item['runtime'] ) ? (int) ceil( $item['runtime'] / 60 ) : null,
			'question_count'   => 'exam' === $item['type'] ? (int) Exam::totals( (int) $item['id'] )['questions'] : null,
			'preview'          => $preview,
			'locked'           => false,
			'completed'        => 'completed' === ( $map[ $item['type'] . ':' . $item['id'] ] ?? '' ),
			'available_at'     => null,
			'locked_reason'    => null,
		);
		if ( ! $learn && ! $preview ) {
			$shape['locked']        = true;
			$shape['locked_reason'] = $ended ? 'access_ended' : 'not_enrolled';
			return $shape;
		}
		if ( $learn ) {
			$open = Enrolments::unlocked( $user_id, $course_id, $item['type'], (int) $item['id'] );
			if ( is_wp_error( $open ) ) {
				$data                   = (array) $open->get_error_data();
				$shape['locked']        = true;
				$shape['locked_reason'] = in_array( $open->get_error_code(), array( 'locked_sequence', 'locked_prereq' ), true ) ? 'previous_not_done' : 'not_available_yet';
				$shape['available_at']  = isset( $data['at'] ) ? gmdate( 'Y-m-d\TH:i:s\Z', (int) $data['at'] ) : null;
			}
		}
		if ( 'assignment' === $item['type'] && $user_id ) {
			$due             = \YallaLMS\Courses\Assignments::deadline( (int) $user_id, (int) $item['id'] );
			$shape['due_at'] = $due ? gmdate( 'Y-m-d\TH:i:s\Z', (int) $due ) : null;
		}
		if ( 'live' === $item['type'] ) {
			$shape['starts_at'] = ! empty( $item['starts_at'] ) ? (string) $item['starts_at'] : null; // ISO 8601 UTC, from the live module.
		}
		return $shape;
	}

	/**
	 * Video shape (raw, for the Yallapp content renderer). Uploaded videos are
	 * protected files: their address is a signed link for this student.
	 *
	 * @param array $v         Video settings (Video::sanitize()).
	 * @param int   $user_id   Student.
	 * @param bool  $is_public Course intro video, open to visitors.
	 * @return array|null
	 */
	private function video( array $v, $user_id, $is_public = false ) {
		$source  = $v['source'] ?? '';
		$seconds = ! empty( $v['runtime'] ) ? (int) $v['runtime'] : null;
		$poster  = ! empty( $v['poster'] ) ? (string) wp_get_attachment_image_url( (int) $v['poster'], 'large' ) : '';
		switch ( $source ) {
			case 'html5':
				// Protected uploads have no public address (the Vault hides it): the app gets a
				// signed, expiring link for this student instead (`yalla_lms_app_media_url`).
				if ( empty( $v['id'] ) || ! get_attached_file( (int) $v['id'] ) ) {
					return null;
				}
				$link = (array) apply_filters( 'yalla_lms_app_media_url', array(), (int) $v['id'], (int) $user_id, $is_public );
				return array(
					'source'           => 'upload',
					'attachment_id'    => (int) $v['id'],
					'url'              => $link['url'] ?? null,
					'expires_at'       => $link['expires_at'] ?? null,
					'embed_html'       => null,
					'duration_seconds' => $seconds,
					'poster_url'       => '' !== $poster ? $poster : null,
				);
			case 'youtube':
			case 'vimeo':
			case 'external':
				return self::video_from_value( (string) $v['url'], $seconds, $poster );
			case 'bunny':
				$url = \YallaLMS\Protection\Protection::embed_url( $v );
				return $url ? self::video_from_value( '<iframe src="' . esc_url( $url ) . '" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>', $seconds, $poster ) : null;
			case 'embedded':
				return self::video_from_value( (string) $v['embed'], $seconds, $poster );
			case 'shortcode':
				return self::video_from_value( do_shortcode( (string) $v['shortcode'] ), $seconds, $poster );
		}
		return null;
	}

	/** Attachment shape for an exercise file: a signed link for this student, never the raw file. */
	private function file_shape( $attachment_id, $user_id ) {
		$file = get_attached_file( $attachment_id );
		$link = $file ? (array) apply_filters( 'yalla_lms_app_media_url', array(), $attachment_id, (int) $user_id, false ) : array();
		if ( empty( $link['url'] ) ) {
			return null;
		}
		$mime = get_post_mime_type( $attachment_id );
		return array(
			'name'       => basename( (string) $file ),
			'url'        => $link['url'],
			'size_bytes' => file_exists( $file ) ? (int) filesize( $file ) : null,
			'mime_type'  => $mime ? $mime : null,
		);
	}

	/* ---------------------------------------------------------- exam helpers */

	/** The exam, when this student may take it now. */
	private function exam_access( $exam_id, $user_id ) {
		$exam = $this->published( $exam_id, Exam::TYPE );
		if ( ! $exam ) {
			return self::not_found( __( 'Exam not found.', 'yalla-lms' ) );
		}
		$course = Curriculum::course_of( 'exam', $exam->ID );
		$ok     = Attempts::can_start( (int) $user_id, $exam->ID, $course );
		if ( is_wp_error( $ok ) && in_array( $ok->get_error_code(), array( 'not_enrolled', 'sign_in' ), true ) ) {
			return self::not_enrolled();
		}
		if ( is_wp_error( $ok ) && in_array( $ok->get_error_code(), array( 'locked_sequence', 'locked_prereq' ), true ) ) {
			return new WP_Error( 'previous_not_done', $ok->get_error_message(), array( 'status' => 403 ) );
		}
		if ( is_wp_error( $ok ) && in_array( $ok->get_error_code(), array( 'locked_date', 'locked_days' ), true ) ) {
			return new WP_Error( 'not_available_yet', $ok->get_error_message(), array( 'status' => 403 ) );
		}
		return $exam;
	}

	/** An attempt the app shows as a web page (the exam's own page signs the student in through Yallapp). */
	private function webview_attempt( WP_Post $exam ) {
		return array(
			'id'         => 0,
			'quiz_id'    => (int) $exam->ID,
			'started_at' => gmdate( 'Y-m-d\TH:i:s\Z' ),
			'ends_at'    => null,
			'questions'  => array(
				array(
					'id'          => 0,
					'type'        => 'other',
					'title'       => (string) $exam->post_title,
					'render_mode' => 'webview',
					'webview_url' => get_permalink( $exam ),
					'options'     => array(),
					'points'      => null,
				),
			),
		);
	}

	private function question_shape( array $q, $native, WP_Post $exam ) {
		$options = array();
		if ( $native && in_array( $q['type'], array( 'single', 'multiple', 'dropdown' ), true ) ) {
			foreach ( (array) $q['answers'] as $a ) {
				$options[] = array(
					'id'        => (string) $a['id'],
					'label'     => wp_strip_all_tags( (string) $a['text'] ),
					'image_url' => '' !== $a['image'] ? $a['image'] : null,
				);
			}
		} elseif ( $native && 'true_false' === $q['type'] ) {
			$options = array(
				array(
					'id'        => 'true',
					'label'     => __( 'True', 'yalla-lms' ),
					'image_url' => null,
				),
				array(
					'id'        => 'false',
					'label'     => __( 'False', 'yalla-lms' ),
					'image_url' => null,
				),
			);
		}
		$text = trim( wp_strip_all_tags( (string) $q['content'] ) );
		return array(
			'id'               => (int) $q['id'],
			'type'             => self::NATIVE[ $q['type'] ] ?? 'other',
			'title'            => '' !== $text ? $text : (string) $q['label'],
			'description_html' => '' !== $q['image'] ? '<p><img src="' . esc_url( $q['image'] ) . '" alt=""></p>' : null,
			'render_mode'      => $native ? 'native' : 'webview',
			'webview_url'      => $native ? null : get_permalink( $exam ),
			'options'          => $options,
			'points'           => $q['points'] ? (float) $q['points'] : null,
		);
	}

	private function attempt_result( array $a, $with_review = false ) {
		$s      = Exam::settings( $a['exam_id'] );
		$closed = 'closed' === $s['review'] && ! Exam::is_closed( $a['exam_id'] );
		if ( 'pending' === $a['status'] ) {
			$status = 'pending_review';
		} elseif ( $closed ) {
			$status = 'awaiting_results';
		} else {
			$status = (int) $a['passed'] ? 'passed' : 'failed';
		}
		$out = array(
			'attempt_id'    => (int) $a['id'],
			'quiz_id'       => (int) $a['exam_id'],
			'quiz_title'    => get_the_title( (int) $a['exam_id'] ),
			'status'        => $status,
			'score_percent' => in_array( $status, array( 'passed', 'failed' ), true ) && 'hidden' !== $s['show_score_as'] ? round( (float) $a['percent'], 2 ) : null,
			'finished_at'   => self::iso( $a['finished_at'] ),
		);
		if ( $closed && $s['ends_at'] ) {
			$out['results_at'] = gmdate( 'Y-m-d\TH:i:s\Z', strtotime( $s['ends_at'] ) - (int) ( get_option( 'gmt_offset' ) * HOUR_IN_SECONDS ) );
		}
		if ( $with_review && in_array( $status, array( 'passed', 'failed' ), true ) ) {
			$view = Exams::result_view( $a );
			if ( $view['review'] ) {
				$out['review'] = $this->review_rows( $a, (bool) $s['review_correct'] );
			}
		}
		return $out;
	}

	/** AttemptResult.review for the question types the app shows. */
	private function review_rows( array $a, $show_right ) {
		$rows = array();
		$qs   = Questions::many( wp_list_pluck( $a['questions'], 'id' ) );
		$map  = array(
			'single'     => 'single_choice',
			'dropdown'   => 'single_choice',
			'multiple'   => 'multiple_choice',
			'true_false' => 'true_false',
			'short_text' => 'short_answer',
			'number'     => 'short_answer',
		);
		foreach ( $a['questions'] as $r ) {
			$q = $qs[ $r['id'] ] ?? null;
			if ( ! $q || ! isset( $map[ $q['type'] ] ) ) {
				continue;
			}
			$resp = $a['responses'][ $r['id'] ] ?? array();
			$v    = $resp['v'] ?? null;
			$row  = array(
				'question_id'       => (int) $q['id'],
				'title'             => trim( wp_strip_all_tags( (string) $q['content'] ) ),
				'type'              => $map[ $q['type'] ],
				'correct'           => ! empty( $resp['correct'] ),
				'options'           => array(),
				'chosen_option_ids' => array(),
				'right_option_ids'  => array(),
			);
			if ( 'true_false' === $q['type'] ) {
				$row['options']           = array(
					array(
						'id'    => 'true',
						'label' => __( 'True', 'yalla-lms' ),
					),
					array(
						'id'    => 'false',
						'label' => __( 'False', 'yalla-lms' ),
					),
				);
				$row['chosen_option_ids'] = null !== $v && '' !== $v ? array( (string) $v ) : array();
				$row['right_option_ids']  = $show_right ? array( (string) $q['settings']['correct'] ) : array();
			} elseif ( in_array( $q['type'], array( 'short_text', 'number' ), true ) ) {
				$row['text']             = null !== $v ? (string) $v : null;
				$row['accepted_answers'] = $show_right ? array_values( array_filter( array( Question_Types::correct_text( $q ) ) ) ) : array();
			} else {
				foreach ( $q['answers'] as $ans ) {
					$row['options'][] = array(
						'id'    => (string) $ans['id'],
						'label' => wp_strip_all_tags( (string) $ans['text'] ),
					);
					if ( $show_right && ! empty( $ans['correct'] ) ) {
						$row['right_option_ids'][] = (string) $ans['id'];
					}
				}
				$row['chosen_option_ids'] = array_values( array_map( 'strval', array_filter( (array) $v, 'strlen' ) ) );
			}
			$rows[] = $row;
		}
		return $rows;
	}
}
