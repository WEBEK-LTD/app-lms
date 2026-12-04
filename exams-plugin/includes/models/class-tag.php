<?php
/**
 * Question tags (managed list). A question keeps its tag names as a comma
 * separated text in questions.tags; this table names, describes and
 * enables them.
 *
 * @package YallaExams
 */

namespace YallaExams\Models;

defined( 'ABSPATH' ) || exit;

final class Tag extends Row {

	const TABLE   = 'question_tags';
	const COLUMNS = array(
		'name'        => '%s',
		'slug'        => '%s',
		'description' => '%s',
		'status'      => '%s',
		'created_at'  => '%s',
	);

	/** Every tag, by name. */
	public static function all( $status = '' ) {
		return self::where( $status ? array( 'status' => $status ) : array(), 'name', 'ASC' );
	}

	public static function by_slug( $slug ) {
		$r = self::where( array( 'slug' => sanitize_title( (string) $slug ) ), 'id', 'ASC', 1 );
		return $r ? $r[0] : null;
	}

	/** The tag with this name, made when missing. @return int Id. */
	public static function ensure( $name ) {
		$name = trim( sanitize_text_field( (string) $name ) );
		if ( '' === $name ) {
			return 0;
		}
		$slug = sanitize_title( $name );
		$have = self::by_slug( $slug );
		if ( $have ) {
			return $have['id'];
		}
		return self::insert(
			array(
				'name'       => $name,
				'slug'       => $slug,
				'status'     => 'publish',
				'created_at' => self::now(),
			)
		);
	}

	/** Saves a tag (new when $id is 0). @return int|\WP_Error */
	public static function save( array $in, $id = 0 ) {
		$name = trim( sanitize_text_field( (string) ( $in['name'] ?? '' ) ) );
		if ( '' === $name ) {
			return new \WP_Error( 'name', __( 'Give the tag a name.', 'yalla-exams' ) );
		}
		$data = array(
			'name'        => $name,
			'slug'        => sanitize_title( $in['slug'] ?? $name ),
			'description' => sanitize_textarea_field( (string) ( $in['description'] ?? '' ) ),
			'status'      => 'draft' === ( $in['status'] ?? '' ) ? 'draft' : 'publish',
		);
		$same = self::by_slug( $data['slug'] );
		if ( $same && (int) $same['id'] !== (int) $id ) {
			return new \WP_Error( 'slug', __( 'A tag with this name already exists.', 'yalla-exams' ) );
		}
		if ( $id ) {
			self::update( $id, $data );
			return (int) $id;
		}
		$data['created_at'] = self::now();
		return self::insert( $data );
	}

	/** Tag names of a question row. @return string[] */
	public static function of_question( array $q ) {
		return array_values( array_filter( array_map( 'trim', explode( ',', (string) ( $q['tags'] ?? '' ) ) ) ) );
	}
}
