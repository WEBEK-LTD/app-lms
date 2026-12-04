<?php
/**
 * Charts drawn on the server as inline SVG (plot area) with HTML labels,
 * so they stay sharp at any width, follow the light and dark colour tokens
 * (--brand, --line, --chip…) and read correctly right to left. No chart
 * library and nothing loaded from elsewhere.
 *
 * Every mark carries data-tip="…" (the hover tooltip, assets/js/results)
 * and a <title> for screen readers; every chart has a text alternative.
 *
 * Package WP4 (statistics) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Stats;

defined( 'ABSPATH' ) || exit;

final class Charts {

	const W = 600;

	/** A "nice" top for an axis: 1, 2, 2.5, 5 or 10 times a power of ten. */
	public static function nice_max( $v ) {
		$v = max( 1, (float) $v );
		$p = pow( 10, floor( log10( $v ) ) );
		foreach ( array( 1, 2, 2.5, 5, 10 ) as $m ) {
			if ( $m * $p >= $v ) {
				return $m * $p;
			}
		}
		return 10 * $p;
	}

	private static function num( $v ) {
		$v = round( (float) $v, 1 );
		return number_format_i18n( $v, floor( $v ) === $v ? 0 : 1 );
	}

	/**
	 * Columns, optionally stacked (for example passed + failed per day).
	 *
	 * @param array $points [ { label, values: number[], tip } ] in axis order.
	 * @param array $series [ { name, class } ] class: brand | mut | warn | bad | ok.
	 * @param array $o      height, ticks (how many x labels), unit ('%' or ''), max, title.
	 * @return string HTML.
	 */
	public static function columns( array $points, array $series, array $o = array() ) {
		$h     = (int) ( $o['height'] ?? 220 );
		$n     = max( 1, count( $points ) );
		$top   = 0;
		$total = 0;
		foreach ( $points as $p ) {
			$sum    = array_sum( array_map( 'floatval', (array) $p['values'] ) );
			$top    = max( $top, $sum );
			$total += $sum;
		}
		$max  = isset( $o['max'] ) ? (float) $o['max'] : self::nice_max( $top );
		$unit = (string) ( $o['unit'] ?? '' );
		$bw   = self::W / $n;
		$gap  = $n > 40 ? 0.12 : ( $n > 14 ? 0.2 : 0.28 );
		$svg  = '<svg class="yr-svg" viewBox="0 0 ' . self::W . ' ' . $h . '" preserveAspectRatio="none" aria-hidden="true">';
		$svg .= self::grid( $h );
		foreach ( array_values( $points ) as $i => $p ) {
			$y = $h;
			$x = $i * $bw + $bw * $gap / 2;
			$w = max( 1, $bw * ( 1 - $gap ) );
			foreach ( array_values( (array) $p['values'] ) as $si => $v ) {
				$v = (float) $v;
				if ( $v <= 0 ) {
					continue;
				}
				$bh   = max( 1.5, $v / $max * ( $h - 6 ) );
				$y   -= $bh;
				$cls  = $series[ $si ]['class'] ?? 'brand';
				$svg .= '<rect class="yr-m ' . esc_attr( $cls ) . '" x="' . round( $x, 2 ) . '" y="' . round( $y, 2 ) . '" width="' . round( $w, 2 ) . '" height="' . round( max( 0.5, $bh - ( $si ? 1.2 : 0 ) ), 2 ) . '" rx="1.5"></rect>';
			}
			$svg .= '<rect class="yr-hit" x="' . round( $i * $bw, 2 ) . '" y="0" width="' . round( $bw, 2 ) . '" height="' . $h . '" data-tip="' . esc_attr( (string) ( $p['tip'] ?? '' ) ) . '"><title>' . esc_html( (string) ( $p['tip'] ?? '' ) ) . '</title></rect>';
		}
		$svg .= '</svg>';
		if ( ! $total ) {
			return self::empty_box( $o['empty'] ?? __( 'No data in this range', 'yalla-exams' ), $h );
		}
		return self::frame( $svg, $points, $max, $unit, $h, (int) ( $o['ticks'] ?? 6 ), $series, (string) ( $o['title'] ?? '' ) );
	}

	/**
	 * A line (with a soft area) for one value over time; gaps for missing points.
	 *
	 * @param array $points [ { label, value|null, tip } ].
	 * @param array $o      height, unit, max, ticks, title.
	 * @return string HTML.
	 */
	public static function line( array $points, array $o = array() ) {
		$h    = (int) ( $o['height'] ?? 220 );
		$vals = array_filter(
			array_column( $points, 'value' ),
			function ( $v ) {
				return null !== $v;
			}
		);
		if ( ! $vals ) {
			return self::empty_box( $o['empty'] ?? __( 'No data in this range', 'yalla-exams' ), $h );
		}
		$max  = isset( $o['max'] ) ? (float) $o['max'] : self::nice_max( max( $vals ) );
		$n    = max( 1, count( $points ) );
		$step = self::W / $n;
		$svg  = '<svg class="yr-svg" viewBox="0 0 ' . self::W . ' ' . $h . '" preserveAspectRatio="none" aria-hidden="true">' . self::grid( $h );
		$runs = array();
		$cur  = array();
		foreach ( array_values( $points ) as $i => $p ) {
			if ( null === $p['value'] ) {
				if ( $cur ) {
					$runs[] = $cur;
				}
				$cur = array();
				continue;
			}
			$cur[] = array( round( $i * $step + $step / 2, 2 ), round( $h - (float) $p['value'] / $max * ( $h - 8 ), 2 ) );
		}
		if ( $cur ) {
			$runs[] = $cur;
		}
		foreach ( $runs as $run ) {
			$pts = implode(
				' ',
				array_map(
					function ( $xy ) {
						return $xy[0] . ',' . $xy[1];
					},
					$run
				)
			);
			if ( count( $run ) > 1 ) {
				$svg .= '<polygon class="yr-area" points="' . esc_attr( $run[0][0] . ',' . $h . ' ' . $pts . ' ' . end( $run )[0] . ',' . $h ) . '"></polygon>';
			}
			$svg .= '<polyline class="yr-line" points="' . esc_attr( $pts ) . '" vector-effect="non-scaling-stroke"></polyline>';
			if ( 1 === count( $run ) ) {
				$svg .= '<line class="yr-line" x1="' . ( $run[0][0] - 3 ) . '" y1="' . $run[0][1] . '" x2="' . ( $run[0][0] + 3 ) . '" y2="' . $run[0][1] . '" vector-effect="non-scaling-stroke"></line>';
			}
		}
		foreach ( array_values( $points ) as $i => $p ) {
			$svg .= '<rect class="yr-hit yr-hit-x" x="' . round( $i * $step, 2 ) . '" y="0" width="' . round( $step, 2 ) . '" height="' . $h . '" data-tip="' . esc_attr( (string) ( $p['tip'] ?? '' ) ) . '"><title>' . esc_html( (string) ( $p['tip'] ?? '' ) ) . '</title></rect>';
		}
		$svg .= '</svg>';
		return self::frame( $svg, $points, $max, (string) ( $o['unit'] ?? '' ), $h, (int) ( $o['ticks'] ?? 6 ), array(), (string) ( $o['title'] ?? '' ) );
	}

	/**
	 * A ring with a big number in its middle (share of a whole).
	 *
	 * @param array  $parts [ { label, value, class } ].
	 * @param string $big   Text in the middle.
	 * @param string $small Under it.
	 * @return string HTML.
	 */
	public static function donut( array $parts, $big, $small = '' ) {
		$total = array_sum( array_map( 'floatval', array_column( $parts, 'value' ) ) );
		$r     = 42;
		$c     = 2 * M_PI * $r;
		$svg   = '<svg class="yr-donut-svg" viewBox="0 0 100 100" aria-hidden="true"><circle class="yr-track" cx="50" cy="50" r="' . $r . '"></circle>';
		$off   = 0.0;
		$shown = array_filter(
			$parts,
			function ( $p ) {
				return (float) $p['value'] > 0;
			}
		);
		$gap   = count( $shown ) > 1 ? 1.6 : 0;
		foreach ( $parts as $p ) {
			$v = (float) $p['value'];
			if ( $v <= 0 || ! $total ) {
				continue;
			}
			$len  = max( 0.5, $v / $total * $c - $gap );
			$tip  = $p['label'] . ': ' . number_format_i18n( $v ) . ' (' . round( $v * 100 / $total ) . '%)';
			$svg .= '<circle class="yr-seg ' . esc_attr( (string) $p['class'] ) . '" cx="50" cy="50" r="' . $r . '" stroke-dasharray="' . round( $len, 3 ) . ' ' . round( $c, 3 ) . '" stroke-dashoffset="' . round( -$off, 3 ) . '" data-tip="' . esc_attr( $tip ) . '"><title>' . esc_html( $tip ) . '</title></circle>';
			$off += $v / $total * $c;
		}
		$svg   .= '</svg>';
		$legend = '';
		foreach ( $parts as $p ) {
			$legend .= '<li><i class="sw ' . esc_attr( (string) $p['class'] ) . '"></i><span>' . esc_html( (string) $p['label'] ) . '</span><b>' . esc_html( number_format_i18n( (float) $p['value'] ) ) . '</b></li>';
		}
		return '<div class="yr-donut"><div class="yr-donut-fig">' . $svg . '<div class="yr-donut-c"><b>' . esc_html( (string) $big ) . '</b>' . ( '' !== $small ? '<span>' . esc_html( (string) $small ) . '</span>' : '' ) . '</div></div><ul class="yr-donut-lg">' . $legend . '</ul></div>';
	}

	/**
	 * Horizontal bars as a list: label, bar, value.
	 *
	 * @param array $rows [ { label, value, max?, note?, class?, href?, tag? } ].
	 * @param array $o    unit, max.
	 * @return string HTML.
	 */
	public static function bars( array $rows, array $o = array() ) {
		if ( ! $rows ) {
			return '';
		}
		$unit = (string) ( $o['unit'] ?? '' );
		$max  = isset( $o['max'] ) ? (float) $o['max'] : max( 1, max( array_map( 'floatval', array_column( $rows, 'value' ) ) ) );
		$out  = '<ul class="yr-hbars">';
		foreach ( $rows as $r ) {
			$v     = (float) $r['value'];
			$w     = $max > 0 ? max( 0, min( 100, $v * 100 / $max ) ) : 0;
			$label = esc_html( (string) $r['label'] );
			if ( ! empty( $r['href'] ) ) {
				$label = '<a href="' . esc_url( $r['href'] ) . '">' . $label . '</a>';
			}
			$tip  = (string) $r['label'] . ': ' . self::num( $v ) . $unit . ( isset( $r['note'] ) && '' !== $r['note'] ? ' · ' . $r['note'] : '' );
			$out .= '<li data-tip="' . esc_attr( $tip ) . '"><span class="l" dir="auto">' . $label . ( ! empty( $r['tag'] ) ? ' <em class="yl-tag ok">' . esc_html( (string) $r['tag'] ) . '</em>' : '' ) . '</span><span class="b"><i class="' . esc_attr( (string) ( $r['class'] ?? 'brand' ) ) . '" style="width:' . esc_attr( round( $w, 2 ) ) . '%"></i></span><b>' . esc_html( self::num( $v ) . $unit ) . '</b>' . ( isset( $r['note'] ) && '' !== $r['note'] ? '<small>' . esc_html( (string) $r['note'] ) . '</small>' : '' ) . '</li>';
		}
		return $out . '</ul>';
	}

	/**
	 * When people finish exams: weekday rows, hour columns, darker = more.
	 *
	 * @param int[][] $grid [weekday 0 = Sunday][hour] => count.
	 * @return string HTML.
	 */
	public static function heatmap( array $grid ) {
		$max = 0;
		foreach ( $grid as $row ) {
			$max = max( $max, max( $row ) );
		}
		if ( ! $max ) {
			return self::empty_box( __( 'No finished attempts in this range', 'yalla-exams' ), 180 );
		}
		$start = (int) get_option( 'start_of_week', 1 );
		$out   = '<div class="yr-heat" role="table" aria-label="' . esc_attr__( 'Finished attempts by weekday and hour', 'yalla-exams' ) . '">';
		global $wp_locale;
		for ( $k = 0; $k < 7; $k++ ) {
			$d    = ( $start + $k ) % 7;
			$name = $wp_locale ? $wp_locale->get_weekday_abbrev( $wp_locale->get_weekday( $d ) ) : (string) $d;
			$out .= '<div class="r" role="row"><span class="d" role="rowheader">' . esc_html( $name ) . '</span>';
			for ( $hr = 0; $hr < 24; $hr++ ) {
				$v    = (int) $grid[ $d ][ $hr ];
				$lvl  = $v ? (int) ceil( $v / $max * 4 ) : 0;
				$tip  = $name . ' ' . sprintf( '%02d:00', $hr ) . ' · ' . sprintf( /* translators: %s: count */ _n( '%s attempt', '%s attempts', $v, 'yalla-exams' ), number_format_i18n( $v ) );
				$out .= '<i role="cell" class="l' . $lvl . '" data-tip="' . esc_attr( $tip ) . '"><span class="screen-reader-text">' . esc_html( $tip ) . '</span></i>';
			}
			$out .= '</div>';
		}
		$out .= '<div class="r h" aria-hidden="true"><span class="d"></span>';
		for ( $hr = 0; $hr < 24; $hr++ ) {
			$out .= '<i>' . ( 0 === $hr % 6 ? esc_html( sprintf( '%02d', $hr ) ) : '' ) . '</i>';
		}
		$out .= '</div><div class="yr-heat-lg" aria-hidden="true"><span>' . esc_html__( 'Fewer', 'yalla-exams' ) . '</span><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i><span>' . esc_html__( 'More', 'yalla-exams' ) . '</span></div></div>';
		return $out;
	}

	/* -------------------------------------------------------------- pieces */

	private static function grid( $h ) {
		$out = '<g class="yr-grid">';
		foreach ( array( 0.25, 0.5, 0.75 ) as $f ) {
			$y    = round( $h - $f * ( $h - 6 ), 1 );
			$out .= '<line x1="0" y1="' . $y . '" x2="' . self::W . '" y2="' . $y . '" vector-effect="non-scaling-stroke"></line>';
		}
		return $out . '<line class="base" x1="0" y1="' . ( $h - 0.5 ) . '" x2="' . self::W . '" y2="' . ( $h - 0.5 ) . '" vector-effect="non-scaling-stroke"></line></g>';
	}

	/** Y labels, the plot, X labels, legend. */
	private static function frame( $svg, array $points, $max, $unit, $h, $ticks, array $series, $title ) {
		$y = '<div class="yr-yax" aria-hidden="true">';
		foreach ( array( 1, 0.75, 0.5, 0.25, 0 ) as $f ) {
			$y .= '<span style="top:' . esc_attr( round( ( 1 - $f * ( $h - 6 ) / $h ) * 100, 2 ) ) . '%">' . esc_html( self::num( $max * $f ) . $unit ) . '</span>';
		}
		$y    .= '</div>';
		$n     = count( $points );
		$x     = '<div class="yr-xax" aria-hidden="true">';
		$ticks = max( 2, min( $ticks, $n ) );
		$at    = array();
		for ( $k = 0; $k < $ticks; $k++ ) {
			$at[ (int) round( $k * ( $n - 1 ) / max( 1, $ticks - 1 ) ) ] = true;
		}
		foreach ( array_values( $points ) as $i => $p ) {
			if ( isset( $at[ $i ] ) ) {
				$x .= '<span style="inset-inline-start:' . esc_attr( round( ( $i + 0.5 ) * 100 / $n, 3 ) ) . '%">' . esc_html( (string) $p['label'] ) . '</span>';
			}
		}
		$x  .= '</div>';
		$leg = '';
		if ( count( $series ) > 1 ) {
			$leg = '<div class="yr-lg">';
			foreach ( $series as $s ) {
				$leg .= '<span><i class="sw ' . esc_attr( (string) $s['class'] ) . '"></i>' . esc_html( (string) $s['name'] ) . '</span>';
			}
			$leg .= '</div>';
		}
		$alt = '';
		if ( '' !== $title ) {
			$alt = '<table class="screen-reader-text"><caption>' . esc_html( $title ) . '</caption><tbody>';
			foreach ( $points as $p ) {
				$alt .= '<tr><td>' . esc_html( (string) ( $p['tip'] ?? $p['label'] ) ) . '</td></tr>';
			}
			$alt .= '</tbody></table>';
		}
		return $leg . '<div class="yr-plot" style="--h:' . (int) $h . 'px">' . $y . '<div class="yr-area-box">' . $svg . '</div></div>' . $x . $alt;
	}

	private static function empty_box( $text, $h ) {
		return '<div class="yr-chart-empty" style="min-height:' . (int) $h . 'px"><span>' . esc_html( (string) $text ) . '</span></div>';
	}
}
