<?php
/**
 * Why an exam can't be started: the exam's own message (or the standard one),
 * a countdown to the opening or the next attempt, a sign-in form, a redirect.
 *
 * Variables: $error (WP_Error), $exam_id, $course, $msg_vars (message variables).
 *
 * @package YallaExams
 */

use YallaExams\Core\UI;
use YallaExams\Core\Settings;
use YallaExams\Player\Vars;
use YallaExams\Player\Extras;

defined( 'ABSPATH' ) || exit;

$yalla_code = $error->get_error_code();
$yalla_data = (array) $error->get_error_data();
$yalla_html = trim( (string) ( $yalla_data['html'] ?? '' ) );
$yalla_icon = in_array( $yalla_code, array( 'not_open', 'wait' ), true ) ? 'clock' : ( 'payment_required' === $yalla_code ? 'credit-card' : 'lock' );
// Payments: a paid exam's checkout address (prepay).
$yalla_pay = ! empty( $yalla_data['checkout'] ) ? (string) $yalla_data['checkout'] : '';
?>
<div class="yx-block" data-yx-gate="<?php echo esc_attr( $yalla_code ); ?>"
<?php
if ( ! empty( $yalla_data['redirect'] ) ) {
	echo ' data-yx-redirect="' . esc_url( $yalla_data['redirect'] ) . '" data-yx-delay="' . (int) ( $yalla_data['delay'] ?? 0 ) . '"';
}
?>
>
	<?php UI::e_icon( $yalla_icon, 20 ); ?>
	<div class="yx-block-tx">
	<?php if ( '' !== wp_strip_all_tags( $yalla_html ) ) : ?>
		<div class="yx-gate-msg"><?php echo wp_kses_post( Vars::fill( $yalla_html, (array) $msg_vars ) ); ?></div>
	<?php elseif ( 'not_open' === $yalla_code && ! empty( $yalla_data['at'] ) ) : ?>
		<p>
		<?php
		echo wp_kses(
			/* translators: %s: date and time */
			sprintf( esc_html__( 'This exam opens on %s.', 'yalla-exams' ), Extras::when_html( wp_date( 'Y-m-d H:i', (int) $yalla_data['at'] ) ) ),
			array(
				'time' => array(
					'class'        => true,
					'datetime'     => true,
					'data-yl-when' => true,
				),
			)
		);
		?>
		</p>
	<?php else : ?>
		<p><?php echo esc_html( $error->get_error_message() ); ?></p>
	<?php endif; ?>
	<?php if ( ! empty( $yalla_data['timer'] ) && ! empty( $yalla_data['at'] ) ) : ?>
		<p class="yx-count" data-yx-countdown="<?php echo (int) $yalla_data['at']; ?>" data-type="<?php echo esc_attr( $yalla_data['timer'] ); ?>" role="timer" aria-live="off"><b dir="ltr">--:--</b></p>
	<?php endif; ?>
	<?php if ( ! empty( $yalla_data['redirect'] ) && (int) ( $yalla_data['delay'] ?? 0 ) > 0 ) : ?>
		<p class="yx-mut" data-yx-redirect-note aria-live="polite"></p>
	<?php endif; ?>
	</div>
	<?php
	if ( in_array( $yalla_code, array( 'sign_in', 'users' ), true ) && ! is_user_logged_in() ) :
		if ( ! empty( $yalla_data['login'] ) ) :
			?>
		<div class="yx-login">
			<?php
			wp_login_form(
				array(
					'redirect'       => get_permalink( $exam_id ),
					'label_log_in'   => Extras::button_for( $exam_id, 'Sign in' ),
					'remember'       => true,
					'value_remember' => true,
				)
			);
			?>
		</div>
		<?php else : ?>
			<?php $yalla_login = Settings::enabled( 'custom_login_redirect' ) && Settings::get( 'custom_login_url', '' ) ? add_query_arg( 'redirect_to', rawurlencode( get_permalink( $exam_id ) ), (string) Settings::get( 'custom_login_url', '' ) ) : wp_login_url( get_permalink( $exam_id ) ); ?>
		<a class="yl-lbtn pri" href="<?php echo esc_url( $yalla_login ); ?>"><?php UI::e_icon( 'log-in', 17 ); ?><?php echo esc_html( Extras::button_for( $exam_id, 'Sign in' ) ); ?></a>
		<?php endif; ?>
	<?php elseif ( 'payment_required' === $yalla_code && '' !== $yalla_pay ) : ?>
		<a class="yl-lbtn pri" href="<?php echo esc_url( $yalla_pay ); ?>" data-yx-pay><?php UI::e_icon( 'credit-card', 17 ); ?><?php esc_html_e( 'Buy the exam', 'yalla-exams' ); ?></a>
	<?php elseif ( 'not_enrolled' === $yalla_code && $course ) : ?>
		<a class="yl-lbtn pri" href="<?php echo esc_url( get_permalink( $course ) ); ?>"><?php esc_html_e( 'Go to the course', 'yalla-exams' ); ?></a>
	<?php endif; ?>
</div>
