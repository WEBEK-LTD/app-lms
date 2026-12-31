<?php
/**
 * Instructor card. 'variant' => 'photo' draws the portrait card used on the
 * front page; the default is the profile card of the instructors page.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

if ( yalla_fl_active() ) {
	yalla_fl_teacher( isset( $args['id'] ) ? (int) $args['id'] : 0 );
	return;
}

$yalla_uid = isset( $args['id'] ) ? (int) $args['id'] : 0;
$yalla_u   = get_userdata( $yalla_uid );
if ( ! $yalla_u ) {
	return;
}
$yalla_var = isset( $args['variant'] ) ? $args['variant'] : 'profile';
$yalla_url = yalla_theme_instructor_url( $yalla_uid );
$yalla_hl  = yalla_theme_instructor_role( $yalla_uid );
if ( 'photo' === $yalla_var ) :
	?>
<a class="yl-icard-photo" href="<?php echo esc_url( $yalla_url ); ?>">
	<?php echo yalla_theme_person_photo( $yalla_uid, 'yl-icard-img' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	<span class="yl-icard-cap"><b><?php echo esc_html( yalla_theme_person_name( $yalla_u ) ); ?></b><span><?php echo esc_html( $yalla_hl ); ?></span></span>
</a>
	<?php
	return;
endif;
$yalla_st  = yalla_theme_instructor_stats( $yalla_uid );
$yalla_tag = '';
foreach ( $yalla_st['courses'] as $yalla_cid ) {
	$yalla_cc = yalla_theme_course( $yalla_cid );
	if ( $yalla_cc && $yalla_cc['cat'] ) {
		$yalla_tag = $yalla_cc['cat'];
		break;
	}
}
?>
<article class="yl-icard yl-card">
	<div class="yl-icard-media">
		<?php echo yalla_theme_person_photo( $yalla_uid, 'yl-icard-img' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<?php if ( $yalla_tag ) : ?>
		<span class="yl-tag"><?php echo esc_html( $yalla_tag ); ?></span>
		<?php endif; ?>
		<?php if ( $yalla_st['reviews'] ) : ?>
		<span class="yl-tag is-light yl-icard-rate"><?php yalla_theme_e_icon( 'star', 12 ); ?><?php echo esc_html( yalla_theme_num( $yalla_st['rating'], 1 ) ); ?></span>
		<?php endif; ?>
	</div>
	<div class="yl-icard-body">
		<h3 class="yl-icard-t"><a class="yl-stretch" href="<?php echo esc_url( $yalla_url ); ?>"><?php echo esc_html( yalla_theme_person_name( $yalla_u ) ); ?></a></h3>
		<p class="yl-mut"><?php echo esc_html( $yalla_hl ); ?></p>
		<dl class="yl-icard-nums">
			<div><dt><?php esc_html_e( 'Students', 'yalla' ); ?></dt><dd><?php echo esc_html( yalla_theme_num( $yalla_st['students'] ) ); ?></dd></div>
			<div><dt><?php esc_html_e( 'Courses', 'yalla' ); ?></dt><dd><?php echo esc_html( yalla_theme_num( count( $yalla_st['courses'] ) ) ); ?></dd></div>
			<span class="yl-arr" aria-hidden="true"><?php yalla_theme_e_icon( 'arrow-up-right', 15, 'yl-flip' ); ?></span>
		</dl>
	</div>
</article>
