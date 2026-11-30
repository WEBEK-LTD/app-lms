<?php
/**
 * Serves protected files behind signed links: streams video with range
 * requests, stamps images and PDFs for the signed-in student (cached), and
 * forces downloads only where settings allow.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Protection;

use YallaLMS\Core\Settings;

defined( 'ABSPATH' ) || exit;

final class Media_Server {

	/** @var Settings */
	private $settings;
	/** @var Watermark */
	private $mark;

	public function __construct( Settings $settings, Watermark $mark ) {
		$this->settings = $settings;
		$this->mark     = $mark;
	}

	public function register() {
		add_action( 'init', array( $this, 'maybe_serve' ), 20 ); // After every post type is registered: access checks read courses.
		add_action( 'yalla_lms_cleanup', array( $this, 'purge_cache' ) );
	}

	public function maybe_serve() {
		if ( empty( $_GET[ Signed_Url::QUERY ] ) ) { // phpcs:ignore WordPress.Security.NonceVerification
			return;
		}
		$token = sanitize_text_field( wp_unslash( $_GET[ Signed_Url::QUERY ] ) ); // phpcs:ignore WordPress.Security.NonceVerification
		$link  = Signed_Url::parse( $token );
		if ( is_wp_error( $link ) ) {
			$this->fail( $link );
		}
		if ( 0 === strpos( $link['variant'], 'app-' ) ) {
			// Links for the Yallapp app: the signed token names the student (the app has no website cookie).
			$link['variant'] = substr( $link['variant'], 4 );
			$user            = $link['user'] ? get_userdata( $link['user'] ) : new \WP_User( 0 );
			if ( ! $user || ( $link['user'] && ! $user->exists() ) ) {
				$this->fail( new \WP_Error( 'sign_in', __( 'Sign in to open this file.', 'yalla-lms' ), array( 'status' => 403 ) ) );
			}
		} else {
			$user = wp_get_current_user();
			if ( ! $user->exists() || $user->ID !== $link['user'] ) {
				$this->fail( new \WP_Error( 'sign_in', __( 'Sign in to open this file.', 'yalla-lms' ), array( 'status' => 403 ) ) );
			}
		}
		$id = $link['attachment'];
		/**
		 * Can this student open this file? Courses use it to check enrolment.
		 *
		 * @param bool     $allowed       Default true for signed-in students with a valid link.
		 * @param int      $attachment_id Attachment.
		 * @param \WP_User $user          Student.
		 */
		if ( ! apply_filters( 'yalla_lms_can_open_file', true, $id, $user ) ) {
			$this->fail( new \WP_Error( 'no_access', __( 'You don’t have access to this file.', 'yalla-lms' ), array( 'status' => 403 ) ) );
		}
		$mime    = (string) get_post_mime_type( $id );
		$variant = $link['variant'];
		$path    = Vault::size_path( $id, in_array( $variant, array( 'view', 'download' ), true ) ? 'full' : $variant );
		if ( ! $path ) {
			$this->fail( new \WP_Error( 'missing', __( 'This file is missing.', 'yalla-lms' ), array( 'status' => 404 ) ) );
		}
		$name = basename( (string) get_attached_file( $id ) );

		// Files students upload with assignments: served as they are, for download.
		if ( get_post_meta( $id, '_yl_submission_file', true ) ) {
			$this->send( $path, $mime ? $mime : 'application/octet-stream', $name, 'download' === $variant || ! preg_match( '#^(image|video|audio)/#', $mime ) );
		}

		if ( 0 === strpos( $mime, 'image/' ) && $this->settings->enabled( 'protection.stamp_watermark_into_images' ) && $this->mark->shows_on( 'Images' ) ) {
			$stamped = $this->stamped_image( $id, $path, $user );
			$path    = $stamped ? $stamped : $path;
			$type    = (string) wp_check_filetype( $path )['type'];
			$mime    = '' !== $type ? $type : $mime;
		} elseif ( 'application/pdf' === $mime ) {
			$download = 'download' === $variant;
			if ( $download && ! $this->pdf_download_allowed() ) {
				$this->fail( new \WP_Error( 'no_download', __( 'Downloading this file is turned off.', 'yalla-lms' ), array( 'status' => 403 ) ) );
			}
			if ( $this->settings->enabled( 'protection.stamp_watermark_on_every_pdf_page' ) && $this->mark->shows_on( 'PDF files' ) ) {
				$stamped = $this->stamped_pdf( $id, $path, $user );
				$path    = $stamped ? $stamped : $path;
			}
			$this->send( $path, $mime, $name, $download );
		}
		$this->send( $path, $mime ? $mime : 'application/octet-stream', $name, 'download' === $variant || ! preg_match( '#^(image|video|audio)/#', $mime ) );
	}

	public function pdf_download_allowed() {
		return 'Download' === $this->settings->get( 'protection.how_pdfs_open' ) || $this->settings->enabled( 'protection.allow_pdf_download' );
	}

	/* ------------------------------------------------------------ stamping */

	private function cache_file( $id, $path, \WP_User $user, $ext ) {
		$dir = trailingslashit( Vault::ensure_dir() ) . '.cache';
		if ( ! is_dir( $dir ) ) {
			wp_mkdir_p( $dir );
		}
		$key = hash( 'sha256', $id . '|' . $path . '|' . filemtime( $path ) . '|' . $user->ID . '|' . wp_json_encode( $this->stamp_options( $user ) ) );
		return $dir . '/' . substr( $key, 0, 40 ) . '.' . $ext;
	}

	private function stamp_options( \WP_User $user ) {
		$parts = $this->mark->parts( $user, false );
		$date  = wp_date( 'Y-m-d' );
		$name  = isset( $parts['name'] ) ? $parts['name'] : $user->display_name;
		$foot  = (string) $this->settings->get( 'protection.pdf_footer_line', '' );
		$foot  = strtr(
			$foot,
			array(
				'{name}'  => $name,
				'{email}' => is_email( $user->user_email ) ? $user->user_email : '',
				'{phone}' => isset( $parts['phone'] ) ? $parts['phone'] : '',
				'{id}'    => Watermark::code( $user->ID ),
				'{date}'  => $date,
				'{site}'  => wp_parse_url( home_url(), PHP_URL_HOST ),
			)
		);
		$foot  = trim( preg_replace( '/(\s*·\s*)+$/u', '', preg_replace( '/·\s*·/u', '·', $foot ) ) );
		if ( $this->settings->has( 'protection.student_details_in_the_mark', 'Date and time' ) ) {
			$parts['time'] = $date;
		}
		return array(
			'text'    => implode( '  ·  ', $parts ),
			'footer'  => $foot,
			'opacity' => $this->mark->opacity(),
			'color'   => strtolower( (string) $this->settings->get( 'protection.color', 'Auto' ) ),
			'hidden'  => $this->settings->enabled( 'protection.hide_the_student_s_id_in_file_data' ) ? 'yalla:' . Watermark::code( $user->ID ) : '',
		);
	}

	private function stamped_image( $id, $path, \WP_User $user ) {
		$ext  = strtolower( pathinfo( $path, PATHINFO_EXTENSION ) );
		$ext  = in_array( $ext, array( 'png', 'webp' ), true ) ? $ext : 'jpg';
		$file = $this->cache_file( $id, $path, $user, $ext );
		if ( file_exists( $file ) ) {
			return $file;
		}
		$o = $this->stamp_options( $user );
		$r = Image_Stamper::stamp( $path, $file, $o['text'], min( 0.6, $o['opacity'] * 1.3 ), $o['color'], $o['hidden'] );
		return is_wp_error( $r ) ? '' : $file;
	}

	private function stamped_pdf( $id, $path, \WP_User $user ) {
		$file = $this->cache_file( $id, $path, $user, 'pdf' );
		if ( file_exists( $file ) ) {
			return $file;
		}
		$r = Pdf_Stamper::stamp( $path, $file, $this->stamp_options( $user ) );
		if ( is_wp_error( $r ) ) {
			// Encrypted or unusual PDFs: the viewer still draws the mark on screen.
			do_action( 'yalla_lms_pdf_stamp_failed', $id, $r );
			return '';
		}
		return $file;
	}

	/** Removes stamped copies older than a week. */
	public function purge_cache() {
		$dir = Vault::base_dir() . '/.cache';
		foreach ( (array) glob( $dir . '/*' ) as $f ) {
			if ( is_file( $f ) && filemtime( $f ) < time() - WEEK_IN_SECONDS ) {
				wp_delete_file( $f );
			}
		}
	}

	/* -------------------------------------------------------------- output */

	private function headers_common( $mime, $name, $download ) {
		nocache_headers();
		header( 'Cache-Control: private, no-store, max-age=0' );
		header( 'Content-Type: ' . $mime );
		header( 'X-Content-Type-Options: nosniff' );
		header( 'X-Robots-Tag: noindex, nofollow' );
		header( 'Referrer-Policy: same-origin' );
		header( 'Cross-Origin-Resource-Policy: same-origin' );
		$disp = $download ? 'attachment' : 'inline';
		header( 'Content-Disposition: ' . $disp . '; filename="' . str_replace( '"', '', $name ) . '"; filename*=UTF-8\'\'' . rawurlencode( $name ) );
	}

	/** Sends a file with HTTP range support (needed to seek in videos). */
	private function send( $path, $mime, $name, $download ) {
		while ( ob_get_level() ) {
			ob_end_clean();
		}
		$size  = filesize( $path );
		$start = 0;
		$end   = $size - 1;
		$this->headers_common( $mime, $name, $download );
		header( 'Accept-Ranges: bytes' );

		$via = defined( 'YALLA_LMS_SENDFILE' ) ? YALLA_LMS_SENDFILE : '';
		if ( 'nginx' === $via ) {
			header( 'X-Accel-Redirect: ' . apply_filters( 'yalla_lms_accel_path', '/' . ltrim( str_replace( ABSPATH, '', $path ), '/' ), $path ) );
			exit;
		}
		if ( 'apache' === $via ) {
			header( 'X-Sendfile: ' . $path );
			exit;
		}

		if ( isset( $_SERVER['HTTP_RANGE'] ) && preg_match( '/bytes=(\d*)-(\d*)/', sanitize_text_field( wp_unslash( $_SERVER['HTTP_RANGE'] ) ), $m ) ) {
			if ( '' === $m[1] ) {
				$start = max( 0, $size - (int) $m[2] );
			} else {
				$start = (int) $m[1];
				$end   = '' !== $m[2] ? min( (int) $m[2], $size - 1 ) : $end;
			}
			if ( $start > $end || $start >= $size ) {
				status_header( 416 );
				header( 'Content-Range: bytes */' . $size );
				exit;
			}
			status_header( 206 );
			header( 'Content-Range: bytes ' . $start . '-' . $end . '/' . $size );
		} else {
			status_header( 200 );
		}
		header( 'Content-Length: ' . ( $end - $start + 1 ) );
		if ( isset( $_SERVER['REQUEST_METHOD'] ) && 'HEAD' === $_SERVER['REQUEST_METHOD'] ) {
			exit;
		}
		$fh = fopen( $path, 'rb' ); // phpcs:ignore WordPress.WP.AlternativeFunctions
		fseek( $fh, $start );
		$left = $end - $start + 1;
		while ( $left > 0 && ! feof( $fh ) && ! connection_aborted() ) {
			$chunk = fread( $fh, (int) min( 1048576, $left ) ); // phpcs:ignore WordPress.WP.AlternativeFunctions
			echo $chunk; // phpcs:ignore WordPress.Security.EscapeOutput
			$left -= strlen( $chunk );
			flush();
		}
		fclose( $fh ); // phpcs:ignore WordPress.WP.AlternativeFunctions
		exit;
	}

	private function fail( \WP_Error $e ) {
		$data = $e->get_error_data();
		status_header( is_array( $data ) && isset( $data['status'] ) ? (int) $data['status'] : 403 );
		nocache_headers();
		header( 'Content-Type: text/plain; charset=utf-8' );
		echo esc_html( $e->get_error_message() );
		exit;
	}
}
