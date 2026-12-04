<?php
/**
 * The library's API: question tags, custom fields (information-form
 * fields shared by every exam), exam categories and bulk actions on
 * questions.
 *
 * - GET/POST builder/tags, POST/DELETE builder/tags/{id}
 * - GET/POST builder/fields, POST/DELETE builder/fields/{id}, POST builder/fields/order
 * - GET/POST builder/exam-cats, POST/DELETE builder/exam-cats/{id}
 * - POST builder/questions/bulk { ids, action: publish|draft|delete|category|tag, category, tag }
 *
 * Package WP2 (admin builder) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Admin;

use YallaExams\Core\Access;
use YallaExams\Core\Installer;
use YallaExams\Core\Rest;
use YallaExams\Models\Category;
use YallaExams\Models\Field;
use YallaExams\Models\Question;
use YallaExams\Models\Tag;
use WP_Error;
use WP_REST_Request;

defined( 'ABSPATH' ) || exit;

final class Library_Rest {

	public function register() {
		add_action( 'rest_api_init', array( $this, 'routes' ) );
	}

	public function routes() {
		$teach  = function () {
			return current_user_can( 'edit_yalla_exams' ) ? true : Rest::denied();
		};
		$manage = function () {
			return current_user_can( 'manage_yalla_exams' ) ? true : Rest::denied();
		};
		$ns     = Rest::NS;

		register_rest_route(
			$ns,
			'/builder/tags',
			array(
				array(
					'methods'             => 'GET',
					'permission_callback' => $teach,
					'callback'            => array( $this, 'tags' ),
				),
				array(
					'methods'             => 'POST',
					'permission_callback' => $teach,
					'callback'            => array( $this, 'save_tag' ),
				),
			)
		);
		register_rest_route(
			$ns,
			'/builder/tags/(?P<id>\d+)',
			array(
				array(
					'methods'             => 'POST',
					'permission_callback' => $manage,
					'callback'            => array( $this, 'save_tag' ),
				),
				array(
					'methods'             => 'DELETE',
					'permission_callback' => $manage,
					'callback'            => array( $this, 'delete_tag' ),
				),
			)
		);
		register_rest_route(
			$ns,
			'/builder/fields',
			array(
				array(
					'methods'             => 'GET',
					'permission_callback' => $teach,
					'callback'            => function () {
						return Field::all();
					},
				),
				array(
					'methods'             => 'POST',
					'permission_callback' => $manage,
					'callback'            => array( $this, 'save_field' ),
				),
			)
		);
		register_rest_route(
			$ns,
			'/builder/fields/order',
			array(
				'methods'             => 'POST',
				'permission_callback' => $manage,
				'callback'            => array( $this, 'order_fields' ),
			)
		);
		register_rest_route(
			$ns,
			'/builder/fields/(?P<id>\d+)',
			array(
				array(
					'methods'             => 'POST',
					'permission_callback' => $manage,
					'callback'            => array( $this, 'save_field' ),
				),
				array(
					'methods'             => 'DELETE',
					'permission_callback' => $manage,
					'callback'            => function ( WP_REST_Request $r ) {
						$ok = Rest::writable();
						if ( is_wp_error( $ok ) ) {
							return $ok;
						}
						Field::delete( (int) $r['id'] );
						return array( 'deleted' => true );
					},
				),
			)
		);
		register_rest_route(
			$ns,
			'/builder/exam-cats',
			array(
				array(
					'methods'             => 'GET',
					'permission_callback' => $teach,
					'callback'            => function () {
						return Builder::exam_cats();
					},
				),
				array(
					'methods'             => 'POST',
					'permission_callback' => $manage,
					'callback'            => array( $this, 'save_exam_cat' ),
				),
			)
		);
		register_rest_route(
			$ns,
			'/builder/exam-cats/(?P<id>\d+)',
			array(
				array(
					'methods'             => 'POST',
					'permission_callback' => $manage,
					'callback'            => array( $this, 'save_exam_cat' ),
				),
				array(
					'methods'             => 'DELETE',
					'permission_callback' => $manage,
					'callback'            => function ( WP_REST_Request $r ) {
						$ok = Rest::writable();
						if ( is_wp_error( $ok ) ) {
							return $ok;
						}
						$res = wp_delete_term( (int) $r['id'], Category::TAXONOMY );
						return is_wp_error( $res ) ? Rest::error( $res ) : array( 'deleted' => (bool) $res );
					},
				),
			)
		);
		register_rest_route(
			$ns,
			'/builder/questions/bulk',
			array(
				'methods'             => 'POST',
				'permission_callback' => $teach,
				'callback'            => array( $this, 'bulk_questions' ),
			)
		);
	}

	/* ----------------------------------------------------------------- tags */

	/** Tags with the number of questions that use each. */
	public function tags() {
		$counts = self::tag_counts();
		$out    = array();
		foreach ( Tag::all() as $t ) {
			$t['count'] = $counts[ strtolower( $t['name'] ) ] ?? 0;
			$out[]      = $t;
		}
		return $out;
	}

	/** How many live questions carry each tag name (lowercase name => count). */
	private static function tag_counts() {
		global $wpdb;
		$counts = array();
		$rows   = $wpdb->get_col( 'SELECT tags FROM ' . Installer::table( 'questions' ) . " WHERE status <> 'trash' AND tags <> ''" ); // phpcs:ignore WordPress.DB -- the plugin's own table, no input.
		foreach ( (array) $rows as $t ) {
			foreach ( array_filter( array_map( 'trim', explode( ',', (string) $t ) ) ) as $n ) {
				$k            = strtolower( $n );
				$counts[ $k ] = ( $counts[ $k ] ?? 0 ) + 1;
			}
		}
		return $counts;
	}

	public function save_tag( WP_REST_Request $r ) {
		$ok = Rest::writable();
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		$id  = (int) $r['id'];
		$old = $id ? Tag::get( $id ) : null;
		if ( $id && ! $old ) {
			return new WP_Error( 'not_found', __( 'Tag not found.', 'yalla-exams' ), array( 'status' => 404 ) );
		}
		if ( ! $id && ! current_user_can( 'manage_yalla_exams' ) ) {
			// Authors may add a tag, never change one.
			$have = Tag::by_slug( sanitize_title( (string) $r->get_param( 'name' ) ) );
			if ( $have ) {
				return $have;
			}
		}
		$res = Tag::save( (array) $r->get_json_params(), $id );
		if ( is_wp_error( $res ) ) {
			return Rest::error( $res );
		}
		$new = Tag::get( (int) $res );
		if ( $old && $new && $old['name'] !== $new['name'] ) {
			self::retag( $old['name'], $new['name'] );
		}
		return $new;
	}

	public function delete_tag( WP_REST_Request $r ) {
		$ok = Rest::writable();
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		$t = Tag::get( (int) $r['id'] );
		if ( ! $t ) {
			return array( 'deleted' => false );
		}
		self::retag( $t['name'], '' );
		Tag::delete( (int) $r['id'] );
		return array( 'deleted' => true );
	}

	/**
	 * Renames (or removes, with '') a tag name in every question.
	 *
	 * @param string $from Old name.
	 * @param string $to   New name ('' removes it).
	 */
	private static function retag( $from, $to ) {
		global $wpdb;
		$table = Installer::table( 'questions' );
		$like  = '%' . $wpdb->esc_like( $from ) . '%';
		$rows  = $wpdb->get_results( $wpdb->prepare( 'SELECT id, tags FROM ' . $table . ' WHERE tags LIKE %s', $like ), ARRAY_A ); // phpcs:ignore WordPress.DB
		foreach ( (array) $rows as $row ) {
			$names = array_values( array_filter( array_map( 'trim', explode( ',', (string) $row['tags'] ) ) ) );
			$keep  = array();
			$hit   = false;
			foreach ( $names as $n ) {
				if ( 0 === strcasecmp( $n, $from ) ) {
					$hit = true;
					if ( '' !== $to ) {
						$keep[ strtolower( $to ) ] = $to;
					}
					continue;
				}
				$keep[ strtolower( $n ) ] = $n;
			}
			if ( $hit ) {
				$wpdb->update( $table, array( 'tags' => implode( ', ', $keep ) ), array( 'id' => (int) $row['id'] ), array( '%s' ), array( '%d' ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			}
		}
	}

	/* --------------------------------------------------------------- fields */

	public function save_field( WP_REST_Request $r ) {
		$ok = Rest::writable();
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		$id = (int) $r['id'];
		if ( $id && ! Field::get( $id ) ) {
			return new WP_Error( 'not_found', __( 'Field not found.', 'yalla-exams' ), array( 'status' => 404 ) );
		}
		$in = (array) $r->get_json_params();
		if ( isset( $in['options'] ) && is_string( $in['options'] ) ) {
			$in['options'] = preg_split( '/[\r\n;]+/', $in['options'] );
		}
		if ( ! $id && ! isset( $in['sort'] ) ) {
			$in['sort'] = count( Field::all() );
		}
		$res = Field::save( $in, $id );
		return is_wp_error( $res ) ? Rest::error( $res ) : Field::get( (int) $res );
	}

	public function order_fields( WP_REST_Request $r ) {
		$ok = Rest::writable();
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		foreach ( array_values( array_map( 'absint', (array) $r->get_param( 'ids' ) ) ) as $n => $id ) {
			if ( $id && Field::get( $id ) ) {
				Field::update( $id, array( 'sort' => $n ) );
			}
		}
		return Field::all();
	}

	/* ------------------------------------------------------- exam categories */

	public function save_exam_cat( WP_REST_Request $r ) {
		$ok = Rest::writable();
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		$id     = (int) $r['id'];
		$name   = trim( sanitize_text_field( (string) $r->get_param( 'name' ) ) );
		$parent = (int) $r->get_param( 'parent' );
		if ( '' === $name ) {
			return new WP_Error(
				'name',
				__( 'Give the category a name.', 'yalla-exams' ),
				array(
					'status' => 400,
					'field'  => 'name',
				)
			);
		}
		if ( $parent && ( $parent === $id || ! term_exists( $parent, Category::TAXONOMY ) || ( $id && term_is_ancestor_of( $id, $parent, Category::TAXONOMY ) ) ) ) {
			return new WP_Error(
				'parent',
				__( 'A category can’t sit inside itself.', 'yalla-exams' ),
				array(
					'status' => 400,
					'field'  => 'parent',
				)
			);
		}
		$args = array(
			'description' => sanitize_textarea_field( (string) $r->get_param( 'description' ) ),
			'parent'      => $parent,
		);
		$res  = $id ? wp_update_term( $id, Category::TAXONOMY, array_merge( $args, array( 'name' => $name ) ) ) : wp_insert_term( $name, Category::TAXONOMY, $args );
		if ( is_wp_error( $res ) ) {
			return Rest::error( $res );
		}
		$tid = (int) $res['term_id'];
		update_term_meta( $tid, 'yl_status', 'draft' === $r->get_param( 'status' ) ? 'draft' : 'publish' );
		foreach ( Builder::exam_cats() as $c ) {
			if ( $c['id'] === $tid ) {
				return $c;
			}
		}
		return array( 'id' => $tid );
	}

	/* ------------------------------------------------------- question bulk */

	public function bulk_questions( WP_REST_Request $r ) {
		$ok = Rest::writable();
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		$act  = (string) $r->get_param( 'action' );
		$ids  = array_slice( array_values( array_unique( array_filter( array_map( 'absint', (array) $r->get_param( 'ids' ) ) ) ) ), 0, 500 );
		$cat  = (int) $r->get_param( 'category' );
		$tag  = trim( sanitize_text_field( (string) $r->get_param( 'tag' ) ) );
		$done = 0;
		$skip = 0;
		if ( ! in_array( $act, array( 'publish', 'draft', 'delete', 'category', 'tag' ), true ) ) {
			return new WP_Error( 'action', __( 'Choose what to do.', 'yalla-exams' ), array( 'status' => 400 ) );
		}
		if ( 'tag' === $act && '' === $tag ) {
			return new WP_Error( 'tag', __( 'Type a tag.', 'yalla-exams' ), array( 'status' => 400 ) );
		}
		foreach ( Question::many( $ids ) as $q ) {
			if ( 'trash' === $q['status'] || ! Builder_Rest::can_edit_question( $q ) ) {
				++$skip;
				continue;
			}
			if ( 'delete' === $act ) {
				Question::delete( (int) $q['id'] );
				++$done;
				continue;
			}
			$row = $q;
			if ( 'publish' === $act || 'draft' === $act ) {
				$row['status'] = $act;
			} elseif ( 'category' === $act ) {
				$row['category_id'] = $cat;
			} else {
				$row['tags'] = Question_Extras::tags_text( trim( $q['tags'] . ', ' . $tag, ', ' ) );
			}
			$res = Question::save( $row, (int) $q['id'] );
			if ( is_wp_error( $res ) ) {
				++$skip;
				continue;
			}
			Question_Extras::apply( (int) $q['id'], Question_Extras::clean( Question_Extras::of( $q ) ) );
			++$done;
		}
		Access::flush_usage();
		return array(
			'done'    => $done,
			'skipped' => $skip,
		);
	}
}
