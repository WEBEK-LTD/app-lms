<?php
/**
 * Yalla LMS integration: course card data, catalogue filters, instructors,
 * free lessons, reviews and site numbers. Every function degrades to empty
 * results when the plugin is off.
 *
 * @package Yalla
 */

use YallaLMS\Courses\Course;
use YallaLMS\Courses\Curriculum;
use YallaLMS\Courses\Community;
use YallaLMS\Courses\Lesson;

defined( 'ABSPATH' ) || exit;

/**
 * Level labels.
 *
 * @return array<string,string>
 */
function yalla_theme_levels() {
	return array(
		'all'          => __( 'All levels', 'yalla' ),
		'beginner'     => __( 'Beginner', 'yalla' ),
		'intermediate' => __( 'Intermediate', 'yalla' ),
		'expert'       => __( 'Expert', 'yalla' ),
	);
}

/**
 * "12h 40m" from seconds.
 *
 * @param int $seconds Seconds.
 * @return string
 */
function yalla_theme_runtime( $seconds ) {
	$seconds = (int) $seconds;
	if ( $seconds <= 0 ) {
		return '';
	}
	$h = intdiv( $seconds, 3600 );
	$m = (int) round( ( $seconds % 3600 ) / 60 );
	if ( 60 === $m ) {
		++$h;
		$m = 0;
	}
	if ( $h && $m ) {
		/* translators: 1: hours 2: minutes */
		return sprintf( __( '%1$dh %2$dm', 'yalla' ), $h, $m );
	}
	if ( $h ) {
		/* translators: %d: hours */
		return sprintf( __( '%dh', 'yalla' ), $h );
	}
	/* translators: %d: minutes */
	return sprintf( __( '%dm', 'yalla' ), max( 1, $m ) );
}

/**
 * "14:20" from seconds.
 *
 * @param int $seconds Seconds.
 * @return string
 */
function yalla_theme_clock( $seconds ) {
	$seconds = (int) $seconds;
	if ( $seconds <= 0 ) {
		return '';
	}
	$h = intdiv( $seconds, 3600 );
	$m = intdiv( $seconds % 3600, 60 );
	$s = $seconds % 60;
	return $h ? sprintf( '%d:%02d:%02d', $h, $m, $s ) : sprintf( '%d:%02d', $m, $s );
}

/**
 * Loads a row of course cards' posts, meta, cover images and store products
 * in a few queries, before the cards read them one by one.
 *
 * @param int[] $ids Courses.
 */
function yalla_theme_prime_courses( array $ids ) {
	$ids = array_filter( array_map( 'intval', $ids ) );
	if ( ! $ids ) {
		return;
	}
	_prime_post_caches( $ids, true, true );
	$more = array();
	foreach ( $ids as $id ) {
		$more[] = (int) get_post_meta( $id, '_thumbnail_id', true );
		$more[] = (int) get_post_meta( $id, '_yl_wc_product', true );
	}
	$more = array_filter( $more );
	if ( $more ) {
		_prime_post_caches( array_unique( $more ), false, true );
	}
}

/**
 * Everything a course card shows.
 *
 * @param int $id Course.
 * @return array|null
 */
function yalla_theme_course( $id ) {
	static $cache = array();
	$id           = (int) $id;
	if ( isset( $cache[ $id ] ) ) {
		return $cache[ $id ];
	}
	if ( ! yalla_theme_lms() || 'yl_course' !== get_post_type( $id ) ) {
		return null;
	}
	$s      = Course::settings( $id );
	$stats  = Curriculum::stats( $id );
	$rating = Community::rating( $id );
	$team   = array_filter( array_map( 'get_userdata', Course::team( $id ) ) );
	$cats   = get_the_terms( $id, 'yl_course_category' );
	$levels = yalla_theme_levels();
	$free   = Course::is_free( $id );
	$price  = Course::price( $id );
	$reg    = ( ! $free && '' !== $s['sale_price'] && (float) $s['price'] > $price ) ? (float) $s['price'] : 0;
	$secs   = $s['duration_minutes'] ? (int) $s['duration_minutes'] * 60 : (int) $stats['runtime'];

	$cache[ $id ] = array(
		'id'           => $id,
		'title'        => get_the_title( $id ),
		'url'          => get_permalink( $id ),
		'excerpt'      => has_excerpt( $id ) ? get_the_excerpt( $id ) : '',
		'free'         => $free,
		'price'        => $price,
		'regular'      => $reg,
		'price_label'  => $free ? __( 'Free', 'yalla' ) : yalla_theme_money( $price ),
		'second'       => $free ? '' : yalla_theme_second_currency( $price ),
		'rating'       => (float) $rating['avg'],
		'reviews'      => (int) $rating['count'],
		'dist'         => isset( $rating['dist'] ) ? (array) $rating['dist'] : array(),
		'lessons'      => (int) $stats['lessons'],
		'exams'        => (int) $stats['exams'],
		'topics'       => (int) $stats['topics'],
		'live'         => (int) $stats['live'],
		'assignments'  => (int) $stats['assignments'],
		'runtime'      => $secs,
		'students'     => Course::student_count( $id ),
		'level'        => isset( $levels[ $s['level'] ] ) ? $levels[ $s['level'] ] : '',
		'level_key'    => (string) $s['level'],
		'team'         => array_values( $team ),
		'instructor'   => $team ? yalla_theme_person_name( reset( $team ) ) : '',
		'cats'         => is_array( $cats ) ? $cats : array(),
		'cat'          => is_array( $cats ) && $cats ? $cats[0]->name : '',
		'settings'     => $s,
		'coming'       => ! empty( $s['coming_soon'] ),
		'subscription' => in_array( $s['purchase'], array( 'subscription', 'membership' ), true ),
	);
	/**
	 * What the theme shows of a course.
	 *
	 * @param array $course Course data.
	 */
	$cache[ $id ] = (array) apply_filters( 'yalla_theme_course_data', $cache[ $id ] );
	return $cache[ $id ];
}

/**
 * Card badge: Free, Coming soon, Sale percentage or nothing.
 *
 * @param array $c Course data.
 * @return string
 */
function yalla_theme_course_badge( array $c ) {
	if ( $c['coming'] ) {
		return __( 'Coming soon', 'yalla' );
	}
	if ( $c['free'] ) {
		return __( 'Free', 'yalla' );
	}
	if ( $c['regular'] > 0 ) {
		/* translators: %d: discount percent */
		return sprintf( __( '-%d%%', 'yalla' ), (int) round( 100 - $c['price'] * 100 / $c['regular'] ) );
	}
	return $c['cat'];
}

/**
 * Course card call to action: WooCommerce add-to-cart for paid courses linked
 * to a product, enrol for free ones, otherwise the course page.
 *
 * @param array $c Course data.
 * @return array{0:string,1:string} Label and URL.
 */
function yalla_theme_course_action( array $c ) {
	if ( $c['free'] ) {
		return array( __( 'Enrol', 'yalla' ), $c['url'] . '#enrol' );
	}
	$pid = (int) $c['settings']['wc_product_id'];
	if ( $pid && function_exists( 'wc_get_product' ) ) {
		$product = wc_get_product( $pid );
		if ( $product && $product->is_purchasable() ) {
			return array( $c['subscription'] ? __( 'Subscribe', 'yalla' ) : __( 'Add to cart', 'yalla' ), $product->add_to_cart_url() );
		}
	}
	return array( __( 'View course', 'yalla' ), $c['url'] );
}

/**
 * Published course ids, newest first.
 *
 * @param array $args Extra WP_Query args.
 * @return int[]
 */
function yalla_theme_course_ids( array $args = array() ) {
	if ( ! post_type_exists( 'yl_course' ) ) {
		return array();
	}
	return array_map(
		'intval',
		get_posts(
			array_merge(
				array(
					'post_type'      => 'yl_course',
					'post_status'    => 'publish',
					'posts_per_page' => 12,
					'fields'         => 'ids',
					'no_found_rows'  => true,
				),
				$args
			)
		)
	);
}

/**
 * Most enrolled courses.
 *
 * @param int $limit How many.
 * @return int[]
 */
function yalla_theme_popular_courses( $limit = 4 ) {
	$key = 'yalla_theme_popular';
	$ids = get_transient( $key );
	if ( ! is_array( $ids ) ) {
		$ids = yalla_theme_course_ids( array( 'posts_per_page' => 40 ) );
		if ( yalla_theme_lms() ) {
			$count = array();
			foreach ( $ids as $i => $id ) {
				$count[ $id ] = Course::student_count( $id ) * 1000 - $i;
			}
			arsort( $count );
			$ids = array_keys( $count );
		}
		set_transient( $key, $ids, HOUR_IN_SECONDS );
	}
	return array_slice( $ids, 0, $limit );
}

/**
 * Clears cached course lists.
 */
function yalla_theme_flush_course_cache() {
	delete_transient( 'yalla_theme_popular' );
	delete_transient( 'yalla_theme_numbers' );
	delete_transient( 'yalla_theme_free_lessons' );
	delete_transient( 'yalla_theme_instructors' );
}
add_action( 'save_post_yl_course', 'yalla_theme_flush_course_cache' );
add_action( 'save_post_yl_lesson', 'yalla_theme_flush_course_cache' );
add_action( 'yalla_lms_curriculum_saved', 'yalla_theme_flush_course_cache' );
add_action( 'yalla_lms_enrolled', 'yalla_theme_flush_course_cache' );
add_action( 'yalla_lms_course_saved', 'yalla_theme_flush_course_cache' );
add_action( 'yalla_lms_course_settings_saved', 'yalla_theme_flush_course_cache' );
add_action( 'yalla_lms_item_saved', 'yalla_theme_flush_course_cache' );
add_action( 'comment_post', 'yalla_theme_flush_course_cache' );
add_action( 'transition_comment_status', 'yalla_theme_flush_course_cache' );

/**
 * Site-wide numbers for heroes: courses, students, average rating, reviews, instructors.
 *
 * @return array{courses:int,students:int,rating:float,reviews:int,instructors:int,lessons:int,free:int}
 */
function yalla_theme_numbers() {
	$n = get_transient( 'yalla_theme_numbers' );
	if ( is_array( $n ) ) {
		return $n;
	}
	$n   = array(
		'courses'     => 0,
		'students'    => 0,
		'rating'      => 0.0,
		'reviews'     => 0,
		'instructors' => count( yalla_theme_instructor_ids() ),
		'lessons'     => 0,
		'free'        => count( yalla_theme_free_lessons() ),
	);
	$ids = yalla_theme_course_ids( array( 'posts_per_page' => 500 ) );
	$sum = 0.0;
	foreach ( $ids as $id ) {
		$c = yalla_theme_course( $id );
		if ( ! $c ) {
			continue;
		}
		++$n['courses'];
		$n['students'] += $c['students'];
		$n['reviews']  += $c['reviews'];
		$n['lessons']  += $c['lessons'];
		$sum           += $c['rating'] * $c['reviews'];
	}
	$n['rating'] = $n['reviews'] ? round( $sum / $n['reviews'], 1 ) : 0.0;
	set_transient( 'yalla_theme_numbers', $n, HOUR_IN_SECONDS );
	return $n;
}

/**
 * Instructors: users with the instructor role and authors of published courses.
 *
 * @return int[]
 */
function yalla_theme_instructor_ids() {
	$ids = get_transient( 'yalla_theme_instructors' );
	if ( is_array( $ids ) ) {
		return $ids;
	}
	$ids = get_users(
		array(
			'role__in' => array( 'yalla_instructor' ),
			'fields'   => 'ID',
		)
	);
	foreach ( yalla_theme_course_ids( array( 'posts_per_page' => 500 ) ) as $cid ) {
		$ids[] = (int) get_post_field( 'post_author', $cid );
		if ( yalla_theme_lms() ) {
			$ids = array_merge( $ids, Course::instructors( $cid ) );
		}
	}
	$ids = array_values( array_unique( array_filter( array_map( 'intval', $ids ) ) ) );
	set_transient( 'yalla_theme_instructors', $ids, HOUR_IN_SECONDS );
	return $ids;
}

/**
 * Courses an instructor teaches (author or co-instructor).
 *
 * @param int $user_id User.
 * @return int[]
 */
function yalla_theme_instructor_courses( $user_id ) {
	$out = array();
	foreach ( yalla_theme_course_ids( array( 'posts_per_page' => 500 ) ) as $cid ) {
		$team = yalla_theme_lms() ? Course::team( $cid ) : array( (int) get_post_field( 'post_author', $cid ) );
		if ( in_array( (int) $user_id, array_map( 'intval', $team ), true ) ) {
			$out[] = $cid;
		}
	}
	return $out;
}

/**
 * An instructor's numbers.
 *
 * @param int $user_id User.
 * @return array{courses:int[],students:int,rating:float,reviews:int}
 */
function yalla_theme_instructor_stats( $user_id ) {
	$courses = yalla_theme_instructor_courses( $user_id );
	$out     = array(
		'courses'  => $courses,
		'students' => 0,
		'rating'   => 0.0,
		'reviews'  => 0,
	);
	$sum     = 0.0;
	foreach ( $courses as $cid ) {
		$c = yalla_theme_course( $cid );
		if ( $c ) {
			$out['students'] += $c['students'];
			$out['reviews']  += $c['reviews'];
			$sum             += $c['rating'] * $c['reviews'];
		}
	}
	$out['rating'] = $out['reviews'] ? round( $sum / $out['reviews'], 1 ) : 0.0;
	return $out;
}

/**
 * Instructor's headline (user meta yalla_headline, else the first course category).
 *
 * @param int $user_id User.
 * @return string
 */
function yalla_theme_instructor_role( $user_id ) {
	$h = (string) get_user_meta( $user_id, 'yalla_headline', true );
	if ( $h ) {
		return $h;
	}
	foreach ( yalla_theme_instructor_courses( $user_id ) as $cid ) {
		$c = yalla_theme_course( $cid );
		if ( $c && $c['cat'] ) {
			return $c['cat'];
		}
	}
	return __( 'Instructor', 'yalla' );
}

/**
 * Profile URL of an instructor.
 *
 * @param int $user_id User.
 * @return string
 */
function yalla_theme_instructor_url( $user_id ) {
	// Yalla LMS's public instructor page (Settings › Design › Instructor Public Profile Layout), when it is on.
	if ( class_exists( '\\YallaLMS\\Courses\\Profiles' ) ) {
		$url = \YallaLMS\Courses\Profiles::instructor_url( $user_id );
		if ( $url ) {
			return $url;
		}
	}
	return get_author_posts_url( $user_id );
}

/**
 * Lessons open to everyone (preview), in published courses.
 *
 * @return array<int,array{id:int,title:string,url:string,course:int,runtime:int,n:int}>
 */
function yalla_theme_free_lessons() {
	$out = get_transient( 'yalla_theme_free_lessons' );
	if ( is_array( $out ) ) {
		return $out;
	}
	$out = array();
	if ( yalla_theme_lms() ) {
		foreach ( yalla_theme_course_ids( array( 'posts_per_page' => 500 ) ) as $cid ) {
			$n = 0;
			foreach ( Curriculum::items( $cid ) as $it ) {
				if ( 'lesson' !== $it['type'] ) {
					continue;
				}
				++$n;
				if ( ! empty( $it['preview'] ) ) {
					$out[] = array(
						'id'      => (int) $it['id'],
						'title'   => (string) $it['title'],
						'url'     => (string) $it['url'],
						'course'  => (int) $cid,
						'runtime' => (int) ( isset( $it['runtime'] ) ? $it['runtime'] : 0 ),
						'n'       => $n,
					);
				}
			}
		}
	}
	set_transient( 'yalla_theme_free_lessons', $out, HOUR_IN_SECONDS );
	return $out;
}

/**
 * Approved course reviews for testimonials.
 *
 * @param int   $limit   How many.
 * @param int   $min     Minimum stars.
 * @param int[] $courses Restrict to these courses.
 * @return WP_Comment[]
 */
function yalla_theme_reviews( $limit = 3, $min = 4, array $courses = array() ) {
	if ( ! yalla_theme_lms() ) {
		return array();
	}
	$args = array(
		'type'       => Community::REVIEW,
		'status'     => 'approve',
		'number'     => $limit * 3,
		'meta_query' => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query -- reviews are few; filtered by stars.
			array(
				'key'     => 'rating',
				'value'   => (int) $min,
				'compare' => '>=',
				'type'    => 'NUMERIC',
			),
		),
	);
	if ( $courses ) {
		$args['post__in'] = $courses;
	}
	$all = get_comments( $args );
	$out = array();
	foreach ( (array) $all as $c ) {
		if ( '' !== trim( (string) $c->comment_content ) ) {
			$out[] = $c;
		}
		if ( count( $out ) >= $limit ) {
			break;
		}
	}
	return $out;
}

/* --------------------------------------------------------- course catalogue */

/**
 * Catalogue filters from the query string.
 *
 * @return array{cat:string[],tag:string[],level:string[],price:string,sort:string,q:string}
 */
function yalla_theme_course_filters() {
	// phpcs:disable WordPress.Security.NonceVerification.Recommended -- read-only catalogue filters.
	$get = function ( $k ) {
		if ( ! isset( $_GET[ $k ] ) ) {
			return array();
		}
		$v = wp_unslash( $_GET[ $k ] ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- sanitized below.
		return array_values( array_filter( array_map( 'sanitize_key', (array) $v ) ) );
	};
	$out = array(
		'cat'   => $get( 'yl_cat' ),
		'tag'   => $get( 'yl_tag' ),
		'level' => array_values( array_intersect( $get( 'yl_level' ), array_keys( yalla_theme_levels() ) ) ),
		'price' => isset( $_GET['yl_price'] ) && in_array( $_GET['yl_price'], array( 'free', 'paid' ), true ) ? sanitize_key( $_GET['yl_price'] ) : '',
		'sort'  => isset( $_GET['yl_sort'] ) ? sanitize_key( wp_unslash( $_GET['yl_sort'] ) ) : '',
		'q'     => get_search_query( false ),
	);
	// phpcs:enable
	if ( is_tax( 'yl_course_category' ) ) {
		$out['cat'] = array_unique( array_merge( $out['cat'], array( get_queried_object()->slug ) ) );
	}
	if ( is_tax( 'yl_course_tag' ) ) {
		$out['tag'] = array_unique( array_merge( $out['tag'], array( get_queried_object()->slug ) ) );
	}
	return $out;
}

/**
 * Applies catalogue filters, sorting and page size to the course archive.
 *
 * @param WP_Query $q Query.
 */
function yalla_theme_course_query( $q ) {
	if ( is_admin() || ! $q->is_main_query() ) {
		return;
	}
	$is_archive = $q->is_post_type_archive( 'yl_course' ) || $q->is_tax( array( 'yl_course_category', 'yl_course_tag' ) );
	if ( ! $is_archive ) {
		return;
	}
	$per = (int) yalla_theme_lms_setting( 'design.courses_per_page', 12 );
	$q->set( 'posts_per_page', $per > 0 ? $per : 12 );
	$f   = yalla_theme_course_filters();
	$tax = array();
	if ( $f['cat'] ) {
		$tax[] = array(
			'taxonomy' => 'yl_course_category',
			'field'    => 'slug',
			'terms'    => $f['cat'],
		);
	}
	if ( $f['tag'] ) {
		$tax[] = array(
			'taxonomy' => 'yl_course_tag',
			'field'    => 'slug',
			'terms'    => $f['tag'],
		);
	}
	if ( $tax ) {
		$q->set( 'tax_query', $tax ); // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query -- catalogue filters.
	}
	switch ( $f['sort'] ) {
		case 'title':
			$q->set( 'orderby', 'title' );
			$q->set( 'order', 'ASC' );
			break;
		case 'oldest':
			$q->set( 'orderby', 'date' );
			$q->set( 'order', 'ASC' );
			break;
		case 'popular':
			$q->set( 'orderby', 'post__in' );
			break;
		default:
			$q->set( 'orderby', 'date' );
			$q->set( 'order', 'DESC' );
	}
	// Level, price and popularity live in the course settings: narrow by id.
	if ( ( $f['level'] || $f['price'] || 'popular' === $f['sort'] ) && yalla_theme_lms() ) {
		$args = array(
			'posts_per_page' => 1000,
			'tax_query'      => $tax, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query
		);
		if ( $f['q'] ) {
			$args['s'] = $f['q'];
		}
		$ids = yalla_theme_course_ids( $args );
		$ids = array_values(
			array_filter(
				$ids,
				function ( $id ) use ( $f ) {
					$s = Course::settings( $id );
					if ( $f['level'] && ! in_array( (string) $s['level'], $f['level'], true ) ) {
						return false;
					}
					if ( 'free' === $f['price'] && ! Course::is_free( $id ) ) {
						return false;
					}
					if ( 'paid' === $f['price'] && Course::is_free( $id ) ) {
						return false;
					}
					return true;
				}
			)
		);
		if ( 'popular' === $f['sort'] ) {
			usort(
				$ids,
				function ( $a, $b ) {
					return Course::student_count( $b ) - Course::student_count( $a );
				}
			);
		}
		$q->set( 'post__in', $ids ? $ids : array( 0 ) );
	}
}
add_action( 'pre_get_posts', 'yalla_theme_course_query' );

/**
 * Course search on the catalogue: ?s= on /courses/ stays on the archive.
 *
 * @param string $template Template.
 * @return string
 */
function yalla_theme_course_search_template( $template ) {
	if ( is_search() && is_post_type_archive( 'yl_course' ) ) {
		$t = locate_template( 'archive-yl_course.php' );
		return $t ? $t : $template;
	}
	return $template;
}
add_filter( 'template_include', 'yalla_theme_course_search_template', 20 );

/**
 * Course categories with their published course counts.
 *
 * @param int $limit How many.
 * @return WP_Term[]
 */
function yalla_theme_course_categories( $limit = 12 ) {
	if ( ! taxonomy_exists( 'yl_course_category' ) ) {
		return array();
	}
	$terms = get_terms(
		array(
			'taxonomy'   => 'yl_course_category',
			'hide_empty' => true,
			'number'     => $limit,
			'orderby'    => 'count',
			'order'      => 'DESC',
		)
	);
	return is_wp_error( $terms ) ? array() : $terms;
}

/**
 * Lesson title for "Exam: ..." style labels by curriculum item type.
 *
 * @param array $it Item.
 * @return string Icon key.
 */
function yalla_theme_item_icon( array $it ) {
	switch ( $it['type'] ) {
		case 'exam':
			return 'exam';
		case 'assignment':
			return 'assignment';
		case 'live':
			return 'video';
	}
	return 'play-circle';
}

/* ---------------------------------------------------------- profile fields */

/**
 * Instructor profile fields on the user screen: headline and photo.
 *
 * @param WP_User $user User.
 */
function yalla_theme_profile_fields( $user ) {
	if ( ! current_user_can( 'edit_user', $user->ID ) ) {
		return;
	}
	wp_nonce_field( 'yalla_theme_profile', 'yalla_theme_profile_nonce' );
	?>
	<h2><?php esc_html_e( 'Public profile (Yalla theme)', 'yalla' ); ?></h2>
	<table class="form-table" role="presentation">
		<tr>
			<th><label for="yalla_headline"><?php esc_html_e( 'Headline', 'yalla' ); ?></label></th>
			<td><input type="text" class="regular-text" name="yalla_headline" id="yalla_headline" value="<?php echo esc_attr( get_user_meta( $user->ID, 'yalla_headline', true ) ); ?>">
			<p class="description"><?php esc_html_e( 'Shown under the name on instructor cards, for example “Principal, Studio North · 14 years”.', 'yalla' ); ?></p></td>
		</tr>
		<tr>
			<th><label for="yalla_photo"><?php esc_html_e( 'Photo (media library ID)', 'yalla' ); ?></label></th>
			<td><input type="number" min="0" class="small-text" name="yalla_photo" id="yalla_photo" value="<?php echo esc_attr( (int) get_user_meta( $user->ID, 'yalla_photo', true ) ); ?>">
			<p class="description"><?php esc_html_e( 'Upload a portrait to the media library and enter its ID. Empty shows initials.', 'yalla' ); ?></p></td>
		</tr>
	</table>
	<?php
}
add_action( 'show_user_profile', 'yalla_theme_profile_fields' );
add_action( 'edit_user_profile', 'yalla_theme_profile_fields' );

/**
 * Saves the profile fields.
 *
 * @param int $user_id User.
 */
function yalla_theme_save_profile_fields( $user_id ) {
	if ( ! current_user_can( 'edit_user', $user_id ) || ! isset( $_POST['yalla_theme_profile_nonce'] ) || ! wp_verify_nonce( sanitize_key( wp_unslash( $_POST['yalla_theme_profile_nonce'] ) ), 'yalla_theme_profile' ) ) {
		return;
	}
	if ( isset( $_POST['yalla_headline'] ) ) {
		update_user_meta( $user_id, 'yalla_headline', sanitize_text_field( wp_unslash( $_POST['yalla_headline'] ) ) );
	}
	if ( isset( $_POST['yalla_photo'] ) ) {
		update_user_meta( $user_id, 'yalla_photo', absint( $_POST['yalla_photo'] ) );
	}
	delete_transient( 'yalla_theme_instructors' );
}
add_action( 'personal_options_update', 'yalla_theme_save_profile_fields' );
add_action( 'edit_user_profile_update', 'yalla_theme_save_profile_fields' );

/**
 * The visitor's relation to a course (same rules as the plugin's course page).
 *
 * @param int $cid Course.
 * @return array
 */
function yalla_theme_course_state( $cid ) {
	$uid      = get_current_user_id();
	$s        = Course::settings( $cid );
	$row      = $uid ? \YallaLMS\Courses\Enrolments::get( $uid, $cid ) : null;
	$enrolled = $row && in_array( $row['status'], \YallaLMS\Courses\Enrolments::ACTIVE, true );
	$tree     = array_values(
		array_filter(
			Curriculum::tree( $cid ),
			function ( $t ) {
				return (bool) array_filter(
					$t['items'],
					function ( $i ) {
						return 'publish' === $i['status'];
					}
				);
			}
		)
	);
	return array(
		'uid'      => $uid,
		's'        => $s,
		'row'      => $row,
		'enrolled' => $enrolled,
		'open'     => Course::enrolment_open( $cid ),
		'missing'  => $uid ? \YallaLMS\Courses\Enrolments::missing_prerequisites( $uid, $cid ) : (array) $s['prerequisites'],
		'tree'     => $tree,
		'notice'   => isset( $_GET['yl_notice'] ) && 'enrol' === $_GET['yl_notice'] && ! $enrolled, // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- display-only notice.
		'feature'  => function ( $key ) {
			return (bool) yalla_theme_lms_setting( 'design.page_features_' . $key, true );
		},
	);
}

/**
 * The Yalla LMS notification bell (unread count and the latest notifications) in the
 * header, for signed-in people, while the plugin is active and on-site notifications
 * are on (Yalla Admin › Settings › Notifications).
 */
function yalla_theme_notification_bell() {
	if ( ! class_exists( '\\YallaLMS\\Notifications\\Bell' ) || ! is_user_logged_in() ) {
		return;
	}
	$html = \YallaLMS\Notifications\Bell::html( 'yl-act is-icon yl-act-bell', 19 );
	if ( '' === $html ) {
		return;
	}
	echo $html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by the plugin.
}
