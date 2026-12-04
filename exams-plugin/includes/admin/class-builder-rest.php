<?php
/**
 * Exam builder API: exams, the question bank and question categories.
 * yalla-exams/v1/builder/exams…, /builder/questions…, /builder/question-cats…
 *
 * Package WP2 (admin builder) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Admin;

use YallaExams\Core\Access;
use YallaExams\Core\Rest;
use YallaExams\Models\Exam;
use YallaExams\Player\Extras;
use YallaExams\Core\Hooks;
use YallaExams\Core\Lms;
use YallaExams\Models\Question;
use YallaExams\Models\Category;
use YallaExams\Grading\Question_Types;

use WP_Error;
use WP_REST_Request;

defined( 'ABSPATH' ) || exit;

final class Builder_Rest {

	const NS = Rest::NS;

	public function register() {
		add_action( 'rest_api_init', array( $this, 'routes' ) );
		add_action( 'rest_api_init', array( $this, 'more_routes' ) );
	}

	private function writable() {
		return Rest::writable();
	}

	private static function err( WP_Error $e, $status = 400 ) {
		$data           = (array) $e->get_error_data();
		$data['status'] = $status;
		$e->add_data( $data );
		return $e;
	}

	/** Question edit rights: its author, anyone who manages Yalla LMS, or the team of an exam that uses it. */
	public static function can_edit_question( $q ) {
		if ( ! $q ) {
			return false;
		}
		if ( current_user_can( 'manage_yalla_exams' ) || get_current_user_id() === (int) $q['author'] ) {
			return true;
		}
		foreach ( Access::exams_using( (int) $q['id'] ) as $exam_id ) {
			if ( Access::can_manage( $exam_id ) ) {
				return true;
			}
		}
		return false;
	}

	/** A question with the image addresses the editor shows. */
	public static function question_for_editor( $q ) {
		$media = array();
		$ids   = array( (int) $q['settings']['image'] );
		foreach ( $q['answers'] as $a ) {
			foreach ( array( 'image', 'left_image', 'right_image' ) as $k ) {
				if ( ! empty( $a[ $k ] ) ) {
					$ids[] = (int) $a[ $k ];
				}
			}
		}
		foreach ( array_filter( $ids ) as $id ) {
			$url = wp_get_attachment_image_url( $id, 'medium' );
			if ( $url ) {
				$media[ $id ] = $url;
			}
		}
		foreach ( Question_Extras::of( $q ) as $k => $v ) {
			$q['settings'][ $k ] = $v;
		}
		if ( ! empty( $q['settings']['bg_image'] ) ) {
			$url = wp_get_attachment_image_url( (int) $q['settings']['bg_image'], 'medium' );
			if ( $url ) {
				$media[ (int) $q['settings']['bg_image'] ] = $url;
			}
		}
		$q['media']    = (object) $media;
		$q['can_edit'] = self::can_edit_question( $q );
		$q['used_in']  = count( Access::exams_using( (int) $q['id'] ) );
		unset( $q['author'] );
		return $q;
	}

	public function routes() {
		$teach     = function () {
			return current_user_can( 'edit_yalla_exams' );
		};
		$exam_edit = function ( WP_REST_Request $r ) {
			return Exam::TYPE === get_post_type( (int) $r['id'] ) && Access::can_manage( (int) $r['id'] );
		};

		register_rest_route(
			self::NS,
			'/builder/exams',
			array(
				array(
					'methods'             => 'GET',
					'permission_callback' => $teach,
					'callback'            => array( $this, 'list_exams' ),
				),
				array(
					'methods'             => 'POST',
					'permission_callback' => $teach,
					'callback'            => array( $this, 'create_exam' ),
				),
			)
		);
		register_rest_route(
			self::NS,
			'/builder/exams/(?P<id>\d+)',
			array(
				array(
					'methods'             => 'GET',
					'permission_callback' => $exam_edit,
					'callback'            => function ( WP_REST_Request $r ) {
						return self::exam_payload( (int) $r['id'] );
					},
				),
				array(
					'methods'             => 'POST',
					'permission_callback' => $exam_edit,
					'callback'            => array( $this, 'save_exam' ),
				),
				array(
					'methods'             => 'DELETE',
					'permission_callback' => $exam_edit,
					'callback'            => function ( WP_REST_Request $r ) {
						$ok = $this->writable();
						if ( is_wp_error( $ok ) ) {
							return $ok;
						}
						wp_trash_post( (int) $r['id'] );
						return array( 'deleted' => true );
					},
				),
			)
		);
		register_rest_route(
			self::NS,
			'/builder/exams/(?P<id>\d+)/duplicate',
			array(
				'methods'             => 'POST',
				'permission_callback' => $exam_edit,
				'callback'            => array( $this, 'duplicate_exam' ),
			)
		);
		register_rest_route(
			self::NS,
			'/builder/exams/(?P<id>\d+)/as-default',
			array(
				'methods'             => 'POST',
				'permission_callback' => function () {
					return current_user_can( 'manage_yalla_exams' );
				},
				'callback'            => function ( WP_REST_Request $r ) {
					if ( Exam::TYPE !== get_post_type( (int) $r['id'] ) ) {
						return new WP_Error( 'not_found', __( 'Exam not found.', 'yalla-exams' ), array( 'status' => 404 ) );
					}
					update_option( Exam::DEFAULTS_OPTION, Exam::settings( (int) $r['id'] ), false );
					return array( 'saved' => true );
				},
			)
		);
		register_rest_route(
			self::NS,
			'/builder/questions',
			array(
				array(
					'methods'             => 'GET',
					'permission_callback' => $teach,
					'callback'            => function ( WP_REST_Request $r ) {
						$res = Question::search(
							array(
								's'        => (string) $r->get_param( 's' ),
								'type'     => (string) $r->get_param( 'type' ),
								'category' => (int) $r->get_param( 'category' ),
								'tag'      => (string) $r->get_param( 'tag' ),
								'status'   => (string) $r->get_param( 'status' ),
								'mine'     => current_user_can( 'manage_yalla_exams' ) ? null : array(
									'author' => get_current_user_id(),
									'ids'    => Access::question_ids_for( get_current_user_id() ),
								),
								'exclude'  => array_filter( array_map( 'intval', explode( ',', (string) $r->get_param( 'exclude' ) ) ) ),
								'page'     => (int) $r->get_param( 'page' ),
								'per_page' => (int) $r->get_param( 'per_page' ) ? (int) $r->get_param( 'per_page' ) : 30,
							)
						);
						return array(
							'items' => array_map( array( __CLASS__, 'question_row' ), $res['items'] ),
							'total' => $res['total'],
						);
					},
				),
				array(
					'methods'             => 'POST',
					'permission_callback' => $teach,
					'callback'            => function ( WP_REST_Request $r ) {
						$ok = $this->writable();
						if ( is_wp_error( $ok ) ) {
							return $ok;
						}
						$q = Question_Extras::save( (array) $r->get_json_params() );
						return is_wp_error( $q ) ? self::err( $q ) : self::question_for_editor( $q );
					},
				),
			)
		);
		register_rest_route(
			self::NS,
			'/builder/questions/(?P<id>\d+)',
			array(
				array(
					'methods'             => 'GET',
					'permission_callback' => $teach,
					'callback'            => function ( WP_REST_Request $r ) {
						$q = Question::get( (int) $r['id'] );
						if ( ! $q || 'trash' === $q['status'] ) {
							return new WP_Error( 'not_found', __( 'Question not found.', 'yalla-exams' ), array( 'status' => 404 ) );
						}
						if ( ! self::can_edit_question( $q ) ) {
							return new WP_Error( 'forbidden', __( 'This question belongs to another instructor.', 'yalla-exams' ), array( 'status' => 403 ) );
						}
						return self::question_for_editor( $q );
					},
				),
				array(
					'methods'             => 'POST',
					'permission_callback' => $teach,
					'callback'            => function ( WP_REST_Request $r ) {
						$ok = $this->writable();
						if ( is_wp_error( $ok ) ) {
							return $ok;
						}
						$q = Question::get( (int) $r['id'] );
						if ( ! self::can_edit_question( $q ) ) {
							return new WP_Error( 'forbidden', __( 'Only its author or an admin can change this question.', 'yalla-exams' ), array( 'status' => 403 ) );
						}
						$res = Question_Extras::save( (array) $r->get_json_params(), (int) $r['id'] );
						return is_wp_error( $res ) ? self::err( $res ) : self::question_for_editor( $res );
					},
				),
				array(
					'methods'             => 'DELETE',
					'permission_callback' => $teach,
					'callback'            => function ( WP_REST_Request $r ) {
						$q = Question::get( (int) $r['id'] );
						$ok = $this->writable();
						if ( is_wp_error( $ok ) ) {
							return $ok;
						}
						if ( ! self::can_edit_question( $q ) ) {
							return new WP_Error( 'forbidden', __( 'Only its author or an admin can delete this question.', 'yalla-exams' ), array( 'status' => 403 ) );
						}
						Question::delete( (int) $r['id'] );
						return array( 'deleted' => true );
					},
				),
			)
		);
		register_rest_route(
			self::NS,
			'/builder/questions/(?P<id>\d+)/duplicate',
			array(
				'methods'             => 'POST',
				'permission_callback' => $teach,
				'callback'            => function ( WP_REST_Request $r ) {
					$ok = $this->writable();
					if ( is_wp_error( $ok ) ) {
						return $ok;
					}
					if ( ! self::can_edit_question( Question::get( (int) $r['id'] ) ) ) {
						return new WP_Error( 'forbidden', __( 'This question belongs to another instructor.', 'yalla-exams' ), array( 'status' => 403 ) );
					}
					$src = Question::get( (int) $r['id'] );
					$q   = Question::duplicate( (int) $r['id'] );
					if ( $q && ! is_wp_error( $q ) && $src ) {
						$q = Question_Extras::apply( (int) $q['id'], Question_Extras::clean( Question_Extras::of( $src ) ) );
					}
					return $q && ! is_wp_error( $q ) ? self::question_for_editor( $q ) : new WP_Error( 'copy', __( 'It couldn’t be copied.', 'yalla-exams' ), array( 'status' => 500 ) );
				},
			)
		);
		register_rest_route(
			self::NS,
			'/builder/question-cats',
			array(
				array(
					'methods'             => 'GET',
					'permission_callback' => $teach,
					'callback'            => function () {
						return Question::categories();
					},
				),
				array(
					'methods'             => 'POST',
					'permission_callback' => $teach,
					'callback'            => function ( WP_REST_Request $r ) {
						$ok = $this->writable();
						if ( is_wp_error( $ok ) ) {
							return $ok;
						}
						$id     = (int) $r->get_param( 'id' );
						$parent = (int) $r->get_param( 'parent' );
						if ( $id && ! current_user_can( 'manage_yalla_exams' ) ) {
							return new WP_Error( 'forbidden', __( 'Only an admin can rename categories.', 'yalla-exams' ), array( 'status' => 403 ) );
						}
						if ( $id && $parent && in_array( $parent, Question::category_tree_ids( $id ), true ) ) {
							return new WP_Error(
								'parent',
								__( 'A category can’t sit inside itself.', 'yalla-exams' ),
								array(
									'status' => 400,
									'field'  => 'parent',
								)
							);
						}
						$c = Question::save_category( (string) $r->get_param( 'name' ), $parent, (string) $r->get_param( 'description' ), $id );
						return is_wp_error( $c ) ? self::err( $c ) : $c;
					},
				),
			)
		);
		register_rest_route(
			self::NS,
			'/builder/question-cats/(?P<id>\d+)',
			array(
				'methods'             => 'DELETE',
				'permission_callback' => function () {
					return current_user_can( 'manage_yalla_exams' );
				},
				'callback'            => function ( WP_REST_Request $r ) {
					$ok = $this->writable();
					if ( is_wp_error( $ok ) ) {
						return $ok;
					}
					Question::delete_category( (int) $r['id'] );
					return array( 'deleted' => true );
				},
			)
		);
	}

	/** More routes: bulk actions, people search, the quick exam. */
	public function more_routes() {
		$teach = function () {
			return current_user_can( 'edit_yalla_exams' );
		};
		register_rest_route(
			self::NS,
			'/builder/exams/bulk',
			array(
				'methods'             => 'POST',
				'permission_callback' => $teach,
				'callback'            => array( $this, 'bulk_exams' ),
			)
		);
		register_rest_route(
			self::NS,
			'/builder/users',
			array(
				'methods'             => 'GET',
				'permission_callback' => function () {
					return current_user_can( 'list_users' ) || current_user_can( 'manage_yalla_exams' );
				},
				'callback'            => array( $this, 'users' ),
			)
		);
		register_rest_route(
			self::NS,
			'/builder/quick',
			array(
				'methods'             => 'POST',
				'permission_callback' => $teach,
				'callback'            => array( $this, 'quick_exam' ),
			)
		);
	}

	/* ------------------------------------------------------------------ exams */

	public function list_exams( WP_REST_Request $r ) {
		$scope  = Access::exam_ids_for( get_current_user_id() );
		$status = (string) $r->get_param( 'status' );
		$args   = array(
			'post_type'      => Exam::TYPE,
			'post_status'    => in_array( $status, array( 'publish', 'draft', 'trash' ), true ) ? $status : array( 'publish', 'draft' ),
			's'              => sanitize_text_field( (string) $r->get_param( 's' ) ),
			'posts_per_page' => max( 1, min( 100, (int) $r->get_param( 'per_page' ) ? (int) $r->get_param( 'per_page' ) : 50 ) ),
			'paged'          => max( 1, (int) $r->get_param( 'page' ) ),
			'orderby'        => 'modified',
			'order'          => 'DESC',
			'post__in'       => null === $scope ? array() : ( $scope ? $scope : array( 0 ) ),
			// Exams visitors built for themselves (Generate an exam) are not listed.
			'meta_query'     => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query -- one NOT EXISTS check.
				array(
					'key'     => '_yl_exam_generated',
					'compare' => 'NOT EXISTS',
				),
			),
		);
		$cat = (int) $r->get_param( 'category' );
		if ( $cat ) {
			$args['tax_query'] = array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query -- a filter the author chose.
				array(
					'taxonomy' => Category::TAXONOMY,
					'terms'    => $cat,
				),
			);
		}
		$q = new \WP_Query( $args );
		return array_map(
			function ( $p ) {
				$course = Access::course_of( $p->ID );
				$tot    = Exam::totals( $p->ID );
				return array(
					'id'          => $p->ID,
					'name'        => $p->post_title,
					'status'      => $p->post_status,
					'course'      => $course,
					'course_name' => $course ? get_the_title( $course ) : '',
					'questions'   => $tot['questions'],
					'categories'  => Category::of_exam( $p->ID ),
				);
			},
			$q->posts
		);
	}

	/** Bulk actions on exams: publish, draft, trash, restore, delete, category. */
	public function bulk_exams( WP_REST_Request $r ) {
		$ok = $this->writable();
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		$act  = (string) $r->get_param( 'action' );
		$ids  = array_slice( array_values( array_unique( array_filter( array_map( 'absint', (array) $r->get_param( 'ids' ) ) ) ) ), 0, 500 );
		$done = 0;
		$cat  = (int) $r->get_param( 'category' );
		if ( 'category' === $act && $cat && ! term_exists( $cat, Category::TAXONOMY ) ) {
			return new WP_Error( 'category', __( 'That category doesn’t exist any more.', 'yalla-exams' ), array( 'status' => 400 ) );
		}
		foreach ( $ids as $id ) {
			if ( Exam::TYPE !== get_post_type( $id ) || ! current_user_can( 'edit_post', $id ) || ! current_user_can( 'edit_yalla_exams' ) ) {
				continue;
			}
			switch ( $act ) {
				case 'publish':
				case 'draft':
					wp_update_post(
						array(
							'ID'          => $id,
							'post_status' => $act,
						)
					);
					Hooks::fire( 'saved', $id );
					break;
				case 'trash':
					if ( ! current_user_can( 'delete_post', $id ) ) {
						continue 2;
					}
					wp_trash_post( $id );
					break;
				case 'restore':
					wp_untrash_post( $id );
					wp_update_post(
						array(
							'ID'          => $id,
							'post_status' => 'draft',
						)
					);
					break;
				case 'delete':
					if ( ! current_user_can( 'delete_post', $id ) || 'trash' !== get_post_status( $id ) ) {
						continue 2;
					}
					wp_delete_post( $id, true );
					break;
				case 'category':
					Category::set_exam( $id, $cat ? array( $cat ) : array() );
					break;
				default:
					return new WP_Error( 'action', __( 'Choose what to do.', 'yalla-exams' ), array( 'status' => 400 ) );
			}
			++$done;
		}
		Lms::flush_curriculum();
		return array( 'done' => $done );
	}

	/** People search for the user pickers: [ { id, name, email } ]. */
	public function users( WP_REST_Request $r ) {
		$args = array(
			'number'  => 20,
			'orderby' => 'display_name',
			'fields'  => array( 'ID', 'display_name', 'user_email' ),
		);
		$s    = trim( sanitize_text_field( (string) $r->get_param( 's' ) ) );
		if ( '' !== $s ) {
			$args['search']         = '*' . $s . '*';
			$args['search_columns'] = array( 'user_login', 'user_email', 'display_name' );
		}
		$ids = array_filter( array_map( 'absint', explode( ',', (string) $r->get_param( 'include' ) ) ) );
		if ( $ids ) {
			$args['include'] = array_slice( $ids, 0, 100 );
			$args['number']  = count( $args['include'] );
			unset( $args['search'], $args['search_columns'] );
		}
		$email = current_user_can( 'list_users' );
		$out   = array();
		foreach ( get_users( $args ) as $u ) {
			$out[] = array(
				'id'    => (int) $u->ID,
				'name'  => (string) $u->display_name,
				'email' => $email ? (string) $u->user_email : '',
			);
		}
		return $out;
	}

	/**
	 * The quick exam: an exam and its questions in one go.
	 * { title, category, content, status, settings: { time_limit, pass_mark, max_attempts, shuffle_questions, … },
	 *   questions: [ { type, content, points, answers: [ { text, correct } ], settings } ] }
	 */
	public function quick_exam( WP_REST_Request $r ) {
		$ok = $this->writable();
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		if ( ! Access::can_create() ) {
			return new WP_Error( 'forbidden', __( 'Your role can’t create exams. An admin can change this in Settings.', 'yalla-exams' ), array( 'status' => 403 ) );
		}
		$title = sanitize_text_field( (string) $r->get_param( 'title' ) );
		if ( '' === $title ) {
			return new WP_Error(
				'title',
				__( 'Give the exam a title.', 'yalla-exams' ),
				array(
					'status' => 400,
					'field'  => 'title',
				)
			);
		}
		$course = (int) $r->get_param( 'course' );
		if ( $course && ! Lms::can_edit_course( $course ) ) {
			$course = 0;
		}
		$cat = (int) $r->get_param( 'qcat' );
		// Check every question first: nothing is made when one is wrong.
		$clean = array();
		foreach ( array_slice( (array) $r->get_param( 'questions' ), 0, 200 ) as $n => $q ) {
			if ( ! is_array( $q ) ) {
				continue;
			}
			$q['category_id'] = $cat;
			$q['status']      = 'publish';
			$test             = Question_Types::sanitize( $q );
			if ( is_wp_error( $test ) ) {
				return new WP_Error(
					'questions',
					/* translators: 1: question number 2: problem */
					sprintf( __( 'Question %1$d: %2$s', 'yalla-exams' ), $n + 1, $test->get_error_message() ),
					array(
						'status' => 400,
						'field'  => 'q' . $n,
					)
				);
			}
			$clean[] = $q;
		}
		$id = wp_insert_post(
			array(
				'post_type'    => Exam::TYPE,
				'post_status'  => 'draft' === $r->get_param( 'status' ) ? 'draft' : 'publish',
				'post_title'   => $title,
				'post_content' => wp_kses_post( (string) $r->get_param( 'content' ) ),
				'post_author'  => get_current_user_id(),
			),
			true
		);
		if ( is_wp_error( $id ) ) {
			return $id;
		}
		update_post_meta( $id, Exam::META, Exam::initial_settings( (bool) $course ) );
		if ( $course ) {
			update_post_meta( $id, '_yl_course_id', $course );
		}
		$ecat = (int) $r->get_param( 'category' );
		if ( $ecat && term_exists( $ecat, Category::TAXONOMY ) ) {
			Category::set_exam( $id, array( $ecat ) );
		}
		$set = (array) $r->get_param( 'settings' );
		$set = array_intersect_key( $set, array_flip( array( 'time_limit', 'pass_mark', 'max_attempts', 'shuffle_questions', 'shuffle_answers', 'per_page', 'review', 'show_score_as', 'logged_in_only', 'instant_feedback', 'review_correct' ) ) );
		if ( $set ) {
			Exam::save_settings( $id, $set );
		}
		$items = array();
		foreach ( $clean as $q ) {
			$saved = Question_Extras::save( $q );
			if ( $saved && ! is_wp_error( $saved ) ) {
				$items[] = array( 'q' => (int) $saved['id'] );
			}
		}
		foreach ( array_slice( (array) $r->get_param( 'pools' ), 0, 20 ) as $pool ) {
			if ( is_array( $pool ) && isset( $pool['pool'] ) ) {
				$items[] = array(
					'pool'   => (int) $pool['pool'],
					'count'  => max( 1, (int) ( $pool['count'] ?? 5 ) ),
					'points' => null,
				);
			}
		}
		Exam::save_items( $id, $items );
		Access::flush_usage();
		Lms::flush_curriculum();
		Hooks::fire( 'saved', $id );
		return self::exam_payload( $id );
	}

	public function create_exam( WP_REST_Request $r ) {
		$ok = $this->writable();
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		if ( ! Access::can_create() ) {
			return new WP_Error( 'forbidden', __( 'Your role can’t create exams. An admin can change this in Settings.', 'yalla-exams' ), array( 'status' => 403 ) );
		}
		$course = (int) $r->get_param( 'course' );
		if ( $course && ! Lms::can_edit_course( $course ) ) {
			return new WP_Error( 'forbidden', __( 'You can’t add exams to that course.', 'yalla-exams' ), array( 'status' => 403 ) );
		}
		$title = sanitize_text_field( (string) $r->get_param( 'title' ) );
		$id    = wp_insert_post(
			array(
				'post_type'   => Exam::TYPE,
				'post_status' => 'publish',
				'post_title'  => '' !== $title ? $title : __( 'Untitled exam', 'yalla-exams' ),
				'post_author' => get_current_user_id(),
			),
			true
		);
		if ( is_wp_error( $id ) ) {
			return $id;
		}
		update_post_meta( $id, Exam::META, Exam::initial_settings( (bool) $course ) );
		if ( $course ) {
			update_post_meta( $id, '_yl_course_id', $course );
		}
		return self::exam_payload( $id );
	}

	public function duplicate_exam( WP_REST_Request $r ) {
		$ok = $this->writable();
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		$src = get_post( (int) $r['id'] );
		$id  = wp_insert_post(
			array(
				'post_type'    => Exam::TYPE,
				'post_status'  => 'draft',
				/* translators: %s: exam title */
				'post_title'   => sprintf( __( '%s (copy)', 'yalla-exams' ), $src->post_title ),
				'post_content' => $src->post_content,
				'post_author'  => get_current_user_id(),
			),
			true
		);
		if ( is_wp_error( $id ) ) {
			return $id;
		}
		update_post_meta( $id, Exam::META, Exam::settings( $src->ID ) );
		update_post_meta( $id, Exam::LIST_META, Exam::items( $src->ID ) );
		Category::set_exam( $id, Category::of_exam( $src->ID ) );
		$course = (int) $r->get_param( 'course' );
		$course = $course && Lms::can_edit_course( $course ) ? $course : Access::course_of( $src->ID );
		if ( $course ) {
			update_post_meta( $id, '_yl_course_id', $course );
		}
		$thumb = (int) get_post_thumbnail_id( $src->ID );
		if ( $thumb ) {
			set_post_thumbnail( $id, $thumb );
		}
		return self::exam_payload( $id );
	}

	public function save_exam( WP_REST_Request $r ) {
		$ok = $this->writable();
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		$id  = (int) $r['id'];
		$upd = array( 'ID' => $id );
		if ( null !== $r->get_param( 'title' ) ) {
			$t = sanitize_text_field( (string) $r->get_param( 'title' ) );
			if ( '' === $t ) {
				return new WP_Error(
					'title',
					__( 'Give the exam a title.', 'yalla-exams' ),
					array(
						'status' => 400,
						'field'  => 'title',
					)
				);
			}
			$upd['post_title'] = $t;
		}
		if ( null !== $r->get_param( 'content' ) ) {
			$upd['post_content'] = wp_kses_post( (string) $r->get_param( 'content' ) );
		}
		if ( null !== $r->get_param( 'status' ) ) {
			$upd['post_status'] = 'draft' === $r->get_param( 'status' ) ? 'draft' : 'publish';
		}
		if ( count( $upd ) > 1 ) {
			wp_update_post( $upd );
		}
		if ( null !== $r->get_param( 'featured' ) ) {
			$f = (int) $r->get_param( 'featured' );
			$f && wp_attachment_is_image( $f ) ? set_post_thumbnail( $id, $f ) : delete_post_thumbnail( $id );
		}
		if ( is_array( $r->get_param( 'categories' ) ) ) {
			$terms = array();
			foreach ( array_map( 'absint', $r->get_param( 'categories' ) ) as $t ) {
				if ( $t && term_exists( $t, Category::TAXONOMY ) ) {
					$terms[] = $t;
				}
			}
			Category::set_exam( $id, $terms );
		}
		$author = (int) $r->get_param( 'author' );
		if ( $author && current_user_can( 'manage_yalla_exams' ) && (int) get_post_field( 'post_author', $id ) !== $author && user_can( $author, 'edit_yalla_exams' ) ) {
			wp_update_post(
				array(
					'ID'          => $id,
					'post_author' => $author,
				)
			);
		}
		if ( is_array( $r->get_param( 'settings' ) ) ) {
			$s = Exam::save_settings( $id, $r->get_param( 'settings' ) );
			if ( is_wp_error( $s ) ) {
				return self::err( $s );
			}
		}
		if ( is_array( $r->get_param( 'items' ) ) ) {
			Exam::save_items( $id, $r->get_param( 'items' ) );
		}
		Lms::flush_curriculum();
		Hooks::fire( 'saved', $id );
		return self::exam_payload( $id );
	}

	public static function exam_payload( $id ) {
		$p     = get_post( $id );
		$items = Exam::items( $id );
		$ids   = array();
		foreach ( $items as $it ) {
			if ( ! empty( $it['q'] ) ) {
				$ids[] = (int) $it['q'];
			}
		}
		$qs   = Question::many( $ids );
		$cats = array();
		foreach ( Question::categories() as $c ) {
			$cats[ $c['id'] ] = $c;
		}
		$rows = array();
		foreach ( $items as $it ) {
			if ( ! empty( $it['q'] ) && isset( $qs[ $it['q'] ] ) && 'trash' !== $qs[ $it['q'] ]['status'] ) {
				$rows[] = array( 'kind' => 'q' ) + self::question_row( $qs[ $it['q'] ] );
			} elseif ( isset( $it['pool'] ) ) {
				$rows[] = array(
					'kind'   => 'pool',
					'pool'   => (int) $it['pool'],
					'count'  => (int) $it['count'],
					'points' => $it['points'],
					'name'   => $it['pool'] && isset( $cats[ $it['pool'] ] ) ? $cats[ $it['pool'] ]['path'] : __( 'All questions', 'yalla-exams' ),
					'size'   => Question::count_in( (int) $it['pool'] ),
				);
			}
		}
		$thumb = (int) get_post_thumbnail_id( $id );
		return array(
			'id'             => $p->ID,
			'title'          => $p->post_title,
			'content'        => $p->post_content,
			'status'         => $p->post_status,
			'link'           => get_permalink( $p ),
			'course'         => Access::course_of( $p->ID ),
			'modified'       => get_the_modified_date( get_option( 'date_format' ) . ' ' . get_option( 'time_format' ), $p ),
			'shortcode'      => '[yalla_exam id="' . $p->ID . '"]',
			'featured'       => $thumb ? array(
				'id'  => $thumb,
				'url' => (string) wp_get_attachment_image_url( $thumb, 'medium_large' ),
			) : null,
			'settings'       => Exam::settings( $id ),
			'code_uses'      => (object) Extras::code_uses( $id ),
			'items'          => $rows,
			'totals'         => Exam::totals( $id ),
			'item'           => Lms::curriculum_item( $p->ID ),
			'categories'     => Category::of_exam( $p->ID ),
			'author'         => (int) $p->post_author,
			'author_name'    => (string) get_the_author_meta( 'display_name', (int) $p->post_author ),
			'rule_questions' => Exam_Keys::rule_questions( $items ),
		);
	}

	public static function question_row( $q ) {
		return array(
			'id'          => $q['id'],
			'type'        => $q['type'],
			'label'       => Question_Types::label( $q ),
			'title'       => $q['title'],
			'points'      => Question_Types::scored( $q ) ? $q['points'] : 0,
			'manual'      => Question_Types::manual( $q ),
			'category_id' => $q['category_id'],
			'tags'        => (string) $q['tags'],
			'status'      => $q['status'],
			'updated'     => isset( $q['updated_at'] ) ? (string) $q['updated_at'] : '',
			'used_in'     => count( Access::exams_using( (int) $q['id'] ) ),
			'can_edit'    => self::can_edit_question( $q ),
		);
	}
}
