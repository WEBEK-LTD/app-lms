<?php
/**
 * One result as a PDF, made on this site: the score card, results by
 * category and each answer. Used by the staff download, the student's
 * email attachment and Export.
 *
 * Package WP4 (results) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Results;

use YallaExams\Certificates\Pdf;
use YallaExams\Certificates\Text;
use YallaExams\Mail\Email;
use YallaExams\Models\Exam;
use YallaExams\Player\Player;

defined( 'ABSPATH' ) || exit;

final class Result_Pdf {

	const INK  = '#0B0B0C';
	const INK2 = '#3F3F46';
	const MUT  = '#71717A';
	const LINE = '#E4E4E7';
	const SOFT = '#F4F4F5';
	const OK   = '#15803D';
	const BAD  = '#B91C1C';
	const WARN = '#B45309';

	/** File name of a result's PDF. */
	public static function file_name( array $a ) {
		$name = sanitize_title( get_the_title( (int) $a['exam_id'] ) );
		return ( '' !== $name ? $name : 'exam' ) . '-result-' . ( ! empty( $a['code'] ) ? strtolower( (string) $a['code'] ) : (int) $a['id'] ) . '.pdf';
	}

	/**
	 * The PDF.
	 *
	 * @param array $a Attempt.
	 * @param array $o staff (bool: names and contact details), answers (bool, default true).
	 * @return string PDF bytes ('' when this server can't make one).
	 */
	public static function render( array $a, array $o = array() ) {
		if ( ! Pdf::available() ) {
			return '';
		}
		$o    += array(
			'staff'   => false,
			'answers' => true,
		);
		$view  = Player::result_view( $a );
		$s     = Exam::settings( $a['exam_id'] );
		$exam  = wp_specialchars_decode( get_the_title( (int) $a['exam_id'] ), ENT_QUOTES );
		$p     = Results::person( $a );
		$rtl   = is_rtl() || Text::rtl( $exam );
		$brand = Email::brand();
		$pdf   = new Pdf();
		$pdf->set_title( $exam );
		$m  = 42;
		$cw = $pdf->w - 2 * $m;
		// x of a box of width $w that starts $x from the start side.
		$at_x  = function ( $x, $w = 0 ) use ( $rtl, $pdf, $m ) {
			return $rtl ? $pdf->w - $m - $x - $w : $m + $x;
		};
		$start = $rtl ? 'r' : 'l';
		$end   = $rtl ? 'l' : 'r';
		$sx    = $rtl ? $pdf->w - $m : $m;
		$ex    = $rtl ? $m : $pdf->w - $m;

		$pdf->add_page();
		$pdf->rect( 0, 0, $pdf->w, 5, $brand );
		$y = 36;
		$pdf->font( 'regular', 9 )->text( $sx, $y, wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES ), self::MUT, $start );
		$pdf->text( $ex, $y, wp_date( get_option( 'date_format' ), strtotime( ( $a['finished_at'] ? $a['finished_at'] : $a['started_at'] ) . ' UTC' ) ), self::MUT, $end );
		$y += 18;
		$pdf->font( 'bold', 20 );
		$y += $pdf->para( $m, $y, $cw, $exam, self::INK, $start, 1.3, $rtl ) + 4;
		$pdf->font( 'regular', 11 );
		$who = $p['name'] . ( $o['staff'] && '' !== $p['email'] ? '  ·  ' . $p['email'] : '' );
		$pdf->text( $sx, $y, $who, self::INK2, $start, $rtl );
		$y += 30;

		// Score card.
		$ch = 116;
		$pdf->rect( $m, $y, $cw, $ch, '', self::LINE, 12, 0.8 );
		$cx      = $rtl ? $pdf->w - $m - 64 : $m + 64;
		$pending = 'pending' === $a['status'];
		$pct     = max( 0, min( 100, (float) $a['percent'] ) );
		$pdf->arc( $cx, $y + $ch / 2, 36, 0, 359.9, self::SOFT, 8 );
		if ( ! $pending && $pct > 0 ) {
			$pdf->arc( $cx, $y + $ch / 2, 36, 0, max( 1, $pct * 3.6 ), (int) $a['passed'] ? $brand : self::BAD, 8 );
		}
		$pdf->font( 'bold', 17 )->text( $cx, $y + $ch / 2 - 11, $pending ? '—' : ( $pct + 0 ) . '%', self::INK, 'c', false );
		$tx = 130;
		$tw = $cw - $tx - 16;
		$pdf->font( 'bold', 13 );
		$tag = $pending ? __( 'Waiting for grading', 'yalla-exams' ) : ( (int) $a['passed'] ? __( 'Passed', 'yalla-exams' ) : __( 'Not passed', 'yalla-exams' ) );
		$pdf->text( $at_x( $tx, 0 ), $y + 20, $tag, $pending ? self::WARN : ( (int) $a['passed'] ? self::OK : self::BAD ), $start, $rtl );
		$pdf->font( 'regular', 10 );
		/* translators: 1: score 2: max 3: pass mark */
		$pdf->text( $at_x( $tx, 0 ), $y + 42, sprintf( __( '%1$s of %2$s points · pass mark %3$s', 'yalla-exams' ), $pending ? '—' : ( (float) $a['score'] + 0 ), (float) $a['max_score'] + 0, $view['pass_label'] ), self::INK2, $start, $rtl );
		$st    = $view['stats'];
		$stats = array(
			array( __( 'Right', 'yalla-exams' ), (int) $st['correct'] ),
			array( __( 'Wrong', 'yalla-exams' ), (int) $st['wrong'] + (int) $st['partial'] ),
			array( __( 'Skipped', 'yalla-exams' ), (int) $st['skipped'] ),
			array( __( 'Time', 'yalla-exams' ), Results::duration( (int) $a['time_spent'] ) ),
		);
		$sw    = $tw / 4;
		foreach ( $stats as $i => $sv ) {
			$bx = $at_x( $tx + $i * $sw, $sw - 8 );
			$pdf->rect( $bx, $y + 62, $sw - 8, 38, self::SOFT, '', 8 );
			$pdf->font( 'bold', 12 )->text( $bx + ( $sw - 8 ) / 2, $y + 67, (string) $sv[1], self::INK, 'c', false );
			$pdf->font( 'regular', 8 )->text( $bx + ( $sw - 8 ) / 2, $y + 85, $sv[0], self::MUT, 'c' );
		}
		$y += $ch + 22;

		// Details.
		$details = array();
		if ( ! empty( $a['code'] ) ) {
			$details[] = array( __( 'Unique code', 'yalla-exams' ), (string) $a['code'] );
		}
		$details[] = array( __( 'Attempt', 'yalla-exams' ), (string) (int) $a['attempt'] );
		if ( $o['staff'] && '' !== $p['phone'] ) {
			$details[] = array( __( 'Phone', 'yalla-exams' ), $p['phone'] );
		}
		foreach ( Results::extras( $a )['fields'] as $k => $v ) {
			if ( $o['staff'] && is_scalar( $v ) && '' !== (string) $v ) {
				$details[] = array( (string) $k, (string) $v );
			}
		}
		$pdf->font( 'regular', 9.5 );
		foreach ( array_chunk( $details, 2 ) as $pair ) {
			foreach ( $pair as $i => $d ) {
				$bx = $at_x( $i * ( $cw / 2 ), $cw / 2 );
				$pdf->font( 'regular', 9 )->text( $rtl ? $bx + $cw / 2 : $bx, $y, $d[0], self::MUT, $start, $rtl );
				$pdf->font( 'bold', 9.5 )->text( $rtl ? $bx + $cw / 2 - 110 : $bx + 110, $y, $d[1], self::INK, $start );
			}
			$y += 17;
		}
		$y += 8;

		// Results by category.
		if ( count( $view['categories'] ) > 1 ) {
			$pdf->font( 'bold', 12 )->text( $sx, $y, __( 'Results by category', 'yalla-exams' ), self::INK, $start, $rtl );
			$y += 22;
			foreach ( $view['categories'] as $c ) {
				if ( $y > $pdf->h - 80 ) {
					$pdf->add_page();
					$y = 42;
				}
				$pdf->font( 'regular', 9.5 )->text( $sx, $y, wp_specialchars_decode( (string) $c['name'], ENT_QUOTES ), self::INK2, $start );
				$pdf->font( 'bold', 9.5 )->text( $ex, $y, (int) $c['percent'] . '%', self::INK, $end, false );
				$pdf->rect( $m, $y + 15, $cw, 5, self::SOFT, '', 2.5 );
				$bw = max( 3, $cw * min( 100, (int) $c['percent'] ) / 100 );
				$pdf->rect( $at_x( 0, $bw ), $y + 15, $bw, 5, $brand, '', 2.5 );
				$y += 30;
			}
			$y += 6;
		}

		// Answers.
		if ( $o['answers'] && $view['rows'] ) {
			if ( $y > $pdf->h - 120 ) {
				$pdf->add_page();
				$y = 42;
			}
			$pdf->font( 'bold', 12 )->text( $sx, $y, __( 'Answers', 'yalla-exams' ), self::INK, $start, $rtl );
			$y += 24;
			$qw = $cw - 34 - 60;
			foreach ( $view['rows'] as $r ) {
				if ( ! empty( $r['info'] ) ) {
					continue;
				}
				$title = wp_specialchars_decode( (string) $r['title'], ENT_QUOTES );
				$ans   = '' !== (string) $r['answer'] ? wp_specialchars_decode( (string) $r['answer'], ENT_QUOTES ) : __( 'Skipped', 'yalla-exams' );
				$cor   = $r['scored'] && empty( $r['correct'] ) && '' !== (string) $r['correct_txt'] ? wp_specialchars_decode( (string) $r['correct_txt'], ENT_QUOTES ) : '';
				$fb    = wp_specialchars_decode( (string) ( $r['feedback'] ?? '' ), ENT_QUOTES );
				$pdf->font( 'bold', 10.5 );
				$h = $pdf->para_height( $qw, $title, 1.4 );
				$pdf->font( 'regular', 9.5 );
				$h += $pdf->para_height( $qw, __( 'Answer:', 'yalla-exams' ) . ' ' . $ans, 1.45 ) + 4;
				if ( '' !== $cor ) {
					$h += $pdf->para_height( $qw, __( 'Correct answer:', 'yalla-exams' ) . ' ' . $cor, 1.45 );
				}
				if ( '' !== trim( $fb ) ) {
					$h += $pdf->para_height( $qw, $fb, 1.45 ) + 6;
				}
				if ( $y + $h > $pdf->h - 56 ) {
					$pdf->add_page();
					$y = 42;
				}
				$col = $r['pending'] ? self::WARN : ( ! $r['scored'] ? self::MUT : ( ! empty( $r['correct'] ) ? self::OK : self::BAD ) );
				$nx  = $at_x( 0, 22 );
				$pdf->rect( $nx, $y - 2, 22, 20, self::SOFT, '', 6 );
				$pdf->font( 'bold', 9 )->text( $nx + 11, $y + 2, (string) (int) $r['num'], $col, 'c', false );
				if ( $r['scored'] ) {
					$pdf->font( 'bold', 9.5 )->text( $ex, $y + 1, ( $r['pending'] ? '—' : ( $r['score'] + 0 ) ) . ' / ' . ( $r['max'] + 0 ), $col, $end, false );
				}
				$qx = $at_x( 34, $qw );
				$pdf->font( 'bold', 10.5 );
				$yy = $y + $pdf->para( $qx, $y, $qw, $title, self::INK, 'auto', 1.4 );
				$pdf->font( 'regular', 9.5 );
				$yy += 2 + $pdf->para( $qx, $yy + 2, $qw, __( 'Answer:', 'yalla-exams' ) . ' ' . $ans, self::INK2, $start, 1.45, $rtl );
				if ( '' !== $cor ) {
					$yy += $pdf->para( $qx, $yy, $qw, __( 'Correct answer:', 'yalla-exams' ) . ' ' . $cor, self::OK, $start, 1.45, $rtl );
				}
				if ( '' !== trim( $fb ) ) {
					$fh = $pdf->para_height( $qw - 16, $fb, 1.45 );
					$pdf->rect( $qx, $yy + 3, $qw, $fh + 8, self::SOFT, '', 6 );
					$pdf->para( $qx + 8, $yy + 7, $qw - 16, $fb, self::INK2, 'auto', 1.45 );
					$yy += $fh + 12;
				}
				$y = $yy + 10;
				$pdf->line( $m, $y - 4, $pdf->w - $m, $y - 4, self::LINE, 0.6 );
				$y += 8;
			}
		}

		// Footer on every page.
		$n = $pdf->page_count();
		for ( $i = 1; $i <= $n; $i++ ) {
			$pdf->on_page( $i );
			$pdf->font( 'regular', 8 );
			$pdf->text( $sx, $pdf->h - 30, $exam, self::MUT, $start );
			/* translators: 1: page 2: pages */
			$pdf->text( $ex, $pdf->h - 30, sprintf( __( 'Page %1$d of %2$d', 'yalla-exams' ), $i, $n ), self::MUT, $end, $rtl );
		}
		$pdf->end_page_edit();
		unset( $s );
		return $pdf->output();
	}
}
