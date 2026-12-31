<?php
/**
 * Small pieces of the Fluent look used by several of its templates.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * The look's icons.
 *
 * @return array<string,string>
 */
function yalla_fl_icons() {
	static $icons = null;
	if ( null === $icons ) {
		$icons = require YALLA_FL_DIR . '/inc/icons.php';
	}
	return $icons;
}

/**
 * One icon.
 *
 * @param string $name      Name.
 * @param int    $size      Pixels.
 * @param string $css_class Extra class.
 * @return string SVG.
 */
function yalla_fl_icon( $name, $size = 22, $css_class = '' ) {
	$icons = yalla_fl_icons();
	if ( ! isset( $icons[ $name ] ) ) {
		return '';
	}
	$css_class = trim( 'fl-i ' . $css_class . ( in_array( $name, array( 'arrow_forward', 'arrow_back' ), true ) ? ' fl-flip' : '' ) );
	return '<svg class="' . esc_attr( $css_class ) . '" width="' . (int) $size . '" height="' . (int) $size . '" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true" focusable="false">' . $icons[ $name ] . '</svg>';
}

/**
 * Prints an icon.
 *
 * @param string $name      Name.
 * @param int    $size      Pixels.
 * @param string $css_class Extra class.
 */
function yalla_fl_e_icon( $name, $size = 22, $css_class = '' ) {
	echo yalla_fl_icon( $name, $size, $css_class ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG paths from inc/icons.php.
}

/**
 * A company's own mark (social network or payment method).
 *
 * @param string $key Key in inc/marks.php.
 * @return string SVG, or '' for an unknown one.
 */
function yalla_fl_mark( $key ) {
	static $marks = null;
	if ( null === $marks ) {
		$marks = require YALLA_FL_DIR . '/inc/marks.php';
	}
	return isset( $marks[ $key ] ) ? '<svg viewBox="' . esc_attr( $marks[ $key ][0] ) . '" aria-hidden="true" focusable="false">' . $marks[ $key ][1] . '</svg>' : '';
}

/**
 * Text with {brackets} around the words to highlight.
 *
 * @param string $text  Text.
 * @param string $css_class Class of the highlighted words.
 * @return string Escaped HTML.
 */
function yalla_fl_hi( $text, $css_class = 'fl-mark' ) {
	return preg_replace( '/\{([^{}]+)\}/u', '<span class="' . esc_attr( $css_class ) . '">$1</span>', esc_html( (string) $text ) );
}

/**
 * The language of a word, for the right letters and direction.
 *
 * @param string $text Text.
 * @return string ' lang="ar" dir="rtl"' or ''.
 */
function yalla_fl_lang( $text ) {
	return preg_match( '/\p{Arabic}/u', (string) $text ) ? ' lang="ar" dir="rtl"' : ' dir="ltr"';
}

/**
 * The page that uses one of the look's own templates.
 *
 * @param string $name levels, test or pricing.
 * @return string URL, or ''.
 */
function yalla_fl_page( $name ) {
	return yalla_theme_template_url( 'yalla-fluent/page-' . $name . '.php' );
}

/**
 * Where a button goes: its own link, else the look's page for it.
 *
 * @param string $key Setting key of the link.
 * @param string $to  test | courses | teachers | cert.
 * @return string
 */
function yalla_fl_url( $key, $to ) {
	$url = $key ? trim( (string) yalla_fl_opt( $key ) ) : '';
	if ( '' !== $url ) {
		return $url;
	}
	if ( 'test' === $to ) {
		$url = 'test_url' === $key ? '' : trim( (string) yalla_fl_opt( 'test_url' ) );
		$url = $url ? $url : yalla_fl_page( 'test' );
		return $url ? $url : home_url( '/#fl-test' );
	}
	if ( 'teachers' === $to ) {
		return yalla_theme_template_url( 'page-templates/instructors.php' );
	}
	if ( 'cert' === $to ) {
		return class_exists( '\YallaLMS\Courses\Certificates' ) ? (string) \YallaLMS\Courses\Certificates::verify_url() : '';
	}
	return (string) yalla_theme_courses_url();
}

/**
 * A button.
 *
 * @param string $label Label.
 * @param string $url   Link; without one, nothing.
 * @param string $kind  pri | line.
 * @param string $icon  Icon after the label.
 * @return string Escaped HTML.
 */
function yalla_fl_btn( $label, $url, $kind = 'pri', $icon = 'arrow_forward' ) {
	if ( '' === trim( (string) $label ) || ! $url ) {
		return '';
	}
	return '<a class="fl-btn is-' . esc_attr( $kind ) . '" href="' . esc_url( $url ) . '">' . esc_html( $label ) . ( $icon ? yalla_fl_icon( $icon, 20 ) : '' ) . '</a>';
}

/**
 * The head of a section: small title, title and what stands beside it.
 *
 * @param string $key   Section key (its settings are {key}_eb and {key}_title).
 * @param string $aside Escaped HTML.
 */
function yalla_fl_head( $key, $aside = '' ) {
	$eb = (string) yalla_fl_opt( $key . '_eb' );
	echo '<div class="fl-head"><div class="fl-rv">' . ( $eb ? '<p class="fl-eb">' . esc_html( $eb ) . '</p>' : '' ) . '<h2>' . yalla_fl_hi( yalla_fl_opt( $key . '_title' ) ) . '</h2></div>' . ( $aside ? '<div class="fl-rv d1">' . $aside . '</div>' : '' ) . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped parts.
}

/**
 * The two arrows of a slider.
 *
 * @param string $id The slider's id.
 * @return string Escaped HTML.
 */
function yalla_fl_arrows( $id ) {
	return '<div class="fl-arrows" data-fl-arrows="' . esc_attr( $id ) . '"><button type="button" aria-label="' . esc_attr__( 'Previous', 'yalla' ) . '">' . yalla_fl_icon( 'arrow_back' ) . '</button><button type="button" aria-label="' . esc_attr__( 'Next', 'yalla' ) . '">' . yalla_fl_icon( 'arrow_forward' ) . '</button></div>';
}

/**
 * A moving line: the items twice, so it never runs out.
 *
 * @param string[] $items     Escaped HTML of each item.
 * @param string   $css_class Class.
 */
function yalla_fl_marquee( array $items, $css_class ) {
	if ( ! $items ) {
		return;
	}
	$row = implode( '', $items );
	$row = count( $items ) < 7 ? str_repeat( $row, (int) ceil( 7 / count( $items ) ) ) : $row;
	echo '<div class="fl-mq ' . esc_attr( $css_class ) . '" aria-hidden="true"><div class="fl-mq-in">' . $row . $row . '</div></div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by the caller.
}

/**
 * One of the look's soft tones, always the same for the same seed.
 *
 * @param int|string $seed Seed.
 * @return string t0 to t3.
 */
function yalla_fl_tone( $seed ) {
	return 't' . ( ( is_numeric( $seed ) ? (int) $seed : crc32( (string) $seed ) ) % 4 );
}

/**
 * A course's extra facts for the Fluent ticket.
 *
 * @param array $c Course (yalla_theme_course()).
 * @return array{level:string,flag:string,facts:array<int,array{0:string,1:string}>}
 */
function yalla_fl_course( array $c ) {
	$get   = function ( $k ) use ( $c ) {
		return trim( (string) get_post_meta( $c['id'], '_yalla_fl_' . $k, true ) );
	};
	$facts = array();
	$long  = $get( 'length' );
	if ( $long ) {
		$facts[] = array( 'calendar_month', $long );
	} elseif ( $c['lessons'] ) {
		/* translators: %d: lessons */
		$facts[] = array( 'menu_book', sprintf( _n( '%d lesson', '%d lessons', $c['lessons'], 'yalla' ), $c['lessons'] ) );
	}
	$when = $get( 'when' );
	if ( $when ) {
		$facts[] = array( 'schedule', $when );
	} elseif ( $c['runtime'] ) {
		$facts[] = array( 'schedule', yalla_theme_runtime( $c['runtime'] ) );
	}
	if ( $get( 'group' ) ) {
		$facts[] = array( 'groups', $get( 'group' ) );
	}
	// The badge that only repeats the category is left out: the ticket says it below.
	$badge = yalla_theme_course_badge( $c );
	$badge = $badge === $c['cat'] ? '' : $badge;
	return array(
		'level' => $get( 'level' ) ? $get( 'level' ) : (string) $c['level'],
		'flag'  => $badge ? $badge : $get( 'flag' ),
		'facts' => $facts,
	);
}

/**
 * A course's own level (A1 to C2) in place of the general one.
 *
 * @param array $c Course.
 * @return array
 */
function yalla_fl_course_level( $c ) {
	$level = yalla_fl_active() ? trim( (string) get_post_meta( $c['id'], '_yalla_fl_level', true ) ) : '';
	if ( '' !== $level ) {
		$c['level'] = $level;
	}
	return $c;
}
add_filter( 'yalla_theme_course_data', 'yalla_fl_course_level' );

/**
 * The facts under a course's title on its page.
 *
 * @param array $c Course.
 */
function yalla_fl_course_tiles( array $c ) {
	$x    = yalla_fl_course( $c );
	$name = array(
		'calendar_month' => __( 'Length', 'yalla' ),
		'menu_book'      => __( 'Lessons', 'yalla' ),
		'schedule'       => get_post_meta( $c['id'], '_yalla_fl_when', true ) ? __( 'Days and time', 'yalla' ) : __( 'Duration', 'yalla' ),
		'groups'         => __( 'Group', 'yalla' ),
	);
	$rows = $x['level'] ? array( array( 'signal_cellular_alt', $x['level'], __( 'Level', 'yalla' ) ) ) : array();
	foreach ( $x['facts'] as $f ) {
		$rows[] = array( $f[0], $f[1], $name[ $f[0] ] );
	}
	if ( $c['reviews'] ) {
		$rows[] = array( 'star', yalla_theme_num( $c['rating'], 1 ) . ' / 5', __( 'Student rating', 'yalla' ) );
	}
	if ( ! $rows ) {
		return;
	}
	echo '<dl class="fl-tiles">';
	foreach ( $rows as $r ) {
		echo '<div>' . yalla_fl_icon( $r[0], 24 ) . '<dt>' . esc_html( $r[2] ) . '</dt><dd><bdi>' . esc_html( $r[1] ) . '</bdi></dd></div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG and escaped text.
	}
	echo '</dl>';
}

/**
 * The course ticket (front page, course list).
 *
 * @param int    $id      Course.
 * @param string $heading h2 or h3.
 */
function yalla_fl_ticket( $id, $heading = 'h3' ) {
	$c = yalla_theme_course( $id );
	if ( ! $c ) {
		return;
	}
	$x    = yalla_fl_course( $c );
	$cats = implode( ' ', wp_list_pluck( $c['cats'], 'slug' ) );
	$h    = 'h2' === $heading ? 'h2' : 'h3';
	?>
	<article class="fl-ticket" data-cats="<?php echo esc_attr( $cats ); ?>">
		<div class="fl-ticket-ph<?php echo has_post_thumbnail( $c['id'] ) ? '' : ' ' . esc_attr( yalla_fl_tone( $c['id'] ) ); ?>">
			<?php
			if ( has_post_thumbnail( $c['id'] ) ) {
				echo get_the_post_thumbnail(
					$c['id'],
					'yalla-card',
					array(
						'alt'       => '',
						'draggable' => 'false',
					)
				);
			} else {
				yalla_fl_e_icon( 'translate', 54 );
			}
			?>
			<?php if ( $x['level'] ) : ?>
			<span class="fl-ticket-lv"><?php yalla_fl_e_icon( 'signal_cellular_alt', 16 ); ?><bdi><?php echo esc_html( $x['level'] ); ?></bdi></span>
			<?php endif; ?>
			<?php if ( $x['flag'] ) : ?>
			<span class="fl-ticket-new"><?php echo esc_html( $x['flag'] ); ?></span>
			<?php endif; ?>
		</div>
		<div class="fl-ticket-bd">
			<?php if ( $c['cat'] ) : ?>
			<p class="fl-ticket-cat"><?php echo esc_html( $c['cat'] ); ?></p>
			<?php endif; ?>
			<<?php echo esc_attr( $h ); ?> class="fl-ticket-t"><a href="<?php echo esc_url( $c['url'] ); ?>" draggable="false"><?php echo esc_html( $c['title'] ); ?></a></<?php echo esc_attr( $h ); ?>>
			<?php if ( $c['excerpt'] ) : ?>
			<p class="fl-ticket-x"><?php echo esc_html( wp_trim_words( $c['excerpt'], 16 ) ); ?></p>
			<?php endif; ?>
			<ul class="fl-facts">
				<?php foreach ( $x['facts'] as $f ) : ?>
				<li><?php yalla_fl_e_icon( $f[0], 18 ); ?><bdi><?php echo esc_html( $f[1] ); ?></bdi></li>
				<?php endforeach; ?>
			</ul>
		</div>
		<div class="fl-perf" aria-hidden="true"></div>
		<div class="fl-ticket-ft">
			<p class="fl-price"><b><?php echo esc_html( $c['price_label'] ); ?></b><?php echo $c['regular'] ? ' <s>' . esc_html( yalla_theme_num( $c['regular'] ) ) . '</s>' : ''; ?><?php echo $c['subscription'] && ! $c['free'] ? ' <small>' . esc_html__( '/ month', 'yalla' ) . '</small>' : ''; ?></p>
			<?php if ( $c['team'] ) : ?>
			<p class="fl-by"><i class="<?php echo esc_attr( yalla_fl_tone( $c['team'][0]->ID ) ); ?>" aria-hidden="true"><?php echo esc_html( yalla_theme_initials( yalla_theme_person_name( $c['team'][0] ) ) ); ?></i><?php echo esc_html( $c['instructor'] ); ?></p>
			<?php endif; ?>
		</div>
	</article>
	<?php
}

/**
 * A teacher's card.
 *
 * @param int $uid User.
 */
function yalla_fl_teacher( $uid ) {
	$u = get_userdata( $uid );
	if ( ! $u ) {
		return;
	}
	$name  = yalla_theme_person_name( $u );
	$photo = (int) get_user_meta( $uid, 'yalla_photo', true );
	$hello = trim( (string) get_user_meta( $uid, 'yalla_fl_hello', true ) );
	$tags  = array_filter( array_map( 'trim', preg_split( '/[,،]/u', (string) get_user_meta( $uid, 'yalla_fl_tags', true ) ) ) );
	if ( ! $tags ) {
		foreach ( yalla_theme_instructor_courses( $uid ) as $cid ) {
			$c = yalla_theme_course( $cid );
			if ( $c && $c['cat'] ) {
				$tags[ $c['cat'] ] = $c['cat'];
			}
		}
	}
	?>
	<article class="fl-tc">
		<div class="fl-tc-pt <?php echo esc_attr( yalla_fl_tone( $uid ) ); ?>">
			<?php
			if ( $photo && wp_attachment_is_image( $photo ) ) {
				echo wp_get_attachment_image(
					$photo,
					'yalla-portrait',
					false,
					array(
						'alt'       => '',
						'draggable' => 'false',
					)
				);
			} else {
				echo '<b aria-hidden="true">' . esc_html( yalla_theme_initials( $name ) ) . '</b>';
			}
			?>
			<?php if ( $hello ) : ?>
			<span class="fl-tc-hi"<?php echo yalla_fl_lang( $hello ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- fixed attributes. ?>><?php yalla_fl_e_icon( 'waving_hand', 18 ); ?><?php echo esc_html( $hello ); ?></span>
			<?php endif; ?>
		</div>
		<h3><a href="<?php echo esc_url( yalla_theme_instructor_url( $uid ) ); ?>" draggable="false"><?php echo esc_html( $name ); ?></a></h3>
		<p><?php echo esc_html( yalla_theme_instructor_role( $uid ) ); ?></p>
		<?php if ( $tags ) : ?>
		<ul class="fl-tags">
			<?php foreach ( array_slice( $tags, 0, 4 ) as $t ) : ?>
			<li><bdi><?php echo esc_html( $t ); ?></bdi></li>
			<?php endforeach; ?>
		</ul>
		<?php endif; ?>
	</article>
	<?php
}

/**
 * An article's card.
 *
 * @param int $id Post.
 */
function yalla_fl_post( $id ) {
	$cat = get_the_category( $id );
	?>
	<article class="fl-post">
		<div class="fl-post-ph<?php echo has_post_thumbnail( $id ) ? '' : ' ' . esc_attr( yalla_fl_tone( $id ) ); ?>">
			<?php
			if ( has_post_thumbnail( $id ) ) {
				echo get_the_post_thumbnail( $id, 'yalla-card', array( 'alt' => '' ) );
			} else {
				yalla_fl_e_icon( 'auto_stories', 54 );
			}
			?>
		</div>
		<p class="fl-post-m">
			<?php if ( $cat ) : ?>
			<span><?php echo esc_html( $cat[0]->name ); ?></span>
			<?php endif; ?>
			<span><?php echo esc_html( sprintf( /* translators: %d: minutes */ __( '%d min', 'yalla' ), yalla_theme_reading_time( $id ) ) ); ?></span>
		</p>
		<h3><a href="<?php echo esc_url( get_permalink( $id ) ); ?>"><?php echo esc_html( get_the_title( $id ) ); ?></a></h3>
	</article>
	<?php
}

/**
 * The questions of a test, for the page's script and for reading without it.
 *
 * @param string $key test_short or test_full.
 * @return array<int,array{level:string,q:string,o:string[],a:int}>
 */
function yalla_fl_questions( $key ) {
	$out = array();
	foreach ( yalla_fl_rows( $key, 4 ) as $r ) {
		$level = 'test_full' === $key ? array_shift( $r ) : '';
		$q     = array_shift( $r );
		$right = (int) array_pop( $r ) - 1;
		$r     = array_values( array_filter( $r, 'strlen' ) );
		if ( '' === $q || count( $r ) < 2 || ! isset( $r[ $right ] ) ) {
			continue;
		}
		$out[] = array(
			'level' => $level,
			'q'     => $q,
			'o'     => $r,
			'a'     => $right,
		);
	}
	return $out;
}

/**
 * The test card.
 *
 * @param string $key  test_short or test_full.
 * @param string $next Where its last button goes.
 */
function yalla_fl_quiz( $key, $next ) {
	$q = yalla_fl_questions( $key );
	if ( ! $q ) {
		return;
	}
	$full = 'test_full' === $key;
	$data = array(
		'full'  => $full,
		'items' => $q,
		'text'  => array(
			/* translators: 1: question number, 2: number of questions */
			'of'   => __( 'Question %1$s of %2$s', 'yalla' ),
			'none' => __( 'A1', 'yalla' ),
		),
	);
	?>
	<div class="fl-quiz" data-fl-quiz>
		<script type="application/json"><?php echo wp_json_encode( $data, JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_UNICODE ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- JSON with its tags escaped. ?></script>
		<div class="fl-quiz-qa">
			<div class="fl-quiz-top"><span data-n aria-live="polite"><?php echo esc_html( sprintf( $data['text']['of'], 1, count( $q ) ) ); ?></span><span data-lv></span></div>
			<div class="fl-quiz-prog"><i data-p style="width:<?php echo (float) ( 100 / count( $q ) ); ?>%"></i></div>
			<p class="fl-quiz-q" data-q dir="ltr"><?php echo str_replace( '___', '<u></u>', esc_html( $q[0]['q'] ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped. ?></p>
			<div class="fl-quiz-o" data-o dir="ltr">
				<?php foreach ( $q[0]['o'] as $i => $o ) : ?>
				<button type="button"><kbd><?php echo (int) $i + 1; ?></kbd><?php echo esc_html( $o ); ?></button>
				<?php endforeach; ?>
			</div>
			<div class="fl-quiz-ft"><span><?php yalla_fl_e_icon( 'schedule', 18 ); ?><?php echo esc_html( $full ? __( 'About five minutes', 'yalla' ) : __( 'About 20 seconds', 'yalla' ) ); ?></span><span class="fl-quiz-keys"><?php esc_html_e( 'Press 1 to 4', 'yalla' ); ?></span></div>
		</div>
		<div class="fl-quiz-r" data-r hidden tabindex="-1">
			<p class="fl-eb"><?php esc_html_e( 'Your level is around', 'yalla' ); ?></p>
			<p class="fl-quiz-lv" data-level>B1</p>
			<p class="fl-lead"><?php echo esc_html( $full ? __( 'These are the courses to start from. A teacher can check your speaking in your first class.', 'yalla' ) : __( 'A good start. The full test tells you more exactly where you are.', 'yalla' ) ); ?></p>
			<?php echo yalla_fl_btn( $full ? __( 'See the courses', 'yalla' ) : __( 'Continue to the full test', 'yalla' ), $next ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
			<button type="button" class="fl-again" data-again><?php esc_html_e( 'Start again', 'yalla' ); ?></button>
		</div>
	</div>
	<?php
}

/**
 * Loads one of the look's parts.
 *
 * @param string $name Part.
 * @param array  $args Arguments.
 */
function yalla_fl_part( $name, array $args = array() ) {
	$file = YALLA_FL_DIR . '/parts/' . sanitize_file_name( $name ) . '.php';
	if ( is_readable( $file ) ) {
		load_template( $file, false, $args );
	}
}
