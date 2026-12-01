<?php
/**
 * Exam builder API: exams, the question bank and question categories.
 * yalla-lms/v1/builder/exams…, /builder/questions…, /builder/question-cats…
 *
 * @package YallaLMS
 */

namespace YallaLMS\Exams;

use WP_Error;
use WP_REST_Request;
use YallaLMS\Courses\Curriculum;

defined( 'ABSPATH' ) || exit;

final class Exam_Builder_Rest {

	const NS = 'yalla-lms/v1';

	public function register() {
		add_action( 'rest_api_init', array( $this, 'routes' ) );
	}

	private function writable() {
		return yalla_lms()->gate()->can_write() ? true : new WP_Error( 'read_only', __( 'Your Yallapp plan has ended, so exams are read-only. Renew it from your Yallapp dashboard.', 'yalla-lms' ), array( 'status' => 403 ) );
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
		if ( current_user_can( 'manage_yalla_lms' ) || get_current_user_id() === (int) $q['author'] ) {
			return true;
		}
		foreach ( Exam_Admin::exams_using( (int) $q['id'] ) as $exam_id ) {
			if ( Exam_Admin::can_manage( $exam_id ) ) {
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
		$q['media']    = (object) $media;
		$q['can_edit'] = self::can_edit_question( $q );
		$q['used_in']  = count( Exam_Admin::exams_using( (int) $q['id'] ) );
		unset( $q['author'] );
		return $q;
	}

	public function routes() {
		$teach     = function () {
			return current_user_can( 'teach_yalla_lms' );
		};
		$exam_edit = function ( WP_REST_Request $r ) {
			return Exam::TYPE === get_post_type( (int) $r['id'] ) && Exam_Admin::can_manage( (int) $r['id'] );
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
					return current_user_can( 'manage_yalla_lms' );
				},
				'callback'            => function ( WP_REST_Request $r ) {
					if ( Exam::TYPE !== get_post_type( (int) $r['id'] ) ) {
						return new WP_Error( 'not_found', __( 'Exam not found.', 'yalla-lms' ), array( 'status' => 404 ) );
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
						$res = Questions::search(
							array(
								's'        => (string) $r->get_param( 's' ),
								'type'     => (string) $r->get_param( 'type' ),
								'category' => (int) $r->get_param( 'category' ),
								'tag'      => (string) $r->get_param( 'tag' ),
								'status'   => (string) $r->get_param( 'status' ),
								'mine'     => current_user_can( 'manage_yalla_lms' ) ? null : array(
									'author' => get_current_user_id(),
									'ids'    => Exam_Admin::question_ids_for( get_current_user_id() ),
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
						$q = Questions::save( (array) $r->get_json_params() );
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
						$q = Questions::get( (int) $r['id'] );
						if ( ! $q || 'trash' === $q['status'] ) {
							return new WP_Error( 'not_found', __( 'Question not found.', 'yalla-lms' ), array( 'status' => 404 ) );
						}
						if ( ! self::can_edit_question( $q ) ) {
							return new WP_Error( 'forbidden', __( 'This question belongs to another instructor.', 'yalla-lms' ), array( 'status' => 403 ) );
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
						$q = Questions::get( (int) $r['id'] );
						if ( ! self::can_edit_question( $q ) ) {
							return new WP_Error( 'forbidden', __( 'Only its author or an admin can change this question.', 'yalla-lms' ), array( 'status' => 403 ) );
						}
						$res = Questions::save( (array) $r->get_json_params(), (int) $r['id'] );
						return is_wp_error( $res ) ? self::err( $res ) : self::question_for_editor( $res );
					},
				),
				array(
					'methods'             => 'DELETE',
					'permission_callback' => $teach,
					'callback'            => function ( WP_REST_Request $r ) {
						$q = Questions::get( (int) $r['id'] );
						$ok = $this->writable();
						if ( is_wp_error( $ok ) ) {
							return $ok;
						}
						if ( ! self::can_edit_question( $q ) ) {
							return new WP_Error( 'forbidden', __( 'Only its author or an admin can delete this question.', 'yalla-lms' ), array( 'status' => 403 ) );
						}
						Questions::delete( (int) $r['id'] );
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
					if ( ! self::can_edit_question( Questions::get( (int) $r['id'] ) ) ) {
						return new WP_Error( 'forbidden', __( 'This question belongs to another instructor.', 'yalla-lms' ), array( 'status' => 403 ) );
					}
					$q = Questions::duplicate( (int) $r['id'] );
					return $q && ! is_wp_error( $q ) ? self::question_for_editor( $q ) : new WP_Error( 'copy', __( 'It couldn’t be copied.', 'yalla-lms' ), array( 'status' => 500 ) );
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
						return Questions::categories();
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
						if ( $id && ! current_user_can( 'manage_yalla_lms' ) ) {
							return new WP_Error( 'forbidden', __( 'Only an admin can rename categories.', 'yalla-lms' ), array( 'status' => 403 ) );
						}
						if ( $id && $parent && in_array( $parent, Questions::category_tree_ids( $id ), true ) ) {
							return new WP_Error(
								'parent',
								__( 'A category can’t sit inside itself.', 'yalla-lms' ),
								array(
									'status' => 400,
									'field'  => 'parent',
								)
							);
						}
						$c = Questions::save_category( (string) $r->get_param( 'name' ), $parent, (string) $r->get_param( 'description' ), $id );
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
					return current_user_can( 'manage_yalla_lms' );
				},
				'callback'            => function ( WP_REST_Request $r ) {
							Questions::delete_category( (int) $r['id'] );
							return array( 'deleted' => true );
				},
			)
		);
	}

	/* ------------------------------------------------------------------ exams */

	public function list_exams( WP_REST_Request $r ) {
		$scope = Exam_Admin::exam_ids_for( get_current_user_id() );
		$q     = new \WP_Query(
			array(
				'post_type'      => Exam::TYPE,
				'post_status'    => array( 'publish', 'draft' ),
				's'              => sanitize_text_field( (string) $r->get_param( 's' ) ),
				'posts_per_page' => 50,
				'orderby'        => 'modified',
				'order'          => 'DESC',
				'post__in'       => null === $scope ? array() : ( $scope ? $scope : array( 0 ) ),
			)
		);
		return array_map(
			function ( $p ) {
				$course = Exam_Admin::course_of( $p->ID );
				$tot    = Exam::totals( $p->ID );
				return array(
					'id'          => $p->ID,
					'name'        => $p->post_title,
					'status'      => $p->post_status,
					'course'      => $course,
					'course_name' => $course ? get_the_title( $course ) : '',
					'questions'   => $tot['questions'],
				);
			},
			$q->posts
		);
	}

	public function create_exam( WP_REST_Request $r ) {
		$ok = $this->writable();
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		if ( ! Exam_Admin::can_create() ) {
			return new WP_Error( 'forbidden', __( 'Your role can’t create exams. An admin can change this in Settings › Exams.', 'yalla-lms' ), array( 'status' => 403 ) );
		}
		$course = (int) $r->get_param( 'course' );
		if ( $course && ! \YallaLMS\Courses\Course::can_edit( $course ) ) {
			return new WP_Error( 'forbidden', __( 'You can’t add exams to that course.', 'yalla-lms' ), array( 'status' => 403 ) );
		}
		$title = sanitize_text_field( (string) $r->get_param( 'title' ) );
		$id    = wp_insert_post(
			array(
				'post_type'   => Exam::TYPE,
				'post_status' => 'publish',
				'post_title'  => '' !== $title ? $title : __( 'Untitled exam', 'yalla-lms' ),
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
				'post_title'   => sprintf( __( '%s (copy)', 'yalla-lms' ), $src->post_title ),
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
		$course = (int) $r->get_param( 'course' );
		$course = $course && \YallaLMS\Courses\Course::can_edit( $course ) ? $course : Exam_Admin::course_of( $src->ID );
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
					__( 'Give the exam a title.', 'yalla-lms' ),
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
		if ( is_array( $r->get_param( 'settings' ) ) ) {
			$s = Exam::save_settings( $id, $r->get_param( 'settings' ) );
			if ( is_wp_error( $s ) ) {
				return self::err( $s );
			}
		}
		if ( is_array( $r->get_param( 'items' ) ) ) {
			Exam::save_items( $id, $r->get_param( 'items' ) );
		}
		Curriculum::flush();
		do_action( 'yalla_lms_exam_saved', $id );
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
		$qs   = Questions::many( $ids );
		$cats = array();
		foreach ( Questions::categories() as $c ) {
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
					'name'   => $it['pool'] && isset( $cats[ $it['pool'] ] ) ? $cats[ $it['pool'] ]['path'] : __( 'All questions', 'yalla-lms' ),
					'size'   => Questions::count_in( (int) $it['pool'] ),
				);
			}
		}
		$thumb = (int) get_post_thumbnail_id( $id );
		return array(
			'id'        => $p->ID,
			'title'     => $p->post_title,
			'content'   => $p->post_content,
			'status'    => $p->post_status,
			'link'      => get_permalink( $p ),
			'course'    => Exam_Admin::course_of( $p->ID ),
			'modified'  => get_the_modified_date( get_option( 'date_format' ) . ' ' . get_option( 'time_format' ), $p ),
			'shortcode' => '[yalla_exam id="' . $p->ID . '"]',
			'featured'  => $thumb ? array(
				'id'  => $thumb,
				'url' => (string) wp_get_attachment_image_url( $thumb, 'medium_large' ),
			) : null,
			'settings'  => Exam::settings( $id ),
			'code_uses' => (object) Exam_Extras::code_uses( $id ),
			'items'     => $rows,
			'totals'    => Exam::totals( $id ),
			'item'      => apply_filters(
				'yalla_lms_curriculum_item',
				array(
					'type' => 'exam',
					'id'   => $p->ID,
				),
				'exam',
				$p->ID
			),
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
			'used_in'     => count( Exam_Admin::exams_using( (int) $q['id'] ) ),
			'can_edit'    => self::can_edit_question( $q ),
		);
	}
}
