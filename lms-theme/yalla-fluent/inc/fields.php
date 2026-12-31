<?php
/**
 * What a Fluent ticket and a teacher's card say beyond the course and the
 * profile: the course's level (A1 to C2), length, days and group, and the
 * teacher's hello and tags. Shown in the editors while the look is in use.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * The course's fields.
 *
 * @return array<string,array{0:string,1:string}> Key => label and example.
 */
function yalla_fl_course_fields() {
	return array(
		'level'  => array( __( 'Level', 'yalla' ), 'B1 → B2' ),
		'length' => array( __( 'Length', 'yalla' ), __( '10 weeks', 'yalla' ) ),
		'when'   => array( __( 'Days and time', 'yalla' ), __( 'Mon & Wed 19:00', 'yalla' ) ),
		'group'  => array( __( 'Group', 'yalla' ), __( 'Group of 6', 'yalla' ) ),
		'flag'   => array( __( 'Small label', 'yalla' ), __( 'New', 'yalla' ) ),
	);
}

/** The box beside the course editor. */
function yalla_fl_course_box() {
	if ( yalla_fl_active() ) {
		add_meta_box( 'yalla-fl-course', __( 'On the course ticket (Fluent)', 'yalla' ), 'yalla_fl_course_box_html', 'yl_course', 'side' );
	}
}
add_action( 'add_meta_boxes', 'yalla_fl_course_box' );

/**
 * The box.
 *
 * @param WP_Post $post Course.
 */
function yalla_fl_course_box_html( $post ) {
	wp_nonce_field( 'yalla_fl_course', 'yalla_fl_course_nonce' );
	foreach ( yalla_fl_course_fields() as $k => $f ) {
		echo '<p><label for="yalla-fl-' . esc_attr( $k ) . '">' . esc_html( $f[0] ) . '</label><input class="widefat" type="text" id="yalla-fl-' . esc_attr( $k ) . '" name="yalla_fl_course[' . esc_attr( $k ) . ']" value="' . esc_attr( (string) get_post_meta( $post->ID, '_yalla_fl_' . $k, true ) ) . '" placeholder="' . esc_attr( $f[1] ) . '"></p>';
	}
}

/**
 * Saves the box.
 *
 * @param int $post_id Course.
 */
function yalla_fl_course_save( $post_id ) {
	if ( ! isset( $_POST['yalla_fl_course_nonce'], $_POST['yalla_fl_course'] ) || ! wp_verify_nonce( sanitize_key( wp_unslash( $_POST['yalla_fl_course_nonce'] ) ), 'yalla_fl_course' ) ) {
		return;
	}
	if ( ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) || ! current_user_can( 'edit_post', $post_id ) ) {
		return;
	}
	$in = array_map( 'sanitize_text_field', (array) wp_unslash( $_POST['yalla_fl_course'] ) ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- sanitised by array_map().
	foreach ( array_keys( yalla_fl_course_fields() ) as $k ) {
		if ( isset( $in[ $k ] ) && '' !== $in[ $k ] ) {
			update_post_meta( $post_id, '_yalla_fl_' . $k, $in[ $k ] );
		} else {
			delete_post_meta( $post_id, '_yalla_fl_' . $k );
		}
	}
}
add_action( 'save_post_yl_course', 'yalla_fl_course_save' );

/**
 * The teacher's fields on the profile screen.
 *
 * @param WP_User $user User.
 */
function yalla_fl_profile( $user ) {
	if ( ! yalla_fl_active() || ! current_user_can( 'edit_user', $user->ID ) ) {
		return;
	}
	wp_nonce_field( 'yalla_fl_profile', 'yalla_fl_profile_nonce' );
	?>
	<h2><?php esc_html_e( 'Teacher’s card (Fluent)', 'yalla' ); ?></h2>
	<table class="form-table" role="presentation">
		<tr><th><label for="yalla_fl_hello"><?php esc_html_e( 'Hello, in their language', 'yalla' ); ?></label></th><td><input type="text" class="regular-text" id="yalla_fl_hello" name="yalla_fl_hello" value="<?php echo esc_attr( (string) get_user_meta( $user->ID, 'yalla_fl_hello', true ) ); ?>" placeholder="Bonjour"></td></tr>
		<tr><th><label for="yalla_fl_tags"><?php esc_html_e( 'What they teach, with commas between', 'yalla' ); ?></label></th><td><input type="text" class="regular-text" id="yalla_fl_tags" name="yalla_fl_tags" value="<?php echo esc_attr( (string) get_user_meta( $user->ID, 'yalla_fl_tags', true ) ); ?>" placeholder="IELTS, B2–C2"></td></tr>
	</table>
	<?php
}
add_action( 'show_user_profile', 'yalla_fl_profile', 11 );
add_action( 'edit_user_profile', 'yalla_fl_profile', 11 );

/**
 * Saves them.
 *
 * @param int $uid User.
 */
function yalla_fl_profile_save( $uid ) {
	if ( ! isset( $_POST['yalla_fl_profile_nonce'] ) || ! wp_verify_nonce( sanitize_key( wp_unslash( $_POST['yalla_fl_profile_nonce'] ) ), 'yalla_fl_profile' ) || ! current_user_can( 'edit_user', $uid ) ) {
		return;
	}
	foreach ( array( 'yalla_fl_hello', 'yalla_fl_tags' ) as $k ) {
		if ( isset( $_POST[ $k ] ) ) {
			update_user_meta( $uid, $k, sanitize_text_field( wp_unslash( $_POST[ $k ] ) ) );
		}
	}
}
add_action( 'personal_options_update', 'yalla_fl_profile_save' );
add_action( 'edit_user_profile_update', 'yalla_fl_profile_save' );
