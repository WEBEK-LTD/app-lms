<?php
/**
 * Exam result page. The sections follow Settings › Result page order; the
 * score, the messages, the buttons and the certificate share the top band
 * while they follow the score.
 *
 * Variables: $exam_id, $uid, $s (settings), $course, $result (attempt), $embed, $cfg.
 *
 * @package YallaExams
 */

use YallaExams\Grading\Exam_Math;
use YallaExams\Player\Extras;
use YallaExams\Player\Player;
use YallaExams\Core\Installer;
use YallaExams\Core\Lms;
use YallaExams\Core\Settings;
use YallaExams\Core\UI;

defined( 'ABSPATH' ) || exit;

/**
 * Whether this result stays hidden until something happens first (Payments:
 * a pay-after exam shows the result once the attempt is paid for).
 *
 * @param bool  $locked Hidden so far.
 * @param array $result The attempt.
 */
if ( apply_filters( 'yalla_exams_result_locked', false, $result ) && ! current_user_can( 'edit_post', $exam_id ) ) {
	UI::template( 'exam/locked', compact( 'exam_id', 's', 'result' ) );
	return;
}

$rv         = Player::result_view( $result );
$name       = Player::taker_name( $result );
$cert       = Player::certificate_of( $result );
$pct        = round( $rv['percent'] );
$site       = get_bloginfo( 'name' );
$mine       = ! $result['user_id'] || (int) $result['user_id'] === $uid;
$name       = '' !== trim( $name ) ? $name : __( 'there', 'yalla-exams' );
$head       = $rv['pending'] ? __( 'Submitted. Some answers are waiting for review.', 'yalla-exams' ) : ( $rv['passed'] ? ( $pct >= 90 ? sprintf( /* translators: %s: name */ __( 'Excellent work, %s.', 'yalla-exams' ), $name ) : sprintf( /* translators: %s: name */ __( 'Well done, %s.', 'yalla-exams' ), $name ) ) : sprintf( /* translators: %s: name */ __( 'Not this time, %s.', 'yalla-exams' ), $name ) );
$passed_txt = trim( (string) Settings::get( 'text_passed', '' ) );
$failed_txt = trim( (string) Settings::get( 'text_failed', '' ) );

// Where to go after the result: a matching condition, a score range, or the exam's redirect.
$go = array();
foreach ( array_merge( $rv['conditions'] ?? array(), $rv['ranges'] ?? array() ) as $yalla_row ) {
	if ( ! empty( $yalla_row['redirect'] ) ) {
		$go = array(
			'url'   => $yalla_row['redirect'],
			'delay' => (int) $yalla_row['delay'],
		);
		break;
	}
}
if ( ! $go && ! empty( $s['exam_redirect_after_submit'] ) && ! empty( $s['exam_submit_redirect_url'] ) ) {
	$go = array(
		'url'   => (string) $s['exam_submit_redirect_url'],
		'delay' => max( 0, (int) $s['exam_submit_redirect_delay'] ),
	);
}
// Only right after finishing, not each time the result is opened again.
$fresh = $mine && strtotime( (string) $result['finished_at'] . ' UTC' ) > time() - 10 * MINUTE_IN_SECONDS && 'in_progress' !== $result['status'];

// Leaderboard: Settings › Exams › Leaderboards. A hidden score hides it too.
$lb_n  = 'hidden' === $rv['show_as'] ? 0 : max( 0, (int) Settings::get( 'users_shown', 10 ) );
$board = array();
$rank  = 0;
if ( $lb_n ) {
	global $wpdb;
	$lb_rows = (array) $wpdb->get_results( $wpdb->prepare( 'SELECT id, user_id, guest, percent, time_spent, anonymous FROM ' . Installer::table( 'attempts' ) . " WHERE exam_id = %d AND status = 'graded' ORDER BY id DESC LIMIT 5000", $exam_id ), ARRAY_A ); // phpcs:ignore WordPress.DB
	foreach ( $lb_rows as &$lb_r ) {
		$lb_g             = json_decode( (string) $lb_r['guest'], true );
		$lb_u             = (int) $lb_r['user_id'] ? get_userdata( (int) $lb_r['user_id'] ) : null;
		$lb_r['email']    = $lb_u ? $lb_u->user_email : (string) ( $lb_g['email'] ?? '' );
		$lb_r['the_name'] = ! empty( $lb_r['anonymous'] ) ? __( 'Anonymous', 'yalla-exams' ) : ( $lb_u ? UI::user_name( $lb_u ) : (string) ( $lb_g['name'] ?? '' ) );
	}
	unset( $lb_r );
	$lb_names = array_column( $lb_rows, 'the_name', 'id' );
	$board    = Exam_Math::leaderboard(
		$lb_rows,
		array(
			'Email'       => 'email',
			'No grouping' => 'none',
		)[ (string) Settings::get( 'group_users_by', 'User' ) ] ?? 'user',
		array(
			'Average' => 'average',
			'First'   => 'first',
		)[ (string) Settings::get( 'score_used', 'Best' ) ] ?? 'best'
	);
	foreach ( $board as $i => $b ) {
		if ( in_array( (int) $result['id'], $b['ids'], true ) ) {
			$rank = $i + 1;
		}
	}
}
$top = $rank && count( $board ) > 3 ? (int) ceil( $rank * 100 / count( $board ) ) : 0;

$blocks = Exam_Math::block_order( Settings::get( 'result_page_order', array() ), array( 'Score and pass/fail', 'Result message', 'Interval message', 'Certificate', 'Answer review', 'Average score', 'Leaderboard', 'Rating form', 'Share buttons', 'Buttons (retake, exit)' ) );
$hero   = array( 'Result message', 'Interval message', 'Buttons (retake, exit)', 'Certificate' );
$in     = array();
$pos    = array_search( 'Score and pass/fail', $blocks, true );
$nb     = count( $blocks );
for ( $yalla_i = false === $pos ? $nb : $pos + 1; $yalla_i < $nb; $yalla_i++ ) {
	if ( ! in_array( $blocks[ $yalla_i ], $hero, true ) ) {
		break;
	}
	$in[] = $blocks[ $yalla_i ];
}
$avg = 'hidden' === $rv['show_as'] || empty( $s['average_statistical_on'] ) ? null : Extras::average_score( $exam_id );

// Answer review: wrong answers first, or only them (Results).
$rows = $rv['rows'];
if ( ! empty( $s['show_only_wrong_answers'] ) ) {
	$rows = array_values(
		array_filter(
			$rows,
			function ( $r ) {
				return empty( $r['info'] ) && $r['scored'] && ! $r['pending'] && ! $r['correct'];
			}
		)
	);
} elseif ( ! empty( $s['show_wrong_answers_first'] ) ) {
	usort(
		$rows,
		function ( $a, $b ) {
			$wa = empty( $a['info'] ) && $a['scored'] && ! $a['pending'] && ! $a['correct'] ? 0 : 1;
			$wb = empty( $b['info'] ) && $b['scored'] && ! $b['pending'] && ! $b['correct'] ? 0 : 1;
			return $wa - $wb; // usort keeps equal rows in order (PHP 8).
		}
	);
}
// Results › Show or hide the answers by the pass score: shown only to those who passed.
$review_ok = $rv['review'] && ( empty( $s['show_results_based_pass_score'] ) || $rv['passed'] );
$points_as = (string) ( $s['results_page_points_for_each_question_on'] ?? 'hide' );

$draw = array();

$draw['Result message'] = function () use ( $rv, $s ) {
	if ( $rv['pending'] ) {
		$msg = trim( (string) $s['exam_manual_grading_pending_message'] );
		echo '<div class="yx-res-msg" data-yx-block="message">' . ( '' !== wp_strip_all_tags( $msg ) ? wp_kses_post( wpautop( $msg ) ) : '<p>' . esc_html__( 'Your instructor will grade the answers. You’ll get an email when your final result is ready.', 'yalla-exams' ) . '</p>' ) . '</div>';
		return;
	}
	if ( $rv['base_msg'] ) {
		echo '<div class="yx-res-msg" data-yx-block="message">' . wp_kses_post( wpautop( make_clickable( $rv['base_msg'] ) ) ) . '</div>';
	} elseif ( ! $rv['passed'] && 'expired' !== $rv['status'] && ! $rv['range_msg'] && empty( $rv['conditions'] ) ) {
		/* translators: %s: pass mark, like 70% */
		echo '<p class="yx-res-msg" data-yx-block="message">' . esc_html( sprintf( __( 'You need %s to pass. Review your answers and try again.', 'yalla-exams' ), $rv['pass_label'] ) ) . '</p>';
	}
	if ( $rv['final_msg'] ) {
		echo '<div class="yx-res-msg">' . wp_kses_post( wpautop( $rv['final_msg'] ) ) . '</div>';
	}
	foreach ( $rv['conditions'] as $c ) {
		echo '<div class="yx-res-msg yx-cond">' . wp_kses_post( wpautop( $c['message'] ) );
		if ( $c['file'] ) {
			echo '<a class="yl-lbtn" href="' . esc_url( $c['file'] ) . '" download>' . UI::icon( 'download', 16 ) . esc_html__( 'Download', 'yalla-exams' ) . '</a>'; // phpcs:ignore WordPress.Security.EscapeOutput
		}
		echo '</div>';
	}
	if ( '' !== $rv['coupon'] ) {
		echo '<div class="yx-coupon"><span>' . esc_html__( 'Your coupon', 'yalla-exams' ) . '</span><b dir="ltr" data-yx-copy-src>' . esc_html( $rv['coupon'] ) . '</b><button type="button" class="yl-lbtn" data-yx-copy>' . UI::icon( 'copy', 16 ) . esc_html__( 'Copy', 'yalla-exams' ) . '</button></div>'; // phpcs:ignore WordPress.Security.EscapeOutput
	}
};

$draw['Interval message'] = function () use ( $rv ) {
	foreach ( $rv['ranges'] as $r ) {
		echo '<div class="yx-res-msg yx-range" data-yx-block="interval">';
		if ( $r['image'] ) {
			echo '<img class="yx-range-img" src="' . esc_url( $r['image'] ) . '" alt="" loading="lazy">';
		}
		echo '<div>' . wp_kses_post( wpautop( make_clickable( $r['message'] ) ) );
		if ( $r['file'] ) {
			echo '<a class="yl-lbtn" href="' . esc_url( $r['file'] ) . '" download>' . UI::icon( 'download', 16 ) . esc_html__( 'Download', 'yalla-exams' ) . '</a>'; // phpcs:ignore WordPress.Security.EscapeOutput
		}
		echo '</div></div>';
	}
	if ( $rv['equal_msg'] ) {
		echo '<div class="yx-res-msg">' . wp_kses_post( wpautop( $rv['equal_msg'] ) ) . '</div>';
	}
	foreach ( $rv['kw_msgs'] as $k ) {
		echo '<div class="yx-res-msg yx-kwmsg"><b>' . esc_html( $k['keyword'] ) . '</b>' . wp_kses_post( wpautop( $k['message'] ) ) . '</div>';
	}
	if ( $rv['keywords'] ) {
		echo '<div class="yx-kw"><span>' . esc_html__( 'Your result', 'yalla-exams' ) . '</span><b>' . esc_html( $rv['keyword'] ) . '</b>';
		foreach ( $rv['keywords'] as $k => $n ) {
			echo '<i>' . esc_html( $k . ' ×' . ( $n + 0 ) ) . '</i>';
		}
		echo '</div>';
	}
};

$draw['Buttons (retake, exit)'] = function () use ( $rv, $exam_id, $course, $uid, $embed, $s, $result, $review_ok ) {
	echo '<div class="yx-res-act" data-yx-block="buttons">';
	if ( $review_ok && $rv['rows'] ) {
		echo '<a class="yl-lbtn pri lg" href="#review">' . UI::icon( 'eye', 17 ) . esc_html( Extras::button( 'Review' ) ) . '</a>'; // phpcs:ignore WordPress.Security.EscapeOutput
	}
	$base = $embed ? add_query_arg( 'yl_embed', '1', get_permalink( $exam_id ) ) : get_permalink( $exam_id );
	if ( $rv['training'] && ! $rv['pending'] ) {
		$href = add_query_arg( 'yx_training', '1', $base );
		$text = 0 === $rv['training_left'] ? __( 'Start the training again', 'yalla-exams' ) : __( 'Continue the training', 'yalla-exams' );
		echo '<a class="yl-lbtn lg" href="' . esc_url( $href ) . '" data-yx-training="' . esc_attr( wp_json_encode( array_values( (array) ( YallaExams\Models\Attempt::extra( $result )['training_left'] ?? array() ) ) ) ) . '" data-exam="' . (int) $exam_id . '">' . UI::icon( 'restart', 17 ) . esc_html( $text ) . '</a>'; // phpcs:ignore WordPress.Security.EscapeOutput
	} elseif ( $rv['retake'] && ! $rv['pending'] ) {
		/* translators: 1: button text 2: attempts left */
		echo '<a class="yl-lbtn lg" href="' . esc_url( $base ) . '">' . UI::icon( 'rotate-ccw', 17 ) . esc_html( null !== $rv['left'] && empty( $s['exam_hide_limit_attempts_notice'] ) ? sprintf( __( '%1$s (%2$d left)', 'yalla-exams' ), Extras::button_for( $exam_id, 'Restart' ), $rv['left'] ) : Extras::button_for( $exam_id, 'Restart' ) ) . '</a>'; // phpcs:ignore WordPress.Security.EscapeOutput
	}
	if ( ! empty( $s['result_page_pdf_download_on'] ) && ! $rv['pending'] ) {
		echo '<a class="yl-lbtn lg" href="' . esc_url( add_query_arg( 'print', '1', Player::result_url( $result ) ) ) . '" target="_blank" rel="noopener">' . UI::icon( 'pdf', 17 ) . esc_html__( 'Download PDF', 'yalla-exams' ) . '</a>'; // phpcs:ignore WordPress.Security.EscapeOutput
	}
	if ( $course ) {
		echo '<a class="yl-lbtn lg" href="' . esc_url( $uid ? Lms::resume_url( $uid, $course ) : get_permalink( $course ) ) . '"' . ( $embed ? ' target="_top"' : '' ) . '>' . esc_html( Extras::button( 'Continue course' ) ) . ' ' . UI::icon( 'arrow-right', 17, 'yl-dir' ) . '</a>'; // phpcs:ignore WordPress.Security.EscapeOutput
	}
	if ( ! empty( $s['exit_button_on'] ) ) {
		$exit = ! empty( $s['exam_exit_redirect_url'] ) ? (string) $s['exam_exit_redirect_url'] : home_url( '/' );
		echo '<a class="yl-lbtn ghost lg" href="' . esc_url( $exit ) . '" target="_top">' . UI::icon( 'log-out', 17 ) . esc_html( Extras::button_for( $exam_id, 'Exit' ) ) . '</a>'; // phpcs:ignore WordPress.Security.EscapeOutput
	}
	echo '</div>';
};

$draw['Certificate'] = function () use ( $cert ) {
	if ( ! $cert ) {
		return;
	}
	$own = Lms::certificate_is_exam( $cert );
	echo '<aside class="yx-cert" data-yx-block="certificate"><div class="yx-cert-hd"><b>' . esc_html__( 'Certificate earned', 'yalla-exams' ) . '</b>' . UI::icon( 'award', 20 ) . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput
	echo '<a class="yx-cert-card" href="' . esc_url( Lms::certificate_url( $cert['code'] ) ) . '" target="_top"><span>' . ( $own ? esc_html__( 'Certificate of achievement', 'yalla-exams' ) : esc_html__( 'Certificate of completion', 'yalla-exams' ) ) . '</span><b>' . esc_html( $cert['name'] ) . '</b><small>' . esc_html( get_the_title( (int) $cert['course_id'] ) ) . '</small><em>' . esc_html( sprintf( /* translators: %s: certificate code */ __( 'ID %s', 'yalla-exams' ), $cert['code'] ) . ' · ' . wp_date( get_option( 'date_format' ), strtotime( $cert['issued_at'] . ' UTC' ) ) ) . '</em></a>';
	echo '<a class="yl-lbtn pri" href="' . esc_url( Lms::certificate_url( $cert['code'] ) ) . '" target="_top">' . UI::icon( 'download', 16 ) . esc_html__( 'View and download', 'yalla-exams' ) . '</a></aside>'; // phpcs:ignore WordPress.Security.EscapeOutput
};
?>
<main class="yx-res" id="yx-main"
<?php
if ( $go && $fresh ) {
	echo ' data-yx-redirect="' . esc_url( $go['url'] ) . '" data-yx-delay="' . (int) $go['delay'] . '"';
}
?>
>
	<?php if ( $go && $fresh ) : ?>
	<p class="yx-redirect" role="status" aria-live="polite" data-yx-redirect-note data-before="<?php echo esc_attr( (string) $s['message_before_redirect_timer'] ); ?>"></p>
	<?php endif; ?>
	<?php
	foreach ( $blocks as $yalla_block ) :
		if ( in_array( $yalla_block, $in, true ) ) {
			continue; // Drawn in the top band.
		}
		switch ( $yalla_block ) :
			case 'Score and pass/fail':
				$yalla_cert_in = in_array( 'Certificate', $in, true ) && $cert;
				$yalla_state   = $rv['passed'] ? 'pass' : ( $rv['pending'] ? 'wait' : 'fail' );
				?>
	<section class="yx-res-hero <?php echo esc_attr( $yalla_state ); ?><?php echo $yalla_cert_in ? '' : ' solo'; ?>" data-yx-block="score" aria-labelledby="yx-res-h">
	<div class="yx-res-main">
	<span class="yx-tag <?php echo $rv['pending'] ? 'w' : ( $rv['passed'] ? 'ok' : 'b' ); ?>"><?php UI::e_icon( $rv['pending'] ? 'clock' : ( $rv['passed'] ? 'circle-check' : 'x' ), 15 ); ?><?php echo $rv['pending'] ? esc_html__( 'Awaiting review', 'yalla-exams' ) : ( $rv['passed'] ? esc_html( '' !== $passed_txt ? $passed_txt : __( 'Passed', 'yalla-exams' ) ) . ( $top && $top <= 30 ? ' · ' . sprintf( /* translators: %d: percent */ esc_html__( 'top %d%%', 'yalla-exams' ), (int) $top ) : '' ) : esc_html( '' !== $failed_txt ? $failed_txt : __( 'Not passed', 'yalla-exams' ) ) ); ?></span>
				<?php if ( 'hidden' !== $rv['show_as'] && ! $rv['pending'] ) : ?>
	<div class="yx-big">
					<?php if ( 'points' === $rv['show_as'] ) : ?>
						<?php echo esc_html( ( $rv['score'] + 0 ) ); ?><small>/<?php echo esc_html( $rv['max'] + 0 ); ?></small>
					<?php else : ?>
						<?php echo esc_html( $pct ); ?><small>%</small>
						<?php if ( 'both' === $rv['show_as'] ) : ?>
			<em class="yx-big-pts"><?php echo esc_html( sprintf( /* translators: 1: score 2: max */ __( '%1$s of %2$s points', 'yalla-exams' ), $rv['score'] + 0, $rv['max'] + 0 ) ); ?></em>
						<?php endif; ?>
					<?php endif; ?></div>
					<?php if ( ! empty( $s['progress_bar_on'] ) ) : ?>
	<div class="yx-scorebar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="<?php echo (int) $pct; ?>" aria-label="<?php esc_attr_e( 'Score', 'yalla-exams' ); ?>"><i style="inline-size:<?php echo (int) max( 0, min( 100, $pct ) ); ?>%"></i><b class="yx-scorebar-pass" style="inset-inline-start:<?php echo (int) $rv['pass']; ?>%"></b></div>
					<?php endif; ?>
				<?php endif; ?>
	<h1 id="yx-res-h"><?php echo esc_html( $head ); ?></h1>
				<?php
				foreach ( array( 'Result message', 'Interval message' ) as $yalla_b ) {
					if ( in_array( $yalla_b, $in, true ) ) {
						$draw[ $yalla_b ]();
					}
				}
				if ( $rv['discarded'] ) {
					echo '<p class="yx-res-note">' . esc_html__( 'This unfinished attempt was discarded. It still counts as one of your attempts.', 'yalla-exams' ) . '</p>';
				} elseif ( 'expired' === $rv['status'] ) {
					echo '<p class="yx-res-note">' . esc_html__( 'Time ran out before you submitted, so this attempt has no score.', 'yalla-exams' ) . '</p>';
				} elseif ( 'timeout' === $rv['reason'] ) {
					$yalla_after = trim( (string) $s['exam_after_timer_text'] );
					echo '' !== wp_strip_all_tags( $yalla_after ) ? '<div class="yx-res-note">' . wp_kses_post( YallaExams\Player\Vars::fill( $yalla_after, $rv['vars'] ?? array() ) ) . '</div>' : '<p class="yx-res-note">' . esc_html__( 'Time ran out, so your answers were submitted automatically.', 'yalla-exams' ) . '</p>';
				} elseif ( 'violations' === $rv['reason'] ) {
					echo '<p class="yx-res-note">' . esc_html__( 'The exam was submitted automatically after leaving the exam window too many times.', 'yalla-exams' ) . '</p>';
				}
				if ( '' !== $rv['code'] ) :
					?>
		<p class="yx-res-code"><?php esc_html_e( 'Result code', 'yalla-exams' ); ?> <b dir="ltr" data-yx-code><?php echo esc_html( $rv['code'] ); ?></b> <span><?php esc_html_e( 'Quote it if you contact us about this result.', 'yalla-exams' ); ?></span></p>
					<?php
				endif;
				if ( in_array( 'Buttons (retake, exit)', $in, true ) ) {
					$draw['Buttons (retake, exit)']();
				}
				?>
	</div>
				<?php
				if ( $yalla_cert_in ) {
					$draw['Certificate']();
				}
				?>
	</section>

	<section class="yx-stats" aria-label="<?php esc_attr_e( 'Summary', 'yalla-exams' ); ?>">
				<?php if ( 'hidden' !== $rv['show_as'] ) : ?>
	<div><span><?php esc_html_e( 'Marks', 'yalla-exams' ); ?></span><b dir="ltr"><?php echo $rv['pending'] ? '—' : esc_html( ( $rv['score'] + 0 ) . ' / ' . ( $rv['max'] + 0 ) ); ?></b></div>
	<?php endif; ?>
	<div><span><?php esc_html_e( 'Correct', 'yalla-exams' ); ?></span><b class="ok"><?php echo (int) $rv['stats']['correct']; ?></b></div>
				<?php if ( $rv['stats']['partial'] ) : ?>
	<div><span><?php esc_html_e( 'Partly correct', 'yalla-exams' ); ?></span><b><?php echo (int) $rv['stats']['partial']; ?></b></div>
	<?php endif; ?>
	<div><span><?php esc_html_e( 'Incorrect', 'yalla-exams' ); ?></span><b class="bad"><?php echo (int) $rv['stats']['wrong']; ?></b></div>
	<div><span><?php echo $rv['stats']['pending'] ? esc_html__( 'In review', 'yalla-exams' ) : esc_html__( 'Skipped', 'yalla-exams' ); ?></span><b><?php echo (int) ( $rv['stats']['pending'] ? $rv['stats']['pending'] : $rv['stats']['skipped'] ); ?></b></div>
	<div><span><?php esc_html_e( 'Time taken', 'yalla-exams' ); ?></span><b dir="ltr"><?php echo esc_html( sprintf( '%d:%02d', intdiv( $rv['time'], 60 ), $rv['time'] % 60 ) ); ?></b></div>
	</section>
				<?php
				break;
			case 'Result message':
			case 'Interval message':
			case 'Buttons (retake, exit)':
			case 'Certificate':
				ob_start();
				$draw[ $yalla_block ]();
				$yalla_html = ob_get_clean();
				if ( '' !== trim( $yalla_html ) ) {
					echo '<section class="yx-blk">' . $yalla_html . '</section>'; // phpcs:ignore WordPress.Security.EscapeOutput -- escaped in the block functions.
				}
				break;
			case 'Answer review':
				$yalla_cats = ! $rv['pending'] && count( $rv['categories'] ) > 1 ? $rv['categories'] : array();
				$yalla_tog  = ! empty( $s['results_toggle_on'] ) && $review_ok;
				$yalla_hide = $yalla_tog && ! empty( $s['default_hide_results_toggle_on'] );
				?>
	<div class="yx-blk yx-res-grid<?php echo $yalla_cats ? '' : ' solo'; ?>">
	<section class="yx-panel" id="review" data-yx-block="review" aria-labelledby="yx-rev-h">
	<div class="yx-panel-hd"><h2 id="yx-rev-h"><?php esc_html_e( 'Answer review', 'yalla-exams' ); ?></h2>
				<?php if ( $yalla_tog ) : ?>
		<button type="button" class="yx-switch" role="switch" aria-checked="<?php echo $yalla_hide ? 'false' : 'true'; ?>" aria-controls="yx-rev-list" data-yx-toggle><span><?php esc_html_e( 'Show answers', 'yalla-exams' ); ?></span><i></i></button>
	<?php endif; ?>
	</div>
				<?php if ( ! $review_ok ) : ?>
	<p class="yx-mut"><?php echo $rv['pending'] ? esc_html__( 'Your answers can be reviewed once grading is finished.', 'yalla-exams' ) : esc_html__( 'Answers for this exam aren’t shown.', 'yalla-exams' ); ?></p>
				<?php elseif ( ! $rows ) : ?>
	<p class="yx-mut"><?php echo esc_html( YallaExams\Player\Config::text( 'text_no_results', __( 'Nothing to show here.', 'yalla-exams' ) ) ); ?></p>
				<?php else : ?>
	<div id="yx-rev-list"<?php echo $yalla_hide ? ' hidden' : ''; ?>>
					<?php
					foreach ( $rows as $row ) :
						if ( ! empty( $row['info'] ) ) :
							?>
		<article class="yx-rev yx-rev-info"><div class="yx-rev-hd"><span class="yx-tag"><?php UI::e_icon( 'info', 14 ); ?><?php esc_html_e( 'Information', 'yalla-exams' ); ?></span></div><p><?php echo esc_html( $row['title'] ); ?></p></article>
							<?php
							continue;
						endif;
						$part = $row['scored'] && ! $row['pending'] && ! $row['correct'] && $row['score'] > 0;
						$st   = $row['pending'] || $part ? 'w' : ( ! $row['scored'] ? '' : ( $row['correct'] ? 'ok' : 'b' ) );
						$pts  = '';
						if ( $row['scored'] && ! $row['pending'] ) {
							/* translators: 1: score 2: max */
							$pts = 'point_max_point' === $points_as ? sprintf( __( '%1$s of %2$s', 'yalla-exams' ), $row['score'] + 0, $row['max'] + 0 ) : ( 'only_point' === $points_as ? sprintf( /* translators: %s: points */ _n( '%s point', '%s points', (int) ceil( abs( $row['score'] ) ), 'yalla-exams' ), $row['score'] + 0 ) : '' );
						}
						?>
		<article class="yx-rev">
		<div class="yx-rev-hd"><span class="yx-tag <?php echo esc_attr( $st ); ?>"><?php echo $row['pending'] ? esc_html__( 'Awaiting review', 'yalla-exams' ) : ( ! $row['scored'] ? esc_html__( 'Survey', 'yalla-exams' ) : ( $row['correct'] ? esc_html__( 'Correct', 'yalla-exams' ) : ( $part ? esc_html__( 'Partly correct', 'yalla-exams' ) : ( '' === $row['answer'] ? esc_html__( 'Skipped', 'yalla-exams' ) : esc_html__( 'Incorrect', 'yalla-exams' ) ) ) ) ); ?></span>
		<span class="yx-mut"><?php echo esc_html( sprintf( /* translators: %d: number */ __( 'Question %d', 'yalla-exams' ), $row['num'] ) . ' · ' . $row['type'] . ( '' !== $pts ? ' · ' . $pts : '' ) ); ?></span></div>
		<h3><?php echo esc_html( $row['title'] ); ?></h3>
						<?php if ( '' !== $row['answer'] ) : ?>
			<div class="yx-ans <?php echo $row['pending'] || ! $row['scored'] ? '' : ( $row['correct'] ? 'ok' : 'b' ); ?>"><?php UI::e_icon( $row['correct'] || ! $row['scored'] ? 'check' : ( $row['pending'] ? 'clock' : 'x' ), 16 ); ?><span><?php echo esc_html( $row['answer'] ); ?></span><em><?php echo esc_html( YallaExams\Player\Config::text( 'text_user_answer', __( 'Your answer', 'yalla-exams' ) ) ); ?></em></div>
						<?php else : ?>
			<div class="yx-ans"><?php UI::e_icon( 'x', 16 ); ?><span><?php echo esc_html( YallaExams\Player\Config::text( 'text_not_answered', __( 'Not answered', 'yalla-exams' ) ) ); ?></span></div>
						<?php endif; ?>
						<?php if ( ! $row['correct'] && ! $row['pending'] && $row['scored'] && '' !== $row['correct_txt'] ) : ?>
			<div class="yx-ans ok"><?php UI::e_icon( 'check', 16 ); ?><span><?php echo esc_html( $row['correct_txt'] ); ?></span><em><?php echo esc_html( rtrim( YallaExams\Player\Config::text( 'text_correct_answer', __( 'Correct answer', 'yalla-exams' ) ), ':' ) ); ?></em></div>
						<?php endif; ?>
						<?php if ( ! empty( $row['right_msg'] ) && ! $row['pending'] ) : ?>
			<div class="yx-expl"><?php UI::e_icon( $row['correct'] ? 'circle-check' : 'info', 16 ); ?><span><?php echo wp_kses_post( $row['right_msg'] ); ?></span></div>
						<?php endif; ?>
						<?php if ( $row['feedback'] ) : ?>
			<div class="yx-expl"><?php UI::e_icon( 'messages-square', 16 ); ?><span><?php echo esc_html( $row['feedback'] ); ?></span></div>
						<?php endif; ?>
						<?php if ( $row['explanation'] ) : ?>
			<div class="yx-expl"><?php UI::e_icon( 'info', 16 ); ?><span><?php echo wp_kses_post( $row['explanation'] ); ?></span></div>
						<?php endif; ?>
						<?php if ( $row['pending'] ) : ?>
			<p class="yx-mut"><?php esc_html_e( 'Your instructor will grade this answer. You’ll get an email when it’s done.', 'yalla-exams' ); ?></p>
						<?php endif; ?>
		</article>
					<?php endforeach; ?>
	</div>
				<?php endif; ?>
	</section>
				<?php if ( $yalla_cats ) : ?>
	<section class="yx-panel yx-cats" aria-labelledby="yx-cats-h">
	<h2 id="yx-cats-h"><?php esc_html_e( 'Results by category', 'yalla-exams' ); ?></h2>
					<?php foreach ( $yalla_cats as $yalla_c ) : ?>
		<div class="yx-cat"><span><?php echo esc_html( $yalla_c['name'] ); ?></span><b><?php echo esc_html( $yalla_c['percent'] . '%' ); ?></b><i style="--w:<?php echo (int) $yalla_c['percent']; ?>%"></i></div>
					<?php endforeach; ?>
	</section>
				<?php endif; ?>
	</div>
				<?php
				break;
			case 'Average score':
				if ( null !== $avg && ! $rv['pending'] ) :
					?>
	<section class="yx-blk yx-panel yx-avg" data-yx-block="average">
	<h2><?php esc_html_e( 'Average score', 'yalla-exams' ); ?></h2>
	<div class="yx-avg-row"><div><span><?php esc_html_e( 'Everyone', 'yalla-exams' ); ?></span><b><?php echo esc_html( round( $avg ) . '%' ); ?></b><i style="--w:<?php echo (int) round( $avg ); ?>%"></i></div>
	<div><span><?php esc_html_e( 'You', 'yalla-exams' ); ?></span><b><?php echo esc_html( $pct . '%' ); ?></b><i class="me" style="--w:<?php echo (int) $pct; ?>%"></i></div></div>
	</section>
					<?php
				endif;
				break;
			case 'Leaderboard':
				if ( $board ) :
					?>
	<aside class="yx-blk yx-panel yx-board" data-yx-block="leaderboard">
	<h2><?php esc_html_e( 'Leaderboard', 'yalla-exams' ); ?></h2>
					<?php
					$shown = array_slice( $board, 0, $lb_n, true );
					if ( $rank > $lb_n ) {
						$shown[ $rank - 1 ] = $board[ $rank - 1 ];
					}
					foreach ( $shown as $i => $b ) :
						$me   = in_array( (int) $result['id'], $b['ids'], true );
						$nm   = (string) ( $lb_names[ $b['ids'][0] ] ?? '' );
						$nm   = '' !== trim( $nm ) ? $nm : __( 'Guest', 'yalla-exams' );
						$w    = preg_split( '/\s+/u', trim( $nm ) );
						$disp = $me ? __( 'You', 'yalla-exams' ) : $w[0] . ( isset( $w[1] ) ? ' ' . mb_substr( $w[1], 0, 1 ) . '.' : '' );
						?>
	<div class="yx-lb<?php echo $me ? ' me' : ''; ?>"><span class="n"><?php echo (int) $i + 1; ?></span><span class="av"><?php echo esc_html( mb_strtoupper( mb_substr( $w[0], 0, 1 ) . ( isset( $w[1] ) ? mb_substr( $w[1], 0, 1 ) : '' ) ) ); ?></span><b><?php echo esc_html( $disp ); ?></b><em><?php echo esc_html( round( $b['percent'] ) . '%' ); ?></em></div>
					<?php endforeach; ?>
	</aside>
					<?php
				endif;
				break;
			case 'Rating form':
				if ( $rv['rating_on'] && $mine ) {
					UI::template(
						'exam/rating',
						array(
							'exam_id' => $exam_id,
							's'       => $s,
							'result'  => $result,
							'rated'   => $rv['rating'],
						)
					);
				}
				break;
			case 'Share buttons':
				if ( ! empty( $s['social_buttons_on'] ) && ! $rv['pending'] && 'hidden' !== $rv['show_as'] && 'expired' !== $rv['status'] ) :
					/* translators: 1: percent 2: exam 3: site */
					$yalla_share = sprintf( __( 'I scored %1$s%% in “%2$s” on %3$s.', 'yalla-exams' ), $pct, get_the_title( $exam_id ), $site );
					$yalla_link  = get_permalink( $exam_id );
					$yalla_head  = trim( (string) $s['exam_social_buttons_heading'] );
					?>
	<section class="yx-blk yx-panel yx-share" data-yx-block="share">
					<?php echo '' !== wp_strip_all_tags( $yalla_head ) ? '<div class="yx-share-h">' . wp_kses_post( $yalla_head ) . '</div>' : '<h2>' . esc_html__( 'Share your result', 'yalla-exams' ) . '</h2>'; ?>
	<div class="yx-share-row">
					<?php if ( ! empty( $s['linkedin_share_button_on'] ) ) : ?>
	<a class="yl-lbtn" href="<?php echo esc_url( 'https://www.linkedin.com/sharing/share-offsite/?url=' . rawurlencode( $yalla_link ) ); ?>" target="_blank" rel="noopener"><?php UI::e_icon( 'external-link', 16 ); ?><?php esc_html_e( 'LinkedIn', 'yalla-exams' ); ?></a>
					<?php endif; ?>
					<?php if ( ! empty( $s['facebook_share_button_on'] ) ) : ?>
	<a class="yl-lbtn" href="<?php echo esc_url( 'https://www.facebook.com/sharer/sharer.php?u=' . rawurlencode( $yalla_link ) . '&quote=' . rawurlencode( $yalla_share ) ); ?>" target="_blank" rel="noopener"><?php UI::e_icon( 'external-link', 16 ); ?><?php esc_html_e( 'Facebook', 'yalla-exams' ); ?></a>
					<?php endif; ?>
					<?php if ( ! empty( $s['twitter_share_button_on'] ) ) : ?>
	<a class="yl-lbtn" href="<?php echo esc_url( 'https://x.com/intent/post?text=' . rawurlencode( $yalla_share ) . '&url=' . rawurlencode( $yalla_link ) ); ?>" target="_blank" rel="noopener"><?php UI::e_icon( 'external-link', 16 ); ?><?php esc_html_e( 'X', 'yalla-exams' ); ?></a>
					<?php endif; ?>
					<?php if ( ! empty( $s['vkontakte_share_button_on'] ) ) : ?>
	<a class="yl-lbtn" href="<?php echo esc_url( 'https://vk.com/share.php?url=' . rawurlencode( $yalla_link ) . '&title=' . rawurlencode( $yalla_share ) ); ?>" target="_blank" rel="noopener"><?php UI::e_icon( 'external-link', 16 ); ?><?php esc_html_e( 'VK', 'yalla-exams' ); ?></a>
					<?php endif; ?>
	<a class="yl-lbtn" href="<?php echo esc_url( 'https://wa.me/?text=' . rawurlencode( $yalla_share . ' ' . $yalla_link ) ); ?>" target="_blank" rel="noopener"><?php UI::e_icon( 'message-circle', 16 ); ?><?php esc_html_e( 'WhatsApp', 'yalla-exams' ); ?></a>
	<button class="yl-lbtn" type="button" data-yx-share data-text="<?php echo esc_attr( $yalla_share ); ?>" data-url="<?php echo esc_attr( $yalla_link ); ?>"><?php UI::e_icon( 'share', 16 ); ?><?php esc_html_e( 'Share or copy link', 'yalla-exams' ); ?></button>
	</div>
	<p class="yx-mut yx-share-note" role="status" hidden></p>
	</section>
					<?php
				endif;
				// Results › Social media links.
				if ( ! empty( $s['social_links_on'] ) ) :
					$yalla_links = array();
					$yalla_raw   = is_string( $s['exam_social_links'] ) ? json_decode( $s['exam_social_links'], true ) : $s['exam_social_links'];
					foreach ( (array) $yalla_raw as $yalla_k => $yalla_v ) {
						$yalla_u = is_array( $yalla_v ) ? (string) ( $yalla_v['url'] ?? ( $yalla_v['link'] ?? '' ) ) : (string) $yalla_v;
						$yalla_n = is_array( $yalla_v ) ? (string) ( $yalla_v['name'] ?? ( $yalla_v['network'] ?? $yalla_k ) ) : (string) $yalla_k;
						$yalla_n = preg_replace( '/_link$/', '', $yalla_n );
						// Builder: { network: url } (linkedin, facebook, twitter, vkontakte, youtube, instagram, telegram, behance).
						$yalla_names = array(
							'linkedin'  => 'LinkedIn',
							'facebook'  => 'Facebook',
							'twitter'   => 'X',
							'x'         => 'X',
							'vkontakte' => 'VK',
							'vk'        => 'VK',
							'youtube'   => 'YouTube',
							'instagram' => 'Instagram',
							'telegram'  => 'Telegram',
							'behance'   => 'Behance',
						);
						if ( preg_match( '#^https?://#i', $yalla_u ) ) {
							$yalla_key     = strtolower( $yalla_n );
							$yalla_links[] = array( $yalla_names[ $yalla_key ] ?? ucfirst( sanitize_text_field( $yalla_n ) ), $yalla_u );
						}
					}
					if ( $yalla_links ) :
						$yalla_lh = trim( (string) $s['exam_social_links_heading'] );
						?>
	<section class="yx-blk yx-panel yx-share" data-yx-block="links">
						<?php echo '' !== wp_strip_all_tags( $yalla_lh ) ? '<div class="yx-share-h">' . wp_kses_post( $yalla_lh ) . '</div>' : '<h2>' . esc_html__( 'Follow us', 'yalla-exams' ) . '</h2>'; ?>
	<div class="yx-share-row">
						<?php foreach ( $yalla_links as $yalla_l ) : ?>
		<a class="yl-lbtn" href="<?php echo esc_url( $yalla_l[1] ); ?>" target="_blank" rel="noopener"><?php UI::e_icon( 'external-link', 16 ); ?><?php echo esc_html( $yalla_l[0] ); ?></a>
						<?php endforeach; ?>
	</div>
	</section>
						<?php
					endif;
				endif;
				break;
		endswitch;
	endforeach;
	?>
</main>
