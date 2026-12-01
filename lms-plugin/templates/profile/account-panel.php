<?php
/**
 * Account settings › Public profile: students choose whether their page is
 * public; instructors edit the headline, bio and links on theirs.
 *
 * @var \WP_User $user
 * @var bool     $teach
 * @var array    $p
 * @var string   $url
 *
 * @package YallaLMS
 */

use YallaLMS\Courses\Profiles;

defined( 'ABSPATH' ) || exit;

$yl_links = (array) get_user_meta( $user->ID, Profiles::SOCIAL_META, true );
?>
<section class="yd-panel yd-form" id="public-profile" data-yl-profile-panel>
	<h2><?php esc_html_e( 'Public profile', 'yalla-lms' ); ?></h2>
	<?php if ( $teach ) : ?>
	<p class="yd-hint"><?php esc_html_e( 'Your instructor page shows your photo, headline, bio (About you, above), links, courses, students and rating.', 'yalla-lms' ); ?></p>
	<form data-yl-profile-form novalidate>
		<label><span><?php esc_html_e( 'Headline', 'yalla-lms' ); ?></span><input name="headline" value="<?php echo esc_attr( $p['headline'] ); ?>" maxlength="120" placeholder="<?php esc_attr_e( 'For example: Architect, 12 years teaching', 'yalla-lms' ); ?>"></label>
		<?php foreach ( Profiles::NETWORKS as $yl_k => $yl_label ) : ?>
		<label><span><?php echo esc_html( 'website' === $yl_k ? __( 'Website', 'yalla-lms' ) : $yl_label ); ?></span><input type="url" dir="ltr" name="links[<?php echo esc_attr( $yl_k ); ?>]" value="<?php echo esc_attr( isset( $yl_links[ $yl_k ] ) ? $yl_links[ $yl_k ] : '' ); ?>" placeholder="https://"></label>
		<?php endforeach; ?>
		<div class="yd-form-act"><button class="yl-lbtn pri" type="submit"><?php esc_html_e( 'Save', 'yalla-lms' ); ?></button><span class="yd-msg" role="status"></span></div>
	</form>
	<?php else : ?>
	<label class="yd-toggle"><input type="checkbox" data-yl-profile-public <?php checked( (bool) get_user_meta( $user->ID, Profiles::PUBLIC_META, true ) ); ?>><span><b><?php esc_html_e( 'Show my public profile', 'yalla-lms' ); ?></b><small><?php esc_html_e( 'A page with your name, completed courses and certificates. Off: nobody can see it.', 'yalla-lms' ); ?></small></span></label>
	<span class="yd-msg" role="status"></span>
	<?php endif; ?>
	<p class="yd-hint" data-yl-profile-link<?php echo $url ? '' : ' hidden'; ?>><a href="<?php echo esc_url( $url ? $url : '#' ); ?>" target="_blank" rel="noopener"><?php esc_html_e( 'View your public page', 'yalla-lms' ); ?></a></p>
</section>
