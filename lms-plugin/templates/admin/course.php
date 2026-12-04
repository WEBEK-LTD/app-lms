<?php
/**
 * Course Builder host. assets/js/course-builder.js draws the builder from
 * the course payload printed here.
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Admin\Yalla_Admin;
use YallaLMS\Courses\Course;
use YallaLMS\Courses\Builder_Rest;

defined( 'ABSPATH' ) || exit;

$course_id = isset( $_GET['id'] ) ? absint( $_GET['id'] ) : 0; // phpcs:ignore WordPress.Security.NonceVerification

if ( ! $course_id || ! Course::is_course( $course_id ) || ! Course::can_edit( $course_id ) ) : ?>
<div class="yl-main-pad">
	<div class="yl-tile yl-card yl-empty yl-empty-lg">
	<span class="yl-empty-ic"><?php UI::e_icon( 'book-open', 26 ); ?></span>
	<b><?php esc_html_e( 'This course isn’t available', 'yalla-lms' ); ?></b>
	<?php esc_html_e( 'It may have been deleted, or you may not be one of its instructors.', 'yalla-lms' ); ?>
	<div style="margin-top:14px"><a class="yl-btn" href="<?php echo esc_url( Yalla_Admin::url( 'courses' ) ); ?>"><?php esc_html_e( 'Back to courses', 'yalla-lms' ); ?></a></div>
	</div>
</div>
	<?php
	return;
endif;

$payload = ( new Builder_Rest() )->course_payload( $course_id );
$s       = yalla_lms()->settings();
$certs   = array();
// Built-in templates and the certificate builder's own.
foreach ( \YallaLMS\Admin\Certificates_Admin::templates() as $k => $c ) {
	$certs[ $k ] = $c;
}
$boot = array(
	'course'       => $payload,
	'rest'         => esc_url_raw( rest_url( 'yalla-lms/v1/builder/' ) ),
	'nonce'        => wp_create_nonce( 'wp_rest' ),
	'back'         => Yalla_Admin::url( 'courses' ),
	'site'         => wp_parse_url( home_url(), PHP_URL_HOST ),
	'elementor'    => did_action( 'elementor/loaded' ) > 0,
	'yallaEditor'  => function_exists( 'yalla_editor_enabled' ) && yalla_editor_enabled(), // The Yalla theme's own editor, turned on in Customizer › Page builders.
	'editLink'     => admin_url( 'post.php?action=edit&post=' ),
	'gutenberg'    => $s->enabled( 'advanced.gutenberg_editor' ), // Settings › Advanced › Gutenberg Editor.
	'readOnly'     => ! yalla_lms()->gate()->can_write(),
	'certs'        => $certs,
	'certDefault'  => \YallaLMS\Core\Settings::t( (string) $s->get( 'certificate.default_template' ) ),
	'videoSources' => \YallaLMS\Courses\Video::allowed_sources(),
	'itemDefaults' => array(
		'lesson'     => \YallaLMS\Courses\Lesson::defaults(),
		'assignment' => \YallaLMS\Courses\Lesson::assignment_defaults(),
	),
	'icons'        => json_decode( (string) file_get_contents( YALLA_LMS_DIR . 'assets/js/builder-icons.json' ), true ), // phpcs:ignore WordPress.WP.AlternativeFunctions
);
?>
<div id="yl-builder" class="yl-builder" aria-busy="true"></div>
<?php wp_add_inline_script( 'yalla-builder', 'window.yallaLmsBuilder = ' . wp_json_encode( $boot, JSON_HEX_TAG | JSON_HEX_AMP ) . ';', 'before' ); ?>
