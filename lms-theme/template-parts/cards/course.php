<?php
/**
 * Course card.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

if ( yalla_fl_active() ) {
	yalla_fl_ticket( isset( $args['id'] ) ? (int) $args['id'] : get_the_ID(), isset( $args['heading'] ) ? (string) $args['heading'] : 'h3' );
	return;
}

$yalla_c = yalla_theme_course( isset( $args['id'] ) ? (int) $args['id'] : get_the_ID() );
if ( ! $yalla_c ) {
	return;
}
$yalla_badge = yalla_theme_course_badge( $yalla_c );
$yalla_act   = yalla_theme_course_action( $yalla_c );
$yalla_hx    = isset( $args['heading'] ) ? sanitize_key( $args['heading'] ) : 'h3';
$yalla_wish  = is_user_logged_in() && yalla_theme_lms() && (bool) yalla_theme_lms_setting( 'design.page_features_wishlist', true );
$yalla_on    = $yalla_wish && in_array( $yalla_c['id'], array_map( 'intval', \YallaLMS\Courses\Community::wishlist( get_current_user_id() ) ), true );
$yalla_inner = $yalla_badge ? '<span class="yl-tag' . ( $yalla_c['free'] ? ' is-ok' : ( $yalla_c['regular'] ? ' is-brand' : '' ) ) . '">' . esc_html( $yalla_badge ) . '</span>' : '';
?>
<article class="yl-ccard yl-card">
	<?php yalla_theme_media( $yalla_c['id'], 'yalla-card', 'yl-ccard-media', $yalla_inner ); ?>
	<?php if ( $yalla_wish ) : ?>
	<button class="yl-wishbtn<?php echo $yalla_on ? ' on' : ''; ?>" type="button" data-yl-wish-card="<?php echo (int) $yalla_c['id']; ?>" aria-pressed="<?php echo $yalla_on ? 'true' : 'false'; ?>" aria-label="<?php echo esc_attr( sprintf( /* translators: %s: course */ __( 'Save %s to your wishlist', 'yalla' ), $yalla_c['title'] ) ); ?>"><?php yalla_theme_e_icon( 'heart', 17, 'off' ); ?><?php yalla_theme_e_icon( 'heart-fill', 17, 'on' ); ?></button>
	<?php endif; ?>
	<div class="yl-ccard-body">
		<?php if ( $yalla_c['instructor'] ) : ?>
		<p class="yl-ccard-by"><?php echo esc_html( $yalla_c['instructor'] ); ?></p>
		<?php endif; ?>
		<<?php echo esc_attr( $yalla_hx ); ?> class="yl-ccard-t"><a class="yl-stretch" href="<?php echo esc_url( $yalla_c['url'] ); ?>"><?php echo esc_html( $yalla_c['title'] ); ?></a></<?php echo esc_attr( $yalla_hx ); ?>>
		<p class="yl-ccard-meta">
			<?php if ( $yalla_c['reviews'] ) : ?>
			<span class="yl-rate"><?php yalla_theme_e_icon( 'star', 14 ); ?><b><?php echo esc_html( yalla_theme_num( $yalla_c['rating'], 1 ) ); ?></b> <span class="yl-mut">(<?php echo esc_html( yalla_theme_num( $yalla_c['reviews'] ) ); ?>)</span></span>
			<?php endif; ?>
			<?php if ( $yalla_c['lessons'] ) : ?>
			<span><?php yalla_theme_e_icon( 'book', 14 ); ?><?php echo esc_html( sprintf( /* translators: %d: lessons */ _n( '%d lesson', '%d lessons', $yalla_c['lessons'], 'yalla' ), $yalla_c['lessons'] ) ); ?></span>
			<?php endif; ?>
			<?php if ( $yalla_c['runtime'] ) : ?>
			<span><?php yalla_theme_e_icon( 'clock', 14 ); ?><?php echo esc_html( yalla_theme_runtime( $yalla_c['runtime'] ) ); ?></span>
			<?php endif; ?>
		</p>
		<?php if ( $yalla_c['excerpt'] && ! empty( $args['excerpt'] ) ) : ?>
		<p class="yl-ccard-x"><?php echo esc_html( wp_trim_words( $yalla_c['excerpt'], 14 ) ); ?></p>
		<?php endif; ?>
		<p class="yl-ccard-sub"><?php echo wp_kses( yalla_theme_bidi_join( array_filter( array( $yalla_c['instructor'], $yalla_c['level'] ) ) ), array( 'bdi' => array() ) ); ?></p>
		<div class="yl-ccard-ft">
			<p class="yl-price">
				<b><?php echo esc_html( $yalla_c['price_label'] ); ?></b>
				<?php if ( $yalla_c['regular'] ) : ?>
				<s><?php echo esc_html( yalla_theme_num( $yalla_c['regular'] ) ); ?></s>
				<?php endif; ?>
				<?php if ( $yalla_c['subscription'] && ! $yalla_c['free'] ) : ?>
				<small><?php esc_html_e( '/ month', 'yalla' ); ?></small>
				<?php endif; ?>
				<?php if ( $yalla_c['second'] ) : ?>
				<small class="yl-second"><?php echo esc_html( $yalla_c['second'] ); ?></small>
				<?php endif; ?>
			</p>
			<a class="yl-btn is-soft is-xs yl-ccard-act" href="<?php echo esc_url( $yalla_act[1] ); ?>"><?php echo esc_html( $yalla_act[0] ); ?></a>
			<span class="yl-arr" aria-hidden="true"><?php yalla_theme_e_icon( 'arrow-up-right', 16, 'yl-flip' ); ?></span>
		</div>
	</div>
</article>
