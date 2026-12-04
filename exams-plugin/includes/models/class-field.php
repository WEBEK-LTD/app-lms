<?php
/**
 * Information-form fields shared by every exam (Quiz Maker's "attributes"):
 * an exam picks which ones it asks for. An exam's own one-off fields stay in
 * its custom_fields setting.
 *
 * @package YallaExams
 */

namespace YallaExams\Models;

defined( 'ABSPATH' ) || exit;

final class Field extends Row {

	const TABLE   = 'exam_fields';
	const COLUMNS = array(
		'name'          => '%s',
		'slug'          => '%s',
		'type'          => '%s',
		'options'       => '%s',
		'description'   => '%s',
		'placeholder'   => '%s',
		'file_types'    => '%s',
		'max_mb'        => '%d',
		'in_shortcodes' => '%d',
		'status'        => '%s',
		'sort'          => '%d',
		'created_at'    => '%s',
	);

	/** Field types a form can use. */
	const TYPES = array( 'text', 'textarea', 'email', 'tel', 'number', 'date', 'url', 'select', 'radio', 'checkbox', 'file', 'country', 'hidden' );

	protected static function hydrate( array $r ) {
		$r            = parent::hydrate( $r );
		$o            = json_decode( (string) ( $r['options'] ?? '' ), true );
		$r['options'] = is_array( $o ) ? $o : array();
		return $r;
	}

	public static function all( $status = '' ) {
		return self::where( $status ? array( 'status' => $status ) : array(), 'sort', 'ASC' );
	}

	/** @return int|\WP_Error */
	public static function save( array $in, $id = 0 ) {
		$name = trim( sanitize_text_field( (string) ( $in['name'] ?? '' ) ) );
		if ( '' === $name ) {
			return new \WP_Error( 'name', __( 'Give the field a name.', 'yalla-exams' ) );
		}
		$type = in_array( $in['type'] ?? '', self::TYPES, true ) ? $in['type'] : 'text';
		$data = array(
			'name'          => $name,
			'slug'          => substr( sanitize_key( $in['slug'] ?? $name ), 0, 64 ),
			'type'          => $type,
			'options'       => array_values( array_filter( array_map( 'sanitize_text_field', (array) ( $in['options'] ?? array() ) ) ) ),
			'description'   => sanitize_textarea_field( (string) ( $in['description'] ?? '' ) ),
			'placeholder'   => sanitize_text_field( (string) ( $in['placeholder'] ?? '' ) ),
			'file_types'    => preg_replace( '/[^a-z0-9,]/', '', strtolower( (string) ( $in['file_types'] ?? '' ) ) ),
			'max_mb'        => min( 100, absint( $in['max_mb'] ?? 0 ) ),
			'in_shortcodes' => empty( $in['in_shortcodes'] ) ? 0 : 1,
			'status'        => 'draft' === ( $in['status'] ?? '' ) ? 'draft' : 'publish',
			'sort'          => (int) ( $in['sort'] ?? 0 ),
		);
		if ( '' === $data['slug'] ) {
			$data['slug'] = 'field_' . wp_generate_password( 6, false, false );
		}
		foreach ( self::where( array( 'slug' => $data['slug'] ) ) as $same ) {
			if ( (int) $same['id'] !== (int) $id ) {
				return new \WP_Error( 'slug', __( 'Another field already uses this key.', 'yalla-exams' ) );
			}
		}
		if ( $id ) {
			self::update( $id, $data );
			return (int) $id;
		}
		$data['created_at'] = self::now();
		return self::insert( $data );
	}
}
