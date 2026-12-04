<?php
/**
 * Charts drawn here, on the server, with no outside library: columns (HTML
 * bars), lines and areas (SVG paths), a donut (SVG ring) and answer bars.
 *
 * Every chart carries its numbers in a table for screen readers (the drawing
 * is hidden from them), a tooltip per mark (front.js; the title attribute
 * without it), and follows the theme's light and dark tokens through CSS
 * classes (yxf-c-b brand, yxf-c-1 … yxf-c-8 series, yxf-c-ok / yxf-c-bad status).
 * Right to left, time runs from the right.
 *
 * Package WP5 (front end) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Frontend;

defined( 'ABSPATH' ) || exit;

final class Charts {

	/** A number for display (western digits, up to 2 decimals). */
	public static function num( $v, $dec = 1 ) {
		$v = round( (float) $v, $dec );
		return number_format( $v, ( floor( $v ) === $v ) ? 0 : $dec, '.', ',' );
	}

	/** Rounded upper bound for an axis. */
	private static function nice_max( $max ) {
		if ( $max <= 0 ) {
			return 1;
		}
		$p    = pow( 10, floor( log10( $max ) ) );
		$step = array( 1, 2, 2.5, 5, 10 );
		foreach ( $step as $s ) {
			if ( $s * $p >= $max ) {
				return $s * $p;
			}
		}
		return 10 * $p;
	}

	/** The table screen readers read instead of the drawing. */
	private static function table( $caption, array $head, array $rows ) {
		$h = '<table class="yxf-sr"><caption>' . esc_html( $caption ) . '</caption><thead><tr>';
		foreach ( $head as $c ) {
			$h .= '<th scope="col">' . esc_html( $c ) . '</th>';
		}
		$h .= '</tr></thead><tbody>';
		foreach ( $rows as $r ) {
			$h .= '<tr>';
			foreach ( array_values( $r ) as $i => $c ) {
				$h .= 0 === $i ? '<th scope="row">' . esc_html( $c ) . '</th>' : '<td>' . esc_html( $c ) . '</td>';
			}
			$h .= '</tr>';
		}
		return $h . '</tbody></table>';
	}

	/** Y axis ticks (0, half, max) as HTML. */
	private static function y_axis( $max, $unit ) {
		$h = '<div class="yxf-ch-y" aria-hidden="true">';
		foreach ( array( $max, $max / 2, 0 ) as $t ) {
			$h .= '<span>' . esc_html( self::num( $t ) . $unit ) . '</span>';
		}
		return $h . '</div>';
	}

	/**
	 * Columns: one bar per item.
	 *
	 * @param array $items [ [ label, value, tip? ] ].
	 * @param array $o     title, unit ('' | '%'), max, tone (b | 1…8), every (show every Nth label), empty.
	 * @return string HTML.
	 */
	public static function columns( array $items, array $o = array() ) {
		$o    = wp_parse_args(
			$o,
			array(
				'title' => '',
				'unit'  => '',
				'max'   => 0,
				'tone'  => 'b',
				'every' => 0,
				'value' => __( 'Value', 'yalla-exams' ),
				'label' => __( 'Label', 'yalla-exams' ),
			)
		);
		$vals = array_map( 'floatval', wp_list_pluck( $items, 1 ) );
		$max  = $o['max'] ? (float) $o['max'] : self::nice_max( $vals ? max( $vals ) : 0 );
		// Counts: whole numbers on the axis (its middle line too).
		$ints = ! array_filter(
			$vals,
			function ( $v ) {
				return floor( $v ) !== $v;
			}
		);
		while ( ! $o['max'] && $ints && floor( $max / 2 ) !== $max / 2 ) {
			$max *= 2;
		}
		$n     = count( $items );
		$every = $o['every'] ? (int) $o['every'] : max( 1, (int) ceil( $n / 6 ) );
		$tone  = sanitize_html_class( (string) $o['tone'] );
		$h     = '<figure class="yxf-ch yxf-ch-cols"' . ( $n > 20 ? ' data-dense' : '' ) . '>';
		$h    .= '<div class="yxf-ch-plot" aria-hidden="true">' . self::y_axis( $max, $o['unit'] ) . '<div class="yxf-ch-area"><div class="yxf-ch-grid"><i></i><i></i><i></i></div><div class="yxf-ch-bars">';
		$rows  = array();
		foreach ( array_values( $items ) as $i => $it ) {
			$v      = (float) $it[1];
			$tip    = isset( $it[2] ) ? (string) $it[2] : $it[0] . ': ' . self::num( $v ) . $o['unit'];
			$pct    = $max > 0 ? max( 0, min( 100, $v / $max * 100 ) ) : 0;
			$h     .= '<div class="yxf-ch-col" data-tip="' . esc_attr( $tip ) . '" title="' . esc_attr( $tip ) . '"><b class="yxf-c-' . esc_attr( $tone ) . ( $v > 0 ? '' : ' is-zero' ) . '" style="height:' . esc_attr( round( $pct, 2 ) ) . '%"></b></div>';
			$rows[] = array( (string) $it[0], self::num( $v ) . $o['unit'] );
		}
		$h .= '</div></div></div><div class="yxf-ch-x" aria-hidden="true">';
		foreach ( array_values( $items ) as $i => $it ) {
			// Every other label is marked: narrow charts hide those.
			$h .= 0 === $i % $every ? '<span' . ( 1 === ( $i / $every ) % 2 ? ' data-odd' : '' ) . '>' . esc_html( (string) $it[0] ) . '</span>' : '<span></span>';
		}
		$h .= '</div>' . self::table( (string) $o['title'], array( $o['label'], $o['value'] ), $rows ) . '</figure>';
		return $h;
	}

	/**
	 * Lines over the same points (one axis).
	 *
	 * @param array $labels X labels.
	 * @param array $series [ [ name, values[], slot (b|1…8) ] ].
	 * @param array $o      title, unit, max, area (bool), every.
	 * @return string HTML.
	 */
	public static function lines( array $labels, array $series, array $o = array() ) {
		$o     = wp_parse_args(
			$o,
			array(
				'title' => '',
				'unit'  => '',
				'max'   => 0,
				'area'  => false,
				'every' => 0,
			)
		);
		$n     = count( $labels );
		$all   = array();
		$every = $o['every'] ? (int) $o['every'] : max( 1, (int) ceil( $n / 5 ) );
		// A step that also lands on the last point, when one fits.
		if ( ! $o['every'] && $n > 2 ) {
			$last = max( 1, (int) ceil( ( $n - 1 ) / 3 ) );
			for ( $e = max( 1, (int) ceil( ( $n - 1 ) / 5 ) ); $e <= $last; $e++ ) {
				if ( 0 === ( $n - 1 ) % $e ) {
					$every = $e;
					break;
				}
			}
		}
		foreach ( $series as $s ) {
			$all = array_merge( $all, array_map( 'floatval', $s[1] ) );
		}
		$max  = $o['max'] ? (float) $o['max'] : self::nice_max( $all ? max( $all ) : 0 );
		$rtl  = is_rtl();
		$x    = function ( $i ) use ( $n, $rtl ) {
			$p = $n > 1 ? $i / ( $n - 1 ) * 100 : 50;
			return $rtl ? 100 - $p : $p;
		};
		$y    = function ( $v ) use ( $max ) {
			return 100 - max( 0, min( 100, (float) $v / $max * 100 ) );
		};
		$svg  = '<svg class="yxf-ch-svg" viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">';
		$dots = '';
		foreach ( $series as $si => $s ) {
			$slot = sanitize_html_class( (string) ( $s[2] ?? 'b' ) );
			$pts  = array();
			foreach ( array_values( $s[1] ) as $i => $v ) {
				if ( null === $v ) {
					continue;
				}
				$pts[] = array( $x( $i ), $y( $v ), (float) $v, $i );
			}
			if ( ! $pts ) {
				continue;
			}
			$d = '';
			foreach ( $pts as $k => $p ) {
				$d .= ( $k ? 'L' : 'M' ) . round( $p[0], 3 ) . ' ' . round( $p[1], 3 );
			}
			if ( $o['area'] && 1 === count( $series ) && count( $pts ) > 1 ) {
				$last = end( $pts );
				$svg .= '<path class="yxf-ch-fill yxf-c-' . esc_attr( $slot ) . '" d="' . esc_attr( $d . 'L' . round( $last[0], 3 ) . ' 100L' . round( $pts[0][0], 3 ) . ' 100Z' ) . '"/>';
			}
			$svg .= '<path class="yxf-ch-line yxf-c-' . esc_attr( $slot ) . '" d="' . esc_attr( $d ) . '" vector-effect="non-scaling-stroke"/>';
			$show = count( $pts ) <= 40;
			foreach ( $pts as $p ) {
				$tip   = ( count( $series ) > 1 ? $s[0] . ' · ' : '' ) . ( $labels[ $p[3] ] ?? '' ) . ': ' . self::num( $p[2] ) . $o['unit'];
				$dots .= '<i class="yxf-ch-dot yxf-c-' . esc_attr( $slot ) . ( $show ? '' : ' is-quiet' ) . '" style="left:' . esc_attr( round( $p[0], 3 ) ) . '%;top:' . esc_attr( round( $p[1], 3 ) ) . '%" data-tip="' . esc_attr( $tip ) . '" title="' . esc_attr( $tip ) . '"></i>';
			}
		}
		$svg .= '</svg>';
		$h    = '<figure class="yxf-ch yxf-ch-lines"><div class="yxf-ch-plot" aria-hidden="true">' . self::y_axis( $max, $o['unit'] ) . '<div class="yxf-ch-area"><div class="yxf-ch-grid"><i></i><i></i><i></i></div>' . $svg . $dots . '</div></div><div class="yxf-ch-x" aria-hidden="true">';
		foreach ( $labels as $i => $l ) {
			$show = 0 === $i % $every || ( $i === $n - 1 && $i % $every >= $every * 0.8 );
			$h   .= $show ? '<span' . ( 0 === $i % $every && 1 === ( $i / $every ) % 2 && $i !== $n - 1 ? ' data-odd' : '' ) . '>' . esc_html( (string) $l ) . '</span>' : '<span></span>';
		}
		$h .= '</div>';
		if ( count( $series ) > 1 ) {
			$h .= '<ul class="yxf-legend" aria-hidden="true">';
			foreach ( $series as $s ) {
				$h .= '<li><i class="yxf-c-' . esc_attr( sanitize_html_class( (string) ( $s[2] ?? 'b' ) ) ) . '"></i>' . esc_html( (string) $s[0] ) . '</li>';
			}
			$h .= '</ul>';
		}
		$head = array( __( 'Date', 'yalla-exams' ) );
		foreach ( $series as $s ) {
			$head[] = (string) $s[0];
		}
		$rows = array();
		foreach ( $labels as $i => $l ) {
			$r = array( (string) $l );
			foreach ( $series as $s ) {
				$r[] = isset( $s[1][ $i ] ) && null !== $s[1][ $i ] ? self::num( $s[1][ $i ] ) . $o['unit'] : '—';
			}
			$rows[] = $r;
		}
		return $h . self::table( (string) $o['title'], $head, $rows ) . '</figure>';
	}

	/**
	 * A donut with its legend.
	 *
	 * @param array $parts  [ [ label, value, slot ] ].
	 * @param array $o      title, center (big text), sub (small text under it).
	 * @return string HTML.
	 */
	public static function donut( array $parts, array $o = array() ) {
		$o     = wp_parse_args(
			$o,
			array(
				'title'  => '',
				'center' => '',
				'sub'    => '',
			)
		);
		$total = array_sum( array_map( 'floatval', wp_list_pluck( $parts, 1 ) ) );
		$r     = 15.915494; // Circumference 100.
		$svg   = '<svg class="yxf-donut-svg" viewBox="0 0 42 42" focusable="false"><circle class="yxf-donut-track" cx="21" cy="21" r="' . $r . '"/>';
		$off   = 25;
		$gap   = count( array_filter( wp_list_pluck( $parts, 1 ) ) ) > 1 ? 0.8 : 0;
		foreach ( $parts as $p ) {
			$v = $total > 0 ? (float) $p[1] / $total * 100 : 0;
			if ( $v <= 0 ) {
				continue;
			}
			$len  = max( 0.01, $v - $gap );
			$svg .= '<circle class="yxf-donut-seg yxf-c-' . esc_attr( sanitize_html_class( (string) $p[2] ) ) . '" cx="21" cy="21" r="' . $r . '" stroke-dasharray="' . esc_attr( round( $len, 3 ) . ' ' . round( 100 - $len, 3 ) ) . '" stroke-dashoffset="' . esc_attr( round( $off, 3 ) ) . '"><title>' . esc_html( $p[0] . ': ' . self::num( $p[1], 0 ) . ' (' . self::num( $v, 0 ) . '%)' ) . '</title></circle>';
			$off -= $v;
		}
		$svg .= '</svg>';
		$h    = '<figure class="yxf-ch yxf-donut"><div class="yxf-donut-ring" aria-hidden="true">' . $svg . '<div class="yxf-donut-c"><b>' . esc_html( (string) $o['center'] ) . '</b>' . ( '' !== $o['sub'] ? '<span>' . esc_html( (string) $o['sub'] ) . '</span>' : '' ) . '</div></div><ul class="yxf-legend yxf-legend-v" aria-hidden="true">';
		$rows = array();
		foreach ( $parts as $p ) {
			$pct    = $total > 0 ? (float) $p[1] / $total * 100 : 0;
			$h     .= '<li><i class="yxf-c-' . esc_attr( sanitize_html_class( (string) $p[2] ) ) . '"></i><span>' . esc_html( (string) $p[0] ) . '</span><b>' . esc_html( self::num( $p[1], 0 ) ) . '</b><em>' . esc_html( self::num( $pct, 0 ) ) . '%</em></li>';
			$rows[] = array( (string) $p[0], self::num( $p[1], 0 ), self::num( $pct, 0 ) . '%' );
		}
		$h .= '</ul>' . self::table( (string) $o['title'], array( __( 'Part', 'yalla-exams' ), __( 'Count', 'yalla-exams' ), __( 'Share', 'yalla-exams' ) ), $rows ) . '</figure>';
		return $h;
	}

	/**
	 * Horizontal bars for the answers of a question (a real list, readable as is).
	 *
	 * @param array $rows [ [ label, count, correct(bool|null) ] ].
	 * @param int   $base Total the shares are of.
	 * @return string HTML.
	 */
	public static function answer_bars( array $rows, $base ) {
		$h = '<ul class="yxf-abars">';
		foreach ( $rows as $r ) {
			$pct = $base > 0 ? (float) $r[1] / $base * 100 : 0;
			$ok  = true === ( $r[2] ?? null );
			$h  .= '<li class="' . ( $ok ? 'is-right' : '' ) . '"><div class="yxf-abar-t"><span>' . ( $ok ? \YallaExams\Core\UI::icon( 'circle-check', 16, 'yxf-ok-ic' ) . '<span class="yxf-sr">' . esc_html__( 'Correct answer:', 'yalla-exams' ) . ' </span>' : '' ) . esc_html( (string) $r[0] ) . '</span><b>' . esc_html( self::num( $pct, 0 ) ) . '%<small> · ' . esc_html( self::num( $r[1], 0 ) ) . '</small></b></div>';
			$h  .= '<div class="yxf-abar" aria-hidden="true"><i class="' . ( $ok ? 'yxf-c-ok' : 'yxf-c-b' ) . '" style="width:' . esc_attr( round( $pct, 2 ) ) . '%"></i></div></li>';
		}
		return $h . '</ul>';
	}

	/** A small meter (percent of 100). */
	public static function meter( $pct, $tone = 'b', $label = '' ) {
		$pct = max( 0, min( 100, (float) $pct ) );
		return '<span class="yxf-meter" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' . esc_attr( round( $pct ) ) . '"' . ( '' !== $label ? ' aria-label="' . esc_attr( $label ) . '"' : '' ) . '><i class="yxf-c-' . esc_attr( sanitize_html_class( (string) $tone ) ) . '" style="width:' . esc_attr( round( $pct, 2 ) ) . '%"></i></span>';
	}
}
