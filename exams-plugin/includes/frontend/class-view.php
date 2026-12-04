<?php
/**
 * The public surfaces. Each method takes attributes (shortcode, widget or
 * block settings), reads the data and draws its template from
 * templates/front/ (a theme may copy one to yalla-exams/front/ to change it).
 *
 * View::draw( 'leaderboard', array( 'type' => 'site' ) ) returns escaped HTML.
 *
 * @package YallaExams
 */

namespace YallaExams\Frontend;

use YallaExams\Core\Access;
use YallaExams\Core\Lms;
use YallaExams\Core\Settings;
use YallaExams\Core\UI;
use YallaExams\Models\Attempt;
use YallaExams\Models\Category;
use YallaExams\Models\Exam;
use YallaExams\Models\Order;
use YallaExams\Models\Question;
use YallaExams\Grading\Question_Types;

defined( 'ABSPATH' ) || exit;

final class View {

	/** Surfaces and their methods. */
	const SURFACES = array(
		'exams',
		'categories',
		'leaderboard',
		'rank',
		'my_results',
		'all_results',
		'history',
		'best',
		'progress',
		'dashboard',
		'stat',
		'summary',
		'question_summary',
		'intervals',
		'activity',
		'points',
		'paid',
		'questions',
		'flashcards',
		'generate',
		'pick',
		'chain',
		'popup',
		'verify',
		'request_form',
		'login',
		'register',
	);

	/** @var int Surfaces drawn on this page (ids). */
	private static $n = 0;

	/**
	 * Draws a surface.
	 *
	 * @param string $surface Surface.
	 * @param array  $a       Attributes.
	 * @param array  $ctx     edit (bool, Yalla Editor or block preview).
	 * @return string HTML.
	 */
	public static function draw( $surface, array $a, array $ctx = array() ) {
		if ( ! in_array( $surface, self::SURFACES, true ) ) {
			return '';
		}
		Frontend::enqueue();
		$a['_edit'] = ! empty( $ctx['edit'] );
		$a['_uid']  = 'yx' . ( ++self::$n ) . wp_rand( 10, 99 );
		/**
		 * Attributes of a public surface before it is drawn.
		 *
		 * @param array  $a       Attributes.
		 * @param string $surface Surface.
		 */
		$a     = (array) apply_filters( 'yalla_exams_front_atts', $a, $surface );
		$inner = (string) call_user_func( array( __CLASS__, 's_' . $surface ), $a );
		if ( '' === $inner ) {
			return '';
		}
		$cls = 'yxf yxf-' . str_replace( '_', '-', $surface ) . ( Frontend::academy() ? ' yxf-ac' : '' );
		if ( ! empty( $a['class'] ) ) {
			$cls .= ' ' . implode( ' ', array_map( 'sanitize_html_class', preg_split( '/\s+/', (string) $a['class'] ) ) );
		}
		/**
		 * A public surface's HTML.
		 *
		 * @param string $html    HTML.
		 * @param string $surface Surface.
		 * @param array  $a       Attributes.
		 */
		// A number inside a sentence stays inline.
		$tag = 0 === strpos( $inner, '<span class="yxf-stat-v">' ) ? 'span' : 'div';
		if ( 'span' === $tag ) {
			$cls .= ' yxf-inline';
		}
		return (string) apply_filters( 'yalla_exams_front_html', '<' . $tag . ' class="' . esc_attr( $cls ) . '" id="' . esc_attr( $a['_uid'] ) . '" data-yx="' . esc_attr( $surface ) . '">' . $inner . '</' . $tag . '>', $surface, $a );
	}

	/* -------------------------------------------------------------- helpers */

	/** Ids from "1, 2,3" or an array. @return int[] */
	public static function ids( $v ) {
		$out = array();
		foreach ( is_array( $v ) ? $v : preg_split( '/[\s,]+/', (string) $v ) as $id ) {
			if ( (int) $id > 0 ) {
				$out[] = (int) $id;
			}
		}
		return array_values( array_unique( $out ) );
	}

	/** Published exams among ids. */
	public static function valid_exams( array $ids ) {
		return array_values(
			array_filter(
				$ids,
				function ( $id ) {
					return Exam::TYPE === get_post_type( $id ) && 'publish' === get_post_status( $id );
				}
			)
		);
	}

	/** A true-ish attribute. */
	public static function on( $v ) {
		return in_array( strtolower( (string) $v ), array( '1', 'true', 'yes', 'on' ), true ) || true === $v;
	}

	/** Attribute with fallback. */
	private static function at( array $a, $k, $fallback = '' ) {
		return isset( $a[ $k ] ) && '' !== $a[ $k ] && null !== $a[ $k ] ? $a[ $k ] : $fallback;
	}

	/** A heading and a short line. */
	public static function head( $title, $sub = '', $icon = '' ) {
		if ( '' === trim( (string) $title ) && '' === trim( (string) $sub ) ) {
			return '';
		}
		return '<header class="yxf-hd">' . ( $icon ? '<span class="yxf-hd-ic" aria-hidden="true">' . UI::icon( $icon, 20 ) . '</span>' : '' ) . '<div>' . ( '' !== trim( (string) $title ) ? '<h2 class="yxf-h">' . esc_html( $title ) . '</h2>' : '' ) . ( '' !== trim( (string) $sub ) ? '<p class="yxf-sub">' . esc_html( $sub ) . '</p>' : '' ) . '</div></header>';
	}

	/** An empty or blocked state. */
	public static function blank( $title, $text = '', $icon = 'info', $link = '', $label = '' ) {
		return '<div class="yxf-blank"><span class="yxf-blank-ic" aria-hidden="true">' . UI::icon( $icon, 22 ) . '</span><b>' . esc_html( $title ) . '</b>' . ( '' !== $text ? '<p>' . esc_html( $text ) . '</p>' : '' ) . ( $link ? '<a class="yxf-btn" href="' . esc_url( $link ) . '">' . esc_html( $label ) . '</a>' : '' ) . '</div>';
	}

	/** A note only the editor shows (visitors see nothing). */
	public static function edit_note( array $a, $text ) {
		return empty( $a['_edit'] ) ? '' : self::blank( $text, __( 'Visitors don’t see this box.', 'yalla-exams' ), 'info' );
	}

	/** Where to sign in. */
	public static function login_url() {
		$here = is_singular() ? get_permalink() : home_url( add_query_arg( array() ) );
		if ( Lms::active() && class_exists( '\\YallaLMS\\Auth\\Login_Page' ) && is_callable( array( '\\YallaLMS\\Auth\\Login_Page', 'url' ) ) ) {
			$url = (string) \YallaLMS\Auth\Login_Page::url( array( 'redirect_to' => $here ) );
			if ( '' !== $url ) {
				return $url;
			}
		}
		return wp_login_url( (string) $here );
	}

	/** "Sign in to see…" block. */
	public static function signin( $text ) {
		return self::blank( $text, __( 'Sign in to your account to continue.', 'yalla-exams' ), 'lock', self::login_url(), __( 'Sign in', 'yalla-exams' ) );
	}

	/** 1h 05m / 4m 10s. */
	public static function duration( $sec ) {
		$sec = max( 0, (int) $sec );
		if ( $sec >= HOUR_IN_SECONDS ) {
			/* translators: 1: hours 2: minutes */
			return sprintf( __( '%1$dh %2$02dm', 'yalla-exams' ), floor( $sec / HOUR_IN_SECONDS ), floor( ( $sec % HOUR_IN_SECONDS ) / 60 ) );
		}
		/* translators: 1: minutes 2: seconds */
		return sprintf( __( '%1$dm %2$02ds', 'yalla-exams' ), floor( $sec / 60 ), $sec % 60 );
	}

	/** A UTC date as the site's date. */
	public static function date( $utc, $with_time = false ) {
		if ( ! $utc ) {
			return '—';
		}
		$fmt = get_option( 'date_format' ) . ( $with_time ? ' · ' . get_option( 'time_format' ) : '' );
		return wp_date( $fmt, strtotime( $utc . ' UTC' ) );
	}

	/** An attempt's score as the exam shows it ('' when hidden or not graded). */
	public static function score( array $at, $mode = null ) {
		if ( 'graded' !== $at['status'] || null === $at['percent'] ) {
			return '';
		}
		$mode = $mode ? $mode : (string) Exam::settings( (int) $at['exam_id'] )['show_score_as'];
		$pct  = Charts::num( $at['percent'] ) . '%';
		$pts  = Charts::num( $at['score'], 2 ) . ' / ' . Charts::num( $at['max_score'], 2 );
		switch ( $mode ) {
			case 'hidden':
				return '';
			case 'points':
				return $pts;
			case 'both':
				return $pct . ' · ' . $pts;
		}
		return $pct;
	}

	/** Status: [ label, tone ]. */
	public static function status( array $at ) {
		switch ( $at['status'] ) {
			case 'in_progress':
				return array( __( 'In progress', 'yalla-exams' ), 'mut' );
			case 'pending':
			case 'submitted':
				return array( __( 'Waiting for grading', 'yalla-exams' ), 'warn' );
			case 'graded':
				return (int) $at['passed'] ? array( __( 'Passed', 'yalla-exams' ), 'ok' ) : array( __( 'Not passed', 'yalla-exams' ), 'bad' );
			case 'expired':
				return array( __( 'Time ran out', 'yalla-exams' ), 'mut' );
		}
		return array( __( 'Not finished', 'yalla-exams' ), 'mut' );
	}

	/** The result page of an attempt. */
	public static function result_url( array $at ) {
		return add_query_arg( 'result', $at['token'], get_permalink( (int) $at['exam_id'] ) );
	}

	/** The certificate of an attempt's person for its exam: [ url, code ] or null. */
	public static function certificate( array $at ) {
		if ( ! $at['user_id'] || 'graded' !== $at['status'] || ! (int) $at['passed'] ) {
			return null;
		}
		$row = Lms::certificate_of( (int) $at['user_id'], (int) $at['exam_id'] );
		if ( ! $row || empty( $row['code'] ) ) {
			return null;
		}
		$url = Lms::certificate_url( (string) $row['code'] );
		return '' === $url ? null : array( $url, (string) $row['code'] );
	}

	/** Exams of exam categories, or the given exams; null = every exam. */
	private static function exam_scope( array $a ) {
		$cats  = self::ids( self::at( $a, 'category' ) );
		$exams = self::ids( self::at( $a, 'exam', ( 'exam' === self::at( $a, 'by' ) ) ? self::at( $a, 'id' ) : '' ) );
		if ( $exams ) {
			return $exams;
		}
		if ( $cats ) {
			return Data::exams_in_categories( $cats );
		}
		return null;
	}

	/**
	 * Rows of a results table.
	 *
	 * @param array  $rows    Attempts.
	 * @param array  $cols    Columns (exam, name, date, started, finished, duration, score, points, status, certificate, details).
	 * @param array  $opt     review (bool: details dialog), hide (hide correct answers), explain (explanations), pdf (print button).
	 * @return array Table for the template.
	 */
	public static function table_rows( array $rows, array $cols, array $opt = array() ) {
		$out = array();
		foreach ( $rows as $at ) {
			if ( Exam::TYPE !== get_post_type( (int) $at['exam_id'] ) ) {
				continue;
			}
			$st  = self::status( $at );
			$row = array(
				'id'    => (int) $at['id'],
				'cells' => array(),
			);
			foreach ( $cols as $c ) {
				switch ( $c ) {
					case 'exam':
						$row['cells'][ $c ] = array( 'link', get_the_title( (int) $at['exam_id'] ), get_permalink( (int) $at['exam_id'] ) );
						break;
					case 'name':
						$p                  = Data::person( $at );
						$row['cells'][ $c ] = array( 'person', ! empty( $at['anonymous'] ) ? __( 'Anonymous', 'yalla-exams' ) : $p['name'], $p['url'] );
						break;
					case 'date':
					case 'finished':
						$row['cells'][ $c ] = array( 'text', self::date( $at['finished_at'], true ), (string) $at['finished_at'] );
						break;
					case 'started':
						$row['cells'][ $c ] = array( 'text', self::date( $at['started_at'], true ), (string) $at['started_at'] );
						break;
					case 'duration':
						$row['cells'][ $c ] = array( 'text', self::duration( $at['time_spent'] ), (int) $at['time_spent'] );
						break;
					case 'score':
						$sc                 = self::score( $at );
						$row['cells'][ $c ] = array( 'score', '' === $sc ? '—' : $sc, null === $at['percent'] ? -1 : (float) $at['percent'] );
						break;
					case 'points':
						$row['cells'][ $c ] = array( 'text', 'graded' === $at['status'] ? Charts::num( $at['score'], 2 ) . ' / ' . Charts::num( $at['max_score'], 2 ) : '—', (float) $at['score'] );
						break;
					case 'status':
						$row['cells'][ $c ] = array( 'pill', $st[0], $st[1] );
						break;
					case 'certificate':
						$cert               = self::certificate( $at );
						$row['cells'][ $c ] = $cert ? array( 'link', __( 'Certificate', 'yalla-exams' ), $cert[0] ) : array( 'text', '—', '' );
						break;
					case 'details':
						if ( 'in_progress' === $at['status'] ) {
							$row['cells'][ $c ] = array( 'button', __( 'Continue', 'yalla-exams' ), get_permalink( (int) $at['exam_id'] ) );
						} elseif ( ! empty( $opt['review'] ) && in_array( $at['status'], array( 'graded', 'pending', 'submitted' ), true ) ) {
							$row['cells'][ $c ] = array( 'review', __( 'Details', 'yalla-exams' ), (string) $at['token'] );
						} elseif ( in_array( $at['status'], array( 'graded', 'pending', 'submitted' ), true ) && get_current_user_id() === (int) $at['user_id'] && $at['user_id'] ) {
							$row['cells'][ $c ] = array( 'button', __( 'View result', 'yalla-exams' ), self::result_url( $at ) );
						} else {
							$row['cells'][ $c ] = array( 'text', '', '' );
						}
						break;
				}
			}
			$out[] = $row;
		}
		return $out;
	}

	/** Column labels. */
	public static function col_labels() {
		return array(
			'exam'        => __( 'Exam', 'yalla-exams' ),
			'name'        => __( 'Name', 'yalla-exams' ),
			'date'        => __( 'Date', 'yalla-exams' ),
			'started'     => __( 'Started', 'yalla-exams' ),
			'finished'    => __( 'Finished', 'yalla-exams' ),
			'duration'    => __( 'Duration', 'yalla-exams' ),
			'score'       => __( 'Score', 'yalla-exams' ),
			'points'      => __( 'Points', 'yalla-exams' ),
			'status'      => __( 'Result', 'yalla-exams' ),
			'certificate' => __( 'Certificate', 'yalla-exams' ),
			'details'     => '',
		);
	}

	/** Lower-case keys of the Quiz Maker style column settings ("Exam", "Started"…). */
	private static function col_keys( array $cols ) {
		$out = array();
		foreach ( $cols as $c ) {
			$k = strtolower( trim( (string) $c ) );
			if ( isset( self::col_labels()[ $k ] ) ) {
				$out[] = $k;
			}
		}
		return array_values( array_unique( $out ) );
	}

	/** Draws the shared results table template. */
	private static function results_table( array $a, array $rows, array $cols, array $opt ) {
		return UI::render(
			'front/results',
			array(
				'a'      => $a,
				'cols'   => $cols,
				'labels' => self::col_labels(),
				'rows'   => self::table_rows( $rows, $cols, $opt ),
				'opt'    => $opt,
			)
		);
	}

	/* ------------------------------------------------------------- surfaces */

	/** Lists and grids of exams. */
	public static function s_exams( array $a ) {
		$show   = (string) self::at( $a, 'show', 'all' );
		$layout = in_array( self::at( $a, 'layout', 'grid' ), array( 'grid', 'list', 'table', 'compact' ), true ) ? (string) self::at( $a, 'layout', 'grid' ) : 'grid';
		$order  = (string) self::at( $a, 'order', (string) Settings::get( 'exam_lists_order', 'desc' ) );
		$args   = array(
			'orderby' => 'random' === $order ? 'random' : (string) self::at( $a, 'orderby', 'date' ),
			'order'   => $order,
		);
		$count  = (int) self::at( $a, 'count', 0 );
		switch ( $show ) {
			case 'recent':
				$args['orderby'] = 'date';
				$args['order']   = 'desc';
				$count           = $count ? $count : (int) Settings::get( 'recent_exams_count', 5 );
				break;
			case 'popular':
				$args['orderby'] = 'popular';
				$count           = $count ? $count : (int) Settings::get( 'popular_exams_count', 5 );
				break;
			case 'random':
				$args['orderby'] = 'random';
				break;
			case 'category':
				$args['category'] = self::ids( self::at( $a, 'category', self::at( $a, 'id' ) ) );
				break;
		}
		if ( 'category' !== $show && self::at( $a, 'category' ) ) {
			$args['category'] = self::ids( $a['category'] );
		}
		if ( self::at( $a, 'ids' ) ) {
			$args['ids'] = self::ids( $a['ids'] );
		}
		$args['limit'] = $count > 0 ? min( 200, $count ) : 200;
		$ids           = Data::exam_ids( $args );
		$cards         = array_map( array( Data::class, 'exam_card' ), $ids );
		$cats          = array();
		foreach ( $cards as $c ) {
			$cats += $c['cats'];
		}
		asort( $cats );
		return UI::render(
			'front/exams',
			array(
				'a'      => $a,
				'cards'  => $cards,
				'layout' => $layout,
				'cols'   => max( 1, min( 4, (int) self::at( $a, 'columns', 3 ) ) ),
				'search' => self::on( self::at( $a, 'search', '0' ) ),
				'filter' => self::on( self::at( $a, 'filter', '0' ) ) && count( $cats ) > 1,
				'cats'   => $cats,
				'image'  => self::on( self::at( $a, 'image', '1' ) ),
				'meta'   => self::on( self::at( $a, 'meta', '1' ) ),
				'per'    => self::on( self::at( $a, 'pagination', '0' ) ) ? max( 1, (int) self::at( $a, 'per_page', 9 ) ) : 0,
				'title'  => (string) self::at( $a, 'title' ),
			)
		);
	}

	/** Exam categories. */
	public static function s_categories( array $a ) {
		$terms = get_terms(
			array(
				'taxonomy'   => Category::TAXONOMY,
				'hide_empty' => self::on( self::at( $a, 'hide_empty', '0' ) ),
				'include'    => self::ids( self::at( $a, 'ids' ) ),
				'number'     => (int) self::at( $a, 'count', 0 ),
			)
		);
		$items = array();
		foreach ( is_array( $terms ) ? $terms : array() as $t ) {
			$exams   = Data::exams_in_categories( array( (int) $t->term_id ) );
			$link    = (string) self::at( $a, 'link' );
			$items[] = array(
				'id'    => (int) $t->term_id,
				'name'  => $t->name,
				'desc'  => wp_strip_all_tags( $t->description ),
				'count' => count( $exams ),
				'url'   => '' !== $link ? add_query_arg( 'exam_category', (int) $t->term_id, $link ) : (string) get_term_link( $t ),
			);
		}
		return UI::render(
			'front/categories',
			array(
				'a'     => $a,
				'items' => $items,
				'title' => (string) self::at( $a, 'title' ),
				'desc'  => self::on( self::at( $a, 'description', '1' ) ),
				'cols'  => max( 1, min( 4, (int) self::at( $a, 'columns', 3 ) ) ),
			)
		);
	}

	/** Settings of a leaderboard type: [ users, width, group, score, pages, avatars, color, css, points ]. */
	public static function board_settings( $type ) {
		$map  = array(
			'Average'     => 'avg',
			'Best'        => 'best',
			'First'       => 'first',
			'Total'       => 'total',
			'User'        => 'user',
			'Email'       => 'email',
			'No grouping' => 'none',
		);
		$pre  = 'site' === $type ? 'site_leaderboard_' : ( 'category' === $type ? 'category_leaderboard_' : '' );
		$keys = '' === $pre ? array(
			'users'   => 'users_shown',
			'width'   => 'leaderboard_width',
			'group'   => 'group_users_by',
			'score'   => 'score_used',
			'pages'   => 'leaderboard_pages',
			'avatars' => 'leaderboard_avatars',
			'color'   => 'leaderboard_color',
			'css'     => 'leaderboard_css',
		) : array(
			'users'   => $pre . 'users',
			'width'   => $pre . 'width',
			'group'   => $pre . 'group_by',
			'score'   => $pre . 'score',
			'pages'   => $pre . 'pages',
			'avatars' => $pre . 'avatars',
			'color'   => $pre . 'color',
			'css'     => $pre . 'css',
		);
		$out  = array();
		foreach ( $keys as $k => $key ) {
			$v         = Settings::get( $key );
			$out[ $k ] = is_string( $v ) && isset( $map[ $v ] ) ? $map[ $v ] : $v;
		}
		$out['points'] = (string) Settings::get( 'leaderboard_points', 'plain' );
		return $out;
	}

	/** Leaderboards: exam, site, category. */
	public static function s_leaderboard( array $a ) {
		$type = in_array( self::at( $a, 'type', 'site' ), array( 'exam', 'site', 'category' ), true ) ? (string) self::at( $a, 'type', 'site' ) : 'site';
		$ids  = self::ids( self::at( $a, 'id' ) );
		$set  = self::board_settings( $type );
		if ( 'exam' === $type ) {
			$ids = self::valid_exams( $ids );
			if ( ! $ids ) {
				return self::edit_note( $a, __( 'Choose an exam for this leaderboard.', 'yalla-exams' ) );
			}
			$exams = $ids;
		} elseif ( 'category' === $type ) {
			if ( ! $ids ) {
				return self::edit_note( $a, __( 'Choose an exam category for this leaderboard.', 'yalla-exams' ) );
			}
			$exams = Data::exams_in_categories( $ids );
		} else {
			$exams = null;
		}
		$users = (int) self::at( $a, 'count', $set['users'] );
		if ( $users <= 0 ) {
			return '';
		}
		$lb    = Data::leaderboard(
			array(
				'exams' => $exams,
				'group' => (string) self::at( $a, 'group', $set['group'] ),
				'score' => (string) self::at( $a, 'score', $set['score'] ),
				'from'  => (string) self::at( $a, 'from' ),
				'to'    => (string) self::at( $a, 'to' ),
			)
		);
		$pages = self::on( self::at( $a, 'pages', $set['pages'] ? '1' : '0' ) );
		$rows  = $pages ? array_slice( $lb['rows'], 0, 500 ) : array_slice( $lb['rows'], 0, $users );
		$title = (string) self::at( $a, 'title', 'exam' === $type ? sprintf( /* translators: %s: exam */ __( 'Leaderboard: %s', 'yalla-exams' ), get_the_title( $ids[0] ) ) : ( 'category' === $type ? __( 'Category leaderboard', 'yalla-exams' ) : __( 'Leaderboard', 'yalla-exams' ) ) );
		$css   = trim( (string) $set['css'] );
		return UI::render(
			'front/leaderboard',
			array(
				'a'       => $a,
				'type'    => $type,
				'rows'    => $rows,
				'total'   => $lb['total'],
				'per'     => $pages ? $users : 0,
				'avatars' => self::on( self::at( $a, 'avatars', $set['avatars'] ? '1' : '0' ) ),
				'color'   => (string) sanitize_hex_color( (string) $set['color'] ),
				'width'   => (int) $set['width'],
				'points'  => $set['points'],
				'mode'    => (string) self::at( $a, 'score', $set['score'] ),
				'title'   => $title,
				'css'     => '' !== $css ? '#' . $a['_uid'] . '{}' . wp_strip_all_tags( $css ) : '',
				'me'      => get_current_user_id(),
				'cols'    => self::ids_or_words( self::at( $a, 'columns', 'rank,name,score,points,time' ) ),
			)
		);
	}

	/** Name of a leaderboard's exam or category. */
	private static function scope_name( $type, array $ids ) {
		if ( 'exam' === $type && $ids ) {
			return get_the_title( $ids[0] );
		}
		if ( 'category' === $type && $ids ) {
			$t = get_term( $ids[0], Category::TAXONOMY );
			return $t && ! is_wp_error( $t ) ? $t->name : '';
		}
		return '';
	}

	/** Words from a comma list. */
	private static function ids_or_words( $v ) {
		return array_values( array_filter( array_map( 'sanitize_key', preg_split( '/[\s,]+/', (string) $v ) ) ) );
	}

	/** The signed-in person's place on a leaderboard. */
	public static function s_rank( array $a ) {
		$type = in_array( self::at( $a, 'type', 'site' ), array( 'exam', 'site', 'category' ), true ) ? (string) self::at( $a, 'type', 'site' ) : 'site';
		$ids  = self::ids( self::at( $a, 'id' ) );
		if ( 'site' !== $type && ! $ids ) {
			return self::edit_note( $a, 'exam' === $type ? __( 'Choose an exam.', 'yalla-exams' ) : __( 'Choose an exam category.', 'yalla-exams' ) );
		}
		if ( ! is_user_logged_in() ) {
			return self::signin( __( 'Sign in to see your place on the leaderboard.', 'yalla-exams' ) );
		}
		$set   = self::board_settings( $type );
		$exams = 'exam' === $type ? $ids : ( 'category' === $type ? Data::exams_in_categories( $ids ) : null );
		$r     = Data::rank(
			array(
				'exams' => $exams,
				'group' => $set['group'],
				'score' => $set['score'],
			),
			get_current_user_id()
		);
		return UI::render(
			'front/rank',
			array(
				'a'     => $a,
				'r'     => $r,
				'type'  => $type,
				'where' => self::scope_name( $type, $ids ),
				'title' => (string) self::at( $a, 'title', __( 'Your place', 'yalla-exams' ) ),
			)
		);
	}

	/** The signed-in person's results. */
	public static function s_my_results( array $a ) {
		if ( ! is_user_logged_in() ) {
			return self::signin( __( 'Sign in to see your results.', 'yalla-exams' ) );
		}
		$rows = Data::attempts(
			array(
				'exams'  => self::exam_scope( $a ),
				'user'   => get_current_user_id(),
				'status' => 'any',
				'limit'  => 500,
			)
		);
		$rows = array_values(
			array_filter(
				$rows,
				function ( $r ) {
					return 'abandoned' !== $r['status'];
				}
			)
		);
		$cols = self::col_keys( (array) Settings::get( 'my_results_columns', array( 'Exam', 'Started', 'Finished', 'Duration', 'Score', 'Details' ) ) );
		if ( ! $rows ) {
			return self::head( (string) self::at( $a, 'title', __( 'My results', 'yalla-exams' ) ) ) . self::blank( __( 'No results yet', 'yalla-exams' ), __( 'Exams you take, and your results, show here.', 'yalla-exams' ), 'clipboard-check' );
		}
		return self::results_table(
			$a + array( 'title' => __( 'My results', 'yalla-exams' ) ),
			$rows,
			$cols,
			array(
				'review'  => true,
				'hide'    => (bool) Settings::get( 'my_results_hide_answers', false ),
				'explain' => (bool) Settings::get( 'my_results_explanations', false ),
				'pdf'     => ! Settings::get( 'my_results_hide_pdf', false ),
				'per'     => 20,
				'summary' => true,
			)
		);
	}

	/** Everyone's results (of a category or an exam). */
	public static function s_all_results( array $a ) {
		$exams  = self::exam_scope( $a );
		$single = $exams && 1 === count( $exams ) && self::at( $a, 'exam' );
		$staff  = $exams ? ( count( array_filter( $exams, array( Access::class, 'can_see_results' ) ) ) === count( $exams ) ) : current_user_can( 'edit_yalla_exams' ) && null === Access::result_scope( get_current_user_id() );
		$public = $single ? Settings::enabled( 'exam_results_public' ) || Settings::enabled( 'all_results_public' ) : Settings::enabled( 'all_results_public' );
		if ( ! $staff && ! $public ) {
			return is_user_logged_in() ? self::edit_note( $a, __( 'Only staff can see this table. Turn on “Guests can see it” in Exam settings › Shortcodes to show it to everyone.', 'yalla-exams' ) ) : self::signin( __( 'Sign in to see the results.', 'yalla-exams' ) );
		}
		$rows = Data::attempts(
			array(
				'exams'  => $exams,
				'status' => 'finished',
				'limit'  => 1000,
			)
		);
		$cols = self::col_keys( (array) Settings::get( 'all_results_columns', array( 'Name', 'Exam', 'Finished', 'Score' ) ) );
		if ( $single ) {
			$cols = array_values( array_diff( $cols, array( 'exam' ) ) );
		}
		$sort = Settings::enabled( 'all_results_sorted' ) && $cols ? array( $cols[0], (string) Settings::get( 'all_results_order', 'desc' ) ) : array();
		if ( ! $rows ) {
			return self::head( (string) self::at( $a, 'title', __( 'Results', 'yalla-exams' ) ) ) . self::blank( __( 'No results yet', 'yalla-exams' ), '', 'bar-chart' );
		}
		return self::results_table(
			$a + array( 'title' => $single ? sprintf( /* translators: %s: exam */ __( 'Results: %s', 'yalla-exams' ), get_the_title( $exams[0] ) ) : __( 'Results', 'yalla-exams' ) ),
			$rows,
			array_values( array_diff( $cols, array( 'details', 'certificate' ) ) ),
			array(
				'per'  => 25,
				'sort' => $sort,
			)
		);
	}

	/** One exam's attempts by the signed-in person. */
	public static function s_history( array $a ) {
		$ids = self::valid_exams( self::ids( self::at( $a, 'id' ) ) );
		if ( ! $ids ) {
			return self::edit_note( $a, __( 'Choose an exam.', 'yalla-exams' ) );
		}
		if ( ! is_user_logged_in() ) {
			return self::signin( __( 'Sign in to see your attempts.', 'yalla-exams' ) );
		}
		$s    = Exam::settings( $ids[0] );
		$cols = Settings_Ext::columns( $s['user_history_columns'] ?? array(), $s['user_history_columns_order'] ?? array(), array( 'date', 'duration', 'score', 'status', 'details' ) );
		$rows = array_values(
			array_filter(
				Attempt::of( get_current_user_id(), $ids[0] ),
				function ( $r ) {
					return 'abandoned' !== $r['status'];
				}
			)
		);
		$head = (string) self::at( $a, 'title', sprintf( /* translators: %s: exam */ __( 'Your attempts: %s', 'yalla-exams' ), get_the_title( $ids[0] ) ) );
		if ( ! $rows ) {
			return self::head( $head ) . self::blank( __( 'No attempts yet', 'yalla-exams' ), '', 'history', get_permalink( $ids[0] ), __( 'Take the exam', 'yalla-exams' ) );
		}
		return self::results_table(
			array_merge( $a, array( 'title' => $head ) ),
			$rows,
			$cols,
			array(
				'review'  => true,
				'hide'    => ! empty( $s['hide_correct_answer_user_history_exam'] ),
				'explain' => true,
				'pdf'     => true,
				'per'     => 20,
			)
		);
	}

	/** Best score on an exam, with the passed / not yet passed message. */
	public static function s_best( array $a ) {
		$ids = self::valid_exams( self::ids( self::at( $a, 'id' ) ) );
		if ( ! $ids ) {
			return self::edit_note( $a, __( 'Choose an exam.', 'yalla-exams' ) );
		}
		if ( ! is_user_logged_in() ) {
			return self::signin( __( 'Sign in to see your best score.', 'yalla-exams' ) );
		}
		$s    = Exam::settings( $ids[0] );
		$best = Data::best( get_current_user_id(), $ids[0] );
		$mode = (string) self::at( $a, 'mode', (string) Settings::get( 'best_score_mode', 'percent' ) );
		$msg  = $best && (int) $best['passed'] ? (string) ( $s['exam_user_bestscore_message'] ?? '' ) : (string) ( $s['exam_user_bestscore_message_admin'] ?? '' );
		return UI::render(
			'front/best',
			array(
				'a'     => $a,
				'exam'  => $ids[0],
				'best'  => $best,
				'mode'  => in_array( $mode, array( 'points', 'percentage' ), true ) ? ( 'percentage' === $mode ? 'percent' : 'points' ) : $mode,
				'pass'  => (int) $s['pass_mark'],
				'msg'   => $msg,
				'title' => (string) self::at( $a, 'title', __( 'Your best score', 'yalla-exams' ) ),
			)
		);
	}

	/** Score over attempts (one chart, or one per exam). */
	public static function s_progress( array $a ) {
		$ids = self::valid_exams( self::ids( self::at( $a, 'id' ) ) );
		if ( ! $ids ) {
			return self::edit_note( $a, __( 'Choose one exam or more.', 'yalla-exams' ) );
		}
		if ( ! is_user_logged_in() ) {
			return self::signin( __( 'Sign in to see your progress.', 'yalla-exams' ) );
		}
		$points  = 'points' === self::at( $a, 'mode', 'score' );
		$group   = count( $ids ) > 1 && ! empty( Exam::settings( $ids[0] )['exam_user_progress_group_chart'] );
		$charts  = array();
		$series  = array();
		$longest = 0;
		foreach ( $ids as $i => $id ) {
			$p    = Data::progress( get_current_user_id(), $id );
			$vals = array_map(
				function ( $r ) use ( $points ) {
					return $points ? $r['points'] : $r['percent'];
				},
				$p
			);
			if ( $group ) {
				$series[] = array( get_the_title( $id ), $vals, (string) ( $i % 8 + 1 ) );
				$longest  = max( $longest, count( $vals ) );
				continue;
			}
			$labels = array();
			foreach ( $p as $n => $r ) {
				/* translators: %d: attempt number */
				$labels[] = sprintf( __( 'Attempt %d', 'yalla-exams' ), $n + 1 );
			}
			$charts[] = array(
				get_the_title( $id ),
				$vals ? Charts::lines(
					$labels,
					array( array( get_the_title( $id ), $vals, 'b' ) ),
					array(
						'title' => get_the_title( $id ),
						'unit'  => $points ? '' : '%',
						'max'   => $points ? 0 : 100,
						'area'  => true,
					)
				) : '',
			);
		}
		if ( $group ) {
			$labels = array();
			for ( $n = 0; $n < $longest; $n++ ) {
				/* translators: %d: attempt number */
				$labels[] = sprintf( __( 'Attempt %d', 'yalla-exams' ), $n + 1 );
			}
			foreach ( $series as &$s ) {
				$s[1] = array_pad( $s[1], $longest, null );
			}
			unset( $s );
			$charts = array(
				array(
					'',
					$longest ? Charts::lines(
						$labels,
						$series,
						array(
							'title' => __( 'Progress', 'yalla-exams' ),
							'unit'  => $points ? '' : '%',
							'max'   => $points ? 0 : 100,
						)
					) : '',
				),
			);
		}
		return UI::render(
			'front/charts',
			array(
				'a'      => $a,
				'title'  => (string) self::at( $a, 'title', __( 'Your progress', 'yalla-exams' ) ),
				'sub'    => $points ? __( 'Points on each attempt', 'yalla-exams' ) : __( 'Score on each attempt', 'yalla-exams' ),
				'charts' => $charts,
				'empty'  => __( 'Take the exam to see your progress here.', 'yalla-exams' ),
			)
		);
	}

	/** The student dashboard. */
	public static function s_dashboard( array $a ) {
		if ( ! is_user_logged_in() ) {
			return self::signin( __( 'Sign in to open your dashboard.', 'yalla-exams' ) );
		}
		$uid    = get_current_user_id();
		$rows   = array_values(
			array_filter(
				Data::attempts(
					array(
						'user'   => $uid,
						'status' => 'any',
						'limit'  => 1000,
					)
				),
				function ( $r ) {
					return 'abandoned' !== $r['status'] && Exam::TYPE === get_post_type( (int) $r['exam_id'] );
				}
			)
		);
		$graded = array_values(
			array_filter(
				$rows,
				function ( $r ) {
					return 'graded' === $r['status'] && null !== $r['percent'];
				}
			)
		);
		$taken  = array_values( array_unique( array_map( 'intval', wp_list_pluck( $rows, 'exam_id' ) ) ) );
		$list   = $taken;
		if ( 'all' === Settings::get( 'dashboard_scope', 'mine' ) ) {
			$list = array_values( array_unique( array_merge( $taken, Data::exam_ids() ) ) );
		} else {
			foreach ( Data::exam_ids() as $e ) {
				if ( 'all' === ( Exam::settings( $e )['user_dashboard_show_type'] ?? 'current' ) && ! in_array( $e, $list, true ) ) {
					$list[] = $e;
				}
			}
		}
		$by = array();
		foreach ( $list as $e ) {
			$mine     = array_values(
				array_filter(
					$graded,
					function ( $r ) use ( $e ) {
						return (int) $r['exam_id'] === $e;
					}
				)
			);
			$all      = array_values(
				array_filter(
					$rows,
					function ( $r ) use ( $e ) {
						return (int) $r['exam_id'] === $e;
					}
				)
			);
			$pcts     = array_map( 'floatval', wp_list_pluck( $mine, 'percent' ) );
			$s        = Exam::settings( $e );
			$by[ $e ] = array(
				'id'       => $e,
				'title'    => get_the_title( $e ),
				'url'      => get_permalink( $e ),
				'attempts' => count( $all ),
				'best'     => $pcts ? max( $pcts ) : null,
				'average'  => $pcts ? array_sum( $pcts ) / count( $pcts ) : null,
				'last'     => $all ? $all[0] : null,
				'passed'   => (bool) array_filter( wp_list_pluck( $mine, 'passed' ) ),
				'pass'     => (int) $s['pass_mark'],
				'series'   => array_reverse( $pcts ),
				'cols'     => Settings_Ext::columns( $s['user_dashboard_results_by_columns'] ?? array(), $s['user_dashboard_results_by_columns_order'] ?? array(), array() ),
				'rcols'    => Settings_Ext::columns( $s['exam_user_dashboard_results_columns'] ?? array(), $s['exam_user_dashboard_results_columns_order'] ?? array(), array() ),
			);
		}
		$certs = array();
		foreach ( $graded as $r ) {
			if ( (int) $r['passed'] && ! isset( $certs[ (int) $r['exam_id'] ] ) ) {
				$c = self::certificate( $r );
				if ( $c ) {
					$certs[ (int) $r['exam_id'] ] = array( get_the_title( (int) $r['exam_id'] ), $c[0], $c[1], self::date( $r['finished_at'] ) );
				}
			}
		}
		$days = Data::per_day(
			array(
				'user' => $uid,
				'days' => 90,
			)
		);
		$cols = Settings_Ext::columns( Settings::get( 'dashboard_columns', array() ), array(), array( 'exam', 'date', 'duration', 'score', 'status', 'details' ) );
		$ecol = Settings_Ext::columns( Settings::get( 'dashboard_exam_columns', array() ), array(), array( 'exam', 'attempts', 'best', 'average', 'passed' ) );
		return UI::render(
			'front/dashboard',
			array(
				'a'      => $a,
				'user'   => wp_get_current_user(),
				'rows'   => $rows,
				'graded' => $graded,
				'by'     => $by,
				'certs'  => $certs,
				'days'   => $days,
				'cols'   => $cols,
				'ecols'  => $ecol,
				'time'   => Data::time_spent( $uid ),
				'passed' => Data::passed_exams( $uid ),
				'avg'    => $graded ? array_sum( array_map( 'floatval', wp_list_pluck( $graded, 'percent' ) ) ) / count( $graded ) : null,
			)
		);
	}

	/** One number. */
	public static function s_stat( array $a ) {
		$metric = (string) self::at( $a, 'metric', 'avg_score' );
		$all    = Stats::metrics();
		if ( ! isset( $all[ $metric ] ) ) {
			return self::edit_note( $a, __( 'Choose what this number shows.', 'yalla-exams' ) );
		}
		$ids = self::ids( self::at( $a, 'id' ) );
		if ( 'exam' === $all[ $metric ][1] && ! $ids && self::at( $a, 'category' ) ) {
			$ids = Data::exams_in_categories( self::ids( $a['category'] ) );
		}
		$value  = Stats::value(
			$metric,
			$ids,
			array(
				'from' => (string) self::at( $a, 'from' ),
				'to'   => (string) self::at( $a, 'to' ),
			)
		);
		$layout = (string) self::at( $a, 'layout', 'inline' );
		if ( 'inline' === $layout ) {
			return '' === $value && ! empty( $a['_edit'] ) ? '<span class="yxf-stat-v">—</span>' : '<span class="yxf-stat-v">' . esc_html( $value ) . '</span>';
		}
		return UI::render(
			'front/stat',
			array(
				'a'     => $a,
				'value' => '' === $value ? '—' : $value,
				'label' => (string) self::at( $a, 'label', $all[ $metric ][0] ),
				'icon'  => self::on( self::at( $a, 'icon', '1' ) ) ? $all[ $metric ][2] : '',
				'note'  => (string) self::at( $a, 'note' ),
			)
		);
	}

	/** Answers to each question of an exam. */
	public static function s_summary( array $a ) {
		$ids = self::valid_exams( self::ids( self::at( $a, 'id' ) ) );
		if ( ! $ids ) {
			return self::edit_note( $a, __( 'Choose an exam.', 'yalla-exams' ) );
		}
		$rows = Data::question_summary( $ids[0] );
		return UI::render(
			'front/summary',
			array(
				'a'       => $a,
				'rows'    => $rows,
				'exam'    => $ids[0],
				'correct' => self::show_correct( $a, $ids[0] ),
				'title'   => (string) self::at( $a, 'title', sprintf( /* translators: %s: exam */ __( 'How people answered: %s', 'yalla-exams' ), get_the_title( $ids[0] ) ) ),
				'total'   => Data::count( array( 'exams' => array( $ids[0] ) ) ),
			)
		);
	}

	/** Mark the correct answers in a summary? Staff always; others when the attribute asks. */
	private static function show_correct( array $a, $exam_id ) {
		if ( Access::can_see_results( $exam_id ) ) {
			return true;
		}
		return self::on( self::at( $a, 'correct', '0' ) );
	}

	/** Answers to one question. */
	public static function s_question_summary( array $a ) {
		$qid = (int) self::at( $a, 'id', 0 );
		$q   = $qid ? Question::get( $qid ) : null;
		if ( ! $q ) {
			return self::edit_note( $a, __( 'Choose a question.', 'yalla-exams' ) );
		}
		$exams  = self::ids( self::at( $a, 'exam' ) );
		$exams  = $exams ? $exams : Data::exams_of_question( $qid );
		$merged = null;
		foreach ( $exams as $e ) {
			foreach ( Data::question_summary( $e, $qid ) as $r ) {
				if ( null === $merged ) {
					$merged = $r;
					continue;
				}
				foreach ( array( 'answered', 'right', 'wrong', 'skipped', 'pending', 'total' ) as $k ) {
					$merged[ $k ] += $r[ $k ];
				}
				foreach ( $r['options'] as $i => $o ) {
					if ( isset( $merged['options'][ $i ] ) ) {
						$merged['options'][ $i ]['count'] += $o['count'];
					}
				}
			}
		}
		if ( null === $merged ) {
			$merged = array(
				'id'       => $qid,
				'title'    => $q['title'],
				'content'  => wp_strip_all_tags( $q['content'] ),
				'type'     => $q['type'],
				'label'    => Question_Types::label( $q ),
				'answered' => 0,
				'right'    => 0,
				'wrong'    => 0,
				'skipped'  => 0,
				'pending'  => 0,
				'total'    => 0,
				'texts'    => array(),
				'options'  => array(),
			);
		}
		return UI::render(
			'front/summary',
			array(
				'a'       => $a,
				'rows'    => array( $merged ),
				'exam'    => 0,
				'correct' => current_user_can( 'edit_yalla_exams' ) || self::on( self::at( $a, 'correct', '0' ) ),
				'title'   => (string) self::at( $a, 'title', __( 'How people answered', 'yalla-exams' ) ),
				'total'   => (int) $merged['total'],
				'single'  => true,
			)
		);
	}

	/** People per result range of an exam. */
	public static function s_intervals( array $a ) {
		$ids = self::valid_exams( self::ids( self::at( $a, 'id' ) ) );
		if ( ! $ids ) {
			return self::edit_note( $a, __( 'Choose an exam.', 'yalla-exams' ) );
		}
		$iv    = Data::intervals( $ids[0] );
		$items = array();
		foreach ( $iv as $r ) {
			/* translators: 1: range 2: number of results */
			$items[] = array( $r['label'], $r['count'], sprintf( _n( '%1$s: %2$d result', '%1$s: %2$d results', $r['count'], 'yalla-exams' ), $r['label'], $r['count'] ) );
		}
		$sum = array_sum( wp_list_pluck( $iv, 'count' ) );
		return UI::render(
			'front/charts',
			array(
				'a'      => $a,
				'title'  => (string) self::at( $a, 'title', sprintf( /* translators: %s: exam */ __( 'Results by score: %s', 'yalla-exams' ), get_the_title( $ids[0] ) ) ),
				/* translators: %d: number of results */
				'sub'    => sprintf( _n( '%d result', '%d results', $sum, 'yalla-exams' ), $sum ),
				'charts' => array(
					array(
						'',
						$sum ? Charts::columns(
							$items,
							array(
								'title' => __( 'Results by score', 'yalla-exams' ),
								'label' => __( 'Score', 'yalla-exams' ),
								'value' => __( 'Results', 'yalla-exams' ),
								'every' => 1,
							)
						) : '',
					),
				),
				'empty'  => __( 'No results yet.', 'yalla-exams' ),
			)
		);
	}

	/** Attempts per day (an exam, a category, every exam or the signed-in person). */
	public static function s_activity( array $a ) {
		$me   = 'me' === self::at( $a, 'user' );
		$days = max( 7, min( 365, (int) self::at( $a, 'days', 30 ) ) );
		if ( $me && ! is_user_logged_in() ) {
			return self::signin( __( 'Sign in to see your activity.', 'yalla-exams' ) );
		}
		$ids   = self::ids( self::at( $a, 'id' ) );
		$exams = null;
		if ( $ids ) {
			$exams = 'category' === self::at( $a, 'by' ) ? Data::exams_in_categories( $ids ) : $ids;
		}
		$per   = Data::per_day(
			array(
				'exams' => $exams,
				'user'  => $me ? get_current_user_id() : 0,
				'days'  => $days,
			)
		);
		$items = array();
		foreach ( $per as $d => $n ) {
			$label = wp_date( 'j M', strtotime( $d . ' 12:00 UTC' ) );
			/* translators: 1: date 2: number of attempts */
			$items[] = array( $label, $n, sprintf( _n( '%1$s: %2$d attempt', '%1$s: %2$d attempts', $n, 'yalla-exams' ), wp_date( get_option( 'date_format' ), strtotime( $d . ' 12:00 UTC' ) ), $n ) );
		}
		$sum = array_sum( $per );
		return UI::render(
			'front/charts',
			array(
				'a'      => $a,
				'title'  => (string) self::at( $a, 'title', $me ? __( 'Your activity', 'yalla-exams' ) : __( 'Activity', 'yalla-exams' ) ),
				/* translators: 1: number of attempts 2: number of days */
				'sub'    => sprintf( _n( '%1$d attempt in the last %2$d days', '%1$d attempts in the last %2$d days', $sum, 'yalla-exams' ), $sum, $days ),
				'charts' => array(
					array(
						'',
						Charts::columns(
							$items,
							array(
								'title' => __( 'Attempts per day', 'yalla-exams' ),
								'label' => __( 'Day', 'yalla-exams' ),
								'value' => __( 'Attempts', 'yalla-exams' ),
							)
						),
					),
				),
				'empty'  => '',
			)
		);
	}

	/** The signed-in person's points. */
	public static function s_points( array $a ) {
		if ( ! is_user_logged_in() ) {
			return self::signin( __( 'Sign in to see your points.', 'yalla-exams' ) );
		}
		$ids  = self::ids( self::at( $a, 'id' ) );
		$mode = 'best' === self::at( $a, 'mode', 'all' ) ? 'best' : 'all';
		$p    = Data::points( get_current_user_id(), $ids ? $ids : null, $mode );
		return UI::render(
			'front/stat',
			array(
				'a'     => $a,
				'value' => Charts::num( $p['points'], 2 ),
				'label' => (string) self::at( $a, 'title', 'best' === $mode ? __( 'Your points (best attempt of each exam)', 'yalla-exams' ) : __( 'Your points', 'yalla-exams' ) ),
				'icon'  => 'trophy',
				/* translators: 1: points available 2: number of exams */
				'note'  => $p['exams'] ? sprintf( _n( 'of %1$s, on %2$d exam', 'of %1$s, on %2$d exams', $p['exams'], 'yalla-exams' ), Charts::num( $p['max'], 2 ), $p['exams'] ) : '',
			)
		);
	}

	/** The signed-in person's paid exams. */
	public static function s_paid( array $a ) {
		if ( ! is_user_logged_in() ) {
			return self::signin( __( 'Sign in to see the exams you bought.', 'yalla-exams' ) );
		}
		$orders = Order::where( array( 'user_id' => get_current_user_id() ), 'id', 'DESC', 200 );
		return UI::render(
			'front/paid',
			array(
				'a'      => $a,
				'orders' => is_array( $orders ) ? $orders : array(),
				'title'  => (string) self::at( $a, 'title', __( 'Paid exams', 'yalla-exams' ) ),
			)
		);
	}

	/** Questions of an exam or of a question category. */
	public static function s_questions( array $a ) {
		$by  = 'category' === self::at( $a, 'by' ) ? 'category' : 'exam';
		$ids = self::ids( self::at( $a, 'id' ) );
		if ( ! $ids ) {
			return self::edit_note( $a, __( 'Choose an exam or a question category.', 'yalla-exams' ) );
		}
		$qs = self::questions_of( $by, $ids );
		if ( 'desc' === strtolower( (string) self::at( $a, 'order', 'asc' ) ) ) {
			$qs = array_reverse( $qs );
		}
		$answers = self::on( self::at( $a, 'answers', Settings::enabled( 'bank_list_answers' ) ? '1' : '0' ) );
		return UI::render(
			'front/questions',
			array(
				'a'       => $a,
				'qs'      => array_slice( $qs, 0, 300 ),
				'answers' => $answers,
				'correct' => $answers && self::on( self::at( $a, 'correct', Settings::enabled( 'bank_list_correct' ) ? '1' : '0' ) ),
				'title'   => (string) self::at( $a, 'title', 'exam' === $by ? get_the_title( $ids[0] ) : __( 'Questions', 'yalla-exams' ) ),
			)
		);
	}

	/**
	 * Published questions of exams (fixed ones and those of their pools' categories) or of question categories.
	 *
	 * @param string $by  exam | category.
	 * @param int[]  $ids Ids.
	 * @return array[] Questions.
	 */
	public static function questions_of( $by, array $ids ) {
		$qids = array();
		$cats = array();
		if ( 'category' === $by ) {
			$cats = $ids;
		} else {
			foreach ( self::valid_exams( $ids ) as $e ) {
				foreach ( Exam::items( $e ) as $it ) {
					if ( ! empty( $it['q'] ) ) {
						$qids[] = (int) $it['q'];
					} elseif ( isset( $it['pool'] ) ) {
						$cats[] = (int) $it['pool'];
					}
				}
			}
		}
		foreach ( array_unique( $cats ) as $c ) {
			$r    = Question::search(
				array(
					'category' => $c,
					'status'   => 'publish',
					'per_page' => 200,
				)
			);
			$qids = array_merge( $qids, wp_list_pluck( $r['items'], 'id' ) );
		}
		$qs = Question::many( array_values( array_unique( array_map( 'intval', $qids ) ) ) );
		return array_values(
			array_filter(
				$qs,
				function ( $q ) {
					return 'publish' === $q['status'] && 'info' !== $q['type'];
				}
			)
		);
	}

	/** Flashcards. */
	public static function s_flashcards( array $a ) {
		return Flashcards::render( $a );
	}

	/** Build your own exam. */
	public static function s_generate( array $a ) {
		return Generate::form( $a );
	}

	/** Pick the categories of an exam. */
	public static function s_pick( array $a ) {
		return Generate::pick_form( $a );
	}

	/** An exam chain. */
	public static function s_chain( array $a ) {
		return \YallaExams\Chains\Chains::render( $a );
	}

	/** A button that opens an exam popup. */
	public static function s_popup( array $a ) {
		return \YallaExams\Popups\Popups::button( $a );
	}

	/** Certificate check. */
	public static function s_verify( array $a ) {
		return Account::verify( $a );
	}

	/** The exam request form. */
	public static function s_request_form( array $a ) {
		return Requests::form( $a );
	}

	/** Sign-in form. */
	public static function s_login( array $a ) {
		return Account::form( 'login', $a );
	}

	/** Sign-up form. */
	public static function s_register( array $a ) {
		return Account::form( 'register', $a );
	}
}
