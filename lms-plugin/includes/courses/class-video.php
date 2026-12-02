<?php
/**
 * Lesson and course-intro videos: one shape for every source, rendered
 * through the protected player.
 *
 * Shape: { source, id, url, embed, shortcode, runtime (seconds), poster (attachment id) }
 * Sources: html5 (uploaded file), youtube, vimeo, bunny (video GUID), external (direct file URL),
 *          embedded (iframe code), shortcode.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Courses;

defined( 'ABSPATH' ) || exit;

final class Video {

	const SOURCES = array( 'html5', 'youtube', 'vimeo', 'bunny', 'external', 'embedded', 'shortcode' );

	/** Settings › Course › Preferred Video Source labels => source keys. */
	const SOURCE_LABELS = array(
		'HTML 5 (mp4)' => 'html5',
		'External URL' => 'external',
		'YouTube'      => 'youtube',
		'Vimeo'        => 'vimeo',
		'Embedded'     => 'embedded',
		'Shortcode'    => 'shortcode',
		'Bunny Stream' => 'bunny',
	);

	/** Sources instructors may pick (Settings › Course › Preferred Video Source). */
	public static function allowed_sources() {
		$out = array();
		foreach ( (array) yalla_lms()->settings()->get( 'course.preferred_video_source', array() ) as $label ) {
			if ( isset( self::SOURCE_LABELS[ $label ] ) ) {
				$out[] = self::SOURCE_LABELS[ $label ];
			}
		}
		return $out;
	}

	public static function sanitize( array $v ) {
		$source = isset( $v['source'] ) && in_array( $v['source'], self::SOURCES, true ) ? $v['source'] : '';
		$out    = array(
			'source'    => $source,
			'id'        => 0,
			'url'       => '',
			'embed'     => '',
			'shortcode' => '',
			'runtime'   => isset( $v['runtime'] ) ? max( 0, (int) $v['runtime'] ) : 0,
			'poster'    => isset( $v['poster'] ) ? absint( $v['poster'] ) : 0,
		);
		switch ( $source ) {
			case 'html5':
				$out['id'] = isset( $v['id'] ) ? absint( $v['id'] ) : 0;
				break;
			case 'youtube':
			case 'vimeo':
			case 'external':
				$out['url'] = isset( $v['url'] ) ? esc_url_raw( trim( (string) $v['url'] ) ) : '';
				break;
			case 'bunny':
				$out['url'] = isset( $v['url'] ) ? preg_replace( '/[^a-f0-9-]/i', '', (string) $v['url'] ) : '';
				break;
			case 'embedded':
				$out['embed'] = isset( $v['embed'] ) ? wp_kses(
					(string) $v['embed'],
					array(
						'iframe' => array(
							'src'             => true,
							'width'           => true,
							'height'          => true,
							'allow'           => true,
							'allowfullscreen' => true,
							'frameborder'     => true,
							'title'           => true,
							'loading'         => true,
							'referrerpolicy'  => true,
						),
					)
				) : '';
				break;
			case 'shortcode':
				$out['shortcode'] = isset( $v['shortcode'] ) ? sanitize_text_field( (string) $v['shortcode'] ) : '';
				break;
		}
		if ( ! self::has( $out ) ) {
			$out['source'] = '';
		}
		return $out;
	}

	public static function has( $v ) {
		if ( empty( $v['source'] ) ) {
			return false;
		}
		switch ( $v['source'] ) {
			case 'html5':
				return ! empty( $v['id'] );
			case 'embedded':
				return ! empty( $v['embed'] );
			case 'shortcode':
				return ! empty( $v['shortcode'] );
			default:
				return ! empty( $v['url'] );
		}
	}

	/** Short label for the builder ("YouTube · dQw4w9WgXcQ"). */
	public static function label( $v ) {
		if ( ! self::has( $v ) ) {
			return '';
		}
		$names  = array(
			'html5'     => __( 'Uploaded video', 'yalla-lms' ),
			'youtube'   => 'YouTube',
			'vimeo'     => 'Vimeo',
			'bunny'     => 'Bunny Stream',
			'external'  => __( 'External file', 'yalla-lms' ),
			'embedded'  => __( 'Embed code', 'yalla-lms' ),
			'shortcode' => __( 'Shortcode', 'yalla-lms' ),
		);
		$detail = '';
		if ( 'html5' === $v['source'] ) {
			$detail = get_the_title( $v['id'] );
		} elseif ( in_array( $v['source'], array( 'youtube', 'vimeo', 'external' ), true ) ) {
			$detail = preg_replace( '~^https?://(www\.)?~', '', $v['url'] );
		} elseif ( 'bunny' === $v['source'] ) {
			$detail = substr( $v['url'], 0, 8 ) . '…';
		}
		return trim( $names[ $v['source'] ] . ( $detail ? ' · ' . $detail : '' ) );
	}

	/**
	 * HTML for the player. Uses the protected player for every source it can.
	 *
	 * @param array  $v      Video.
	 * @param string $title  Accessible title.
	 * @param bool   $is_public Marketing video (course intro): visitors see it too.
	 */
	public static function render( $v, $title = '', $is_public = false ) {
		if ( ! self::has( $v ) ) {
			return '';
		}
		if ( $is_public && ! is_user_logged_in() ) {
			return self::render_public( $v );
		}
		$protection = yalla_lms()->protection();
		$poster     = ! empty( $v['poster'] ) ? (string) wp_get_attachment_image_url( $v['poster'], 'large' ) : '';
		$args       = array(
			'title'  => $title,
			'poster' => $poster,
		);
		switch ( $v['source'] ) {
			case 'html5':
				return $protection ? $protection->render_video( $args + array( 'id' => $v['id'] ) ) : wp_video_shortcode( array( 'src' => wp_get_attachment_url( $v['id'] ) ) );
			case 'youtube':
			case 'vimeo':
				if ( $protection && self::yalla_player_for( $v['source'] ) ) {
					return $protection->render_video( $args + array( 'url' => $v['url'] ) );
				}
				$html = (string) wp_oembed_get( $v['url'] );
				if ( '' === $html ) {
					// oEmbed unreachable: the host's own embed address still plays.
					$embed = \YallaLMS\Protection\Protection::embed_url( $v['url'] );
					$html  = $embed ? '<div class="yl-public-video"><iframe src="' . esc_url( $embed ) . '" title="' . esc_attr( $title ) . '" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>' : '';
				}
				return $html;
			case 'bunny':
				return $protection ? $protection->render_video( $args + array( 'bunny' => $v['url'] ) ) : '';
			case 'external':
				if ( $protection ) {
					return $protection->render_video( $args + array( 'file' => $v['url'] ) );
				}
				return '<div class="yl-public-video"><video controls playsinline preload="metadata" src="' . esc_url( $v['url'] ) . '"' . ( $poster ? ' poster="' . esc_url( $poster ) . '"' : '' ) . '></video></div>';
			case 'embedded':
				$hosted = self::hosted_in_embed( $v['embed'] );
				if ( $protection && $hosted ) {
					return self::render(
						array_merge(
							$v,
							array(
								'source' => $hosted['source'],
								'url'    => $hosted['url'],
							)
						),
						$title
					);
				}
				return '<div class="yl-protect yl-player yl-embed-raw" data-yl-protect="video" style="--yl-ratio:16/9">' . $v['embed'] . '</div>' . ( $protection ? self::activate( $protection ) : '' );
			case 'shortcode':
				return do_shortcode( $v['shortcode'] );
		}
		return '';
	}

	/**
	 * Embed code that is only a YouTube or Vimeo frame plays in the Yalla player like a pasted link.
	 *
	 * @param string $embed Sanitised embed code.
	 * @return array|null { source, url }
	 */
	private static function hosted_in_embed( $embed ) {
		if ( ! preg_match( '~<iframe[^>]+src=["\']([^"\']+)["\']~i', (string) $embed, $m ) ) {
			return null;
		}
		$src = html_entity_decode( $m[1], ENT_QUOTES );
		if ( preg_match( '~(youtube(?:-nocookie)?\.com|youtu\.be)/~i', $src ) ) {
			return array(
				'source' => 'youtube',
				'url'    => $src,
			);
		}
		if ( preg_match( '~player\.vimeo\.com/video/\d+~i', $src ) ) {
			return array(
				'source' => 'vimeo',
				'url'    => $src,
			);
		}
		return null;
	}

	/** Whether the Yalla player plays this host (Settings › Course › Video). */
	private static function yalla_player_for( $source ) {
		return in_array( $source, array( 'youtube', 'vimeo' ), true ) && yalla_lms()->settings()->enabled( 'course.use_yalla_player_for_' . $source );
	}

	/** Visitors: the Yalla player without a watermark (there is no student to mark). */
	private static function render_public( $v ) {
		$poster     = ! empty( $v['poster'] ) ? (string) wp_get_attachment_image_url( $v['poster'], 'large' ) : '';
		$protection = yalla_lms()->protection();
		$args       = array(
			'title'  => __( 'Course introduction', 'yalla-lms' ),
			'poster' => $poster,
			'public' => true,
		);
		if ( 'embedded' === $v['source'] ) {
			$hosted = self::hosted_in_embed( $v['embed'] );
			if ( $hosted ) {
				$v = array_merge( $v, $hosted );
			}
		}
		if ( $protection ) {
			if ( self::yalla_player_for( $v['source'] ) ) {
				return $protection->render_video( $args + array( 'url' => $v['url'] ) );
			}
			if ( 'html5' === $v['source'] && ! \YallaLMS\Protection\Vault::is_protected( $v['id'] ) ) {
				return $protection->render_video( $args + array( 'file' => (string) wp_get_attachment_url( $v['id'] ) ) );
			}
			if ( 'external' === $v['source'] ) {
				return $protection->render_video( $args + array( 'file' => $v['url'] ) );
			}
		}
		switch ( $v['source'] ) {
			case 'youtube':
			case 'vimeo':
				$embed = \YallaLMS\Protection\Protection::embed_url( $v['url'] );
				return $embed ? '<div class="yl-public-video"><iframe src="' . esc_url( $embed ) . '" title="' . esc_attr__( 'Course introduction', 'yalla-lms' ) . '" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>' : '';
			case 'html5':
				if ( \YallaLMS\Protection\Vault::is_protected( $v['id'] ) ) {
					return '';
				}
				return '<div class="yl-public-video"><video controls playsinline preload="metadata" src="' . esc_url( (string) wp_get_attachment_url( $v['id'] ) ) . '"' . ( $poster ? ' poster="' . esc_url( $poster ) . '"' : '' ) . '></video></div>';
			case 'external':
				return '<div class="yl-public-video"><video controls playsinline preload="metadata" src="' . esc_url( $v['url'] ) . '"></video></div>';
			case 'bunny':
				$lib = preg_replace( '/[^0-9]/', '', (string) yalla_lms()->settings()->get( 'protection.bunny_library_id', '' ) );
				return $lib ? '<div class="yl-public-video"><iframe src="' . esc_url( 'https://iframe.mediadelivery.net/embed/' . $lib . '/' . $v['url'] ) . '" allow="autoplay; encrypted-media; fullscreen" allowfullscreen loading="lazy"></iframe></div>' : '';
			case 'embedded':
				return '<div class="yl-public-video">' . $v['embed'] . '</div>';
			case 'shortcode':
				return do_shortcode( $v['shortcode'] );
		}
		return '';
	}

	private static function activate( $protection ) {
		$protection->activate( 'video' );
		return '';
	}

	/** "1:05:30" / "12:04". */
	public static function runtime_label( $seconds ) {
		$seconds = (int) $seconds;
		if ( $seconds <= 0 ) {
			return '';
		}
		$h = intdiv( $seconds, 3600 );
		$m = intdiv( $seconds % 3600, 60 );
		$s = $seconds % 60;
		return $h ? sprintf( '%d:%02d:%02d', $h, $m, $s ) : sprintf( '%d:%02d', $m, $s );
	}
}
