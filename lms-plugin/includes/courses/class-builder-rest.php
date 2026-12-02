<?php
/**
 * REST API behind the Course Builder (yalla-lms/v1/builder/…).
 *
 * @package YallaLMS
 */

namespace YallaLMS\Courses;

use WP_REST_Request;
use WP_Error;

defined( 'ABSPATH' ) || exit;

final class Builder_Rest {

	const NS = 'yalla-lms/v1';

	public function register() {
		add_action( 'rest_api_init', array( $this, 'routes' ) );
	}

	public function routes() {
		$teach       = function () {
			return current_user_can( 'teach_yalla_lms' );
		};
		$edit_course = function ( WP_REST_Request $r ) {
			return Course::is_course( (int) $r['id'] ) && Course::can_edit( (int) $r['id'] );
		};
		$edit_item   = function ( WP_REST_Request $r ) {
			$post = get_post( (int) $r['id'] );
			return $post && in_array( $post->post_type, array( Post_Types::LESSON, Post_Types::ASSIGNMENT ), true ) && current_user_can( 'edit_post', $post->ID );
		};

		register_rest_route(
			self::NS,
			'/builder/courses',
			array(
				array(
					'methods'             => 'POST',
					'permission_callback' => $teach,
					'callback'            => array( $this, 'create_course' ),
				),
			)
		);
		register_rest_route(
			self::NS,
			'/builder/courses/(?P<id>\d+)',
			array(
				array(
					'methods'             => 'GET',
					'permission_callback' => $edit_course,
					'callback'            => array( $this, 'get_course' ),
				),
				array(
					'methods'             => 'POST',
					'permission_callback' => $edit_course,
					'callback'            => array( $this, 'save_course' ),
				),
			)
		);
		register_rest_route(
			self::NS,
			'/builder/courses/(?P<id>\d+)/duplicate',
			array(
				array(
					'methods'             => 'POST',
					'permission_callback' => $edit_course,
					'callback'            => array( $this, 'duplicate_course' ),
				),
			)
		);
		register_rest_route(
			self::NS,
			'/builder/items',
			array(
				array(
					'methods'             => 'POST',
					'permission_callback' => $teach,
					'callback'            => array( $this, 'create_item' ),
				),
			)
		);
		register_rest_route(
			self::NS,
			'/builder/items/(?P<id>\d+)',
			array(
				array(
					'methods'             => 'GET',
					'permission_callback' => $edit_item,
					'callback'            => array( $this, 'get_item' ),
				),
				array(
					'methods'             => 'POST',
					'permission_callback' => $edit_item,
					'callback'            => array( $this, 'save_item' ),
				),
				array(
					'methods'             => 'DELETE',
					'permission_callback' => $edit_item,
					'callback'            => array( $this, 'delete_item' ),
				),
			)
		);
		register_rest_route(
			self::NS,
			'/builder/items/(?P<id>\d+)/duplicate',
			array(
				array(
					'methods'             => 'POST',
					'permission_callback' => $edit_item,
					'callback'            => array( $this, 'duplicate_item' ),
				),
			)
		);
		register_rest_route(
			self::NS,
			'/builder/people',
			array(
				array(
					'methods'             => 'GET',
					'permission_callback' => $teach,
					'callback'            => array( $this, 'people' ),
				),
			)
		);
		register_rest_route(
			self::NS,
			'/builder/terms',
			array(
				array(
					'methods'             => 'GET',
					'permission_callback' => $teach,
					'callback'            => array( $this, 'terms' ),
				),
				array(
					'methods'             => 'POST',
					'permission_callback' => $teach,
					'callback'            => array( $this, 'add_term' ),
				),
			)
		);
		register_rest_route(
			self::NS,
			'/builder/courses-lookup',
			array(
				array(
					'methods'             => 'GET',
					'permission_callback' => $teach,
					'callback'            => array( $this, 'courses_lookup' ),
				),
			)
		);
	}

	/** Writes are blocked while the Yallapp plan has ended. */
	private function writable() {
		return yalla_lms()->gate()->can_write() ? true : new WP_Error( 'read_only', __( 'Your Yallapp plan has ended, so courses are read-only. Renew it from your Yallapp dashboard.', 'yalla-lms' ), array( 'status' => 403 ) );
	}

	/* ----------------------------------------------------------------- course */

	public function create_course( WP_REST_Request $r ) {
		$ok = $this->writable();
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		$title = sanitize_text_field( (string) $r->get_param( 'title' ) );
		$id    = wp_insert_post(
			array(
				'post_type'   => Post_Types::COURSE,
				'post_status' => 'draft',
				'post_title'  => '' !== $title ? $title : __( 'Untitled course', 'yalla-lms' ),
				'post_author' => get_current_user_id(),
			),
			true
		);
		if ( is_wp_error( $id ) ) {
			return $id;
		}
		$defaults = Course::defaults();
		if ( yalla_lms()->settings()->enabled( 'advanced.gutenberg_editor' ) ) {
			$defaults['editor'] = 'gutenberg'; // Settings › Advanced › Gutenberg Editor: new courses start in the block editor.
		}
		update_post_meta( $id, Course::META, $defaults );
		return $this->course_payload( $id );
	}

	public function get_course( WP_REST_Request $r ) {
		return $this->course_payload( (int) $r['id'] );
	}

	/**
	 * Saves whatever parts are sent: post fields, settings, curriculum,
	 * terms and status. Settings errors come back with the field name.
	 */
	public function save_course( WP_REST_Request $r ) {
		$ok = $this->writable();
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		$id   = (int) $r['id'];
		$post = array( 'ID' => $id );
		if ( null !== $r->get_param( 'title' ) ) {
			$title = sanitize_text_field( (string) $r->get_param( 'title' ) );
			if ( '' === $title ) {
				return new WP_Error(
					'title',
					__( 'Give the course a title.', 'yalla-lms' ),
					array(
						'status' => 400,
						'field'  => 'title',
					)
				);
			}
			$post['post_title'] = mb_substr( $title, 0, 200 );
		}
		if ( null !== $r->get_param( 'slug' ) ) {
			$post['post_name'] = sanitize_title( (string) $r->get_param( 'slug' ) );
		}
		if ( null !== $r->get_param( 'content' ) ) {
			$post['post_content'] = wp_kses_post( (string) $r->get_param( 'content' ) );
		}
		if ( null !== $r->get_param( 'excerpt' ) ) {
			$post['post_excerpt'] = sanitize_textarea_field( (string) $r->get_param( 'excerpt' ) );
		}
		// Search engines (Yalla SEO): title, description, keywords, noindex.
		$seo = $r->get_param( 'seo' );
		if ( is_array( $seo ) && class_exists( '\YallaLMS\Seo\Meta' ) ) {
			foreach ( array( 'title', 'desc', 'focus', 'keywords' ) as $f ) {
				if ( isset( $seo[ $f ] ) && is_scalar( $seo[ $f ] ) ) {
					\YallaLMS\Seo\Meta::set( $id, $f, (string) $seo[ $f ] );
				}
			}
			if ( isset( $seo['noindex'] ) ) {
				\YallaLMS\Seo\Meta::set( $id, 'noindex', rest_sanitize_boolean( $seo['noindex'] ) ? '1' : '' );
			}
			\YallaLMS\Seo\Meta::auto_map( $id );
		}
		if ( null !== $r->get_param( 'author' ) && current_user_can( 'edit_others_yl_courses' ) ) {
			$author = (int) $r->get_param( 'author' );
			if ( $author && user_can( $author, 'teach_yalla_lms' ) ) {
				$post['post_author'] = $author;
			}
		}
		$vis = $r->get_param( 'visibility' );
		if ( null !== $vis ) {
			$post['post_password'] = 'password' === $vis ? sanitize_text_field( (string) $r->get_param( 'password' ) ) : '';
			if ( 'password' === $vis && '' === $post['post_password'] ) {
				return new WP_Error(
					'password',
					__( 'Enter a password, or choose another visibility.', 'yalla-lms' ),
					array(
						'status' => 400,
						'field'  => 'password',
					)
				);
			}
		}

		// Status.
		$action = (string) $r->get_param( 'action' );
		if ( 'restore' === $action ) {
			wp_untrash_post( $id );
			wp_update_post(
				array(
					'ID'          => $id,
					'post_status' => 'draft',
				)
			);
			return $this->course_payload( $id );
		}
		$status = get_post_status( $id );
		if ( in_array( $action, array( 'publish', 'draft', 'schedule', 'trash' ), true ) ) {
			if ( 'trash' === $action ) {
				if ( ! current_user_can( 'delete_post', $id ) ) {
					return new WP_Error( 'cannot_trash', __( 'You can’t move this course to the trash.', 'yalla-lms' ), array( 'status' => 403 ) );
				}
				wp_trash_post( $id );
				return array( 'trashed' => true );
			}
			if ( 'draft' === $action ) {
				$status = 'draft';
			} elseif ( 'schedule' === $action ) {
				$when = strtotime( str_replace( 'T', ' ', (string) $r->get_param( 'date' ) ) );
				if ( ! $when || $when <= current_time( 'timestamp' ) ) { // phpcs:ignore WordPress.DateTime.CurrentTimeTimestamp.Requested
					return new WP_Error(
						'date',
						__( 'Pick a date and time in the future.', 'yalla-lms' ),
						array(
							'status' => 400,
							'field'  => 'date',
						)
					);
				}
				$post['post_date']     = gmdate( 'Y-m-d H:i:s', $when );
				$post['post_date_gmt'] = get_gmt_from_date( $post['post_date'] );
				$post['edit_date']     = true;
				$status                = current_user_can( 'publish_yl_courses' ) ? 'future' : 'pending';
			} else {
				$status = current_user_can( 'publish_yl_courses' ) ? 'publish' : 'pending';
				if ( 'future' === get_post_status( $id ) ) {
					$post['post_date']     = current_time( 'mysql' );
					$post['post_date_gmt'] = current_time( 'mysql', true );
					$post['edit_date']     = true;
				}
			}
			if ( 'private' === $vis && 'publish' === $status ) {
				$status = 'private';
			}
			$post['post_status'] = $status;
		} elseif ( 'private' === $vis && 'publish' === $status ) {
			$post['post_status'] = 'private';
		} elseif ( null !== $vis && 'private' !== $vis && 'private' === $status ) {
			$post['post_status'] = 'publish';
		}

		if ( count( $post ) > 1 ) {
			$res = wp_update_post( $post, true );
			if ( is_wp_error( $res ) ) {
				return $res;
			}
		}

		if ( null !== $r->get_param( 'featured' ) ) {
			$fid = (int) $r->get_param( 'featured' );
			if ( $fid && wp_attachment_is_image( $fid ) ) {
				set_post_thumbnail( $id, $fid );
			} else {
				delete_post_thumbnail( $id );
			}
		}
		foreach ( array(
			'categories' => Post_Types::CATEGORY,
			'tags'       => Post_Types::TAG,
		) as $param => $tax ) {
			if ( null !== $r->get_param( $param ) ) {
				wp_set_object_terms( $id, array_map( 'intval', (array) $r->get_param( $param ) ), $tax );
			}
		}
		$settings = $r->get_param( 'settings' );
		if ( is_array( $settings ) ) {
			$saved = Course::save_settings( $id, $settings );
			if ( is_wp_error( $saved ) ) {
				$data           = (array) $saved->get_error_data();
				$data['status'] = 400;
				$saved->add_data( $data );
				return $saved;
			}
		}
		$tree = $r->get_param( 'curriculum' );
		if ( is_array( $tree ) ) {
			$saved = Curriculum::save( $id, $tree );
			if ( is_wp_error( $saved ) ) {
				$saved->add_data( array( 'status' => 400 ) );
				return $saved;
			}
		}
		clean_post_cache( $id );
		do_action( 'yalla_lms_course_saved', $id );
		return $this->course_payload( $id );
	}

	public function duplicate_course( WP_REST_Request $r ) {
		$ok = $this->writable();
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		$src = get_post( (int) $r['id'] );
		$new = wp_insert_post(
			array(
				'post_type'    => Post_Types::COURSE,
				'post_status'  => 'draft',
				/* translators: %s: course title */
				'post_title'   => sprintf( __( '%s (copy)', 'yalla-lms' ), $src->post_title ),
				'post_content' => $src->post_content,
				'post_excerpt' => $src->post_excerpt,
				'post_author'  => get_current_user_id(),
			),
			true
		);
		if ( is_wp_error( $new ) ) {
			return $new;
		}
		// The copy gets its own WooCommerce product when it is saved; it never sells the original's.
		$settings                  = Course::settings( $src->ID );
		$settings['wc_product_id'] = 0;
		update_post_meta( $new, Course::META, $settings );
		set_post_thumbnail( $new, (int) get_post_thumbnail_id( $src->ID ) );
		foreach ( array( Post_Types::CATEGORY, Post_Types::TAG ) as $tax ) {
			wp_set_object_terms( $new, wp_get_object_terms( $src->ID, $tax, array( 'fields' => 'ids' ) ), $tax );
		}
		// Copy lessons, assignments and exams so the copy can be edited on its own. Live
		// classes happen once, at their own time: they stay with the original course.
		$tree = Curriculum::tree( $src->ID );
		foreach ( $tree as &$topic ) {
			$topic['id'] = 0;
			$items       = array();
			foreach ( $topic['items'] as $item ) {
				if ( in_array( $item['type'], array( 'lesson', 'assignment' ), true ) ) {
					$item['id'] = $this->copy_item_post( $item['id'], $new );
				} elseif ( 'exam' === $item['type'] ) {
					$item['id'] = $this->copy_exam( $item['id'], $new );
				} else {
					continue;
				}
				if ( $item['id'] ) {
					$items[] = $item;
				}
			}
			$topic['items'] = $items;
		}
		unset( $topic );
		Curriculum::save( $new, $tree );
		Course::save_settings( $new, array() );
		return $this->course_payload( $new );
	}

	/** A copy of an exam (settings and question list) for a copied course. */
	private function copy_exam( $id, $course ) {
		$src = get_post( $id );
		if ( ! $src || \YallaLMS\Exams\Exam::TYPE !== $src->post_type ) {
			return 0;
		}
		$new = wp_insert_post(
			array(
				'post_type'    => $src->post_type,
				'post_status'  => $src->post_status,
				'post_title'   => $src->post_title,
				'post_content' => $src->post_content,
				'post_author'  => get_current_user_id(),
			)
		);
		if ( ! $new || is_wp_error( $new ) ) {
			return 0;
		}
		update_post_meta( $new, \YallaLMS\Exams\Exam::META, \YallaLMS\Exams\Exam::settings( $src->ID ) );
		update_post_meta( $new, \YallaLMS\Exams\Exam::LIST_META, \YallaLMS\Exams\Exam::items( $src->ID ) );
		update_post_meta( $new, '_yl_course_id', (int) $course );
		set_post_thumbnail( $new, (int) get_post_thumbnail_id( $src->ID ) );
		return (int) $new;
	}

	/** Everything the builder shows for one course. */
	public function course_payload( $id ) {
		$p        = get_post( $id );
		$author   = get_userdata( (int) $p->post_author );
		$settings = Course::settings( $id );
		$people   = function ( $uid ) {
			$u = get_userdata( $uid );
			return $u ? array(
				'id'    => $u->ID,
				'name'  => self::user_name( $u ),
				'email' => $u->user_email,
			) : null;
		};
		$terms    = function ( $tax ) use ( $id ) {
			return array_map(
				function ( $t ) {
					return array(
						'id'   => $t->term_id,
						'name' => $t->name,
					);
				},
				(array) wp_get_object_terms( $id, $tax )
			);
		};
		$thumb    = (int) get_post_thumbnail_id( $id );
		$vis      = 'private' === $p->post_status ? 'private' : ( '' !== $p->post_password ? 'password' : 'public' );
		return array(
			'id'           => $p->ID,
			'title'        => $p->post_title,
			'slug'         => $p->post_name ? $p->post_name : sanitize_title( $p->post_title ),
			'base'         => Post_Types::pretty_links() ? trailingslashit( home_url( Post_Types::course_base() ) ) : add_query_arg( Post_Types::COURSE, '', home_url( '/' ) ) . '=',
			'link'         => get_permalink( $p ),
			'preview'      => 'publish' === $p->post_status ? get_permalink( $p ) : get_preview_post_link( $p ),
			'content'      => $p->post_content,
			'excerpt'      => $p->post_excerpt,
			'status'       => $p->post_status,
			'visibility'   => $vis,
			'password'     => $p->post_password,
			'date'         => $p->post_date,
			'modified'     => wp_date( get_option( 'date_format' ) . ' · ' . get_option( 'time_format' ), Course::modified_ts( $p ) ),
			'author'       => $author ? $people( $author->ID ) : null,
			'instructors'  => array_values( array_filter( array_map( $people, $settings['instructors'] ) ) ),
			'featured'     => $thumb ? array(
				'id'  => $thumb,
				'url' => (string) wp_get_attachment_image_url( $thumb, 'medium_large' ),
			) : null,
			'categories'   => $terms( Post_Types::CATEGORY ),
			'tags'         => $terms( Post_Types::TAG ),
			'settings'     => $settings,
			'intro_label'  => Video::label( $settings['intro_video'] ),
			'curriculum'   => Curriculum::tree( $id ),
			'stats'        => Curriculum::stats( $id ),
			'can'          => array(
				'publish'      => current_user_can( 'publish_yl_courses' ),
				'trash'        => current_user_can( 'delete_post', $id ),
				'change_owner' => current_user_can( 'edit_others_yl_courses' ),
			),
			'store'        => array(
				'woocommerce' => class_exists( 'WooCommerce' ),
				'currency'    => function_exists( 'get_woocommerce_currency_symbol' ) ? html_entity_decode( get_woocommerce_currency_symbol() ) : (string) apply_filters( 'yalla_lms_currency_symbol', '$' ),
				'note'        => (string) apply_filters( 'yalla_lms_builder_pricing_note', '' ),
			),
			'seo'          => self::seo_payload( $p ),
			'drip_enabled' => yalla_lms()->settings()->enabled( 'drip.enable_content_drip' ),
			// Settings › General › Enable Marketplace: earnings split between the course's instructors (admins edit it).
			'marketplace'  => array(
				'on'   => \YallaLMS\Payments\Marketplace::enabled(),
				'edit' => current_user_can( 'manage_options' ),
			),
		);
	}

	public static function user_name( \WP_User $u ) {
		$n = trim( $u->first_name . ' ' . $u->last_name );
		return '' !== $n ? $n : $u->display_name;
	}

	/* ------------------------------------------------------------------ items */

	private function item_type_of( $post ) {
		return Post_Types::ASSIGNMENT === $post->post_type ? 'assignment' : 'lesson';
	}

	public function create_item( WP_REST_Request $r ) {
		$ok = $this->writable();
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		$course = (int) $r->get_param( 'course' );
		if ( ! Course::is_course( $course ) || ! Course::can_edit( $course ) ) {
			return new WP_Error( 'course', __( 'You can’t add to this course.', 'yalla-lms' ), array( 'status' => 403 ) );
		}
		$type  = 'assignment' === $r->get_param( 'type' ) ? Post_Types::ASSIGNMENT : Post_Types::LESSON;
		$title = sanitize_text_field( (string) $r->get_param( 'title' ) );
		if ( '' === $title ) {
			return new WP_Error(
				'title',
				__( 'Give it a name.', 'yalla-lms' ),
				array(
					'status' => 400,
					'field'  => 'title',
				)
			);
		}
		$id = wp_insert_post(
			array(
				'post_type'   => $type,
				'post_status' => 'publish',
				'post_title'  => $title,
				'post_author' => get_current_user_id(),
			),
			true
		);
		if ( is_wp_error( $id ) ) {
			return $id;
		}
		update_post_meta( $id, '_yl_course_id', $course );
		$r->set_param( 'id', $id );
		$res = $this->save_item( $r );
		if ( is_wp_error( $res ) ) {
			// Nothing half-made is left behind when the details don't validate.
			wp_delete_post( $id, true );
		}
		return $res;
	}

	public function get_item( WP_REST_Request $r ) {
		return $this->item_payload( (int) $r['id'] );
	}

	public function save_item( WP_REST_Request $r ) {
		$ok = $this->writable();
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		$id   = (int) $r['id'];
		$post = get_post( $id );
		$upd  = array( 'ID' => $id );
		if ( null !== $r->get_param( 'title' ) ) {
			$title = sanitize_text_field( (string) $r->get_param( 'title' ) );
			if ( '' === $title ) {
				return new WP_Error(
					'title',
					__( 'Give it a name.', 'yalla-lms' ),
					array(
						'status' => 400,
						'field'  => 'title',
					)
				);
			}
			$upd['post_title'] = $title;
		}
		if ( null !== $r->get_param( 'content' ) ) {
			$upd['post_content'] = wp_kses_post( (string) $r->get_param( 'content' ) );
		}
		if ( null !== $r->get_param( 'status' ) ) {
			$upd['post_status'] = 'draft' === $r->get_param( 'status' ) ? 'draft' : 'publish';
		}
		if ( count( $upd ) > 1 ) {
			$res = wp_update_post( $upd, true );
			if ( is_wp_error( $res ) ) {
				return $res;
			}
		}
		if ( null !== $r->get_param( 'featured' ) ) {
			$fid = (int) $r->get_param( 'featured' );
			$fid && wp_attachment_is_image( $fid ) ? set_post_thumbnail( $id, $fid ) : delete_post_thumbnail( $id );
		}
		$settings = $r->get_param( 'settings' );
		if ( is_array( $settings ) && isset( $settings['video']['source'] ) && '' !== (string) $settings['video']['source'] && 'lesson' === $this->item_type_of( $post ) ) {
			// Settings › Course › Preferred Video Source; a video saved earlier may keep its source.
			$was = (string) ( Lesson::settings( $id )['video']['source'] ?? '' );
			$src = (string) $settings['video']['source'];
			if ( $src !== $was && ! in_array( $src, Video::allowed_sources(), true ) ) {
				return new WP_Error(
					'video',
					__( 'This video source is switched off in Settings › Course.', 'yalla-lms' ),
					array(
						'status' => 400,
						'field'  => 'video',
					)
				);
			}
		}
		if ( is_array( $settings ) ) {
			$saved = 'assignment' === $this->item_type_of( $post ) ? Lesson::save_assignment( $id, $settings ) : Lesson::save_settings( $id, $settings );
			if ( is_wp_error( $saved ) ) {
				$data           = (array) $saved->get_error_data();
				$data['status'] = 400;
				$saved->add_data( $data );
				return $saved;
			}
		}
		$course = (int) get_post_meta( $id, '_yl_course_id', true );
		Curriculum::flush( $course );
		do_action( 'yalla_lms_item_saved', $id, $this->item_type_of( $post ), $course );
		return $this->item_payload( $id );
	}

	public function delete_item( WP_REST_Request $r ) {
		$ok = $this->writable();
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		$id = (int) $r['id'];
		wp_trash_post( $id );
		global $wpdb;
		$wpdb->delete(
			\YallaLMS\Core\Installer::table( 'curriculum' ),
			array(
				'item_type' => $this->item_type_of( get_post( $id ) ),
				'item_id'   => $id,
			)
		); // phpcs:ignore WordPress.DB
		Curriculum::flush();
		return array( 'deleted' => true );
	}

	public function duplicate_item( WP_REST_Request $r ) {
		$ok = $this->writable();
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		$id     = (int) $r['id'];
		$course = (int) get_post_meta( $id, '_yl_course_id', true );
		$new    = $this->copy_item_post( $id, $course, true );
		return $new ? $this->item_payload( $new ) : new WP_Error( 'copy', __( 'It couldn’t be copied.', 'yalla-lms' ), array( 'status' => 500 ) );
	}

	private function copy_item_post( $id, $course, $suffix = false ) {
		$src = get_post( $id );
		if ( ! $src ) {
			return 0;
		}
		$new = wp_insert_post(
			array(
				'post_type'    => $src->post_type,
				'post_status'  => $src->post_status,
				/* translators: %s: title */
				'post_title'   => $suffix ? sprintf( __( '%s (copy)', 'yalla-lms' ), $src->post_title ) : $src->post_title,
				'post_content' => $src->post_content,
				'post_author'  => get_current_user_id(),
			)
		);
		if ( ! $new || is_wp_error( $new ) ) {
			return 0;
		}
		foreach ( array( Lesson::META, Lesson::ASSIGNMENT_META ) as $k ) {
			$v = get_post_meta( $id, $k, true );
			if ( $v ) {
				update_post_meta( $new, $k, $v );
			}
		}
		update_post_meta( $new, '_yl_course_id', $course );
		set_post_thumbnail( $new, (int) get_post_thumbnail_id( $id ) );
		// Its video and files now belong to this course too (students of a copied course can open them).
		do_action( 'yalla_lms_item_saved', (int) $new, $this->item_type_of( $src ), (int) $course );
		return (int) $new;
	}

	public function item_payload( $id ) {
		$p    = get_post( $id );
		$type = $this->item_type_of( $p );
		$s    = 'assignment' === $type ? Lesson::assignment( $id ) : Lesson::settings( $id );
		$att  = array();
		foreach ( (array) $s['attachments'] as $a ) {
			$file  = get_attached_file( $a );
			$att[] = array(
				'id'   => (int) $a,
				'name' => get_the_title( $a ),
				'size' => $file && file_exists( $file ) ? size_format( (int) filesize( $file ) ) : '',
			);
		}
		$thumb = (int) get_post_thumbnail_id( $id );
		return array(
			'id'          => $p->ID,
			'type'        => $type,
			'course'      => (int) get_post_meta( $id, '_yl_course_id', true ),
			'title'       => $p->post_title,
			'content'     => $p->post_content,
			'status'      => $p->post_status,
			'link'        => get_permalink( $p ),
			'edit_link'   => Editors::item_edit_link( $p ), // Settings › Course › WP Editor for Lesson.
			'featured'    => $thumb ? array(
				'id'  => $thumb,
				'url' => (string) wp_get_attachment_image_url( $thumb, 'medium' ),
			) : null,
			'settings'    => $s,
			'video_label' => isset( $s['video'] ) ? Video::label( $s['video'] ) : '',
			'files'       => $att,
			'item'        => Curriculum::describe( $type, $p->ID ),
		);
	}

	/* ---------------------------------------------------------------- lookups */

	public function people( WP_REST_Request $r ) {
		$s = sanitize_text_field( (string) $r->get_param( 's' ) );
		$q = new \WP_User_Query(
			array(
				'capability' => 'teach_yalla_lms',
				'search'     => '' !== $s ? '*' . $s . '*' : '',
				'number'     => 10,
				'fields'     => 'all',
			)
		);
		return array_map(
			function ( $u ) {
				return array(
					'id'    => $u->ID,
					'name'  => self::user_name( $u ),
					'email' => $u->user_email,
				);
			},
			$q->get_results()
		);
	}

	public function terms( WP_REST_Request $r ) {
		$tax = 'tag' === $r->get_param( 'tax' ) ? Post_Types::TAG : Post_Types::CATEGORY;
		$t   = get_terms(
			array(
				'taxonomy'   => $tax,
				'hide_empty' => false,
				'search'     => sanitize_text_field( (string) $r->get_param( 's' ) ),
				'number'     => 30,
			)
		);
		return is_wp_error( $t ) ? array() : array_map(
			function ( $x ) {
				return array(
					'id'   => $x->term_id,
					'name' => $x->name,
				);
			},
			$t
		);
	}

	public function add_term( WP_REST_Request $r ) {
		$tax  = 'tag' === $r->get_param( 'tax' ) ? Post_Types::TAG : Post_Types::CATEGORY;
		$name = sanitize_text_field( (string) $r->get_param( 'name' ) );
		if ( '' === $name ) {
			return new WP_Error( 'name', __( 'Type a name.', 'yalla-lms' ), array( 'status' => 400 ) );
		}
		if ( Post_Types::CATEGORY === $tax && ! current_user_can( 'manage_yalla_lms' ) && ! current_user_can( 'manage_categories' ) ) {
			return new WP_Error( 'cannot', __( 'Only admins can add categories.', 'yalla-lms' ), array( 'status' => 403 ) );
		}
		$found = term_exists( $name, $tax );
		$res   = $found ? $found : wp_insert_term( $name, $tax );
		if ( is_wp_error( $res ) ) {
			return $res;
		}
		$term = get_term( (int) $res['term_id'], $tax );
		return array(
			'id'   => $term->term_id,
			'name' => $term->name,
		);
	}

	public function courses_lookup( WP_REST_Request $r ) {
		$q = new \WP_Query(
			array(
				'post_type'      => Post_Types::COURSE,
				'post_status'    => array( 'publish', 'private' ),
				's'              => sanitize_text_field( (string) $r->get_param( 's' ) ),
				'posts_per_page' => 20,
				'post__not_in'   => array( (int) $r->get_param( 'exclude' ) ),
				'fields'         => 'ids',
			)
		);
		return array_map(
			function ( $id ) {
				return array(
					'id'   => $id,
					'name' => get_the_title( $id ),
				);
			},
			$q->posts
		);
	}

	/**
	 * The course's search engine fields for the builder (null when Yalla SEO is off or another SEO plugin runs).
	 *
	 * @param \WP_Post $p Course.
	 * @return array|null
	 */
	public static function seo_payload( $p ) {
		if ( ! class_exists( '\YallaLMS\Seo\Seo' ) || ! \YallaLMS\Seo\Seo::owns_head() ) {
			return null;
		}
		$m = \YallaLMS\Seo\Meta::fields( $p->ID );
		return array(
			'title'      => (string) \YallaLMS\Seo\Meta::get( $p->ID, 'title' ),
			'desc'       => (string) $m['desc'],
			'focus'      => (string) $m['focus'],
			'keywords'   => (string) $m['keywords'],
			'noindex'    => (bool) $m['noindex'],
			'auto_title' => \YallaLMS\Seo\Auto::title( $p ),
			'auto_desc'  => \YallaLMS\Seo\Meta::auto_description( $p ),
			'sep'        => \YallaLMS\Seo\Meta::sep(),
			'site'       => wp_strip_all_tags( get_bloginfo( 'name' ) ),
		);
	}
}
