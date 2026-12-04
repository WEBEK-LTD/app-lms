<?php
/**
 * The certificate PDF (built-in design): landscape or portrait, a frame or
 * a background image, logo, title, the student's name, the text with
 * variables, date, signer and the certificate ID with its check address.
 *
 * Package WP4 (results) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Certificates;

use YallaExams\Core\Lms;
use YallaExams\Core\Settings;
use YallaExams\Mail\Email;
use YallaExams\Mail\Result_Mail;
use YallaExams\Models\Attempt;
use YallaExams\Models\Exam;
use YallaExams\Player\Player;
use YallaExams\Player\Vars;

defined( 'ABSPATH' ) || exit;

final class Certificate_Pdf {

	/**
	 * Renders a certificate.
	 *
	 * @param array $row Certificate row.
	 * @return string PDF bytes ('' when this server can't make one).
	 */
	public static function render( array $row ) {
		// A template made in the certificate designer (or one of its ready designs).
		$designed = Certificates::design_pdf( $row );
		if ( null !== $designed ) {
			return $designed;
		}
		if ( ! Pdf::available() ) {
			return '';
		}
		$exam_id = (int) ( $row['exam_id'] ? $row['exam_id'] : $row['course_id'] );
		$s       = Exam::settings( $exam_id );
		$f       = Certificates::facts( $row );
		$land    = 'p' !== (string) ( $s['exam_certificate_orientation'] ?? 'l' );
		$pdf     = $land ? new Pdf( 841.89, 595.28 ) : new Pdf( 595.28, 841.89 );
		$w       = $pdf->w;
		$h       = $pdf->h;
		$brand   = Email::brand();
		$ink     = '#0B0B0C';
		$mut     = '#6B7280';
		$pdf->set_title( $f['name'] . ' — ' . $f['exam'] );
		$pdf->add_page();

		// Background image, else the frame.
		$bg   = (int) ( $s['exam_certificate_image'] ?? 0 );
		$file = $bg ? (string) get_attached_file( $bg ) : '';
		if ( '' === $file || ! $pdf->image( $file, 0, 0, $w, $h, 'cover' ) ) {
			self::frame( $pdf, (string) ( $s['exam_certificate_frame'] ?? 'default' ), $brand, $ink );
		}

		// Text values.
		$vals  = self::values( $row, $f );
		$fill  = function ( $t ) use ( $vals ) {
			$t = class_exists( Vars::class ) ? Vars::fill( (string) $t, $vals ) : (string) $t;
			return trim( html_entity_decode( wp_strip_all_tags( str_replace( array( '<br>', '<br/>', '<br />', '</p>' ), "\n", $t ) ), ENT_QUOTES, 'UTF-8' ) );
		};
		$title = $fill( (string) ( $s['exam_certificate_title'] ?? '' ) );
		$title = '' !== $title ? $title : __( 'Certificate of achievement', 'yalla-exams' );
		$body  = $fill( (string) ( $s['exam_certificate_body'] ?? '' ) );
		if ( '' === $body ) {
			$body = '' !== $f['score']
				/* translators: 1: exam 2: score */
				? sprintf( __( 'has successfully passed “%1$s” with a score of %2$s.', 'yalla-exams' ), $f['exam'], $f['score'] )
				/* translators: %s: exam */
				: sprintf( __( 'has successfully passed “%s”.', 'yalla-exams' ), $f['exam'] );
		}
		$cx = $w / 2;
		$tw = $w - ( $land ? 220 : 140 );
		$tx = ( $w - $tw ) / 2;
		$y  = $land ? 78 : 110;

		// Logo.
		$logo = self::logo_file();
		if ( '' !== $logo ) {
			$pdf->image( $logo, $cx - 80, $y, 160, 46, 'contain' );
			$y += 66;
		} else {
			$pdf->font( 'bold', 11 )->text( $cx, $y + 8, wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES ), $mut, 'c' );
			$y += 40;
		}
		$pdf->font( 'bold', $land ? 30 : 28 );
		$y += $pdf->para( $tx, $y, $tw, $title, $ink, 'c', 1.25 ) + 12;
		$pdf->rect( $cx - 28, $y, 56, 3, $brand, '', 1.5 );
		$y += 26;
		$pdf->font( 'regular', 13 )->text( $cx, $y, __( 'This certifies that', 'yalla-exams' ), $mut, 'c' );
		$y += 30;
		$pdf->font( 'bold', $land ? 36 : 32 );
		$y += $pdf->para( $tx, $y, $tw, $f['name'], $ink, 'c', 1.2 ) + 14;
		$pdf->font( 'regular', 13.5 );
		$pdf->para( $tx + 30, $y, $tw - 60, $body, '#27272A', 'c', 1.55 );

		// Bottom row: date · signer · ID.
		$by    = $h - ( $land ? 128 : 170 );
		$col   = ( $w - 160 ) / 3;
		$left  = 80;
		$rtl   = is_rtl();
		$cells = array(
			array( __( 'Date', 'yalla-exams' ), $f['date'] ),
			array( (string) Settings::get( 'certificate_signer_role', '' ), (string) Settings::get( 'certificate_signer_name', '' ) ),
			array( __( 'Certificate ID', 'yalla-exams' ), $f['code'] ),
		);
		if ( $rtl ) {
			$cells = array_reverse( $cells );
		}
		foreach ( $cells as $i => $c ) {
			$mx = $left + $col * $i + $col / 2;
			if ( '' === trim( $c[0] . $c[1] ) ) {
				continue;
			}
			$pdf->line( $mx - $col / 2 + 18, $by + 22, $mx + $col / 2 - 18, $by + 22, '#D4D4D8', 0.8 );
			$pdf->font( 'bold', 12 )->text( $mx, $by, $c[1], $ink, 'c' );
			$pdf->font( 'regular', 9.5 )->text( $mx, $by + 30, $c[0], $mut, 'c' );
		}
		$check = Certificates::verify_url( $f['code'] );
		$check = '' !== $check ? $check : Certificates::own_url( $f['code'] );
		/* translators: %s: address */
		$pdf->font( 'regular', 8.5 )->text( $cx, $h - ( $land ? 62 : 80 ), sprintf( __( 'Check this certificate at %s', 'yalla-exams' ), preg_replace( '#^https?://#', '', $check ) ), $mut, 'c' );
		return $pdf->output();
	}

	/** Variables for the title and text. */
	private static function values( array $row, array $f ) {
		$vals = array(
			'user_name'       => esc_html( $f['name'] ),
			'user_first_name' => esc_html( (string) strtok( $f['name'], ' ' ) ),
			'exam_name'       => esc_html( $f['exam'] ),
			'score'           => esc_html( rtrim( $f['score'], '%' ) ),
			'current_date'    => esc_html( $f['date'] ),
			'certificate_id'  => esc_html( $f['code'] ),
			'site_title'      => esc_html( get_bloginfo( 'name' ) ),
		);
		$a    = ! empty( $row['attempt_id'] ) ? Attempt::get( (int) $row['attempt_id'] ) : null;
		if ( $a && class_exists( Vars::class ) ) {
			$vals = array_merge( Result_Mail::values( $a, Player::result_view( $a ) ), $vals );
			unset( $vals['results_table'] );
		}
		return $vals;
	}

	/** The logo file: Settings › Certificates › Logo, Yalla LMS's brand logo, else the site logo. */
	private static function logo_file() {
		$id = (int) Settings::get( 'certificate_logo', 0 );
		if ( ! $id && Lms::active() && is_callable( array( '\\YallaLMS\\Core\\Design', 'logo_url' ) ) ) {
			$url = (string) \YallaLMS\Core\Design::logo_url( false, 'medium' );
			$id  = '' !== $url ? (int) attachment_url_to_postid( $url ) : 0;
		}
		if ( ! $id ) {
			$id = (int) get_theme_mod( 'custom_logo' );
		}
		$file = $id ? (string) get_attached_file( $id ) : '';
		return '' !== $file && is_readable( $file ) && preg_match( '/\.(png|jpe?g|gif|webp)$/i', $file ) ? $file : '';
	}

	/** The frame around the page. */
	private static function frame( Pdf $pdf, $kind, $brand, $ink ) {
		$w = $pdf->w;
		$h = $pdf->h;
		switch ( $kind ) {
			case 'none':
				return;
			case 'double':
				$pdf->rect( 22, 22, $w - 44, $h - 44, '', $ink, 0, 2 );
				$pdf->rect( 30, 30, $w - 60, $h - 60, '', $ink, 0, 0.7 );
				return;
			case 'corners':
				$pdf->rect( 22, 22, $w - 44, $h - 44, '', '#E4E4E7', 0, 0.8 );
				$l = 70;
				foreach ( array( array( 22, 22, 1, 1 ), array( $w - 22, 22, -1, 1 ), array( 22, $h - 22, 1, -1 ), array( $w - 22, $h - 22, -1, -1 ) ) as $c ) {
					$pdf->line( $c[0], $c[1], $c[0] + $l * $c[2], $c[1], $brand, 5 );
					$pdf->line( $c[0], $c[1], $c[0], $c[1] + $l * $c[3], $brand, 5 );
				}
				return;
			case 'band':
				$pdf->rect( 0, 0, $w, 14, $brand );
				$pdf->rect( 0, $h - 14, $w, 14, $brand );
				$pdf->rect( 28, 38, $w - 56, $h - 76, '', '#E4E4E7', 10, 0.8 );
				return;
			default:
				$pdf->rect( 20, 20, $w - 40, $h - 40, '', $brand, 14, 2.5 );
				$pdf->rect( 30, 30, $w - 60, $h - 60, '', '#D4D4D8', 10, 0.6 );
		}
	}
}
