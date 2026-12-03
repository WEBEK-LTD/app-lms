<?php
/**
 * Yalla SEO structured data: one JSON-LD graph per page.
 *
 * Organization (with campuses), WebSite with its search box, WebPage (or
 * CollectionPage, SearchResultsPage, ProfilePage), BreadcrumbList, and:
 * - posts: BlogPosting / Article / NewsArticle / HowTo / TechArticle;
 * - courses: Course with everything Google's course rich results read: the
 *   provider, offers (free or paid, with the price), the course instance
 *   (online, its workload), the rating, the instructors, what it teaches,
 *   its requirements, the syllabus from the curriculum, the certificate,
 *   the number of students, and the introduction video (VideoObject);
 * - learning paths: a Course made of its courses;
 * - course lists (the course archive, a category): ItemList of courses;
 * - instructor profiles: ProfilePage about a Person.
 * Products are left to WooCommerce; FAQ blocks print their own FAQPage.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Seo;

defined( 'ABSPATH' ) || exit;

final class Schema {

	public function register() {
		add_action( 'wp_head', array( $this, 'print_graph' ), 25 );
	}

	/** The graph, printed. */
	public function print_graph() {
		$graph = self::graph();
		if ( ! $graph ) {
			return;
		}
		echo '<script type="application/ld+json" class="yalla-seo-schema">' . wp_json_encode( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- JSON; JSON_HEX_TAG keeps a "</script>" inside any value from ending the element.
			array(
				'@context' => 'https://schema.org',
				'@graph'   => $graph,
			),
			JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP
		) . '</script>' . "\n";
	}

	/** @return array Every node of the current page. */
	public static function graph() {
		if ( is_404() || Seo::is_private_view() ) {
			return array();
		}
		$home  = home_url( '/' );
		$graph = array( self::org(), self::website() );
		$canon = Head::canonical();
		$url   = '' !== $canon ? $canon : home_url( add_query_arg( array() ) );
		$post  = Head::current_post();
		$user  = Head::profile_user();

		$type = 'WebPage';
		if ( is_search() ) {
			$type = 'SearchResultsPage';
		} elseif ( $user ) {
			$type = 'ProfilePage';
		} elseif ( is_archive() || is_home() ) {
			$type = 'CollectionPage';
		}
		$page = array(
			'@type'      => $type,
			'@id'        => $url . '#webpage',
			'url'        => $url,
			'name'       => Head::title(),
			'isPartOf'   => array( '@id' => $home . '#website' ),
			'inLanguage' => Head::lang(),
		);
		$desc = Head::description();
		if ( '' !== $desc ) {
			$page['description'] = $desc;
		}
		$img = Head::image();
		if ( '' !== $img[0] ) {
			$page['primaryImageOfPage'] = array( '@id' => $url . '#primaryimage' );
			$graph[]                    = array(
				'@type'      => 'ImageObject',
				'@id'        => $url . '#primaryimage',
				'url'        => $img[0],
				'contentUrl' => $img[0],
				'width'      => $img[1] ? $img[1] : null,
				'height'     => $img[2] ? $img[2] : null,
			);
		}
		if ( $post && is_singular() ) {
			$page['datePublished'] = (string) get_the_date( 'c', $post );
			$page['dateModified']  = (string) get_the_modified_date( 'c', $post );
		}
		$crumbs = self::breadcrumbs();
		if ( count( $crumbs ) > 1 ) {
			$page['breadcrumb'] = array( '@id' => $url . '#breadcrumb' );
			$items              = array();
			foreach ( $crumbs as $i => $c ) {
				$item = array(
					'@type'    => 'ListItem',
					'position' => $i + 1,
					'name'     => wp_strip_all_tags( $c['name'] ),
				);
				if ( ! empty( $c['url'] ) ) {
					$item['item'] = $c['url'];
				}
				$items[] = $item;
			}
			$graph[] = array(
				'@type'           => 'BreadcrumbList',
				'@id'             => $url . '#breadcrumb',
				'itemListElement' => $items,
			);
		}

		if ( $post && is_singular( 'post' ) ) {
			$graph[] = self::article( $post, $url );
		} elseif ( $post && is_singular( 'yl_course' ) ) {
			$course             = self::course( $post, true );
			$graph[]            = $course;
			$page['mainEntity'] = array( '@id' => $course['@id'] );
			if ( ! empty( $course['video'] ) && is_array( $course['video'] ) ) {
				$page['video'] = $course['video'];
			}
		} elseif ( $post && is_singular( 'yalla_path' ) ) {
			$graph[] = self::path( $post );
		} elseif ( $user ) {
			$person             = self::person( $user->ID, true );
			$page['mainEntity'] = array( '@id' => $person['@id'] );
			$graph[]            = $person;
		} elseif ( is_post_type_archive( 'yl_course' ) || is_tax( array( 'yl_course_category', 'yl_course_tag' ) ) ) {
			$list = self::course_list();
			if ( $list ) {
				$graph[] = $list;
			}
		}
		$graph[] = $page;

		/**
		 * The JSON-LD graph of the page.
		 *
		 * @param array $graph Nodes.
		 */
		$graph = (array) apply_filters( 'yalla_lms_seo_schema_graph', $graph );
		return array_values( array_map( array( __CLASS__, 'prune' ), array_filter( $graph ) ) );
	}

	/**
	 * Drop empty values (null, '', empty lists) from a node, at every level.
	 *
	 * @param mixed $node Node.
	 * @return mixed
	 */
	public static function prune( $node ) {
		if ( ! is_array( $node ) ) {
			return $node;
		}
		foreach ( $node as $k => $v ) {
			$v = self::prune( $v );
			if ( null === $v || '' === $v || ( is_array( $v ) && ! $v ) ) {
				unset( $node[ $k ] );
			} else {
				$node[ $k ] = $v;
			}
		}
		return $node;
	}

	/* ----------------------------------------------------------------- nodes */

	/** @return array The organisation (Settings › SEO › Structured data). */
	public static function org() {
		$home = home_url( '/' );
		$type = (string) Seo::opt( 'org_type' );
		$org  = array(
			'@type' => array_values( array_unique( array( 'Organization', '' !== $type ? $type : 'Organization' ) ) ),
			'@id'   => $home . '#organization',
			'name'  => '' !== (string) Seo::opt( 'org_name' ) ? (string) Seo::opt( 'org_name' ) : wp_strip_all_tags( get_bloginfo( 'name' ) ),
			'url'   => $home,
		);
		if ( 1 === count( $org['@type'] ) ) {
			$org['@type'] = $org['@type'][0];
		}
		$org['legalName']    = (string) Seo::opt( 'org_legal' );
		$org['email']        = sanitize_email( (string) Seo::opt( 'org_email' ) );
		$org['telephone']    = (string) Seo::opt( 'org_phone' );
		$org['foundingDate'] = (string) Seo::opt( 'org_founded' );
		$org['description']  = wp_strip_all_tags( get_bloginfo( 'description' ) );
		$logo                = (int) Seo::opt( 'org_logo' );
		if ( ! $logo ) {
			$logo = (int) get_theme_mod( 'custom_logo' );
		}
		$logo_url = $logo ? (string) wp_get_attachment_image_url( $logo, 'full' ) : (string) get_site_icon_url( 512 );
		if ( '' !== $logo_url ) {
			$org['logo']  = array(
				'@type'      => 'ImageObject',
				'@id'        => $home . '#logo',
				'url'        => $logo_url,
				'contentUrl' => $logo_url,
			);
			$org['image'] = array( '@id' => $home . '#logo' );
		}
		$same = array_values( array_filter( array_map( 'trim', preg_split( '/\r?\n/', (string) Seo::opt( 'org_same_as' ) ) ) ) );
		if ( Seo::opt( 'facebook_page' ) ) {
			$same[] = (string) Seo::opt( 'facebook_page' );
		}
		$handle = ltrim( trim( (string) Seo::opt( 'twitter_site' ) ), '@' );
		if ( preg_match( '/^[A-Za-z0-9_]{1,15}$/', $handle ) ) {
			$same[] = 'https://x.com/' . $handle;
		}
		$org['sameAs'] = array_values( array_unique( array_filter( array_map( 'esc_url_raw', $same ) ) ) );
		$locs          = array();
		foreach ( preg_split( '/\r?\n/', (string) Seo::opt( 'org_locations' ) ) as $line ) {
			$b = array_map( 'trim', explode( '|', $line ) );
			if ( empty( $b[0] ) ) {
				continue;
			}
			$locs[] = array(
				'@type'   => 'Place',
				'name'    => $b[0],
				'address' => array(
					'@type'           => 'PostalAddress',
					'streetAddress'   => $b[1] ?? '',
					'addressLocality' => $b[2] ?? '',
					'addressRegion'   => $b[3] ?? '',
					'postalCode'      => $b[4] ?? '',
					'addressCountry'  => strtoupper( $b[5] ?? '' ),
				),
			);
		}
		if ( $locs ) {
			$org['location'] = $locs;
			$org['address']  = $locs[0]['address'];
		}
		return $org;
	}

	/** @return array The site, with its search box. */
	public static function website() {
		$home = home_url( '/' );
		return array(
			'@type'           => 'WebSite',
			'@id'             => $home . '#website',
			'url'             => $home,
			'name'            => wp_strip_all_tags( get_bloginfo( 'name' ) ),
			'description'     => wp_strip_all_tags( get_bloginfo( 'description' ) ),
			'inLanguage'      => Head::lang(),
			'publisher'       => array( '@id' => $home . '#organization' ),
			'potentialAction' => array(
				'@type'       => 'SearchAction',
				'target'      => array(
					'@type'       => 'EntryPoint',
					'urlTemplate' => $home . '?s={search_term_string}',
				),
				'query-input' => 'required name=search_term_string',
			),
		);
	}

	/**
	 * A post as an article.
	 *
	 * @param \WP_Post $post Post.
	 * @param string   $url  Page address.
	 * @return array
	 */
	public static function article( $post, $url ) {
		$type = Meta::get( $post->ID, 'schema' );
		$type = in_array( $type, Meta::SCHEMA_TYPES, true ) ? $type : 'BlogPosting';
		$img  = Head::image();
		$kw   = trim( Meta::get( $post->ID, 'focus' ) . ', ' . Meta::get( $post->ID, 'keywords' ), ', ' );
		$cats = get_the_category( $post->ID );
		$node = array(
			'@type'            => $type,
			'@id'              => $url . '#article',
			'headline'         => Meta::cut( wp_strip_all_tags( get_the_title( $post ) ), 110 ),
			'description'      => Head::description(),
			'datePublished'    => (string) get_the_date( 'c', $post ),
			'dateModified'     => (string) get_the_modified_date( 'c', $post ),
			'author'           => self::person_ref( (int) $post->post_author ),
			'publisher'        => array( '@id' => home_url( '/' ) . '#organization' ),
			'mainEntityOfPage' => array( '@id' => $url . '#webpage' ),
			'isPartOf'         => array( '@id' => $url . '#webpage' ),
			'image'            => '' !== $img[0] ? array( '@id' => $url . '#primaryimage' ) : null,
			'wordCount'        => self::word_count( $post->post_content ),
			'keywords'         => $kw,
			'articleSection'   => $cats ? wp_list_pluck( $cats, 'name' ) : array(),
			'inLanguage'       => Head::lang(),
		);
		if ( in_array( $type, array( 'HowTo' ), true ) ) {
			$node['name'] = $node['headline'];
		}
		return $node;
	}

	/**
	 * A course, with everything Google's course results read.
	 *
	 * @param \WP_Post $post Course.
	 * @param bool     $full Include the syllabus, video and reviews (the course's own page).
	 * @return array
	 */
	public static function course( $post, $full = false ) {
		$url    = (string) get_permalink( $post );
		$home   = home_url( '/' );
		$has    = class_exists( '\YallaLMS\Courses\Course' );
		$s      = $has ? \YallaLMS\Courses\Course::settings( $post->ID ) : array();
		$desc   = Meta::post_desc( $post );
		$thumb  = (int) get_post_thumbnail_id( $post );
		$course = array(
			'@type'       => 'Course',
			'@id'         => $url . '#course',
			'name'        => wp_strip_all_tags( get_the_title( $post ) ),
			'description' => '' !== $desc ? $desc : wp_strip_all_tags( get_the_title( $post ) ),
			'url'         => $url,
			'provider'    => array(
				'@type'  => 'Organization',
				'@id'    => $home . '#organization',
				'name'   => '' !== (string) Seo::opt( 'org_name' ) ? (string) Seo::opt( 'org_name' ) : wp_strip_all_tags( get_bloginfo( 'name' ) ),
				'sameAs' => $home,
			),
			'inLanguage'  => Head::lang(),
			'image'       => $thumb ? (string) wp_get_attachment_image_url( $thumb, 'large' ) : null,
			'dateCreated' => (string) get_the_date( 'c', $post ),
		);
		if ( ! $has ) {
			return $course;
		}
		$price            = \YallaLMS\Courses\Course::price( $post->ID );
		$code             = class_exists( '\YallaLMS\Payments\Currency' ) ? \YallaLMS\Payments\Currency::code() : 'USD';
		$course['offers'] = array(
			array(
				'@type'         => 'Offer',
				'category'      => $price > 0 ? 'Paid' : 'Free',
				'price'         => $price > 0 ? (string) round( $price, 2 ) : '0',
				'priceCurrency' => $code,
				'url'           => $url,
				'availability'  => \YallaLMS\Courses\Course::enrolment_open( $post->ID ) ? 'https://schema.org/InStock' : 'https://schema.org/SoldOut',
			),
		);
		$minutes          = (int) ( $s['duration_minutes'] ?? 0 );
		if ( ! $minutes && class_exists( '\YallaLMS\Courses\Curriculum' ) ) {
			$stats   = \YallaLMS\Courses\Curriculum::stats( $post->ID );
			$minutes = (int) ceil( (int) $stats['runtime'] / 60 );
		}
		$mode     = (string) Seo::opt( 'course_mode' );
		$instance = array(
			'@type'      => 'CourseInstance',
			'courseMode' => in_array( $mode, array( 'Online', 'Onsite', 'Blended' ), true ) ? $mode : 'Online',
		);
		if ( $minutes > 0 ) {
			$instance['courseWorkload'] = self::duration( $minutes );
		}
		$team                          = \YallaLMS\Courses\Course::team( $post->ID );
		$instance['instructor']        = array_values( array_filter( array_map( array( __CLASS__, 'person_ref' ), $team ) ) );
		$course['hasCourseInstance']   = array( $instance );
		$course['timeRequired']        = $minutes > 0 ? self::duration( $minutes ) : null;
		$levels                        = array(
			'beginner'     => 'Beginner',
			'intermediate' => 'Intermediate',
			'expert'       => 'Advanced',
			'all'          => 'All levels',
		);
		$course['educationalLevel']    = $levels[ (string) ( $s['level'] ?? '' ) ] ?? null;
		$course['teaches']             = array_slice( \YallaLMS\Courses\Course::lines( $post->ID, 'benefits' ), 0, 12 );
		$course['coursePrerequisites'] = array_slice( \YallaLMS\Courses\Course::lines( $post->ID, 'requirements' ), 0, 12 );
		$course['audience']            = '' !== trim( (string) ( $s['audience'] ?? '' ) ) ? array(
			'@type'        => 'Audience',
			'audienceType' => Meta::cut( implode( ', ', \YallaLMS\Courses\Course::lines( $post->ID, 'audience' ) ), 300 ),
		) : null;
		$students                      = (int) \YallaLMS\Courses\Course::student_count( $post->ID );
		if ( $students > 0 ) {
			$course['totalHistoricalEnrollment'] = $students;
		}
		if ( 'none' !== (string) ( $s['certificate'] ?? '' ) && class_exists( '\YallaLMS\Courses\Certificates' ) && '' !== \YallaLMS\Courses\Certificates::template_for( $post->ID ) ) {
			$course['educationalCredentialAwarded'] = array(
				'@type'              => 'EducationalOccupationalCredential',
				'credentialCategory' => 'Certificate',
				'name'               => __( 'Certificate of completion', 'yalla-lms' ),
			);
		}
		if ( class_exists( '\YallaLMS\Courses\Community' ) ) {
			$r = \YallaLMS\Courses\Community::rating( $post->ID );
			if ( ! empty( $r['count'] ) && (float) $r['avg'] > 0 ) {
				$course['aggregateRating'] = array(
					'@type'       => 'AggregateRating',
					'ratingValue' => round( (float) $r['avg'], 1 ),
					'ratingCount' => (int) $r['count'],
					'reviewCount' => (int) $r['count'],
					'bestRating'  => 5,
					'worstRating' => 1,
				);
			}
		}
		$cats = get_the_terms( $post, 'yl_course_category' );
		if ( $cats && ! is_wp_error( $cats ) ) {
			$course['about'] = array_map(
				function ( $t ) {
					return array(
						'@type' => 'Thing',
						'name'  => $t->name,
					);
				},
				array_values( $cats )
			);
		}
		if ( $full ) {
			$course['syllabusSections'] = self::syllabus( $post->ID );
			$course['video']            = self::video( $post, $s );
		}
		return $course;
	}

	/**
	 * The curriculum's topics as syllabus sections.
	 *
	 * @param int $course_id Course.
	 * @return array
	 */
	private static function syllabus( $course_id ) {
		if ( ! class_exists( '\YallaLMS\Courses\Curriculum' ) ) {
			return array();
		}
		$out = array();
		foreach ( array_slice( (array) \YallaLMS\Courses\Curriculum::tree( $course_id ), 0, 30 ) as $topic ) {
			$items = array();
			foreach ( (array) $topic['items'] as $it ) {
				if ( ! empty( $it['title'] ) ) {
					$items[] = wp_strip_all_tags( (string) $it['title'] );
				}
			}
			$seconds = 0;
			foreach ( (array) $topic['items'] as $it ) {
				$seconds += isset( $it['runtime'] ) ? (int) $it['runtime'] : 0;
			}
			$minutes = (int) ceil( $seconds / 60 );
			$out[]   = array(
				'@type'        => 'Syllabus',
				'name'         => wp_strip_all_tags( (string) $topic['title'] ),
				'description'  => '' !== trim( (string) $topic['summary'] ) ? Meta::cut( Meta::plain( (string) $topic['summary'] ), 300 ) : Meta::cut( implode( ' · ', $items ), 300 ),
				'timeRequired' => $minutes > 0 ? self::duration( $minutes ) : null,
			);
		}
		return $out;
	}

	/**
	 * The course's introduction video.
	 *
	 * @param \WP_Post $post Course.
	 * @param array    $s    Course settings.
	 * @return array|null
	 */
	public static function video( $post, array $s ) {
		$v = (array) ( $s['intro_video'] ?? array() );
		if ( empty( $v['source'] ) ) {
			return null;
		}
		$thumb  = '';
		$embed  = '';
		$file   = '';
		$poster = ! empty( $v['poster'] ) ? (string) wp_get_attachment_image_url( (int) $v['poster'], 'large' ) : '';
		$proc   = '\YallaLMS\Protection\Protection';
		switch ( $v['source'] ) {
			case 'youtube':
			case 'vimeo':
				$embed = class_exists( $proc ) ? (string) $proc::embed_url( (string) $v['url'] ) : '';
				$thumb = class_exists( $proc ) && method_exists( $proc, 'thumbnail' ) ? (string) $proc::thumbnail( (string) $v['url'] ) : '';
				break;
			case 'html5':
				if ( ! empty( $v['id'] ) && ( ! class_exists( '\YallaLMS\Protection\Vault' ) || ! \YallaLMS\Protection\Vault::is_protected( (int) $v['id'] ) ) ) {
					$file = (string) wp_get_attachment_url( (int) $v['id'] );
				}
				break;
			case 'external':
				$file = (string) $v['url'];
				break;
			default:
				return null;
		}
		$thumb = '' !== $poster ? $poster : ( '' !== $thumb ? $thumb : (string) get_the_post_thumbnail_url( $post, 'large' ) );
		if ( '' === $thumb || ( '' === $embed && '' === $file ) ) {
			return null; // Google needs a thumbnail and an address.
		}
		return array(
			'@type'        => 'VideoObject',
			'name'         => wp_strip_all_tags( get_the_title( $post ) ),
			'description'  => Meta::post_desc( $post ),
			'thumbnailUrl' => $thumb,
			'uploadDate'   => (string) get_the_date( 'c', $post ),
			'embedUrl'     => '' !== $embed ? $embed : null,
			'contentUrl'   => '' !== $file ? $file : null,
			'duration'     => ! empty( $v['runtime'] ) ? 'PT' . (int) $v['runtime'] . 'S' : null,
		);
	}

	/**
	 * A learning path: a course made of its courses.
	 *
	 * @param \WP_Post $post Path.
	 * @return array
	 */
	public static function path( $post ) {
		$url  = (string) get_permalink( $post );
		$ids  = array_filter( array_map( 'intval', (array) get_post_meta( $post->ID, '_yalla_path_courses', true ) ) );
		$node = array(
			'@type'       => 'Course',
			'@id'         => $url . '#course',
			'name'        => wp_strip_all_tags( get_the_title( $post ) ),
			'description' => Meta::post_desc( $post ),
			'url'         => $url,
			'provider'    => array( '@id' => home_url( '/' ) . '#organization' ),
			'inLanguage'  => Head::lang(),
			'hasPart'     => array(),
		);
		foreach ( $ids as $id ) {
			$c = get_post( $id );
			if ( $c && 'publish' === $c->post_status ) {
				$node['hasPart'][] = array(
					'@type' => 'Course',
					'name'  => wp_strip_all_tags( get_the_title( $c ) ),
					'url'   => (string) get_permalink( $c ),
				);
			}
		}
		return $node;
	}

	/** @return array|null The courses of a course list page (Google's course list). */
	public static function course_list() {
		global $wp_query;
		$items = array();
		foreach ( (array) $wp_query->posts as $i => $p ) {
			if ( $p instanceof \WP_Post && 'yl_course' === $p->post_type ) {
				$items[] = array(
					'@type'    => 'ListItem',
					'position' => count( $items ) + 1,
					'item'     => self::course( $p ),
				);
			}
		}
		if ( ! $items ) {
			return null;
		}
		return array(
			'@type'           => 'ItemList',
			'@id'             => Head::canonical() . '#courses',
			'itemListElement' => $items,
			'numberOfItems'   => count( $items ),
		);
	}

	/**
	 * A person (an instructor or an author).
	 *
	 * @param int  $user_id User.
	 * @param bool $full    With the headline, description and links (their own profile).
	 * @return array
	 */
	public static function person( $user_id, $full = false ) {
		$u   = get_userdata( (int) $user_id );
		$url = class_exists( '\YallaLMS\Courses\Profiles' ) ? \YallaLMS\Courses\Profiles::instructor_url( (int) $user_id ) : '';
		$url = '' !== $url ? $url : ( $u ? get_author_posts_url( $u->ID ) : '' );
		if ( ! $u ) {
			return array();
		}
		$node = array(
			'@type' => 'Person',
			'@id'   => home_url( '/' ) . '#person-' . (int) $u->ID,
			'name'  => \YallaLMS\I18n\Content::person_name( $u ),
			'url'   => $url,
		);
		if ( $full && class_exists( '\YallaLMS\Courses\Profiles' ) ) {
			$p                   = \YallaLMS\Courses\Profiles::person( $u->ID );
			$node['jobTitle']    = (string) $p['headline'];
			$node['description'] = Meta::cut( Meta::plain( (string) $p['bio'] ), 300 );
			$node['image']       = (string) $p['photo'];
			$node['sameAs']      = array_values( array_map( fn( $l ) => esc_url_raw( (string) $l[1] ), (array) $p['links'] ) );
			$node['worksFor']    = array( '@id' => home_url( '/' ) . '#organization' );
		}
		return $node;
	}

	/**
	 * A short person node for authors and instructors.
	 *
	 * @param int $user_id User.
	 * @return array|null
	 */
	public static function person_ref( $user_id ) {
		$p = self::person( (int) $user_id );
		return $p ? $p : null;
	}

	/* --------------------------------------------------------------- helpers */

	/**
	 * Breadcrumb trail: home › (blog or courses or shop) › category › page.
	 *
	 * @return array<int, array{name:string,url:string}>
	 */
	public static function breadcrumbs() {
		$items = array(
			array(
				'name' => __( 'Home', 'yalla-lms' ),
				'url'  => home_url( '/' ),
			),
		);
		if ( is_front_page() ) {
			return $items;
		}
		$post = Head::current_post();
		if ( $post && is_singular() ) {
			$type = $post->post_type;
			if ( 'post' === $type ) {
				$blog = (int) get_option( 'page_for_posts' );
				if ( $blog ) {
					$items[] = array(
						'name' => get_the_title( $blog ),
						'url'  => (string) get_permalink( $blog ),
					);
				}
				$cats = get_the_category( $post->ID );
				if ( $cats ) {
					$items[] = array(
						'name' => $cats[0]->name,
						'url'  => (string) get_category_link( $cats[0] ),
					);
				}
			} elseif ( 'page' === $type ) {
				foreach ( array_reverse( get_post_ancestors( $post ) ) as $anc ) {
					$items[] = array(
						'name' => get_the_title( $anc ),
						'url'  => (string) get_permalink( $anc ),
					);
				}
			} else {
				$archive = get_post_type_archive_link( $type );
				$obj     = get_post_type_object( $type );
				if ( $archive && $obj ) {
					$items[] = array(
						'name' => $obj->labels->name,
						'url'  => (string) $archive,
					);
				}
				$tax = 'yl_course' === $type ? 'yl_course_category' : ( 'product' === $type ? 'product_cat' : '' );
				if ( $tax ) {
					$terms = get_the_terms( $post, $tax );
					if ( $terms && ! is_wp_error( $terms ) ) {
						$link = get_term_link( $terms[0] );
						if ( ! is_wp_error( $link ) ) {
							$items[] = array(
								'name' => $terms[0]->name,
								'url'  => (string) $link,
							);
						}
					}
				}
			}
			$items[] = array(
				'name' => wp_strip_all_tags( get_the_title( $post ) ),
				'url'  => '',
			);
			return $items;
		}
		if ( is_category() || is_tag() || is_tax() ) {
			$term = get_queried_object();
			$tax  = get_taxonomy( $term->taxonomy );
			if ( $tax && ! empty( $tax->object_type[0] ) ) {
				$archive = get_post_type_archive_link( $tax->object_type[0] );
				$obj     = get_post_type_object( $tax->object_type[0] );
				if ( $archive && $obj && 'post' !== $obj->name ) {
					$items[] = array(
						'name' => $obj->labels->name,
						'url'  => (string) $archive,
					);
				}
			}
			foreach ( array_reverse( get_ancestors( $term->term_id, $term->taxonomy, 'taxonomy' ) ) as $anc ) {
				$a    = get_term( $anc, $term->taxonomy );
				$link = $a && ! is_wp_error( $a ) ? get_term_link( $a ) : '';
				if ( $a && ! is_wp_error( $link ) ) {
					$items[] = array(
						'name' => $a->name,
						'url'  => (string) $link,
					);
				}
			}
			$items[] = array(
				'name' => $term->name,
				'url'  => '',
			);
			return $items;
		}
		$user = Head::profile_user();
		if ( $user ) {
			$items[] = array(
				'name' => \YallaLMS\I18n\Content::person_name( $user ),
				'url'  => '',
			);
		} elseif ( is_post_type_archive() ) {
			$obj     = get_queried_object();
			$items[] = array(
				'name' => $obj && isset( $obj->labels->name ) ? $obj->labels->name : '',
				'url'  => '',
			);
		} elseif ( is_search() ) {
			$items[] = array(
				/* translators: %s: search words */
				'name' => sprintf( __( 'Search results for “%s”', 'yalla-lms' ), get_search_query() ),
				'url'  => '',
			);
		}
		return $items;
	}

	/**
	 * Minutes as an ISO 8601 duration (PT1H30M).
	 *
	 * @param int $minutes Minutes.
	 * @return string
	 */
	public static function duration( $minutes ) {
		$h = intdiv( (int) $minutes, 60 );
		$m = (int) $minutes % 60;
		return 'PT' . ( $h ? $h . 'H' : '' ) . ( $m || ! $h ? $m . 'M' : '' );
	}

	/**
	 * Words in a text (any script, Arabic too).
	 *
	 * @param string $html Text or HTML.
	 * @return int
	 */
	public static function word_count( $html ) {
		$text = Meta::plain( (string) $html );
		return '' === $text ? 0 : (int) preg_match_all( '/[\p{L}\p{N}][\p{L}\p{N}\p{M}\'’-]*/u', $text );
	}
}
