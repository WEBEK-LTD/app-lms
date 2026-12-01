<?php
/**
 * Learning paths: a small post type that orders Yalla LMS courses into one
 * goal, with an optional path price, intake note and key facts.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers the path post type.
 */
function yalla_theme_register_paths() {
	if ( ! post_type_exists( 'yl_course' ) || ! get_theme_mod( 'yalla_paths', true ) ) {
		// Check the rewrite rules again when paths come back.
		if ( false !== get_option( 'yalla_theme_paths_rules' ) ) {
			delete_option( 'yalla_theme_paths_rules' );
		}
		return;
	}
	register_post_type(
		'yalla_path',
		array(
			'labels'       => array(
				'name'          => __( 'Learning paths', 'yalla' ),
				'singular_name' => __( 'Learning path', 'yalla' ),
				'add_new_item'  => __( 'New learning path', 'yalla' ),
				'edit_item'     => __( 'Edit learning path', 'yalla' ),
				'all_items'     => __( 'Learning paths', 'yalla' ),
				'menu_name'     => __( 'Learning paths', 'yalla' ),
			),
			'public'       => true,
			'has_archive'  => 'paths',
			'rewrite'      => array(
				'slug'       => 'paths',
				'with_front' => false,
			),
			'menu_icon'    => 'dashicons-randomize',
			'show_in_rest' => true,
			'supports'     => array( 'title', 'editor', 'excerpt', 'thumbnail', 'page-attributes' ),
		)
	);
}
add_action( 'init', 'yalla_theme_register_paths', 20 );

/**
 * Rewrite rules for the post type on theme switch.
 */
function yalla_theme_paths_flush() {
	yalla_theme_register_paths();
	flush_rewrite_rules();
}
add_action( 'after_switch_theme', 'yalla_theme_paths_flush' );

/**
 * Paths 404 when the theme was switched on before Yalla LMS (the type didn't exist then):
 * refresh the rules once, the first time the type is registered without them.
 */
function yalla_theme_paths_rules_check() {
	if ( ! post_type_exists( 'yalla_path' ) || get_option( 'yalla_theme_paths_rules' ) ) {
		return;
	}
	$rules = (array) get_option( 'rewrite_rules', array() );
	if ( ! isset( $rules['paths/?$'] ) ) {
		flush_rewrite_rules( false );
	}
	update_option( 'yalla_theme_paths_rules', 1, true );
}
add_action( 'init', 'yalla_theme_paths_rules_check', 99 );

/**
 * Menu links to the paths list go away while learning paths are off
 * (Customizer › Style and colours › Enable learning paths), and links to the
 * course catalogue while Yalla LMS is off, instead of leading nowhere.
 *
 * @param WP_Post[] $items Menu items.
 * @return WP_Post[]
 */
function yalla_theme_menu_without_paths( $items ) {
	$dead = array();
	foreach ( array(
		'yalla_path' => 'paths',
		'yl_course'  => 'courses',
	) as $type => $slug ) {
		if ( ! post_type_exists( $type ) ) {
			$dead[] = untrailingslashit( home_url( '/' . $slug ) );
			$dead[] = untrailingslashit( home_url( '/?post_type=' . $type ) );
		}
	}
	if ( ! $dead ) {
		return $items;
	}
	$gone = array();
	foreach ( $items as $i => $item ) {
		if ( in_array( untrailingslashit( (string) $item->url ), $dead, true ) || in_array( (int) $item->menu_item_parent, $gone, true ) ) {
			$gone[] = (int) $item->ID;
			unset( $items[ $i ] );
		}
	}
	return $items;
}
add_filter( 'wp_nav_menu_objects', 'yalla_theme_menu_without_paths' );

/**
 * Meta box.
 */
function yalla_theme_path_box() {
	add_meta_box( 'yalla-path', __( 'Courses in this path', 'yalla' ), 'yalla_theme_path_box_html', 'yalla_path', 'normal', 'high' );
}
add_action( 'add_meta_boxes', 'yalla_theme_path_box' );

/**
 * Meta box markup.
 *
 * @param WP_Post $post Path.
 */
function yalla_theme_path_box_html( $post ) {
	wp_nonce_field( 'yalla_path_save', 'yalla_path_nonce' );
	$chosen  = yalla_theme_path_course_ids( $post->ID );
	$courses = get_posts(
		array(
			'post_type'      => 'yl_course',
			'post_status'    => array( 'publish', 'draft', 'pending' ),
			'posts_per_page' => 300,
			'orderby'        => 'title',
			'order'          => 'ASC',
		)
	);
	echo '<p>' . esc_html__( 'Tick the courses and give each a position (1 = first).', 'yalla' ) . '</p><table class="widefat striped"><tbody>';
	foreach ( $courses as $c ) {
		$pos = array_search( $c->ID, $chosen, true );
		echo '<tr><td style="width:28px"><input type="checkbox" name="yalla_path_on[]" value="' . (int) $c->ID . '" id="yp' . (int) $c->ID . '"' . checked( false !== $pos, true, false ) . '></td><td><label for="yp' . (int) $c->ID . '">' . esc_html( get_the_title( $c ) ) . '</label></td><td style="width:90px"><input type="number" min="1" class="small-text" name="yalla_path_pos[' . (int) $c->ID . ']" value="' . esc_attr( false !== $pos ? $pos + 1 : '' ) . '" aria-label="' . esc_attr__( 'Position', 'yalla' ) . '"></td></tr>';
	}
	echo '</tbody></table>';
	$fields = array(
		'price' => array( __( 'Path price (leave empty to show the sum of the courses)', 'yalla' ), 'number' ),
		'note'  => array( __( 'Short note, e.g. “Next intake 8 December”', 'yalla' ), 'text' ),
		'level' => array( __( 'Level label, e.g. “Beginner to job-ready”', 'yalla' ), 'text' ),
		'cta'   => array( __( 'Enrol link (optional, e.g. a bundle product)', 'yalla' ), 'url' ),
	);
	foreach ( $fields as $k => $f ) {
		echo '<p><label for="yalla_path_' . esc_attr( $k ) . '"><b>' . esc_html( $f[0] ) . '</b></label><br><input class="widefat" type="' . esc_attr( $f[1] ) . '" step="0.01" id="yalla_path_' . esc_attr( $k ) . '" name="yalla_path_' . esc_attr( $k ) . '" value="' . esc_attr( (string) get_post_meta( $post->ID, '_yalla_path_' . $k, true ) ) . '"></p>';
	}
	echo '<p><label for="yalla_path_facts"><b>' . esc_html__( 'Key facts, one per line as “Label: value” (e.g. “Support: Weekly live critique”)', 'yalla' ) . '</b></label><textarea class="widefat" rows="4" id="yalla_path_facts" name="yalla_path_facts">' . esc_textarea( (string) get_post_meta( $post->ID, '_yalla_path_facts', true ) ) . '</textarea></p>';
	echo '<p><label for="yalla_path_outcomes"><b>' . esc_html__( 'Outcomes, one per line as “Title: description”', 'yalla' ) . '</b></label><textarea class="widefat" rows="5" id="yalla_path_outcomes" name="yalla_path_outcomes">' . esc_textarea( (string) get_post_meta( $post->ID, '_yalla_path_outcomes', true ) ) . '</textarea></p>';
}

/**
 * Saves the meta box.
 *
 * @param int $post_id Path.
 */
function yalla_theme_path_save( $post_id ) {
	if ( ! isset( $_POST['yalla_path_nonce'] ) || ! wp_verify_nonce( sanitize_key( wp_unslash( $_POST['yalla_path_nonce'] ) ), 'yalla_path_save' ) ) {
		return;
	}
	if ( ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) || ! current_user_can( 'edit_post', $post_id ) ) {
		return;
	}
	$on  = isset( $_POST['yalla_path_on'] ) ? array_map( 'absint', (array) wp_unslash( $_POST['yalla_path_on'] ) ) : array();
	$pos = isset( $_POST['yalla_path_pos'] ) ? array_map( 'absint', (array) wp_unslash( $_POST['yalla_path_pos'] ) ) : array();
	usort(
		$on,
		function ( $a, $b ) use ( $pos ) {
			$pa = ! empty( $pos[ $a ] ) ? $pos[ $a ] : 999;
			$pb = ! empty( $pos[ $b ] ) ? $pos[ $b ] : 999;
			return $pa - $pb;
		}
	);
	update_post_meta( $post_id, '_yalla_path_courses', array_values( array_filter( $on ) ) );
	$price = isset( $_POST['yalla_path_price'] ) ? sanitize_text_field( wp_unslash( $_POST['yalla_path_price'] ) ) : '';
	update_post_meta( $post_id, '_yalla_path_price', '' === $price ? '' : (string) (float) $price );
	foreach ( array( 'note', 'level' ) as $k ) {
		update_post_meta( $post_id, '_yalla_path_' . $k, isset( $_POST[ 'yalla_path_' . $k ] ) ? sanitize_text_field( wp_unslash( $_POST[ 'yalla_path_' . $k ] ) ) : '' );
	}
	update_post_meta( $post_id, '_yalla_path_cta', isset( $_POST['yalla_path_cta'] ) ? esc_url_raw( wp_unslash( $_POST['yalla_path_cta'] ) ) : '' );
	foreach ( array( 'facts', 'outcomes' ) as $k ) {
		update_post_meta( $post_id, '_yalla_path_' . $k, isset( $_POST[ 'yalla_path_' . $k ] ) ? sanitize_textarea_field( wp_unslash( $_POST[ 'yalla_path_' . $k ] ) ) : '' );
	}
}
add_action( 'save_post_yalla_path', 'yalla_theme_path_save' );

/**
 * Course ids of a path, in order (published only on the front end).
 *
 * @param int $path_id Path.
 * @return int[]
 */
function yalla_theme_path_course_ids( $path_id ) {
	$ids = array_map( 'intval', (array) get_post_meta( $path_id, '_yalla_path_courses', true ) );
	$ids = array_values( array_filter( $ids ) );
	if ( ! is_admin() ) {
		$ids = array_values(
			array_filter(
				$ids,
				function ( $id ) {
					return 'publish' === get_post_status( $id );
				}
			)
		);
	}
	return $ids;
}

/**
 * Path summary: courses, totals, price and facts.
 *
 * @param int $path_id Path.
 * @return array
 */
function yalla_theme_path( $path_id ) {
	$ids     = yalla_theme_path_course_ids( $path_id );
	$courses = array_values( array_filter( array_map( 'yalla_theme_course', $ids ) ) );
	$sum     = 0.0;
	$secs    = 0;
	$lessons = 0;
	$student = 0;
	foreach ( $courses as $c ) {
		$sum     += $c['price'];
		$secs    += $c['runtime'];
		$lessons += $c['lessons'];
		$student += $c['students'];
	}
	$price = (string) get_post_meta( $path_id, '_yalla_path_price', true );
	$price = '' === $price ? $sum : (float) $price;
	$facts = array();
	foreach ( preg_split( '/\r?\n/', (string) get_post_meta( $path_id, '_yalla_path_facts', true ) ) as $line ) {
		$parts = array_map( 'trim', explode( ':', $line, 2 ) );
		if ( 2 === count( $parts ) && '' !== $parts[0] ) {
			$facts[] = $parts;
		}
	}
	$outcomes = array();
	foreach ( preg_split( '/\r?\n/', (string) get_post_meta( $path_id, '_yalla_path_outcomes', true ) ) as $line ) {
		$parts = array_map( 'trim', explode( ':', $line, 2 ) );
		if ( '' !== $parts[0] ) {
			$outcomes[] = array( $parts[0], isset( $parts[1] ) ? $parts[1] : '' );
		}
	}
	// The closing "final exam and certificate" step is shown only when the last course really has both.
	$final = false;
	$last  = $ids ? (int) end( $ids ) : 0;
	if ( $last && class_exists( '\YallaLMS\Courses\Curriculum' ) && class_exists( '\YallaLMS\Courses\Certificates' ) ) {
		$has_exam = in_array( 'exam', wp_list_pluck( \YallaLMS\Courses\Curriculum::items( $last ), 'type' ), true );
		$final    = $has_exam && '' !== \YallaLMS\Courses\Certificates::template_for( $last );
	}
	return array(
		'final'    => $final,
		'id'       => (int) $path_id,
		'title'    => get_the_title( $path_id ),
		'url'      => get_permalink( $path_id ),
		'excerpt'  => has_excerpt( $path_id ) ? get_the_excerpt( $path_id ) : '',
		'courses'  => $courses,
		'sum'      => $sum,
		'price'    => $price,
		'saving'   => max( 0, $sum - $price ),
		'runtime'  => $secs,
		'lessons'  => $lessons,
		'students' => $student,
		'note'     => (string) get_post_meta( $path_id, '_yalla_path_note', true ),
		'level'    => (string) get_post_meta( $path_id, '_yalla_path_level', true ),
		'cta'      => (string) get_post_meta( $path_id, '_yalla_path_cta', true ),
		'facts'    => $facts,
		'outcomes' => $outcomes,
	);
}

/**
 * Published paths.
 *
 * @param int $limit How many.
 * @return int[]
 */
function yalla_theme_path_ids( $limit = 6 ) {
	if ( ! post_type_exists( 'yalla_path' ) ) {
		return array();
	}
	return array_map(
		'intval',
		get_posts(
			array(
				'post_type'      => 'yalla_path',
				'post_status'    => 'publish',
				'posts_per_page' => $limit,
				'orderby'        => array(
					'menu_order' => 'ASC',
					'date'       => 'DESC',
				),
				'fields'         => 'ids',
				'no_found_rows'  => true,
			)
		)
	);
}
