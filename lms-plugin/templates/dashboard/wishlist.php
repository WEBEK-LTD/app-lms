<?php
/**
 * Wishlist.
 *
 * @var WP_User $user
 * @package YallaLMS
 */

use YallaLMS\Courses\Community;
use YallaLMS\Courses\Course;
use YallaLMS\Courses\Post_Types;

defined( 'ABSPATH' ) || exit;

$ids      = array_values(
	array_filter(
		Community::wishlist( $user->ID ),
		function ( $id ) {
			return 'publish' === get_post_status( $id );
		}
	)
);
$currency = function_exists( 'get_woocommerce_currency_symbol' ) ? html_entity_decode( get_woocommerce_currency_symbol() ) : (string) apply_filters( 'yalla_lms_currency_symbol', '$' );
?>
<div class="yd-head"><h1><?php esc_html_e( 'Wishlist', 'yalla-lms' ); ?></h1></div>
<?php if ( ! $ids ) : ?>
<div class="yd-blank"><b><?php esc_html_e( 'Your wishlist is empty', 'yalla-lms' ); ?></b><p><?php esc_html_e( 'Tap the heart on a course page to save it for later.', 'yalla-lms' ); ?></p><a class="yl-lbtn pri" href="<?php echo esc_url( get_post_type_archive_link( Post_Types::COURSE ) ); ?>"><?php esc_html_e( 'Explore courses', 'yalla-lms' ); ?></a></div>
<?php else : ?>
<div class="yd-cards">
	<?php
	foreach ( $ids as $id ) :
		$img = get_the_post_thumbnail_url( $id, 'medium_large' );
		?>
	<article class="yd-card" data-course="<?php echo (int) $id; ?>">
	<a class="yd-card-img" href="<?php echo esc_url( get_permalink( $id ) ); ?>"<?php echo $img ? ' style="background-image:url(' . esc_url( $img ) . ')"' : ''; ?>><?php echo $img ? '' : '<span>' . esc_html( mb_strtoupper( mb_substr( get_the_title( $id ), 0, 1 ) ) ) . '</span>'; ?></a>
	<div class="yd-card-in"><h3><a href="<?php echo esc_url( get_permalink( $id ) ); ?>"><?php echo esc_html( get_the_title( $id ) ); ?></a></h3>
	<p><?php echo Course::is_free( $id ) ? esc_html__( 'Free', 'yalla-lms' ) : esc_html( $currency . number_format_i18n( Course::price( $id ), 2 ) ); ?></p>
	<button class="yd-card-link" type="button" data-yd-unwish="<?php echo (int) $id; ?>"><?php esc_html_e( 'Remove', 'yalla-lms' ); ?></button></div>
	</article>
<?php endforeach; ?>
</div>
<?php endif; ?>
