<?php
/**
 * The student side: course page fallback, the learning page (lessons and
 * assignments), enrolment, completion and who may open which files.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Courses;

use WP_REST_Request;
use WP_Error;
use YallaLMS\UI;
use YallaLMS\Protection\Vault;

defined( 'ABSPATH' ) || exit;

final class Learning {

	const NS = 'yalla-lms/v1';

	public function register() {
		add_filter( 'template_include', array( $this, 'template' ), 50 );
		add_action( 'template_redirect', array( $this, 'guard' ), 5 );
		add_action( 'rest_api_init', array( $this, 'routes' ) );
		add_filter( 'yalla_lms_can_open_file', array( $this, 'can_open_file' ), 10, 3 );
		add_action( 'yalla_lms_item_saved', array( $this, 'map_item_files' ), 10, 3 );
		add_action( 'yalla_lms_course_settings_saved', array( $this, 'map_course_files' ), 10, 2 );
		add_filter( 'body_class', array( $this, 'body_class' ) );
	}

	/* ---------------------------------------------------------------- access */

	/** Course and item behind the current request, or nulls. */
	public static function current() {
		$post = get_queried_object();
		if ( ! $post instanceof \WP_Post ) {
			return array( null, null, null );
		}
		if ( Post_Types::COURSE === $post->post_type ) {
			return array( $post->ID, null, null );
		}
		if ( in_array( $post->post_type, array( Post_Types::LESSON, Post_Types::ASSIGNMENT ), true ) ) {
			$type = Post_Types::LESSON === $post->post_type ? 'lesson' : 'assignment';
			return array( (int) get_post_meta( $post->ID, '_yl_course_id', true ), $type, $post->ID );
		}
		return array( null, null, null );
	}

	/**
	 * Can this user open this item right now?
	 *
	 * @return true|WP_Error  Error codes: sign_in, not_enrolled, locked_*.
	 */
	public static function can_open( $user_id, $course_id, $type, $id ) {
		$preview = 'lesson' === $type && Lesson::settings( $id )['preview'];
		if ( ! Enrolments::can_learn( $user_id, $course_id ) && ! $preview ) {
			return new WP_Error( $user_id ? 'not_enrolled' : 'sign_in', $user_id ? __( 'Enrol in the course to open this lesson.', 'yalla-lms' ) : __( 'Sign in and enrol to open this lesson.', 'yalla-lms' ) );
		}
		if ( $preview && ! Enrolments::can_learn( $user_id, $course_id ) ) {
			// Settings › Login › Who Must Sign In: previews need an account unless it is "Nobody".
			return $user_id || \YallaLMS\Auth\Login_Page::guest_can_preview() ? true : new WP_Error( 'sign_in', __( 'Sign in to watch this preview.', 'yalla-lms' ) );
		}
		return Enrolments::unlocked( $user_id, $course_id, $type, $id );
	}

	/** Sends people who can't open a lesson back to the course page with the reason. */
	public function guard() {
		list( $course, $type, $id ) = self::current();
		// Settings › Course › Course Visibility: visitors sign in to see course pages.
		if ( $course && ! $type && ! is_user_logged_in() && is_singular( Post_Types::COURSE ) && yalla_lms()->settings()->enabled( 'course.course_visibility' ) ) {
			wp_safe_redirect( wp_login_url( get_permalink( $course ) ) );
			exit;
		}
		if ( ! $type ) {
			return;
		}
		if ( ! $course || ( 'publish' !== get_post_status( $id ) && ! current_user_can( 'edit_post', $id ) ) ) {
			return;
		}
		$ok = self::can_open( get_current_user_id(), $course, $type, $id );
		if ( is_wp_error( $ok ) ) {
			if ( 'sign_in' === $ok->get_error_code() ) {
				wp_safe_redirect( wp_login_url( get_permalink( $id ) ) );
				exit;
			}
			if ( 'not_enrolled' === $ok->get_error_code() ) {
				wp_safe_redirect( add_query_arg( 'yl_notice', 'enrol', get_permalink( $course ) ) );
				exit;
			}
			// Locked by drip: the learning page shows the lock and when it opens.
		}
	}

	public function template( $template ) {
		list( $course, $type ) = self::current();
		if ( $type && $course ) {
			return YALLA_LMS_DIR . 'templates/learn/page.php';
		}
		if ( $course && ! $type && is_singular( Post_Types::COURSE ) ) {
			$theme = locate_template( array( 'single-yl_course.php', 'yalla-lms/single-course.php' ) );
			return $theme ? $theme : YALLA_LMS_DIR . 'templates/course/single.php';
		}
		return $template;
	}

	public function body_class( $classes ) {
		list( $course, $type ) = self::current();
		if ( $type ) {
			$classes[] = 'yl-learning';
		}
		return $classes;
	}

	/* --------------------------------------------------- files and who sees them */

	/** Records which course each lesson file belongs to, and protects it. */
	public function map_item_files( $item_id, $type, $course_id ) {
		$s     = 'assignment' === $type ? Lesson::assignment( $item_id ) : Lesson::settings( $item_id );
		$files = array_map( 'intval', (array) $s['attachments'] );
		if ( 'lesson' === $type && ! empty( $s['video']['source'] ) && 'html5' === $s['video']['source'] && ! empty( $s['video']['id'] ) ) {
			$files[] = (int) $s['video']['id'];
			if ( ! empty( $s['preview'] ) ) {
				update_post_meta( (int) $s['video']['id'], '_yl_preview_file', 1 );
			}
		}
		$this->map_files( $files, $course_id );
	}

	public function map_course_files( $course_id, $settings ) {
		$this->map_files( array_map( 'intval', (array) $settings['attachments'] ), $course_id );
	}

	private function map_files( array $ids, $course_id ) {
		$protect = yalla_lms()->settings()->enabled( 'protection.hide_real_file_links' );
		foreach ( array_filter( $ids ) as $att ) {
			$have = array_map( 'intval', (array) get_post_meta( $att, '_yl_in_course', false ) );
			if ( ! in_array( (int) $course_id, $have, true ) ) {
				add_post_meta( $att, '_yl_in_course', (int) $course_id );
			}
			if ( $protect && ! Vault::is_protected( $att ) ) {
				Vault::protect( $att );
			}
		}
	}

	/** Files that belong to courses open only for people who can learn there. */
	public function can_open_file( $allowed, $attachment_id, $user ) {
		$courses = array_map( 'intval', (array) get_post_meta( $attachment_id, '_yl_in_course', false ) );
		if ( ! $courses ) {
			return $allowed;
		}
		if ( get_post_meta( $attachment_id, '_yl_preview_file', true ) && ( $user->ID || \YallaLMS\Auth\Login_Page::guest_can_preview() ) ) {
			return true;
		}
		foreach ( $courses as $c ) {
			// The course team always reaches its files (the builder, previews), whatever Course Content Access says.
			if ( Enrolments::can_learn( $user->ID, $c ) || user_can( $user->ID, 'edit_post', $c ) ) {
				return true;
			}
		}
		return false;
	}

	/* ---------------------------------------------------------- page data */

	/**
	 * Everything the learning page draws: curriculum with per-item state,
	 * position, previous/next and progress.
	 */
	public static function view_model( $course_id, $type, $id, $user_id ) {
		$tree   = Curriculum::tree( $course_id );
		$map    = $user_id ? Enrolments::progress_map( $user_id, $course_id ) : array();
		$flat   = array();
		$topics = array();
		$hide   = 'Hide' === yalla_lms()->settings()->get( 'drip.locked_lessons_in_curriculum' );
		foreach ( $tree as $ti => $t ) {
			$items = array();
			$done  = 0;
			foreach ( $t['items'] as $it ) {
				if ( 'publish' !== $it['status'] ) {
					continue;
				}
				$key           = $it['type'] . ':' . $it['id'];
				$it['done']    = isset( $map[ $key ] ) && 'completed' === $map[ $key ];
				$lock          = self::can_open( $user_id, $course_id, $it['type'], $it['id'] );
				$it['locked']  = is_wp_error( $lock ) ? $lock->get_error_message() : '';
				$it['current'] = $it['type'] === $type && (int) $it['id'] === (int) $id;
				$it['topic_i'] = $ti;
				$done         += $it['done'] ? 1 : 0;
				if ( $it['locked'] && $hide && ! $it['current'] ) {
					continue;
				}
				$items[] = $it;
				$flat[]  = $it;
			}
			$topics[] = array_merge(
				$t,
				array(
					'items' => $items,
					'done'  => $done,
				)
			);
		}
		$pos = 0;
		foreach ( $flat as $i => $it ) {
			if ( $it['current'] ) {
				$pos = $i;
			}
		}
		$total = count( $flat );
		$done  = count( array_filter( wp_list_pluck( $flat, 'done' ) ) );
		return array(
			'topics' => $topics,
			'prev'   => $pos > 0 ? $flat[ $pos - 1 ] : null,
			'next'   => $pos + 1 < $total ? $flat[ $pos + 1 ] : null,
			'total'  => $total,
			'done'   => $done,
			'pct'    => $total ? (int) floor( $done * 100 / $total ) : 0,
			'flat'   => $flat,
			'pos'    => $pos,
		);
	}

	/* ------------------------------------------------------------------ REST */

	public function routes() {
		$signed_in = function () {
			return is_user_logged_in();
		};
		register_rest_route(
			self::NS,
			'/learn/enrol',
			array(
				'methods'             => 'POST',
				'permission_callback' => $signed_in,
				'callback'            => function ( WP_REST_Request $r ) {
					$course = (int) $r->get_param( 'course' );
					if ( ! Course::is_course( $course ) ) {
						return new WP_Error( 'not_found', __( 'Course not found.', 'yalla-lms' ), array( 'status' => 404 ) );
					}
					if ( ! yalla_lms()->gate()->can_write() ) {
						return new WP_Error( 'closed', __( 'Enrolment is closed right now.', 'yalla-lms' ), array( 'status' => 403 ) );
					}
					$row = Enrolments::enrol( get_current_user_id(), $course, 'free' );
					if ( is_wp_error( $row ) ) {
						$row->add_data( array( 'status' => 400 ) );
						return $row;
					}
					return array(
						'enrolled' => true,
						'redirect' => self::resume_url( get_current_user_id(), $course ),
					);
				},
			)
		);
		register_rest_route(
			self::NS,
			'/learn/complete',
			array(
				'methods'             => 'POST',
				'permission_callback' => $signed_in,
				'callback'            => function ( WP_REST_Request $r ) {
					$id     = (int) $r->get_param( 'id' );
					$type   = 'assignment' === $r->get_param( 'type' ) ? 'assignment' : 'lesson';
					$course = Curriculum::course_of( $type, $id );
					$uid    = get_current_user_id();
					if ( ! $course || ! Enrolments::is_enrolled( $uid, $course ) ) {
						return new WP_Error( 'not_enrolled', __( 'Enrol in the course to track your progress.', 'yalla-lms' ), array( 'status' => 403 ) );
					}
					$ok = self::can_open( $uid, $course, $type, $id );
					if ( is_wp_error( $ok ) ) {
						$ok->add_data( array( 'status' => 403 ) );
						return $ok;
					}
					if ( 'assignment' === $type ) {
						return new WP_Error( 'assignment', __( 'Assignments are completed when they’re graded.', 'yalla-lms' ), array( 'status' => 400 ) );
					}
					$pct  = Enrolments::complete_item( $uid, $course, $type, $id );
					$vm   = self::view_model( $course, $type, $id, $uid );
					$auto = yalla_lms()->settings()->enabled( 'course.automatically_load_next_course_content' );
					return array(
						'pct'              => $pct,
						'done'             => $vm['done'],
						'total'            => $vm['total'],
						'course_completed' => 'completed' === ( Enrolments::get( $uid, $course )['status'] ?? '' ),
						'next'             => $vm['next'] && ! $vm['next']['locked'] ? $vm['next']['url'] : '',
						'auto'             => $auto,
					);
				},
			)
		);
		register_rest_route(
			self::NS,
			'/learn/position',
			array(
				'methods'             => 'POST',
				'permission_callback' => $signed_in,
				'callback'            => function ( WP_REST_Request $r ) {
					$id     = (int) $r->get_param( 'id' );
					$course = Curriculum::course_of( 'lesson', $id );
					$uid    = get_current_user_id();
					if ( $course && Enrolments::is_enrolled( $uid, $course ) ) {
						Enrolments::touch( $uid, $course, 'lesson', $id, (int) $r->get_param( 'position' ) );
					}
					return array( 'ok' => true );
				},
			)
		);
		register_rest_route(
			self::NS,
			'/learn/complete-course',
			array(
				'methods'             => 'POST',
				'permission_callback' => $signed_in,
				'callback'            => function ( WP_REST_Request $r ) {
					$res = Enrolments::complete_course( get_current_user_id(), (int) $r->get_param( 'course' ) );
					if ( is_wp_error( $res ) ) {
						$res->add_data( array( 'status' => 400 ) );
						return $res;
					}
					return array( 'completed' => true );
				},
			)
		);
		register_rest_route(
			self::NS,
			'/learn/retake',
			array(
				'methods'             => 'POST',
				'permission_callback' => $signed_in,
				'callback'            => function ( WP_REST_Request $r ) {
					$course = (int) $r->get_param( 'course' );
					if ( ! self::can_restart( get_current_user_id(), $course ) ) {
						return new WP_Error( 'no_retake', __( 'This course can’t be retaken.', 'yalla-lms' ), array( 'status' => 403 ) );
					}
					Enrolments::reset_progress( get_current_user_id(), $course );
					return array( 'redirect' => self::resume_url( get_current_user_id(), $course ) );
				},
			)
		);
	}

	/**
	 * May the student reset their progress? Course Retake covers completed courses,
	 * Course Reset Progress covers courses still in progress (with some progress).
	 *
	 * @param int $user_id   Student.
	 * @param int $course_id Course.
	 * @return bool
	 */
	public static function can_restart( $user_id, $course_id ) {
		$row = $user_id ? Enrolments::get( $user_id, $course_id ) : null;
		if ( ! $row || ! in_array( $row['status'], Enrolments::ACTIVE, true ) ) {
			return false;
		}
		$set = yalla_lms()->settings();
		if ( 'completed' === $row['status'] ) {
			return $set->enabled( 'course.course_retake' );
		}
		return $set->enabled( 'course.course_reset_progress' ) && ( (int) $row['progress'] > 0 || Enrolments::progress_map( $user_id, $course_id ) );
	}

	/**
	 * Settings › Course › Course Completion Process: may the student press
	 * "Complete the course" now? Flexible: any time; Strict: at 100%.
	 *
	 * @param array $row Enrolment.
	 * @return bool
	 */
	public static function can_complete( $row ) {
		if ( ! $row || 'active' !== $row['status'] ) {
			return false;
		}
		return 100 === (int) $row['progress'] || 'Strict' !== yalla_lms()->settings()->get( 'course.course_completion_process' );
	}

	/** Where "Continue learning" goes: the last opened item, else the first open one. */
	public static function resume_url( $user_id, $course_id ) {
		$row   = Enrolments::get( $user_id, $course_id );
		$items = Curriculum::items( $course_id );
		if ( $row && $row['last_item_id'] ) {
			foreach ( $items as $i ) {
				if ( (int) $i['id'] === (int) $row['last_item_id'] ) {
					return $i['url'];
				}
			}
		}
		$map = Enrolments::progress_map( $user_id, $course_id );
		foreach ( $items as $i ) {
			if ( empty( $map[ $i['type'] . ':' . $i['id'] ] ) || 'completed' !== $map[ $i['type'] . ':' . $i['id'] ] ) {
				return $i['url'] ? $i['url'] : get_permalink( $course_id );
			}
		}
		return $items ? $items[0]['url'] : get_permalink( $course_id );
	}

	/** Opens a page inside the active theme (block themes use their header part). */
	public static function page_open() {
		if ( ! function_exists( 'wp_is_block_theme' ) || ! wp_is_block_theme() ) {
			get_header();
			return;
		}
		$header = do_blocks( '<!-- wp:template-part {"slug":"header","tagName":"header"} /-->' );
		?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
		<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
		<?php wp_body_open(); ?>
<div class="wp-site-blocks">
		<?php
		echo $header; // phpcs:ignore WordPress.Security.EscapeOutput -- rendered blocks.
	}

	public static function page_close() {
		if ( ! function_exists( 'wp_is_block_theme' ) || ! wp_is_block_theme() ) {
			get_footer();
			return;
		}
		echo do_blocks( '<!-- wp:template-part {"slug":"footer","tagName":"footer"} /-->' ); // phpcs:ignore WordPress.Security.EscapeOutput
		echo '</div>';
		wp_footer();
		echo '</body></html>';
	}

	/** Assets for course and learning pages. */
	public static function assets() {
		\YallaLMS\Core\Design::enqueue_fonts();
		wp_enqueue_style( 'yalla-learn', UI::asset( 'css/learn.css' ), array(), YALLA_LMS_VERSION );
		// Learning modes, page header styles, public profiles, lesson comments and the brand logo.
		wp_enqueue_style( 'yalla-layouts', UI::asset( 'css/layouts.css' ), array(), YALLA_LMS_VERSION ); // No dependency: the Yalla theme dequeues learn.css on its course page.
		if ( ! has_action( 'wp_head', array( \YallaLMS\Core\Design::class, 'head' ) ) ) {
			add_action( 'wp_head', array( \YallaLMS\Core\Design::class, 'head' ), 99 );
		}
		wp_enqueue_script( 'yalla-learn', UI::asset( 'js/learn.js' ), array(), YALLA_LMS_VERSION, true );
		wp_enqueue_script( 'yalla-layouts', UI::asset( 'js/layouts.js' ), array( 'yalla-learn' ), YALLA_LMS_VERSION, true );
		wp_localize_script(
			'yalla-learn',
			'yallaLearn',
			array(
				'rest'  => esc_url_raw( rest_url( self::NS . '/learn/' ) ),
				'base'  => esc_url_raw( rest_url( self::NS . '/' ) ),
				'nonce' => wp_create_nonce( 'wp_rest' ),
				'login' => wp_login_url( is_singular() ? get_permalink() : home_url( '/' ) ),
				'i18n'  => array(
					'working'     => __( 'Working…', 'yalla-lms' ),
					'completed'   => __( 'Completed', 'yalla-lms' ),
					'complete'    => __( 'Mark as complete', 'yalla-lms' ),
					'network'     => __( 'We couldn’t reach the site. Check your connection and try again.', 'yalla-lms' ),
					'courseDone'  => __( 'Course complete. Well done!', 'yalla-lms' ),
					'remove'      => __( 'Remove', 'yalla-lms' ),
					'badType'     => __( 'this file type isn’t allowed here.', 'yalla-lms' ),
					'tooBig'      => __( 'this file is too large.', 'yalla-lms' ),
					'maxFiles'    => __( 'You’ve reached the file limit for this assignment.', 'yalla-lms' ),
					'waitUpload'  => __( 'Wait for the files to finish uploading.', 'yalla-lms' ),
					'instructor'  => __( 'Instructor', 'yalla-lms' ),
					'noQuestions' => __( 'No questions yet. Ask the first one.', 'yalla-lms' ),
					'reply'       => __( 'Write a reply', 'yalla-lms' ),
					'send'        => __( 'Reply', 'yalla-lms' ),
					'wished'      => __( 'Saved to your wishlist', 'yalla-lms' ),
					'unwished'    => __( 'Removed from your wishlist', 'yalla-lms' ),
					'thanks'      => __( 'Thanks for your review!', 'yalla-lms' ),
					'pickStars'   => __( 'Choose 1 to 5 stars.', 'yalla-lms' ),
					'pending'     => __( 'Thanks! Your review will appear after it’s approved.', 'yalla-lms' ),
				),
			)
		);
	}
}
