<?php
/**
 * Content protection: watermark overlays, protected players and viewers,
 * signed file links, stamping, browser guards and device limits.
 *
 * Templates (lessons, exams) call activate( $kind ) and the render_* helpers;
 * the same blocks are available as shortcodes for any page:
 *   [yalla_video id="12"]  [yalla_video url="https://youtu.be/…"]  [yalla_video bunny="video-guid"]
 *   [yalla_pdf id="34"]    [yalla_image id="56" size="large"]       [yalla_file id="78"]
 *   [yalla_protect] lesson text [/yalla_protect]
 *
 * @package YallaLMS
 */

namespace YallaLMS\Protection;

use WP_REST_Request;
use YallaLMS\Core\Installer;
use YallaLMS\Core\Settings;
use YallaLMS\UI;

defined( 'ABSPATH' ) || exit;

final class Protection {

	const NS = 'yalla-lms/v1';

	/** @var Settings */
	private $settings;
	/** @var Watermark */
	private $mark;
	/** @var Vault */
	private $vault;
	/** @var Devices */
	private $devices;
	/** @var Media_Server */
	private $server;

	/** @var array<string,bool> Kinds used on this page. */
	private $active = array();
	/** @var bool */
	private $pdf_needed = false;
	/** @var int */
	private $seq = 0;

	public function __construct( Settings $settings ) {
		$this->settings = $settings;
		$this->mark     = new Watermark( $settings );
		$this->vault    = new Vault( $settings );
		$this->devices  = new Devices( $settings );
		$this->server   = new Media_Server( $settings, $this->mark );
	}

	public function register() {
		$this->vault->register();
		$this->devices->register();
		$this->server->register();

		foreach ( array( 'yalla_video', 'yalla_pdf', 'yalla_image', 'yalla_file', 'yalla_protect' ) as $tag ) {
			add_shortcode( $tag, array( $this, 'shortcode_' . substr( $tag, 6 ) ) );
		}
		add_action( 'wp_enqueue_scripts', array( $this, 'register_assets' ), 5 );
		add_action( 'wp_footer', array( $this, 'footer' ), 5 );
		add_action( 'rest_api_init', array( $this, 'routes' ) );
	}

	public function watermark() {
		return $this->mark;
	}

	public function vault() {
		return $this->vault;
	}

	public function devices() {
		return $this->devices;
	}

	/* -------------------------------------------------------------- assets */

	public function register_assets() {
		wp_register_style( 'yalla-protect', UI::asset( 'css/protect.css' ), array(), YALLA_LMS_VERSION );
		wp_register_script( 'yalla-protect', UI::asset( 'js/protect.js' ), array(), YALLA_LMS_VERSION, true );
	}

	/**
	 * Turns protection on for this page.
	 *
	 * @param string $kind video | pdf | image | text | exam | live.
	 */
	public function activate( $kind ) {
		$this->active[ $kind ] = true;
		if ( ! wp_style_is( 'yalla-protect', 'registered' ) ) {
			$this->register_assets();
		}
		wp_enqueue_style( 'yalla-protect' );
		wp_enqueue_script( 'yalla-protect' );
	}

	/**
	 * What the Yallapp app applies on this student's lessons (docs/YALLAPP-INTEGRATION.md § 5):
	 * the watermark, and blocking screenshots and screen recording.
	 *
	 * @param int $user_id Student.
	 * @return array
	 */
	public function app_policy( $user_id ) {
		$user  = get_userdata( (int) $user_id );
		$s     = $this->settings;
		$block = $s->enabled( 'protection.block_screenshots_and_screen_recording_in_the_app' ) && ! user_can( (int) $user_id, 'manage_options' );
		$style = array(
			'Moving'         => 'moving',
			'Tiled'          => 'tiled',
			'Moving + tiled' => 'moving_tiled',
		);
		return array(
			'watermark'              => array(
				'enabled'            => $user && $this->mark->enabled(),
				'text'               => $user ? $this->mark->text( $user ) : '',
				'style'              => isset( $style[ $s->get( 'protection.style' ) ] ) ? $style[ $s->get( 'protection.style' ) ] : 'moving_tiled',
				'opacity'            => $this->mark->opacity(),
				'move_every_seconds' => max( 3, (int) $s->get( 'protection.move_every', 8 ) ),
				'size'               => strtolower( (string) $s->get( 'protection.size', 'Medium' ) ),
			),
			'block_screenshots'      => $block,
			'block_screen_recording' => $block,
			'allow_downloads'        => $this->server->pdf_download_allowed(),
		);
	}

	/** Watermark kinds as named in settings. */
	private static function setting_kind( $kind ) {
		$map = array(
			'video' => 'Videos',
			'pdf'   => 'PDF files',
			'image' => 'Images',
			'text'  => 'Lesson text',
			'exam'  => 'Exams',
			'live'  => 'Live class page',
		);
		return isset( $map[ $kind ] ) ? $map[ $kind ] : '';
	}

	/** Browser config; printed once, only for signed-in students. */
	public function footer() {
		if ( ! $this->active ) {
			return;
		}
		if ( ! is_user_logged_in() ) {
			// Visitors: only the Yalla player (course intro videos). No watermark, no guards.
			$config = array(
				'mark'   => null,
				'marks'  => array(),
				'guards' => array( 'player' => $this->settings->enabled( 'protection.hide_download_and_block_right_click_on_the_player' ) ),
				'rest'   => esc_url_raw( rest_url( self::NS . '/protect/' ) ),
				'nonce'  => '',
				'brand'  => (string) $this->settings->get( 'design.brand_color', '#3ddc97' ),
				'i18n'   => $this->player_i18n(),
			);
			echo '<script id="yalla-protect-config">window.yallaProtect=' . wp_json_encode( $config ) . ';</script>' . "\n"; // phpcs:ignore WordPress.Security.EscapeOutput
			return;
		}
		$s     = $this->settings;
		$user  = wp_get_current_user();
		$marks = array();
		foreach ( array_keys( $this->active ) as $k ) {
			$marks[ $k ] = $this->mark->shows_on( self::setting_kind( $k ) );
		}
		$exempt = current_user_can( 'manage_yalla_lms' ) || current_user_can( 'manage_options' );
		$config = array(
			'mark'   => $this->mark->enabled() ? $this->mark->client_config( $user ) : null,
			'marks'  => $marks,
			'guards' => array(
				'blur'     => ! $exempt && $s->enabled( 'protection.hide_content_when_the_window_loses_focus' ),
				'keys'     => ! $exempt && $s->enabled( 'protection.hide_content_on_screenshot_shortcuts' ),
				'print'    => ! $exempt && $s->enabled( 'protection.block_printing' ),
				'copy'     => ! $exempt && $s->enabled( 'protection.disable_copy_and_right_click' ),
				'drag'     => $s->enabled( 'protection.block_dragging_and_saving_images' ),
				'devtools' => ! $exempt && $s->enabled( 'protection.pause_when_developer_tools_open' ),
				'player'   => $s->enabled( 'protection.hide_download_and_block_right_click_on_the_player' ),
				'fullMark' => $s->enabled( 'protection.keep_watermark_in_full_screen' ),
			),
			'rest'   => esc_url_raw( rest_url( self::NS . '/protect/' ) ),
			'nonce'  => wp_create_nonce( 'wp_rest' ),
			'brand'  => (string) $s->get( 'design.brand_color', '#3ddc97' ),
			'pdf'    => array(
				'lib'    => UI::asset( 'vendor/pdfjs/pdf.min.mjs' ),
				'worker' => UI::asset( 'vendor/pdfjs/pdf.worker.min.mjs' ),
				'cmaps'  => UI::asset( 'vendor/pdfjs/cmaps/' ),
				'fonts'  => UI::asset( 'vendor/pdfjs/standard_fonts/' ),
				'footer' => $this->pdf_footer( $user ),
			),
			'i18n'   => array(
				'hidden'   => __( 'Content is hidden while this window isn’t active.', 'yalla-lms' ),
				'shot'     => __( 'Screenshots aren’t allowed for this content.', 'yalla-lms' ),
				'print'    => __( 'Printing is turned off for this content.', 'yalla-lms' ),
				'devtools' => __( 'Close the developer tools to keep watching.', 'yalla-lms' ),
				'tamper'   => __( 'The page’s protection was changed. Reload the page to continue.', 'yalla-lms' ),
				'reload'   => __( 'Reload', 'yalla-lms' ),
				'fit'      => __( 'Fit to width', 'yalla-lms' ),
				'page'     => __( 'Page', 'yalla-lms' ),
				'of'       => __( 'of', 'yalla-lms' ),
				'zoomIn'   => __( 'Zoom in', 'yalla-lms' ),
				'zoomOut'  => __( 'Zoom out', 'yalla-lms' ),
				'download' => __( 'Download', 'yalla-lms' ),
				'loading'  => __( 'Loading…', 'yalla-lms' ),
				'pdfError' => __( 'This file couldn’t be opened. Reload the page and try again.', 'yalla-lms' ),
			) + $this->player_i18n(),
		);
		echo '<script id="yalla-protect-config">window.yallaProtect=' . wp_json_encode( $config ) . ';</script>' . "\n"; // phpcs:ignore WordPress.Security.EscapeOutput
		if ( $this->pdf_needed ) {
			echo '<script type="module" src="' . esc_url( UI::asset( 'js/pdf-viewer.js' ) . '?ver=' . YALLA_LMS_VERSION ) . '"></script>' . "\n"; // phpcs:ignore WordPress.WP.EnqueuedResources
		}
	}

	/** Words in the Yalla player. */
	private function player_i18n() {
		return array(
			'play'       => __( 'Play', 'yalla-lms' ),
			'pause'      => __( 'Pause', 'yalla-lms' ),
			'replay'     => __( 'Play again', 'yalla-lms' ),
			'mute'       => __( 'Mute', 'yalla-lms' ),
			'fullscreen' => __( 'Full screen', 'yalla-lms' ),
			'speed'      => __( 'Speed', 'yalla-lms' ),
			'seek'       => __( 'Seek', 'yalla-lms' ),
			'volume'     => __( 'Volume', 'yalla-lms' ),
			'video'      => __( 'Video', 'yalla-lms' ),
		);
	}

	private function pdf_footer( \WP_User $user ) {
		if ( ! $this->mark->shows_on( 'PDF files' ) ) {
			return '';
		}
		$parts = $this->mark->parts( $user, false );
		$foot  = strtr(
			(string) $this->settings->get( 'protection.pdf_footer_line', '' ),
			array(
				'{name}'  => isset( $parts['name'] ) ? $parts['name'] : $user->display_name,
				'{email}' => is_email( $user->user_email ) ? $user->user_email : '',
				'{phone}' => isset( $parts['phone'] ) ? $parts['phone'] : '',
				'{id}'    => Watermark::code( $user->ID ),
				'{date}'  => wp_date( 'Y-m-d' ),
				'{site}'  => wp_parse_url( home_url(), PHP_URL_HOST ),
			)
		);
		return trim( preg_replace( '/(\s*·\s*)+$/u', '', preg_replace( '/·\s*·/u', '·', $foot ) ) );
	}

	/* ------------------------------------------------------------ renderers */

	private function signed_out_card() {
		$url = wp_login_url( is_singular() ? get_permalink() : home_url( add_query_arg( array() ) ) );
		return '<div class="yl-locked-card"><p>' . esc_html__( 'Sign in to view this content.', 'yalla-lms' ) . '</p><a class="yl-btn" href="' . esc_url( $url ) . '">' . esc_html__( 'Sign in', 'yalla-lms' ) . '</a></div>';
	}

	private function attachment_title( $id ) {
		$t = get_the_title( $id );
		return '' !== $t ? $t : basename( (string) get_attached_file( $id ) );
	}

	/**
	 * Video block. Accepts an attachment id, a YouTube/Vimeo URL or a Bunny
	 * Stream video id.
	 */
	public function render_video( array $a ) {
		$public = ! empty( $a['public'] );
		if ( ! $public && ! is_user_logged_in() ) {
			return $this->signed_out_card();
		}
		$this->activate( 'video' );
		$id     = 'ylv' . ( ++$this->seq );
		$ratio  = ! empty( $a['ratio'] ) && preg_match( '/^\d+(\.\d+)?\/\d+(\.\d+)?$/', $a['ratio'] ) ? $a['ratio'] : '16/9';
		$poster = ! empty( $a['poster'] ) ? esc_url( $a['poster'] ) : '';
		$title  = isset( $a['title'] ) ? (string) $a['title'] : '';

		if ( ! empty( $a['id'] ) ) {
			$att = (int) $a['id'];
			if ( ! wp_attachment_is( 'video', $att ) && ! wp_attachment_is( 'audio', $att ) ) {
				return '';
			}
			$src = $this->settings->enabled( 'protection.expiring_video_links' ) || Vault::is_protected( $att )
				? $this->vault->signed( $att )
				: wp_get_attachment_url( $att );
			if ( ! $poster && has_post_thumbnail( $att ) ) {
				$poster = esc_url( (string) get_the_post_thumbnail_url( $att, 'large' ) );
			}
			$title = $title ? $title : $this->attachment_title( $att );
			return sprintf(
				'<div class="yl-protect yl-player" id="%1$s" data-yl-protect="video" data-yl-att="%2$d" style="--yl-ratio:%3$s"><video playsinline preload="metadata" controlslist="nodownload nofullscreen noremoteplayback" disablepictureinpicture disableremoteplayback%4$s src="%5$s" aria-label="%6$s"></video></div>',
				esc_attr( $id ),
				$att,
				esc_attr( $ratio ),
				$poster ? ' poster="' . $poster . '"' : '',
				esc_url( $src ),
				esc_attr( $title )
			);
		}

		if ( ! empty( $a['file'] ) ) {
			// A direct video file address (Video source "External URL"), in the Yalla player.
			return sprintf(
				'<div class="yl-protect yl-player" id="%1$s" data-yl-protect="video" style="--yl-ratio:%2$s"><video playsinline preload="metadata" controlslist="nodownload nofullscreen noremoteplayback" disablepictureinpicture disableremoteplayback%3$s src="%4$s" aria-label="%5$s"></video></div>',
				esc_attr( $id ),
				esc_attr( $ratio ),
				$poster ? ' poster="' . $poster . '"' : '',
				esc_url( (string) $a['file'] ),
				esc_attr( $title )
			);
		}

		$embed = '';
		if ( ! empty( $a['bunny'] ) ) {
			$embed = $this->bunny_url( (string) $a['bunny'] );
		} elseif ( ! empty( $a['url'] ) ) {
			// Settings › Course › Video › Hide YouTube and Vimeo Branding (off by default: the hosts' terms ask for their player).
			$embed = self::embed_url( (string) $a['url'], $this->settings->enabled( 'course.hide_video_host_branding' ) );
		}
		if ( ! $embed ) {
			return '';
		}
		$host = self::host_of( $embed );
		$bare = 'bunny' !== $host && $this->settings->enabled( 'course.hide_video_host_branding' );
		// Signed-in pages may hide the video address; visitors get it directly (the sealed link needs a session).
		$hide = ! $public && $this->settings->enabled( 'protection.hide_youtube_and_vimeo_links' );
		if ( $bare && ! $poster ) {
			$poster = esc_url( self::thumbnail( (string) $a['url'] ) );
		}
		return sprintf(
			'<div class="yl-protect yl-player yl-embed%1$s" id="%2$s" data-yl-protect="video" data-yl-host="%3$s" %4$s%5$s style="--yl-ratio:%6$s" aria-label="%7$s"></div>',
			$bare ? ' yl-hosted' : '',
			esc_attr( $id ),
			esc_attr( $host ),
			$hide ? 'data-yl-embed="' . esc_attr( Secret_Box::seal( $embed ) ) . '"' : 'data-yl-src="' . esc_url( $embed ) . '"',
			$poster ? ' data-yl-poster="' . $poster . '"' : '',
			esc_attr( $ratio ),
			esc_attr( $title )
		);
	}

	public function render_pdf( array $a ) {
		$att = isset( $a['id'] ) ? (int) $a['id'] : 0;
		if ( ! $att || 'application/pdf' !== get_post_mime_type( $att ) ) {
			return '';
		}
		if ( ! is_user_logged_in() ) {
			return $this->signed_out_card();
		}
		$this->activate( 'pdf' );
		$title = isset( $a['title'] ) ? (string) $a['title'] : $this->attachment_title( $att );
		$dl    = $this->server->pdf_download_allowed() ? $this->vault->signed( $att, 'download' ) : '';
		if ( 'Download' === $this->settings->get( 'protection.how_pdfs_open' ) ) {
			return $this->file_card( $att, $title, $dl, 'file-text' );
		}
		$this->pdf_needed = true;
		$height           = isset( $a['height'] ) ? max( 320, (int) $a['height'] ) : 720;
		return sprintf(
			'<div class="yl-protect yl-pdf" data-yl-protect="pdf"%6$s data-yl-pdf="%1$s" data-yl-download="%2$s" data-yl-title="%3$s" style="--yl-h:%4$dpx"><div class="yl-pdf-load">%5$s</div></div>',
			esc_url( $this->vault->signed( $att ) ),
			esc_url( $dl ),
			esc_attr( $title ),
			$height,
			esc_html__( 'Loading…', 'yalla-lms' ),
			$this->settings->enabled( 'protection.stamp_watermark_on_every_pdf_page' ) && $this->mark->shows_on( 'PDF files' ) ? ' data-yl-stamped' : ''
		);
	}

	public function render_image( array $a ) {
		$att = isset( $a['id'] ) ? (int) $a['id'] : 0;
		if ( ! $att || ! wp_attachment_is_image( $att ) ) {
			return '';
		}
		if ( ! is_user_logged_in() ) {
			return $this->signed_out_card();
		}
		$this->activate( 'image' );
		$size = isset( $a['size'] ) ? sanitize_key( $a['size'] ) : 'large';
		$src  = $this->vault->signed( $att, $size );
		$alt  = (string) get_post_meta( $att, '_wp_attachment_image_alt', true );
		$cap  = isset( $a['caption'] ) ? '<figcaption>' . esc_html( $a['caption'] ) . '</figcaption>' : '';
		return sprintf(
			'<figure class="yl-protect yl-image" data-yl-protect="image"%4$s><img src="%1$s" alt="%2$s" draggable="false" loading="lazy" decoding="async">%3$s</figure>',
			esc_url( $src ),
			esc_attr( $alt ),
			$cap,
			$this->settings->enabled( 'protection.stamp_watermark_into_images' ) && $this->mark->shows_on( 'Images' ) ? ' data-yl-stamped' : ''
		);
	}

	public function render_file( array $a ) {
		$att = isset( $a['id'] ) ? (int) $a['id'] : 0;
		if ( ! $att || 'attachment' !== get_post_type( $att ) ) {
			return '';
		}
		if ( ! is_user_logged_in() ) {
			return $this->signed_out_card();
		}
		$this->activate( 'file' );
		$is_pdf = 'application/pdf' === get_post_mime_type( $att );
		$url    = ! $is_pdf || $this->server->pdf_download_allowed() ? $this->vault->signed( $att, 'download' ) : '';
		return $this->file_card( $att, isset( $a['title'] ) ? (string) $a['title'] : $this->attachment_title( $att ), $url, $is_pdf ? 'file-text' : 'file' );
	}

	/**
	 * Whether a library file in a shortcode may be shown (with its signed
	 * link) where the shortcode is: someone who may edit the file placed it, or it sits on a
	 * published post (someone allowed to publish approved it), or on the post
	 * it was uploaded to. A draft cannot show another person's file to the
	 * draft's own author: a Contributor cannot collect signed links to course
	 * files by typing their numbers into a preview.
	 *
	 * @param int $att Attachment.
	 * @return bool
	 */
	public static function may_embed( $att ) {
		if ( current_user_can( 'edit_post', $att ) ) {
			return true;
		}
		$post = get_post();
		if ( ! $post ) {
			return true;
		}
		$parent = (int) wp_get_post_parent_id( $att );
		if ( in_array( $post->post_status, array( 'publish', 'private', 'future' ), true ) || $parent === (int) $post->ID ) {
			return true;
		}
		return (bool) user_can( (int) $post->post_author, 'edit_post', $att );
	}

	private function file_card( $att, $title, $url, $icon ) {
		$path = Vault::path( $att );
		$size = $path ? size_format( (int) filesize( $path ) ) : '';
		$ext  = strtoupper( (string) pathinfo( (string) $path, PATHINFO_EXTENSION ) );
		$btn  = $url
			? '<a class="yl-btn" href="' . esc_url( $url ) . '" rel="nofollow">' . UI::icon( 'download', 16 ) . esc_html__( 'Download', 'yalla-lms' ) . '</a>'
			: '<span class="yl-file-note">' . esc_html__( 'View only', 'yalla-lms' ) . '</span>';
		return '<div class="yl-file-card"><span class="yl-file-ic">' . UI::icon( $icon, 20 ) . '</span><span class="yl-file-meta"><b>' . esc_html( $title ) . '</b><small>' . esc_html( trim( $ext . ' · ' . $size, ' ·' ) ) . '</small></span>' . $btn . '</div>';
	}

	/* ------------------------------------------------------------ shortcodes */

	public function shortcode_video( $a ) {
		$a = (array) $a;
		return ! empty( $a['id'] ) && ! self::may_embed( (int) $a['id'] ) ? '' : $this->render_video( $a );
	}

	public function shortcode_pdf( $a ) {
		$a = (array) $a;
		return ! self::may_embed( isset( $a['id'] ) ? (int) $a['id'] : 0 ) ? '' : $this->render_pdf( $a );
	}

	public function shortcode_image( $a ) {
		$a = (array) $a;
		return ! self::may_embed( isset( $a['id'] ) ? (int) $a['id'] : 0 ) ? '' : $this->render_image( $a );
	}

	public function shortcode_file( $a ) {
		$a = (array) $a;
		return ! self::may_embed( isset( $a['id'] ) ? (int) $a['id'] : 0 ) ? '' : $this->render_file( $a );
	}

	public function shortcode_protect( $a, $content = '' ) {
		if ( ! is_user_logged_in() ) {
			return $this->signed_out_card();
		}
		$this->activate( 'text' );
		return '<div class="yl-protect yl-protect-text" data-yl-protect="text">' . do_shortcode( (string) $content ) . '</div>';
	}

	/* --------------------------------------------------------------- embeds */

	/**
	 * YouTube / Vimeo URL → privacy-friendly embed URL without links out.
	 *
	 * @param string $url        Video page, short or embed address.
	 * @param bool   $chromeless For the Yalla player: the host's own controls, logo and title are turned off and
	 *                           the Yalla player's controls drive the video.
	 */
	public static function embed_url( $url, $chromeless = false ) {
		$url = trim( (string) $url );
		$id  = self::youtube_id( $url );
		if ( $id ) {
			return 'https://www.youtube-nocookie.com/embed/' . $id . '?rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&enablejsapi=1&color=white&cc_load_policy=0' . ( $chromeless ? '&controls=0&fs=0&disablekb=1&showinfo=0' : '&fs=0&disablekb=0' );
		}
		if ( preg_match( '~vimeo\.com/(?:video/|channels/[^/]+/|groups/[^/]+/videos/)?(\d+)(?:/([0-9a-f]+)|\?(?:.*&)?h=([0-9a-f]+))?~', $url, $m ) ) {
			$hash = ! empty( $m[2] ) ? $m[2] : ( ! empty( $m[3] ) ? $m[3] : '' );
			return 'https://player.vimeo.com/video/' . $m[1] . '?' . ( $hash ? 'h=' . $hash . '&' : '' ) . 'title=0&byline=0&portrait=0&dnt=1&pip=0' . ( $chromeless ? '&controls=0&keyboard=0&autopause=0&playsinline=1&api=1' : '' );
		}
		return '';
	}

	private static function youtube_id( $url ) {
		return preg_match( '~(?:youtube(?:-nocookie)?\.com/(?:watch\?(?:.*&)?v=|embed/|shorts/|live/|v/)|youtu\.be/)([A-Za-z0-9_-]{11})~', (string) $url, $m ) ? $m[1] : '';
	}

	/**
	 * The video's own still, shown by the Yalla player before playing and at the end (it covers the host's
	 * play button and suggestions). YouTube: its thumbnail address. Vimeo: looked up once and kept.
	 */
	public static function thumbnail( $url ) {
		$yt = self::youtube_id( $url );
		if ( $yt ) {
			return 'https://i.ytimg.com/vi/' . $yt . '/hqdefault.jpg';
		}
		if ( ! preg_match( '~vimeo\.com/~', (string) $url ) ) {
			return '';
		}
		$key  = 'yalla_vthumb_' . md5( (string) $url );
		$have = get_transient( $key );
		if ( false !== $have ) {
			return (string) $have;
		}
		$thumb = '';
		$res   = wp_remote_get( 'https://vimeo.com/api/oembed.json?width=1280&url=' . rawurlencode( (string) $url ), array( 'timeout' => 4 ) );
		if ( ! is_wp_error( $res ) && 200 === (int) wp_remote_retrieve_response_code( $res ) ) {
			$d     = json_decode( (string) wp_remote_retrieve_body( $res ), true );
			$thumb = is_array( $d ) && ! empty( $d['thumbnail_url'] ) && 0 === strpos( (string) $d['thumbnail_url'], 'https://' ) ? esc_url_raw( (string) $d['thumbnail_url'] ) : '';
		}
		set_transient( $key, $thumb, $thumb ? WEEK_IN_SECONDS : DAY_IN_SECONDS );
		return $thumb;
	}

	private static function host_of( $embed ) {
		if ( false !== strpos( $embed, 'youtube' ) ) {
			return 'youtube';
		}
		if ( false !== strpos( $embed, 'vimeo' ) ) {
			return 'vimeo';
		}
		return 'bunny';
	}

	/** Bunny Stream embed with token authentication, valid for the link lifetime. */
	private function bunny_url( $video ) {
		$video = preg_replace( '/[^a-f0-9-]/i', '', $video );
		$lib   = preg_replace( '/[^0-9]/', '', (string) $this->settings->get( 'protection.bunny_library_id', '' ) );
		if ( ! $video || ! $lib ) {
			return '';
		}
		$url = 'https://iframe.mediadelivery.net/embed/' . $lib . '/' . $video . '?autoplay=false&preload=true&responsive=true';
		$key = (string) $this->settings->get( 'protection.bunny_token_key', '' );
		if ( $key && $this->settings->enabled( 'protection.secure_streaming_with_bunny_stream' ) ) {
			$exp  = time() + $this->vault->ttl();
			$url .= '&token=' . hash( 'sha256', $key . $video . $exp ) . '&expires=' . $exp;
		}
		return $url;
	}

	/* ------------------------------------------------------------------ REST */

	public function routes() {
		$signed_in = function () {
			return is_user_logged_in();
		};
		register_rest_route(
			self::NS,
			'/protect/embed',
			array(
				'methods'             => 'POST',
				'permission_callback' => $signed_in,
				'callback'            => function ( WP_REST_Request $r ) {
					$url = Secret_Box::open( (string) $r->get_param( 'token' ) );
					if ( ! $url ) {
						return new \WP_Error( 'bad_token', __( 'This video link is not valid. Reload the page.', 'yalla-lms' ), array( 'status' => 400 ) );
					}
					return array( 'src' => $url );
				},
			)
		);
		register_rest_route(
			self::NS,
			'/protect/link',
			array(
				'methods'             => 'POST',
				'permission_callback' => $signed_in,
				'callback'            => function ( WP_REST_Request $r ) {
					$att = (int) $r->get_param( 'id' );
					if ( ! $att || 'attachment' !== get_post_type( $att ) || ! apply_filters( 'yalla_lms_can_open_file', true, $att, wp_get_current_user() ) ) {
						return new \WP_Error( 'no_access', __( 'You don’t have access to this file.', 'yalla-lms' ), array( 'status' => 403 ) );
					}
					return array( 'src' => $this->vault->signed( $att ) );
				},
			)
		);
		register_rest_route(
			self::NS,
			'/protect/report',
			array(
				'methods'             => 'POST',
				'permission_callback' => $signed_in,
				'callback'            => function ( WP_REST_Request $r ) {
					$event = sanitize_key( (string) $r->get_param( 'event' ) );
					if ( ! in_array( $event, array( 'tamper', 'devtools', 'screenshot_key', 'print' ), true ) ) {
						return array( 'ok' => false );
					}
					$k = 'yalla_rep_' . get_current_user_id() . '_' . $event;
					if ( get_transient( $k ) ) {
						return array( 'ok' => true );
					}
					set_transient( $k, 1, 10 * MINUTE_IN_SECONDS );
					global $wpdb;
					$wpdb->insert( // phpcs:ignore WordPress.DB
						Installer::table( 'auth_log' ),
						array(
							'created_at'     => gmdate( 'Y-m-d H:i:s' ),
							'event'          => 'protect_' . $event,
							'channel'        => 'browser',
							'target_masked'  => substr( esc_url_raw( (string) $r->get_param( 'page' ) ), 0, 120 ),
							'user_id'        => get_current_user_id(),
							'ip'             => Watermark::ip(),
							'ok'             => 0,
							'http_status'    => 0,
							'provider_error' => '',
							'explanation'    => '',
						)
					);
					do_action( 'yalla_lms_protection_event', $event, get_current_user_id() );
					return array( 'ok' => true );
				},
			)
		);
	}
}
