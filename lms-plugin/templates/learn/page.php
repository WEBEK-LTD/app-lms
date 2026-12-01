<?php
/**
 * Full-screen learning page for lessons and assignments: player, lesson
 * details, files, previous/next and the course content sidebar.
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Courses\Course;
use YallaLMS\Courses\Lesson;
use YallaLMS\Courses\Video;
use YallaLMS\Courses\Learning;
use YallaLMS\Courses\Enrolments;

defined( 'ABSPATH' ) || exit;

list( $course_id, $type, $item_id ) = Learning::current()[1] ? Learning::current() : \YallaLMS\Live\Live::current(); // Live classes use this page too.
$uid                                = get_current_user_id();
$s                                  = yalla_lms()->settings();
$brand                              = sanitize_hex_color( (string) $s->get( 'design.brand_color', '#3DDC97' ) );
$theme                              = (string) $s->get( 'design.default_theme', 'Dark' );
$vm                                 = Learning::view_model( $course_id, $type, $item_id, $uid );
$enrolled                           = Enrolments::is_enrolled( $uid, $course_id );
$lock                               = Learning::can_open( $uid, $course_id, $type, $item_id );
$locked                             = is_wp_error( $lock );
$settings                           = 'assignment' === $type ? Lesson::assignment( $item_id ) : Lesson::settings( $item_id );
$current                            = isset( $vm['flat'][ $vm['pos'] ] ) ? $vm['flat'][ $vm['pos'] ] : null;
$topic                              = $current ? $vm['topics'][ $current['topic_i'] ] : null;
$in_topic                           = $topic ? count( $topic['items'] ) : 0;
$index                              = 0;
if ( $topic ) {
	foreach ( $topic['items'] as $i => $it ) {
		if ( $it['current'] ) {
			$index = $i + 1;
		}
	}
}
$is_done = $current && $current['done'];
$preview = ! $enrolled && ! Enrolments::can_learn( $uid, $course_id );
$icons   = array(
	'lesson'     => 'play',
	'exam'       => 'clipboard-check',
	'assignment' => 'notebook-pen',
	'live'       => 'video',
);
Learning::assets();
if ( yalla_lms()->protection() ) {
	yalla_lms()->protection()->activate( 'text' );
}
the_post();
$yl_mode   = \YallaLMS\Core\Design::learning_mode(); // Settings › Design › Learning Mode, or the learner's own choice.
$yl_framed = \YallaLMS\Core\Design::open( 'learning_area', 'yl-learn-page' );
if ( ! $yl_framed ) :
	?><!doctype html>
<html <?php language_attributes(); ?> data-yl-theme="<?php echo esc_attr( 'Light' === $theme ? 'light' : ( 'Auto' === $theme ? 'auto' : 'dark' ) ); ?>">
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
	<?php wp_head(); ?>
</head>
<body <?php body_class( 'yl-learn-page' ); ?>>
	<?php
	wp_body_open();
endif;
?>
<div class="yl-learn yl-mode-<?php echo esc_attr( $yl_mode ); ?>" data-yl-learn data-mode="<?php echo esc_attr( $yl_mode ); ?>" data-type="<?php echo esc_attr( $type ); ?>" data-id="<?php echo (int) $item_id; ?>" data-course="<?php echo (int) $course_id; ?>" data-course-url="<?php echo esc_url( get_permalink( $course_id ) ); ?>">
<header class="yl-lh">
	<a class="yl-lbtn yl-sq" href="<?php echo esc_url( get_permalink( $course_id ) ); ?>" aria-label="<?php esc_attr_e( 'Back to the course', 'yalla-lms' ); ?>"><?php UI::e_icon( 'arrow-left', 18 ); ?></a>
	<?php $yl_logo = \YallaLMS\Core\Design::logo_img( 'yl-lh-logo-img', get_bloginfo( 'name' ) ); ?>
	<?php if ( $yl_logo ) : ?>
	<a class="yl-lh-logo" href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php echo $yl_logo; // phpcs:ignore WordPress.Security.EscapeOutput -- escaped in Design::logo_img(). ?></a>
	<?php endif; ?>
	<a class="yl-lh-title" dir="auto" href="<?php echo esc_url( get_permalink( $course_id ) ); ?>"><?php echo esc_html( get_the_title( $course_id ) ); ?></a>
	<?php if ( $enrolled ) : ?>
	<div class="yl-lh-prog" aria-label="<?php esc_attr_e( 'Your progress', 'yalla-lms' ); ?>">
	<span><bdi dir="ltr"><b data-done><?php echo (int) $vm['done']; ?></b> / <?php echo (int) $vm['total']; ?></bdi> <em><?php esc_html_e( 'completed', 'yalla-lms' ); ?></em></span>
	<i class="yl-bar"><i data-bar style="width:<?php echo (int) $vm['pct']; ?>%"></i></i>
	</div>
	<?php endif; ?>
	<?php \YallaLMS\Core\Design::mode_menu( $yl_mode ); ?>
	<?php \YallaLMS\Notifications\Bell::e_html( 'yl-lbtn yl-sq', 18 ); ?>
	<?php \YallaLMS\Core\Design::switch_button( 'yl-lbtn yl-sq' ); ?>
	<button class="yl-lbtn yl-side-toggle" type="button" data-yl-toggle-side aria-label="<?php esc_attr_e( 'Course content', 'yalla-lms' ); ?>"><?php UI::e_icon( 'list', 18 ); ?></button>
	<?php if ( $enrolled && 'lesson' === $type && ! $locked ) : ?>
	<button class="yl-lbtn pri<?php echo $is_done ? ' done' : ''; ?>" type="button" data-yl-complete <?php disabled( $is_done ); ?>><?php UI::e_icon( 'check', 17 ); ?><span><?php echo $is_done ? esc_html__( 'Completed', 'yalla-lms' ) : esc_html__( 'Mark as complete', 'yalla-lms' ); ?></span></button>
	<?php elseif ( $preview ) : ?>
	<a class="yl-lbtn pri" href="<?php echo esc_url( get_permalink( $course_id ) ); ?>#enrol"><?php echo Course::is_free( $course_id ) ? esc_html__( 'Enrol for free', 'yalla-lms' ) : esc_html__( 'Get this course', 'yalla-lms' ); ?></a>
	<?php endif; ?>
</header>

<div class="yl-lbody">
	<main class="yl-lmain" id="yl-main">
	<?php
	/**
	 * Notes above the lesson (for example the staff "preview as a student" note).
	 *
	 * @param int    $course_id Course.
	 * @param string $type      lesson | assignment | live.
	 * @param int    $item_id   Item.
	 */
	do_action( 'yalla_lms_learn_notices', $course_id, $type, $item_id );
	?>
	<?php if ( $preview ) : ?>
	<div class="yl-lnote"><?php UI::e_icon( 'eye', 17 ); ?><span><?php esc_html_e( 'You’re watching a free preview. Enrol to open every lesson and track your progress.', 'yalla-lms' ); ?></span></div>
	<?php endif; ?>

	<?php
	// Every item done but the course not completed yet (auto-complete off): one clear way to finish.
	$erow = $enrolled ? Enrolments::get( $uid, $course_id ) : null;
	if ( $erow && 'active' === $erow['status'] ) :
		$ready = $vm['total'] && $vm['done'] >= $vm['total'] && Learning::can_complete( array_merge( $erow, array( 'progress' => 100 ) ) );
		?>
	<div class="yl-lnote yl-lfinish" data-yl-finish-box<?php echo $ready ? '' : ' hidden'; ?>><?php UI::e_icon( 'award', 17 ); ?><span><?php esc_html_e( 'You finished every item in this course.', 'yalla-lms' ); ?></span><button class="yl-lbtn pri" type="button" data-yl-finish><?php esc_html_e( 'Complete the course', 'yalla-lms' ); ?></button></div>
	<?php endif; ?>

	<?php if ( $locked ) : ?>
	<div class="yl-locked">
	<span class="yl-locked-ic"><?php UI::e_icon( 'lock', 26 ); ?></span>
	<b><?php echo esc_html( get_the_title() ); ?></b>
	<p><?php echo esc_html( $lock->get_error_message() ); ?></p>
		<?php
		if ( $vm['prev'] ) :
			?>
			<a class="yl-lbtn" href="<?php echo esc_url( $vm['prev']['url'] ); ?>"><?php UI::e_icon( 'arrow-left', 16 ); ?><?php esc_html_e( 'Back to the previous lesson', 'yalla-lms' ); ?></a><?php endif; ?>
	</div>
	<?php else : ?>
		<?php if ( 'lesson' === $type && Video::has( $settings['video'] ) ) : ?>
	<div class="yl-lvideo" data-yl-video-host><?php echo Video::render( $settings['video'], get_the_title() ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped by the renderers. ?></div>
	<?php endif; ?>

	<div class="yl-lcontent">
		<?php
		if ( 'kids' === $yl_mode && $topic && count( $topic['items'] ) > 1 ) :
			// Kids: the topic as numbered steps, the current one marked.
			?>
	<ol class="yl-ksteps" aria-label="<?php esc_attr_e( 'Steps in this topic', 'yalla-lms' ); ?>">
			<?php foreach ( $topic['items'] as $yl_si => $yl_it ) : ?>
		<li class="<?php echo esc_attr( trim( ( $yl_it['current'] ? 'on ' : '' ) . ( $yl_it['done'] ? 'done ' : '' ) . ( $yl_it['locked'] ? 'locked' : '' ) ) ); ?>"><a href="<?php echo esc_url( $yl_it['locked'] ? '#' : $yl_it['url'] ); ?>" title="<?php echo esc_attr( $yl_it['title'] ); ?>"<?php echo $yl_it['current'] ? ' aria-current="step"' : ''; ?><?php echo $yl_it['locked'] ? ' aria-disabled="true" tabindex="-1"' : ''; ?>><?php echo $yl_it['done'] ? UI::icon( 'check', 18 ) : '<span dir="ltr">' . (int) ( $yl_si + 1 ) . '</span>'; // phpcs:ignore WordPress.Security.EscapeOutput ?></a></li>
			<?php endforeach; ?>
	</ol>
		<?php endif; ?>
	<div class="yl-lmeta">
		<?php
		if ( $topic ) {
			/* translators: 1: topic number 2: type 3: position 4: total */
			echo esc_html( sprintf( __( 'Topic %1$02d · %2$s %3$d of %4$d', 'yalla-lms' ), $current['topic_i'] + 1, 'assignment' === $type ? __( 'Assignment', 'yalla-lms' ) : ( 'live' === $type ? __( 'Live class', 'yalla-lms' ) : __( 'Lesson', 'yalla-lms' ) ), $index, $in_topic ) );
		}
		?>
		</div>
	<h1 class="yl-lh1" dir="auto"><?php the_title(); ?></h1>
		<?php
		if ( 'live' === $type ) {
			// Settings › Content Protection › Show On › Live class page.
			if ( yalla_lms()->protection() ) {
				yalla_lms()->protection()->activate( 'live' );
			}
			echo '<div class="yl-protect yl-protect-text" data-yl-protect="live">';
			UI::template( 'learn/live-item', compact( 'item_id', 'is_done' ) );
			echo '</div>';
		}
		?>

		<?php
		$files = array_values( array_filter( array_map( 'intval', (array) $settings['attachments'] ) ) );
		$tabs  = array( 'overview' => __( 'Overview', 'yalla-lms' ) );
		if ( $files ) {
			/* translators: %d: number of files */
			$tabs['files'] = sprintf( __( 'Exercise files (%d)', 'yalla-lms' ), count( $files ) );
		}
		$qa_on = \YallaLMS\Core\Design::feature( 'q_and_a' ) && Course::get( $course_id, 'qa' ) && \YallaLMS\Courses\Community::can_see_qa( $uid, $course_id );
		if ( $qa_on ) {
			$tabs['qa'] = __( 'Q&A', 'yalla-lms' );
		}
		?>
		<?php if ( count( $tabs ) > 1 ) : ?>
	<nav class="yl-ltabs" role="tablist">
			<?php $first = true; foreach ( $tabs as $k => $label ) : ?>
		<button type="button" role="tab" aria-selected="<?php echo $first ? 'true' : 'false'; ?>" class="<?php echo $first ? 'on' : ''; ?>" data-yl-tab="<?php echo esc_attr( $k ); ?>"><?php echo esc_html( $label ); ?></button>
				<?php
				$first = false;
endforeach;
			?>
	</nav>
	<?php endif; ?>

	<section class="yl-lpane" data-yl-pane="overview">
		<?php if ( 'assignment' === $type ) : ?>
		<div class="yl-afacts">
		<div><span><?php esc_html_e( 'Points', 'yalla-lms' ); ?></span><b><?php echo esc_html( sprintf( /* translators: 1: pass 2: total */ __( '%1$d to pass · %2$d total', 'yalla-lms' ), $settings['pass_points'], $settings['total_points'] ) ); ?></b></div>
		<div><span><?php esc_html_e( 'Time limit', 'yalla-lms' ); ?></span><b>
			<?php
			$units = array(
				/* translators: %d: how many hours */
				'hours' => _n( '%d hour', '%d hours', (int) $settings['time_value'], 'yalla-lms' ),
				/* translators: %d: how many days */
				'days'  => _n( '%d day', '%d days', (int) $settings['time_value'], 'yalla-lms' ),
				/* translators: %d: how many weeks */
				'weeks' => _n( '%d week', '%d weeks', (int) $settings['time_value'], 'yalla-lms' ),
			);
			echo $settings['time_value'] ? esc_html( sprintf( $units[ $settings['time_unit'] ], $settings['time_value'] ) ) : esc_html__( 'No limit', 'yalla-lms' );
			?>
		</b></div>
			<?php $lim = \YallaLMS\Courses\Assignments::limits( $item_id ); // The site's caps (Settings › Assignments) apply too. ?>
		<div><span><?php esc_html_e( 'Files', 'yalla-lms' ); ?></span><b><?php echo $lim['files'] ? esc_html( sprintf( /* translators: 1: files 2: MB */ _n( 'Up to %1$d file, %2$d MB each', 'Up to %1$d files, %2$d MB each', $lim['files'], 'yalla-lms' ), $lim['files'], $lim['mb'] ) ) : esc_html__( 'Text answer only', 'yalla-lms' ); ?></b></div>
		</div>
		<?php endif; ?>
		<div class="yl-prose yl-protect yl-protect-text" data-yl-protect="text" dir="auto"><?php the_content(); ?></div>
		<?php if ( 'assignment' === $type ) : ?>
			<?php
			/**
			 * The submission form (assignments module).
			 *
			 * @param int $item_id Assignment.
			 * @param int $course  Course.
			 */
			do_action( 'yalla_lms_assignment_submission', $item_id, $course_id );
			?>
		<?php endif; ?>
	</section>

		<?php if ( $files ) : ?>
	<section class="yl-lpane" data-yl-pane="files" hidden>
		<div class="yl-lfiles">
			<?php foreach ( $files as $f ) : ?>
				<?php echo yalla_lms()->protection() ? yalla_lms()->protection()->render_file( array( 'id' => $f ) ) : ''; // phpcs:ignore WordPress.Security.EscapeOutput ?>
		<?php endforeach; ?>
		</div>
	</section>
	<?php endif; ?>

		<?php if ( $qa_on ) : ?>
	<section class="yl-lpane" data-yl-pane="qa" hidden>
		<form class="yl-qa-ask" data-yl-qa-ask>
		<label for="yl-qa-q"><?php esc_html_e( 'Ask a question about this lesson', 'yalla-lms' ); ?></label>
		<textarea id="yl-qa-q" name="body" rows="3" placeholder="<?php esc_attr_e( 'What would you like to know?', 'yalla-lms' ); ?>"></textarea>
		<div><button class="yl-lbtn pri" type="submit"><?php esc_html_e( 'Post question', 'yalla-lms' ); ?></button></div>
		</form>
		<div class="yl-qa-list" data-yl-qa data-course="<?php echo (int) $course_id; ?>" data-item="<?php echo (int) $item_id; ?>"><p class="yl-qa-empty"><?php esc_html_e( 'Loading…', 'yalla-lms' ); ?></p></div>
	</section>
	<?php endif; ?>

		<?php
		/**
		 * Under the lesson, before previous/next (for example lesson comments).
		 *
		 * @param int    $item_id   Item.
		 * @param int    $course_id Course.
		 * @param string $type      lesson | assignment | live.
		 */
		do_action( 'yalla_lms_after_lesson', $item_id, $course_id, $type );
		?>
	<nav class="yl-lnav" aria-label="<?php esc_attr_e( 'Lessons', 'yalla-lms' ); ?>">
		<?php
		if ( $vm['prev'] ) :
			?>
			<a class="yl-lbtn lg" href="<?php echo esc_url( $vm['prev']['url'] ); ?>"><?php UI::e_icon( 'arrow-left', 17 ); ?><?php esc_html_e( 'Previous', 'yalla-lms' ); ?></a>
			<?php
else :
	?>
			<span></span><?php endif; ?>
		<?php if ( $vm['next'] ) : ?>
		<a class="yl-lbtn lg pri" href="<?php echo esc_url( $vm['next']['url'] ); ?>" data-yl-next><span><?php /* translators: %s: title */ echo esc_html( sprintf( __( 'Next: %s', 'yalla-lms' ), $vm['next']['title'] ) ); ?></span><?php UI::e_icon( 'arrow-left', 17, 'yl-flip' ); ?></a>
		<?php elseif ( $enrolled ) : ?>
		<a class="yl-lbtn lg pri" href="<?php echo esc_url( get_permalink( $course_id ) ); ?>"><?php esc_html_e( 'Back to the course', 'yalla-lms' ); ?></a>
		<?php endif; ?>
	</nav>
	</div>
	<?php endif; ?>
	</main>

	<aside class="yl-lside" id="yl-side" aria-label="<?php esc_attr_e( 'Course content', 'yalla-lms' ); ?>">
	<div class="yl-lside-hd">
	<b><?php esc_html_e( 'Course content', 'yalla-lms' ); ?></b>
	<button class="yl-lbtn yl-sq ghost" type="button" data-yl-search-toggle aria-label="<?php esc_attr_e( 'Search lessons', 'yalla-lms' ); ?>"><?php UI::e_icon( 'search', 17 ); ?></button>
	</div>
	<div class="yl-lsearch" hidden><input type="search" data-yl-search placeholder="<?php esc_attr_e( 'Search lessons', 'yalla-lms' ); ?>" aria-label="<?php esc_attr_e( 'Search lessons', 'yalla-lms' ); ?>"></div>
	<?php if ( $enrolled ) : ?>
	<div class="yl-ring-row">
	<span class="yl-ring" style="--p:<?php echo (int) $vm['pct']; ?>" data-ring><b data-pct><?php echo (int) $vm['pct']; ?>%</b></span>
	<div><b><span data-done><?php echo (int) $vm['done']; ?></span> <?php /* translators: %d: total */ echo esc_html( sprintf( __( 'of %d completed', 'yalla-lms' ), $vm['total'] ) ); ?></b>
	<span>
		<?php
		if ( $topic ) {
			$left = count(
				array_filter(
					$topic['items'],
					function ( $i ) {
						return ! $i['done'];
					}
				)
			);
			/* translators: 1: count 2: topic number */
			echo '<span data-yl-left data-done-text="' . esc_attr__( 'This topic is done', 'yalla-lms' ) . '">' . esc_html( $left ? sprintf( _n( '%1$d item left in topic %2$d', '%1$d items left in topic %2$d', $left, 'yalla-lms' ), $left, $current['topic_i'] + 1 ) : __( 'This topic is done', 'yalla-lms' ) ) . '</span>';
		}
		?>
	</span></div>
	</div>
	<?php endif; ?>
	<div class="yl-ltopics">
	<?php
	foreach ( $vm['topics'] as $ti => $t ) :
		if ( ! $t['items'] ) {
			continue;
		} $open     = $topic && $t['id'] === $topic['id'];
		$all_locked = $t['items'] && ! array_filter(
			$t['items'],
			function ( $i ) {
				return ! $i['locked'];
			}
		);
		?>
	<details class="yl-ltopic"<?php echo $open ? ' open' : ''; ?>>
		<summary><span class="n"><?php echo esc_html( sprintf( '%02d', $ti + 1 ) ); ?></span><b><?php echo esc_html( $t['title'] ); ?></b>
		<?php
		if ( $all_locked ) :
			?>
			<span class="yl-lockhint"><?php UI::e_icon( 'lock', 13 ); ?><?php echo esc_html( $t['items'][0]['locked'] ); ?></span>
			<?php
		else :
			?>
			<span class="c" dir="ltr"><?php echo (int) $t['done']; ?> / <?php echo count( $t['items'] ); ?></span><?php endif; ?>
		</summary>
		<ol>
		<?php foreach ( $t['items'] as $it ) : ?>
		<li class="<?php echo esc_attr( trim( ( $it['current'] ? 'on ' : '' ) . ( $it['done'] ? 'done ' : '' ) . ( $it['locked'] ? 'locked' : '' ) ) ); ?>" data-title="<?php echo esc_attr( mb_strtolower( $it['title'] ) ); ?>">
		<a href="<?php echo esc_url( $it['locked'] ? '#' : $it['url'] ); ?>"<?php echo $it['locked'] ? ' aria-disabled="true" tabindex="-1"' : ''; ?><?php echo $it['current'] ? ' aria-current="page"' : ''; ?>>
			<span class="st"><?php echo $it['done'] ? UI::icon( 'check', 13 ) : ( $it['locked'] ? UI::icon( 'lock', 13 ) : '' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></span>
			<span class="t"><b><?php echo esc_html( $it['title'] ); ?></b>
			<small><?php UI::e_icon( $icons[ $it['type'] ] ?? 'play', 13 ); ?>
			<?php
			$bits = array();
			if ( ! empty( $it['runtime'] ) ) {
				$bits[] = Video::runtime_label( $it['runtime'] );
			} elseif ( 'live' === $it['type'] ) {
				$bits[] = __( 'Live class', 'yalla-lms' );
			} elseif ( 'assignment' === $it['type'] ) {
				$bits[] = __( 'Assignment', 'yalla-lms' );
			}
			if ( $it['current'] ) {
				$bits[] = __( 'now', 'yalla-lms' );
			} elseif ( $it['locked'] ) {
				$bits[] = $it['locked'];
			} elseif ( ! empty( $it['preview'] ) && ! $enrolled ) {
				$bits[] = __( 'Free preview', 'yalla-lms' );
			}
			echo esc_html( implode( ' · ', $bits ) );
			if ( 'live' === $it['type'] && ! empty( $it['starts_at'] ) ) :
				?>
				· <time data-yl-local="short" datetime="<?php echo esc_attr( $it['starts_at'] ); ?>"><?php echo esc_html( wp_date( 'j M, H:i', strtotime( $it['starts_at'] ) ) ); ?></time>
				<?php
			endif;
			?>
			</small></span>
		</a>
		</li>
		<?php endforeach; ?>
		</ol>
	</details>
	<?php endforeach; ?>
	</div>
	</aside>
</div>
</div>
<?php
if ( $yl_framed ) :
	\YallaLMS\Core\Design::close( 'learning_area' );
else :
	wp_footer();
	?>
</body>
</html>
<?php endif; ?>
