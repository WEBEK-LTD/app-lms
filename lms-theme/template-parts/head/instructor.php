<?php
/**
 * Instructor profile head: cover, portrait, name and headline.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_uid = (int) $args['user'];
$yalla_u   = get_userdata( $yalla_uid );
$yalla_cov = (int) get_user_meta( $yalla_uid, 'yalla_cover', true );
?>
<div class="yl-wrap yl-phead yl-insthead">
	<?php yalla_theme_crumbs( $args['crumbs'] ); ?>
	<div class="yl-insthead-cover<?php echo $yalla_cov ? '' : ' yl-tone t' . (int) yalla_theme_tone( $yalla_uid + 3 ); ?>">
		<?php
		if ( $yalla_cov ) {
			echo wp_get_attachment_image( $yalla_cov, 'yalla-wide', false, array( 'alt' => '' ) );
		}
		?>
	</div>
	<div class="yl-insthead-g">
		<?php echo yalla_theme_person_photo( $yalla_uid, 'yl-insthead-img' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<div class="yl-grow">
			<p class="yl-row"><span class="yl-tag is-brand"><?php esc_html_e( 'Instructor', 'yalla' ); ?></span><span class="yl-on-mut yl-sm"><?php yalla_theme_e_icon( 'verified', 15 ); ?><?php esc_html_e( 'Verified instructor', 'yalla' ); ?></span></p>
			<h1 class="yl-h1"<?php yalla_theme_e_lang_attr( yalla_theme_person_name( $yalla_u ) ); ?>><?php echo esc_html( yalla_theme_person_name( $yalla_u ) ); ?></h1>
			<p class="yl-lead"><?php echo esc_html( yalla_theme_instructor_role( $yalla_uid ) ); ?></p>
		</div>
		<button class="yl-btn is-ghost is-sm" type="button" data-yl-copy="<?php echo esc_url( get_author_posts_url( $yalla_uid ) ); ?>"><?php yalla_theme_e_icon( 'share', 16 ); ?><?php esc_html_e( 'Share', 'yalla' ); ?></button>
	</div>
</div>
