<?php
/**
 * The filter row shared by the reporting screens: exam, course, exam
 * category, dates (with quick ranges), search. Reads the query string,
 * keeps it inside what the person may see and prints the form, the active
 * filter chips and the saved views menu.
 *
 * Package WP4 (results) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Results;

use YallaExams\Core\Access;
use YallaExams\Core\Admin;
use YallaExams\Core\Lms;
use YallaExams\Core\UI;
use YallaExams\Models\Exam;
use YallaExams\Stats\Stats;

defined( 'ABSPATH' ) || exit;

final class Filters {

	/**
	 * Filters from the query string.
	 *
	 * @return array exams (scope, int[]|null), exam, course, cat, from, to, s, user.
	 */
	public static function read() {
		// phpcs:disable WordPress.Security.NonceVerification -- read-only filters.
		$g = function ( $k ) {
			return isset( $_GET[ $k ] ) ? sanitize_text_field( wp_unslash( $_GET[ $k ] ) ) : '';
		};
		// phpcs:enable
		$f     = array(
			'exams'  => Access::result_scope( get_current_user_id() ),
			'exam'   => absint( $g( 'exam' ) ),
			'course' => absint( $g( 'course' ) ),
			'cat'    => absint( $g( 'cat' ) ),
			'user'   => absint( $g( 'user' ) ),
			'from'   => $g( 'from' ),
			'to'     => $g( 'to' ),
			's'      => mb_substr( $g( 's' ), 0, 100 ),
		);
		$range = sanitize_key( $g( 'range' ) );
		$days  = array(
			'7d'  => 7,
			'30d' => 30,
			'90d' => 90,
			'1y'  => 365,
		);
		if ( isset( $days[ $range ] ) ) {
			$f['from'] = wp_date( 'Y-m-d', time() - ( $days[ $range ] - 1 ) * DAY_IN_SECONDS );
			$f['to']   = '';
		}
		$f['range'] = isset( $days[ $range ] ) ? $range : '';
		foreach ( array( 'from', 'to' ) as $k ) {
			$f[ $k ] = preg_match( '/^\d{4}-\d{2}-\d{2}$/', $f[ $k ] ) ? $f[ $k ] : '';
		}
		if ( $f['exam'] ) {
			$p = get_post( $f['exam'] );
			if ( ! $p || Exam::TYPE !== $p->post_type || ( null !== $f['exams'] && ! in_array( $f['exam'], $f['exams'], true ) ) ) {
				$f['exam'] = 0;
			}
		}
		return $f;
	}

	/** Query args that keep the filters on a link (no defaults). */
	public static function args( array $f ) {
		$out = array();
		foreach ( array( 'exam', 'course', 'cat', 'user', 'from', 'to', 's', 'range' ) as $k ) {
			if ( ! empty( $f[ $k ] ) ) {
				$out[ $k ] = $f[ $k ];
			}
		}
		if ( ! empty( $out['range'] ) ) {
			unset( $out['from'], $out['to'] );
		}
		return $out;
	}

	/** Exams the person may see, by title. */
	public static function exams( array $f ) {
		$scope = $f['exams'] ?? null;
		return get_posts(
			array(
				'post_type'      => Exam::TYPE,
				'post_status'    => array( 'publish', 'draft', 'private', 'future' ),
				'posts_per_page' => 300, // phpcs:ignore WordPress.WP.PostsPerPage -- the filter's exam list.
				'orderby'        => 'title',
				'order'          => 'ASC',
				'post__in'       => null === $scope ? array() : ( $scope ? $scope : array( 0 ) ),
				'no_found_rows'  => true,
			)
		);
	}

	/** Courses that hold one of these exams (Yalla LMS active only). */
	public static function courses( array $exams ) {
		if ( ! Lms::active() ) {
			return array();
		}
		$ids = array();
		foreach ( $exams as $e ) {
			$c = Access::course_of( $e->ID );
			if ( $c ) {
				$ids[ $c ] = true;
			}
		}
		return $ids ? get_posts(
			array(
				'post_type'      => Lms::course_type(),
				'post_status'    => 'any',
				'post__in'       => array_keys( $ids ),
				'posts_per_page' => -1,
				'orderby'        => 'title',
				'order'          => 'ASC',
			)
		) : array();
	}

	/**
	 * Prints the filter form.
	 *
	 * @param string $view   Screen.
	 * @param array  $f      Filters.
	 * @param array  $o      hidden (args kept), search (placeholder or ''), dates (bool), cats (bool), saved (screen key or ''), extra (callable printing more fields).
	 */
	public static function form( $view, array $f, array $o = array() ) {
		$o      += array(
			'hidden' => array(),
			'search' => __( 'Search name, email, attempt…', 'yalla-exams' ),
			'dates'  => true,
			'cats'   => true,
			'saved'  => '',
			'extra'  => null,
		);
		$exams   = self::exams( $f );
		$courses = self::courses( $exams );
		$cats    = $o['cats'] ? Stats::category_names() : array();
		$action  = Admin::url( $view, $o['hidden'] );
		$submit  = ' data-yr-submit';
		echo '<form class="yr-filters" method="get" action="' . esc_url( admin_url( 'admin.php' ) ) . '" role="search">';
		echo UI::query_fields( $action, array( 'exam', 'course', 'cat', 'from', 'to', 's', 'range', 'p' ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped by query_fields.
		echo '<select class="yl-field" name="exam" aria-label="' . esc_attr__( 'Exam', 'yalla-exams' ) . '"' . $submit . '><option value="">' . esc_html__( 'All exams', 'yalla-exams' ) . '</option>'; // phpcs:ignore WordPress.Security.EscapeOutput
		foreach ( $exams as $e ) {
			echo '<option value="' . (int) $e->ID . '"' . selected( $f['exam'], $e->ID, false ) . '>' . esc_html( '' !== $e->post_title ? $e->post_title : __( '(no title)', 'yalla-exams' ) ) . '</option>';
		}
		echo '</select>';
		if ( $courses ) {
			echo '<select class="yl-field" name="course" aria-label="' . esc_attr__( 'Course', 'yalla-exams' ) . '"' . $submit . '><option value="">' . esc_html__( 'All courses', 'yalla-exams' ) . '</option>'; // phpcs:ignore WordPress.Security.EscapeOutput
			foreach ( $courses as $c ) {
				echo '<option value="' . (int) $c->ID . '"' . selected( $f['course'], $c->ID, false ) . '>' . esc_html( $c->post_title ) . '</option>';
			}
			echo '</select>';
		}
		if ( $cats ) {
			echo '<select class="yl-field" name="cat" aria-label="' . esc_attr__( 'Exam category', 'yalla-exams' ) . '"' . $submit . '><option value="">' . esc_html__( 'All categories', 'yalla-exams' ) . '</option>'; // phpcs:ignore WordPress.Security.EscapeOutput
			foreach ( self::exam_cats() as $id => $name ) {
				echo '<option value="' . (int) $id . '"' . selected( $f['cat'], $id, false ) . '>' . esc_html( $name ) . '</option>';
			}
			echo '</select>';
		}
		if ( $o['dates'] ) {
			echo '<span class="sep" aria-hidden="true"></span>';
			echo '<select class="yl-field" name="range" aria-label="' . esc_attr__( 'Period', 'yalla-exams' ) . '" data-yr-range>';
			$ranges = array(
				''       => __( 'Any time', 'yalla-exams' ),
				'7d'     => __( 'Last 7 days', 'yalla-exams' ),
				'30d'    => __( 'Last 30 days', 'yalla-exams' ),
				'90d'    => __( 'Last 90 days', 'yalla-exams' ),
				'1y'     => __( 'Last 12 months', 'yalla-exams' ),
				'custom' => __( 'Custom dates', 'yalla-exams' ),
			);
			$cur    = '' !== $f['range'] ? $f['range'] : ( $f['from'] || $f['to'] ? 'custom' : '' );
			foreach ( $ranges as $k => $label ) {
				echo '<option value="' . esc_attr( $k ) . '"' . selected( $cur, $k, false ) . '>' . esc_html( $label ) . '</option>';
			}
			echo '</select>';
			$hide = 'custom' === $cur ? '' : ' hidden';
			echo '<input class="yl-field" type="date" name="from" value="' . esc_attr( $f['range'] ? '' : $f['from'] ) . '" aria-label="' . esc_attr__( 'From', 'yalla-exams' ) . '" title="' . esc_attr__( 'From', 'yalla-exams' ) . '" data-yr-custom' . $hide . '>'; // phpcs:ignore WordPress.Security.EscapeOutput
			echo '<input class="yl-field" type="date" name="to" value="' . esc_attr( $f['to'] ) . '" aria-label="' . esc_attr__( 'To', 'yalla-exams' ) . '" title="' . esc_attr__( 'To', 'yalla-exams' ) . '" data-yr-custom' . $hide . '>'; // phpcs:ignore WordPress.Security.EscapeOutput
		}
		if ( is_callable( $o['extra'] ) ) {
			call_user_func( $o['extra'] );
		}
		if ( '' !== $o['search'] ) {
			echo '<input class="yl-field" type="search" name="s" value="' . esc_attr( $f['s'] ) . '" placeholder="' . esc_attr( $o['search'] ) . '" aria-label="' . esc_attr( $o['search'] ) . '">';
		}
		echo '<button class="yl-btn" type="submit">' . UI::icon( 'filter', 15 ) . '<span>' . esc_html__( 'Filter', 'yalla-exams' ) . '</span></button>'; // phpcs:ignore WordPress.Security.EscapeOutput -- static SVG.
		if ( '' !== $o['saved'] ) {
			self::saved_menu( $o['saved'] );
		}
		echo '</form>';
		self::chips( $view, $f, $o['hidden'], $exams, $courses );
	}

	/** Exam categories, id => name. */
	public static function exam_cats() {
		$terms = get_terms(
			array(
				'taxonomy'   => 'yl_exam_cat',
				'hide_empty' => false,
				'number'     => 200,
			)
		);
		$out   = array();
		foreach ( is_array( $terms ) ? $terms : array() as $t ) {
			$out[ (int) $t->term_id ] = $t->name;
		}
		return $out;
	}

	/** The saved views menu (filled by results.js). */
	private static function saved_menu( $screen ) {
		echo '<span class="yr-menu" data-yr-views="' . esc_attr( $screen ) . '"><button class="yl-btn ghost" type="button" aria-haspopup="true" aria-expanded="false">' . UI::icon( 'list-checks', 15 ) . '<span>' . esc_html__( 'Saved views', 'yalla-exams' ) . '</span></button><span class="yr-pop" role="menu"></span></span>'; // phpcs:ignore WordPress.Security.EscapeOutput -- static SVG.
	}

	/** Chips naming each active filter, each with a link that removes it. */
	private static function chips( $view, array $f, array $hidden, array $exams, array $courses ) {
		$args  = self::args( $f ) + $hidden;
		$names = array();
		if ( $f['exam'] ) {
			$names['exam'] = get_the_title( $f['exam'] );
		}
		if ( $f['course'] ) {
			$names['course'] = get_the_title( $f['course'] );
		}
		if ( $f['cat'] ) {
			$c            = self::exam_cats();
			$names['cat'] = $c[ $f['cat'] ] ?? '';
		}
		if ( $f['user'] ) {
			$u             = get_userdata( $f['user'] );
			$names['user'] = $u ? UI::user_name( $u ) : '#' . $f['user'];
		}
		if ( ! $f['range'] && ( $f['from'] || $f['to'] ) ) {
			$names['from'] = trim( ( $f['from'] ? wp_date( 'M j, Y', strtotime( $f['from'] . ' 12:00' ) ) : '…' ) . ' – ' . ( $f['to'] ? wp_date( 'M j, Y', strtotime( $f['to'] . ' 12:00' ) ) : '…' ) );
		}
		if ( '' !== $f['s'] ) {
			/* translators: %s: search words */
			$names['s'] = sprintf( __( '“%s”', 'yalla-exams' ), $f['s'] );
		}
		unset( $exams, $courses );
		if ( ! $names ) {
			return;
		}
		echo '<div class="yr-chips">';
		foreach ( $names as $k => $label ) {
			$less = $args;
			unset( $less[ $k ], $less['p'] );
			if ( 'from' === $k ) {
				unset( $less['to'] );
			}
			/* translators: %s: filter name */
			echo '<a class="yr-chip" href="' . esc_url( Admin::url( $view, $less ) ) . '" aria-label="' . esc_attr( sprintf( __( 'Remove filter %s', 'yalla-exams' ), $label ) ) . '"><span>' . esc_html( $label ) . '</span>' . UI::icon( 'x', 14 ) . '</a>'; // phpcs:ignore WordPress.Security.EscapeOutput -- static SVG.
		}
		if ( count( $names ) > 1 ) {
			echo '<a class="yr-chip" style="background:none" href="' . esc_url( Admin::url( $view, $hidden ) ) . '"><span>' . esc_html__( 'Clear all', 'yalla-exams' ) . '</span></a>';
		}
		echo '</div>';
	}

	/**
	 * Pager.
	 *
	 * @param int      $total Rows.
	 * @param int      $per   Per page.
	 * @param int      $paged Current page.
	 * @param callable $url   fn( page ) => URL.
	 */
	public static function pager( $total, $per, $paged, $url ) {
		$pages = (int) ceil( $total / max( 1, $per ) );
		if ( $pages < 2 ) {
			return;
		}
		echo '<nav class="yl-pager" aria-label="' . esc_attr__( 'Pages', 'yalla-exams' ) . '">';
		if ( $paged > 1 ) {
			echo '<a class="yl-btn" href="' . esc_url( $url( $paged - 1 ) ) . '">' . esc_html__( 'Previous', 'yalla-exams' ) . '</a>';
		}
		/* translators: 1: page 2: pages */
		echo '<span class="yl-mut">' . esc_html( sprintf( __( 'Page %1$s of %2$s', 'yalla-exams' ), number_format_i18n( $paged ), number_format_i18n( $pages ) ) ) . '</span>';
		if ( $paged < $pages ) {
			echo '<a class="yl-btn" href="' . esc_url( $url( $paged + 1 ) ) . '">' . esc_html__( 'Next', 'yalla-exams' ) . '</a>';
		}
		echo '</nav>';
	}

	/** Header of a sortable column. */
	public static function sort_th( $label, $key, $cur, $dir, $url, $css = '' ) {
		$on   = $key === $cur;
		$next = $on && 'desc' === $dir ? 'asc' : 'desc';
		$ic   = $on ? ( 'asc' === $dir ? 'chevron-up' : 'chevron-down' ) : '';
		echo '<th class="' . esc_attr( trim( $css . ( $on ? ' sorted' : '' ) ) ) . '"' . ( $on ? ' aria-sort="' . ( 'asc' === $dir ? 'ascending' : 'descending' ) . '"' : '' ) . '><a href="' . esc_url( $url( $key, $next ) ) . '">' . esc_html( $label ) . ( $ic ? UI::icon( $ic, 14 ) : '' ) . '</a></th>'; // phpcs:ignore WordPress.Security.EscapeOutput -- static SVG.
	}
}
