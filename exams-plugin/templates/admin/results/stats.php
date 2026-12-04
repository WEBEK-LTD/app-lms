<?php
/**
 * Exam statistics: overview, questions, answers to one question,
 * categories, keywords, result ranges, activity by day and hour, and the
 * leaderboard. Every chart has a table for screen readers and an export.
 *
 * @package YallaExams
 */

use YallaExams\Core\Admin;
use YallaExams\Core\UI;
use YallaExams\Results\Filters;
use YallaExams\Results\Question_Reports;
use YallaExams\Results\Results;
use YallaExams\Results\Screens;
use YallaExams\Stats\Charts;
use YallaExams\Stats\Stats;

defined( 'ABSPATH' ) || exit;

// phpcs:disable WordPress.Security.NonceVerification -- read-only filters.
$f    = Filters::read();
$tab  = isset( $_GET['tab'] ) ? sanitize_key( $_GET['tab'] ) : 'overview';
$qid  = isset( $_GET['q'] ) ? absint( $_GET['q'] ) : 0;
$lb_g = isset( $_GET['group'] ) ? sanitize_key( $_GET['group'] ) : 'user';
$lb_m = isset( $_GET['mode'] ) ? sanitize_key( $_GET['mode'] ) : 'best';
// phpcs:enable
$tabs = array(
	'overview'    => __( 'Overview', 'yalla-exams' ),
	'questions'   => __( 'Questions', 'yalla-exams' ),
	'answers'     => __( 'Answers', 'yalla-exams' ),
	'categories'  => __( 'Categories', 'yalla-exams' ),
	'keywords'    => __( 'Keywords', 'yalla-exams' ),
	'intervals'   => __( 'Result ranges', 'yalla-exams' ),
	'activity'    => __( 'Activity', 'yalla-exams' ),
	'leaderboard' => __( 'Leaderboard', 'yalla-exams' ),
);
$tab  = isset( $tabs[ $tab ] ) ? $tab : 'overview';
$keep = Filters::args( $f );
$exam = $f['exam'] ? get_post( $f['exam'] ) : null;
$link = function ( array $more = array() ) use ( $keep, $tab ) {
	return Admin::url( 'exams-stats', array_filter( array_merge( $keep, array( 'tab' => 'overview' !== $tab ? $tab : null ), $more ) ) );
};
$exp  = function ( $kind, $format = 'csv', array $more = array() ) use ( $f ) {
	return wp_nonce_url(
		add_query_arg(
			array_filter(
				array_merge(
					array(
						'action' => 'yalla_exams_stats_export',
						'kind'   => $kind,
						'format' => $format,
						'exam'   => $f['exam'],
						'course' => $f['course'],
						'cat'    => $f['cat'],
						'from'   => $f['from'],
						'to'     => $f['to'],
					),
					$more
				)
			),
			admin_url( 'admin-post.php' )
		),
		'yalla_exams_stats_export'
	);
};
/** Export buttons for a card. */
$exports = function ( $kind, array $more = array() ) use ( $exp ) {
	echo '<span class="yr-menu"><button class="yl-btn ghost" type="button" aria-haspopup="true" aria-expanded="false" style="height:32px">' . UI::icon( 'download', 15 ) . '<span>' . esc_html__( 'Export', 'yalla-exams' ) . '</span></button><span class="yr-pop" role="menu">'; // phpcs:ignore WordPress.Security.EscapeOutput -- static SVG.
	echo '<a role="menuitem" href="' . esc_url( $exp( $kind, 'xlsx', $more ) ) . '">' . esc_html__( 'Excel (.xlsx)', 'yalla-exams' ) . '</a>';
	echo '<a role="menuitem" href="' . esc_url( $exp( $kind, 'csv', $more ) ) . '">' . esc_html__( 'CSV', 'yalla-exams' ) . '</a>';
	echo '</span></span>';
};
$pct     = function ( $v ) {
	return null === $v ? '—' : number_format_i18n( (float) $v, floor( (float) $v ) === (float) $v ? 0 : 1 ) . '%';
};
$empty   = function ( $icon, $title, $text ) {
	echo '<div class="yl-tile yl-card yl-empty yl-empty-lg"><span class="yl-empty-ic">' . UI::icon( $icon, 26 ) . '</span><b>' . esc_html( $title ) . '</b>' . esc_html( $text ) . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput -- static SVG.
};
$reports = array_sum( Question_Reports::open_counts( $f['exams'] ) );
?>
<div class="yr-hd">
<div>
	<div class="sub"><?php esc_html_e( 'Reports', 'yalla-exams' ); ?></div>
	<h1 class="yl-h1"><?php echo $exam ? esc_html( $exam->post_title ) : esc_html__( 'Exam statistics', 'yalla-exams' ); ?></h1>
</div>
<div class="yr-acts">
	<a class="yl-btn" href="<?php echo esc_url( Admin::url( 'results', $keep ) ); ?>"><?php UI::e_icon( 'list', 15 ); ?><?php esc_html_e( 'Results', 'yalla-exams' ); ?></a>
</div>
</div>
<?php
Screens::bar( 'exams-stats', array_intersect_key( $keep, array_flip( array( 'exam', 'course', 'cat', 'from', 'to', 'range' ) ) ), array( 'exams-reports' => $reports ) );
Filters::form(
	'exams-stats',
	$f,
	array(
		'hidden' => array_filter(
			array(
				'tab' => 'overview' !== $tab ? $tab : null,
				'q'   => $qid ? $qid : null,
			)
		),
		'search' => '',
		'saved'  => 'exams-stats',
	)
);
?>
<div class="yl-tabsbar">
<nav class="yl-ptabs" aria-label="<?php esc_attr_e( 'Statistics', 'yalla-exams' ); ?>">
	<?php foreach ( $tabs as $k => $label ) : ?>
	<a class="<?php echo $k === $tab ? 'on' : ''; ?>" href="<?php echo esc_url( Admin::url( 'exams-stats', $keep + ( 'overview' !== $k ? array( 'tab' => $k ) : array() ) ) ); ?>"<?php echo $k === $tab ? ' aria-current="page"' : ''; ?>><?php echo esc_html( $label ); ?></a>
	<?php endforeach; ?>
</nav>
</div>
<?php
/* ============================================================ overview */
if ( 'overview' === $tab ) :
	$o = Stats::overview( $f );
	if ( ! $o['attempts'] ) {
		$empty( 'chart-line', __( 'No statistics yet', 'yalla-exams' ), __( 'Numbers and charts appear here once students take your exams.', 'yalla-exams' ) );
		return;
	}
	$g    = Stats::global_numbers( $f );
	$days = Stats::per_day( $f, 30 );
	$pts  = array();
	foreach ( $days as $d => $r ) {
		$lbl   = wp_date( 'M j', strtotime( $d . ' 12:00:00' ) );
		$pts[] = array(
			'label'  => $lbl,
			'values' => array( $r['passed'], max( 0, $r['finished'] - $r['passed'] ) ),
			/* translators: 1: day 2: finished 3: passed */
			'tip'    => sprintf( __( '%1$s · %2$d finished, %3$d passed', 'yalla-exams' ), $lbl, $r['finished'], $r['passed'] ),
		);
	}
	$buck = array();
	foreach ( $o['buckets'] as $i => $b ) {
		$lbl    = ( $i * 10 ) . '–' . ( 9 === $i ? 100 : $i * 10 + 9 ) . '%';
		$buck[] = array(
			'label'  => $lbl,
			'values' => array( $b[0], $b[1] ),
			/* translators: 1: score band 2: passed 3: failed */
			'tip'    => sprintf( __( '%1$s · %2$d passed, %3$d failed', 'yalla-exams' ), $lbl, $b[0], $b[1] ),
		);
	}
	$per_exam = array_slice( Stats::per_exam( $f ), 0, 8 );
	$hard     = array_slice(
		array_values(
			array_filter(
				Stats::questions( $f ),
				function ( $q ) {
					return null !== $q['rate'] && $q['seen'] >= 1;
				}
			)
		),
		0,
		6
	);
	?>
<div class="yr-kpi">
	<div class="yl-tile"><span class="k"><?php esc_html_e( 'Finished attempts', 'yalla-exams' ); ?><?php UI::e_icon( 'clipboard-check', 17 ); ?></span><b><?php echo esc_html( number_format_i18n( $o['finished'] ) ); ?></b><small><?php echo esc_html( sprintf( /* translators: 1: people 2: guests */ __( '%1$s people · %2$s guests', 'yalla-exams' ), number_format_i18n( $o['users'] ), number_format_i18n( $o['guests'] ) ) ); ?></small></div>
	<div class="yl-tile"><span class="k"><?php esc_html_e( 'Average score', 'yalla-exams' ); ?><?php UI::e_icon( 'gauge', 17 ); ?></span><b><?php echo esc_html( $pct( $o['average'] ) ); ?></b><small><?php echo null !== $o['median'] ? esc_html( sprintf( /* translators: 1: median 2: best */ __( 'median %1$s · best %2$s', 'yalla-exams' ), $pct( $o['median'] ), $pct( $o['best'] ) ) ) : esc_html__( 'No graded attempts yet', 'yalla-exams' ); ?></small></div>
	<div class="yl-tile"><span class="k"><?php esc_html_e( 'Pass rate', 'yalla-exams' ); ?><?php UI::e_icon( 'circle-check', 17 ); ?></span><b><?php echo esc_html( $pct( $o['pass_rate'] ) ); ?></b><small><?php echo esc_html( sprintf( /* translators: 1: passed 2: failed */ __( '%1$s passed · %2$s failed', 'yalla-exams' ), number_format_i18n( $o['passed'] ), number_format_i18n( $o['failed'] ) ) ); ?></small></div>
	<div class="yl-tile"><span class="k"><?php esc_html_e( 'Average time', 'yalla-exams' ); ?><?php UI::e_icon( 'timer', 17 ); ?></span><b><?php echo null !== $o['time'] ? esc_html( Results::duration( $o['time'] ) ) : '—'; ?></b><small><?php echo esc_html( sprintf( /* translators: %s: number */ __( '%s not finished', 'yalla-exams' ), number_format_i18n( $o['unfinished'] + $o['open'] ) ) ); ?></small></div>
	<div class="yl-tile"><span class="k"><?php esc_html_e( 'In review', 'yalla-exams' ); ?><?php UI::e_icon( 'notebook-pen', 17 ); ?></span><b><?php echo esc_html( number_format_i18n( $o['pending'] ) ); ?></b><small>
	<?php
	if ( $o['pending'] ) :
		?>
		<a href="<?php echo esc_url( Admin::url( 'results', $keep + array( 'tab' => 'pending' ) ) ); ?>"><?php esc_html_e( 'Grade them now', 'yalla-exams' ); ?></a>
		<?php
else :
	?>
		<?php esc_html_e( 'All caught up', 'yalla-exams' ); ?><?php endif; ?></small></div>
</div>
<div class="yr-grid2">
	<section class="yl-tile yr-card">
		<div class="yr-card-hd"><div><b class="yl-h2"><?php esc_html_e( 'Finished per day', 'yalla-exams' ); ?></b><span class="sub"><?php esc_html_e( 'Last 30 days', 'yalla-exams' ); ?></span></div><?php $exports( 'days' ); ?></div>
		<?php
		// phpcs:disable WordPress.Security.EscapeOutput.OutputNotEscaped -- built and escaped by Charts.
		echo Charts::columns(
			$pts,
			array(
				array(
					'name'  => __( 'Passed', 'yalla-exams' ),
					'class' => 'brand',
				),
				array(
					'name'  => __( 'Not passed', 'yalla-exams' ),
					'class' => 'mut',
				),
			),
			array(
				'height' => 220,
				'ticks'  => 6,
				'title'  => __( 'Finished attempts per day', 'yalla-exams' ),
				'empty'  => __( 'No finished attempts in the last 30 days.', 'yalla-exams' ),
			)
		);
		// phpcs:enable
		?>
	</section>
	<section class="yl-tile yr-card">
		<div class="yr-card-hd"><b class="yl-h2"><?php esc_html_e( 'Results', 'yalla-exams' ); ?></b></div>
		<?php
		// phpcs:disable WordPress.Security.EscapeOutput.OutputNotEscaped -- built and escaped by Charts.
		echo Charts::donut(
			array(
				array(
					'label' => __( 'Passed', 'yalla-exams' ),
					'value' => $o['passed'],
					'class' => 'brand',
				),
				array(
					'label' => __( 'Failed', 'yalla-exams' ),
					'value' => $o['failed'],
					'class' => 'bad',
				),
				array(
					'label' => __( 'In review', 'yalla-exams' ),
					'value' => $o['pending'],
					'class' => 'warn',
				),
				array(
					'label' => __( 'Not finished', 'yalla-exams' ),
					'value' => $o['unfinished'] + $o['open'],
					'class' => 'mut',
				),
			),
			$pct( $o['pass_rate'] ),
			__( 'pass rate', 'yalla-exams' )
		);
		// phpcs:enable
		?>
	</section>
</div>
<div class="yr-grid2 even">
	<section class="yl-tile yr-card">
		<div class="yr-card-hd"><div><b class="yl-h2"><?php esc_html_e( 'Score distribution', 'yalla-exams' ); ?></b><span class="sub"><?php esc_html_e( 'Graded attempts in each 10% band', 'yalla-exams' ); ?></span></div></div>
		<?php
		// phpcs:disable WordPress.Security.EscapeOutput.OutputNotEscaped -- built and escaped by Charts.
		echo Charts::columns(
			$buck,
			array(
				array(
					'name'  => __( 'Passed', 'yalla-exams' ),
					'class' => 'brand',
				),
				array(
					'name'  => __( 'Failed', 'yalla-exams' ),
					'class' => 'bad',
				),
			),
			array(
				'height' => 200,
				'ticks'  => 10,
				'title'  => __( 'Score distribution', 'yalla-exams' ),
			)
		);
		// phpcs:enable
		?>
	</section>
	<section class="yl-tile yr-card">
		<div class="yr-card-hd"><div><b class="yl-h2"><?php esc_html_e( 'Hardest questions', 'yalla-exams' ); ?></b><span class="sub"><?php esc_html_e( 'Share of right answers', 'yalla-exams' ); ?></span></div><a class="more" href="<?php echo esc_url( Admin::url( 'exams-stats', $keep + array( 'tab' => 'questions' ) ) ); ?>"><?php esc_html_e( 'All questions', 'yalla-exams' ); ?><?php UI::e_icon( 'chevron-right', 14, 'ye-flip-ic' ); ?></a></div>
		<?php
		if ( $hard ) :
			// phpcs:disable WordPress.Security.EscapeOutput.OutputNotEscaped -- built and escaped by Charts.
			echo Charts::bars(
				array_map(
					function ( $q ) use ( $keep ) {
						return array(
							'label' => $q['title'],
							'value' => (int) $q['rate'],
							/* translators: 1: right 2: seen */
							'note'  => sprintf( __( '%1$d right of %2$d', 'yalla-exams' ), $q['right'], $q['right'] + $q['wrong'] ),
							'class' => $q['rate'] < 40 ? 'bad' : ( $q['rate'] < 70 ? 'warn' : 'ok' ),
							'href'  => Admin::url(
								'exams-stats',
								$keep + array(
									'tab' => 'answers',
									'q'   => $q['id'],
								)
							),
						);
					},
					$hard
				),
				array(
					'unit' => '%',
					'max'  => 100,
				)
			);
			// phpcs:enable
		else :
			?>
		<div class="yr-chart-empty" style="height:180px"><?php esc_html_e( 'No auto-graded answers yet.', 'yalla-exams' ); ?></div>
		<?php endif; ?>
	</section>
</div>
	<?php if ( count( $per_exam ) > 1 ) : ?>
<section class="yl-tile yr-card">
	<div class="yr-card-hd"><div><b class="yl-h2"><?php esc_html_e( 'Exams', 'yalla-exams' ); ?></b><span class="sub"><?php esc_html_e( 'Average score of the exams with the most results', 'yalla-exams' ); ?></span></div><?php $exports( 'exams' ); ?></div>
		<?php
		// phpcs:disable WordPress.Security.EscapeOutput.OutputNotEscaped -- built and escaped by Charts.
		echo Charts::bars(
			array_map(
				function ( $e ) {
					return array(
						'label' => $e['title'],
						'value' => null === $e['average'] ? 0 : $e['average'],
						/* translators: 1: finished 2: pass rate */
						'note'  => sprintf( __( '%1$s finished · pass rate %2$s', 'yalla-exams' ), number_format_i18n( $e['finished'] ), null === $e['pass_rate'] ? '—' : $e['pass_rate'] . '%' ),
						'href'  => Admin::url( 'exams-stats', array( 'exam' => $e['id'] ) ),
					);
				},
				$per_exam
			),
			array(
				'unit' => '%',
				'max'  => 100,
			)
		);
		// phpcs:enable
		?>
</section>
	<?php endif; ?>
<div class="yr-kpi" style="margin-top:14px">
	<div class="yl-tile"><span class="k"><?php esc_html_e( 'Published exams', 'yalla-exams' ); ?></span><b><?php echo esc_html( number_format_i18n( $g['exams'] ) ); ?></b><small><?php echo esc_html( sprintf( /* translators: %s: drafts */ __( '%s drafts', 'yalla-exams' ), number_format_i18n( $g['drafts'] ) ) ); ?></small></div>
	<div class="yl-tile"><span class="k"><?php esc_html_e( 'Questions', 'yalla-exams' ); ?></span><b><?php echo esc_html( number_format_i18n( $g['questions'] ) ); ?></b><small><?php esc_html_e( 'in the question bank', 'yalla-exams' ); ?></small></div>
	<div class="yl-tile"><span class="k"><?php esc_html_e( 'Rating', 'yalla-exams' ); ?></span><b><?php echo null !== $g['rating'] ? esc_html( number_format_i18n( $g['rating'], 1 ) ) : '—'; ?></b><small><a href="<?php echo esc_url( Admin::url( 'exams-reviews', array_intersect_key( $keep, array( 'exam' => 1 ) ) ) ); ?>" style="color:inherit"><?php echo esc_html( sprintf( /* translators: %s: number */ _n( '%s review', '%s reviews', $g['ratings'], 'yalla-exams' ), number_format_i18n( $g['ratings'] ) ) ); ?></a></small></div>
	<div class="yl-tile"><span class="k"><?php esc_html_e( 'Open question reports', 'yalla-exams' ); ?></span><b><?php echo esc_html( number_format_i18n( $g['reports'] ) ); ?></b><small><a href="<?php echo esc_url( Admin::url( 'exams-reports' ) ); ?>" style="color:inherit"><?php esc_html_e( 'Review them', 'yalla-exams' ); ?></a></small></div>
</div>
	<?php
	return;
endif;

/* ============================================================ questions */
if ( 'questions' === $tab ) :
	$qs = Stats::questions( $f );
	if ( ! $qs ) {
		$empty( 'list-checks', __( 'No answers yet', 'yalla-exams' ), __( 'Each question’s numbers appear here after students finish an exam.', 'yalla-exams' ) );
		return;
	}
	?>
<div class="yl-tile yr-list">
<div class="yr-tool"><span class="count"><?php echo esc_html( sprintf( /* translators: %s: number */ _n( '%s question, hardest first', '%s questions, hardest first', count( $qs ), 'yalla-exams' ), number_format_i18n( count( $qs ) ) ) ); ?></span><span class="yl-grow"></span><?php $exports( 'questions' ); ?></div>
<div class="yl-tbl-wrap"><table class="yl-tbl">
<thead><tr><th><?php esc_html_e( 'Question', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Category', 'yalla-exams' ); ?></th><th class="num"><?php esc_html_e( 'Seen', 'yalla-exams' ); ?></th><th class="num"><?php esc_html_e( 'Right', 'yalla-exams' ); ?></th><th class="num"><?php esc_html_e( 'Wrong', 'yalla-exams' ); ?></th><th class="num"><?php esc_html_e( 'Skipped', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Right answers', 'yalla-exams' ); ?></th><th></th></tr></thead>
<tbody>
	<?php foreach ( $qs as $q ) : ?>
<tr>
<td class="yr-wrap"><span class="yr-exam-cell"><a href="
		<?php
		echo esc_url(
			Admin::url(
				'exams-stats',
				$keep + array(
					'tab' => 'answers',
					'q'   => $q['id'],
				)
			)
		);
		?>
														" dir="auto"><?php echo esc_html( $q['title'] ); ?></a><span><?php echo esc_html( $q['type'] ); ?><?php echo $q['pending'] ? ' · ' . esc_html( sprintf( /* translators: %d: answers */ __( '%d waiting for grading', 'yalla-exams' ), $q['pending'] ) ) : ''; ?></span></span></td>
<td class="yl-mut"><?php echo '' !== $q['category'] ? esc_html( $q['category'] ) : '—'; ?></td>
<td class="num"><?php echo esc_html( number_format_i18n( $q['seen'] ) ); ?></td>
<td class="num"><?php echo $q['scored'] ? esc_html( number_format_i18n( $q['right'] ) ) : '—'; ?></td>
<td class="num"><?php echo $q['scored'] ? esc_html( number_format_i18n( $q['wrong'] ) ) : '—'; ?></td>
<td class="num"><?php echo esc_html( number_format_i18n( $q['skipped'] ) ); ?></td>
<td class="yr-num">
		<?php
		if ( null !== $q['rate'] ) :
			?>
	<span class="yr-bar" aria-hidden="true"><i class="<?php echo $q['rate'] < 40 ? 'b' : ( $q['rate'] < 70 ? 'w' : '' ); ?>" style="width:<?php echo (int) $q['rate']; ?>%"></i></span><?php echo esc_html( $q['rate'] . '%' ); ?>
			<?php
else :
	?>
	<span class="yl-mut"><?php echo $q['scored'] ? '—' : esc_html__( 'Not scored', 'yalla-exams' ); ?></span><?php endif; ?></td>
<td class="yl-actions"><a class="yl-btn" href="
		<?php
		echo esc_url(
			Admin::url(
				'exams-stats',
				$keep + array(
					'tab' => 'answers',
					'q'   => $q['id'],
				)
			)
		);
		?>
												"><?php esc_html_e( 'Answers', 'yalla-exams' ); ?></a></td>
</tr>
	<?php endforeach; ?>
</tbody></table></div>
</div>
	<?php
	return;
endif;

/* ============================================================ answers */
if ( 'answers' === $tab ) :
	$qs = Stats::questions( $f );
	if ( ! $qs ) {
		$empty( 'list-checks', __( 'No answers yet', 'yalla-exams' ), __( 'Pick a question once students have answered it.', 'yalla-exams' ) );
		return;
	}
	if ( ! $qid ) {
		$qid = (int) $qs[0]['id'];
	}
	$an = Stats::answers( $qid, $f );
	?>
<section class="yl-tile yr-card">
	<div class="yr-card-hd">
		<label style="flex:1;min-width:220px"><span class="screen-reader-text"><?php esc_html_e( 'Question', 'yalla-exams' ); ?></span>
		<select class="yl-field" data-yr-go>
			<?php foreach ( $qs as $q ) : ?>
			<option value="
				<?php
				echo esc_url(
					Admin::url(
						'exams-stats',
						$keep + array(
							'tab' => 'answers',
							'q'   => $q['id'],
						)
					)
				);
				?>
							" <?php selected( $qid, $q['id'] ); ?>><?php echo esc_html( wp_trim_words( $q['title'], 16, '…' ) ); ?></option>
			<?php endforeach; ?>
		</select></label>
		<?php $exports( 'answers', array( 'q' => $qid ) ); ?>
	</div>
	<?php if ( $an['question'] ) : ?>
	<div class="yr-a-q" style="margin-bottom:18px"><div class="qt" dir="auto"><?php echo wp_kses_post( $an['question']['content'] ); ?></div><div class="meta"><?php echo esc_html( sprintf( /* translators: %s: number */ _n( '%s answer', '%s answers', $an['total'], 'yalla-exams' ), number_format_i18n( $an['total'] ) ) ); ?></div></div>
		<?php
		if ( $an['rows'] ) :
			// phpcs:disable WordPress.Security.EscapeOutput.OutputNotEscaped -- built and escaped by Charts.
			echo Charts::bars(
				array_map(
					function ( $r ) {
						return array(
							'label' => $r['label'],
							'value' => $r['percent'],
							/* translators: %s: number of people */
							'note'  => sprintf( _n( '%s person', '%s people', $r['count'], 'yalla-exams' ), number_format_i18n( $r['count'] ) ),
							'class' => ! empty( $r['skipped'] ) ? 'mut' : ( true === $r['correct'] ? 'ok' : ( false === $r['correct'] ? 'bad' : '' ) ),
							'tag'   => true === $r['correct'] ? __( 'Right', 'yalla-exams' ) : '',
						);
					},
					$an['rows']
				),
				array(
					'unit' => '%',
					'max'  => 100,
				)
			);
			// phpcs:enable
		else :
			?>
	<div class="yr-chart-empty" style="height:160px"><?php esc_html_e( 'Nobody has answered this question for these filters.', 'yalla-exams' ); ?></div>
			<?php
		endif;
	endif;
	?>
</section>
	<?php
	return;
endif;

/* ============================================================ categories */
if ( 'categories' === $tab ) :
	$cs = Stats::categories( $f );
	if ( ! $cs ) {
		$empty( 'folder', __( 'No category numbers yet', 'yalla-exams' ), __( 'Put questions in categories to see which topics students find hard.', 'yalla-exams' ) );
		return;
	}
	?>
<div class="yr-grid2">
<section class="yl-tile yr-card">
	<div class="yr-card-hd"><div><b class="yl-h2"><?php esc_html_e( 'Average points by question category', 'yalla-exams' ); ?></b><span class="sub"><?php esc_html_e( 'Weakest first', 'yalla-exams' ); ?></span></div><?php $exports( 'categories' ); ?></div>
	<?php
	// phpcs:disable WordPress.Security.EscapeOutput.OutputNotEscaped -- built and escaped by Charts.
	echo Charts::bars(
		array_map(
			function ( $c ) {
				return array(
					'label' => $c['name'],
					'value' => null === $c['avg'] ? 0 : $c['avg'],
					/* translators: 1: questions 2: answers */
					'note'  => sprintf( __( '%1$s questions · %2$s answers', 'yalla-exams' ), number_format_i18n( $c['questions'] ), number_format_i18n( $c['seen'] ) ),
					'class' => null !== $c['avg'] && $c['avg'] < 50 ? 'bad' : ( null !== $c['avg'] && $c['avg'] < 70 ? 'warn' : 'ok' ),
				);
			},
			$cs
		),
		array(
			'unit' => '%',
			'max'  => 100,
		)
	);
	// phpcs:enable
	?>
</section>
<section class="yl-tile yr-list yr-flush">
	<div class="yl-tbl-wrap"><table class="yl-tbl">
	<thead><tr><th><?php esc_html_e( 'Category', 'yalla-exams' ); ?></th><th class="num"><?php esc_html_e( 'Right', 'yalla-exams' ); ?></th><th class="num"><?php esc_html_e( 'Points', 'yalla-exams' ); ?></th></tr></thead>
	<tbody>
	<?php foreach ( $cs as $c ) : ?>
	<tr><td><?php echo esc_html( $c['name'] ); ?></td><td class="num"><?php echo esc_html( $pct( $c['rate'] ) ); ?></td><td class="num"><b><?php echo esc_html( $pct( $c['avg'] ) ); ?></b></td></tr>
	<?php endforeach; ?>
	</tbody></table></div>
</section>
</div>
	<?php
	return;
endif;

/* ============================================================ keywords */
if ( 'keywords' === $tab ) :
	$kw = Stats::keywords( $f );
	if ( ! $kw['picked'] ) {
		$empty( 'hash', __( 'No keywords picked yet', 'yalla-exams' ), __( 'Give answers keywords (A, B, C…) in personality-style exams to see which ones students pick.', 'yalla-exams' ) );
		return;
	}
	$tot_p = array_sum( $kw['picked'] );
	$tot_t = max( 1, array_sum( $kw['top'] ) );
	?>
<div class="yr-grid2 even">
<section class="yl-tile yr-card">
	<div class="yr-card-hd"><div><b class="yl-h2"><?php esc_html_e( 'Most frequent keyword per attempt', 'yalla-exams' ); ?></b><span class="sub"><?php echo esc_html( sprintf( /* translators: %s: number */ _n( '%s attempt', '%s attempts', $kw['attempts'], 'yalla-exams' ), number_format_i18n( $kw['attempts'] ) ) ); ?></span></div><?php $exports( 'keywords' ); ?></div>
	<?php
	$rows = array();
	foreach ( $kw['top'] as $k => $n ) {
		$rows[] = array(
			'label' => (string) $k,
			'value' => round( $n * 100 / $tot_t, 1 ),
			/* translators: %s: number */
			'note'  => sprintf( _n( '%s attempt', '%s attempts', $n, 'yalla-exams' ), number_format_i18n( $n ) ),
		);
	}
	echo Charts::bars( $rows, array( 'unit' => '%', 'max' => 100 ) ); // phpcs:ignore WordPress.Security.EscapeOutput,WordPress.Arrays.ArrayDeclarationSpacing -- built and escaped by Charts.
	?>
</section>
<section class="yl-tile yr-card">
	<div class="yr-card-hd"><div><b class="yl-h2"><?php esc_html_e( 'Every pick', 'yalla-exams' ); ?></b><span class="sub"><?php echo esc_html( sprintf( /* translators: %s: number */ _n( '%s answer with a keyword', '%s answers with a keyword', $tot_p, 'yalla-exams' ), number_format_i18n( $tot_p ) ) ); ?></span></div></div>
	<?php
	$rows = array();
	foreach ( $kw['picked'] as $k => $n ) {
		$rows[] = array(
			'label' => (string) $k,
			'value' => round( $n * 100 / max( 1, $tot_p ), 1 ),
			/* translators: %s: number */
			'note'  => sprintf( _n( '%s pick', '%s picks', $n, 'yalla-exams' ), number_format_i18n( $n ) ),
			'class' => 'ink',
		);
	}
	echo Charts::bars( $rows, array( 'unit' => '%', 'max' => 100 ) ); // phpcs:ignore WordPress.Security.EscapeOutput,WordPress.Arrays.ArrayDeclarationSpacing -- built and escaped by Charts.
	?>
</section>
</div>
	<?php
	return;
endif;

/* ============================================================ intervals */
if ( 'intervals' === $tab ) :
	if ( ! $exam ) {
		$empty( 'sliders-horizontal', __( 'Pick an exam', 'yalla-exams' ), __( 'Result ranges are set per exam (Exam › Results › Result ranges). Pick one exam in the filter above.', 'yalla-exams' ) );
		return;
	}
	$iv = Stats::intervals( $exam->ID, $f );
	?>
<section class="yl-tile yr-card">
	<div class="yr-card-hd"><div><b class="yl-h2"><?php esc_html_e( 'Results in each range', 'yalla-exams' ); ?></b><span class="sub">
	<?php
	$by_names = array(
		'by_percentage' => __( 'By score (%)', 'yalla-exams' ),
		'by_points'     => __( 'By points', 'yalla-exams' ),
		'by_keywords'   => __( 'By keyword', 'yalla-exams' ),
	);
	echo esc_html( ( $by_names[ $iv['by'] ] ?? '' ) . ' · ' . sprintf( /* translators: %s: number */ _n( '%s graded attempt', '%s graded attempts', $iv['total'], 'yalla-exams' ), number_format_i18n( $iv['total'] ) ) );
	?>
	</span></div></div>
	<?php
	$pts = array();
	foreach ( $iv['rows'] as $r ) {
		$pts[] = array(
			'label'  => '' !== $r['label'] ? $r['label'] : '—',
			'values' => array( $r['count'] ),
			/* translators: 1: range 2: attempts */
			'tip'    => sprintf( __( '%1$s · %2$d attempts', 'yalla-exams' ), $r['label'], $r['count'] ) . ( '' !== $r['message'] ? ' — ' . wp_trim_words( $r['message'], 12, '…' ) : '' ),
		);
	}
	// phpcs:disable WordPress.Security.EscapeOutput.OutputNotEscaped -- built and escaped by Charts.
	echo Charts::columns(
		$pts,
		array(
			array(
				'name'  => __( 'Attempts', 'yalla-exams' ),
				'class' => 'brand',
			),
		),
		array(
			'height' => 220,
			'ticks'  => count( $pts ),
			'title'  => __( 'Attempts in each result range', 'yalla-exams' ),
			'empty'  => __( 'No graded attempts for these filters.', 'yalla-exams' ),
		)
	);
	// phpcs:enable
	?>
	<div class="yl-tbl-wrap" style="margin-top:16px"><table class="yl-tbl">
	<thead><tr><th><?php esc_html_e( 'Range', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Message', 'yalla-exams' ); ?></th><th class="num"><?php esc_html_e( 'Attempts', 'yalla-exams' ); ?></th><th class="num"><?php esc_html_e( 'Share', 'yalla-exams' ); ?></th></tr></thead>
	<tbody>
	<?php foreach ( $iv['rows'] as $r ) : ?>
	<tr><td class="yr-num"><b><?php echo esc_html( $r['label'] ); ?></b></td><td class="yr-wrap yl-mut" dir="auto"><?php echo '' !== $r['message'] ? esc_html( wp_trim_words( $r['message'], 24, '…' ) ) : '—'; ?></td><td class="num"><?php echo esc_html( number_format_i18n( $r['count'] ) ); ?></td><td class="num"><?php echo esc_html( $iv['total'] ? round( $r['count'] * 100 / $iv['total'] ) . '%' : '—' ); ?></td></tr>
	<?php endforeach; ?>
	</tbody></table></div>
</section>
	<?php
	return;
endif;

/* ============================================================ activity */
if ( 'activity' === $tab ) :
	$days = Stats::per_day( $f, 90 );
	$pts  = array();
	foreach ( $days as $d => $r ) {
		$lbl   = wp_date( 'M j', strtotime( $d . ' 12:00:00' ) );
		$pts[] = array(
			'label' => $lbl,
			'value' => $r['average'],
			/* translators: 1: day 2: average 3: finished */
			'tip'   => null === $r['average'] ? $lbl . ' · ' . __( 'no results', 'yalla-exams' ) : sprintf( __( '%1$s · average %2$s%% of %3$d', 'yalla-exams' ), $lbl, $r['average'], $r['finished'] ),
		);
	}
	$cols = array();
	foreach ( $days as $d => $r ) {
		$lbl    = wp_date( 'M j', strtotime( $d . ' 12:00:00' ) );
		$cols[] = array(
			'label'  => $lbl,
			'values' => array( $r['finished'] ),
			/* translators: 1: day 2: finished */
			'tip'    => sprintf( __( '%1$s · %2$d finished', 'yalla-exams' ), $lbl, $r['finished'] ),
		);
	}
	$grid = Stats::per_hour( $f );
	?>
<div class="yr-grid2 even">
<section class="yl-tile yr-card">
	<div class="yr-card-hd"><div><b class="yl-h2"><?php esc_html_e( 'Finished per day', 'yalla-exams' ); ?></b><span class="sub"><?php esc_html_e( 'Last 90 days', 'yalla-exams' ); ?></span></div><?php $exports( 'days' ); ?></div>
	<?php
	// phpcs:disable WordPress.Security.EscapeOutput.OutputNotEscaped -- built and escaped by Charts.
	echo Charts::columns(
		$cols,
		array(
			array(
				'name'  => __( 'Finished', 'yalla-exams' ),
				'class' => 'brand',
			),
		),
		array(
			'height' => 200,
			'ticks'  => 6,
			'title'  => __( 'Finished attempts per day', 'yalla-exams' ),
			'empty'  => __( 'Nothing finished in the last 90 days.', 'yalla-exams' ),
		)
	);
	// phpcs:enable
	?>
</section>
<section class="yl-tile yr-card">
	<div class="yr-card-hd"><div><b class="yl-h2"><?php esc_html_e( 'Average score per day', 'yalla-exams' ); ?></b><span class="sub"><?php esc_html_e( 'Last 90 days', 'yalla-exams' ); ?></span></div></div>
	<?php
	// phpcs:disable WordPress.Security.EscapeOutput.OutputNotEscaped -- built and escaped by Charts.
	echo Charts::line(
		$pts,
		array(
			'height' => 200,
			'unit'   => '%',
			'max'    => 100,
			'ticks'  => 6,
			'title'  => __( 'Average score per day', 'yalla-exams' ),
		)
	);
	// phpcs:enable
	?>
</section>
</div>
<section class="yl-tile yr-card">
	<div class="yr-card-hd"><div><b class="yl-h2"><?php esc_html_e( 'When students take exams', 'yalla-exams' ); ?></b><span class="sub"><?php esc_html_e( 'Attempts started, by weekday and hour (site time)', 'yalla-exams' ); ?></span></div></div>
	<?php echo Charts::heatmap( $grid ); // phpcs:ignore WordPress.Security.EscapeOutput -- built and escaped by Charts. ?>
</section>
	<?php
	return;
endif;

/* ============================================================ leaderboard */
$lb_g = in_array( $lb_g, array( 'user', 'email', 'none' ), true ) ? $lb_g : 'user';
$lb_m = in_array( $lb_m, array( 'best', 'average', 'first', 'sum' ), true ) ? $lb_m : 'best';
$lb   = Stats::leaderboard( $f, $lb_g, $lb_m, 100 );
?>
<section class="yl-tile yr-list">
<div class="yr-tool">
	<span class="yr-pick" role="group" aria-label="<?php esc_attr_e( 'Score', 'yalla-exams' ); ?>">
		<?php
		foreach ( array(
			'best'    => __( 'Best', 'yalla-exams' ),
			'average' => __( 'Average', 'yalla-exams' ),
			'first'   => __( 'First try', 'yalla-exams' ),
			'sum'     => __( 'Total points', 'yalla-exams' ),
		) as $k => $label ) :
			?>
		<label><input type="radio" name="yr-mode" value="<?php echo esc_attr( $k ); ?>" data-yr-go-radio="
			<?php
			echo esc_url(
				$link(
					array(
						'group' => 'user' !== $lb_g ? $lb_g : null,
						'mode'  => 'best' !== $k ? $k : null,
					)
				)
			);
			?>
															" <?php checked( $lb_m, $k ); ?>><span><?php echo esc_html( $label ); ?></span></label>
		<?php endforeach; ?>
	</span>
	<label class="yl-mut" style="font-size:13.5px;display:inline-flex;gap:8px;align-items:center"><?php esc_html_e( 'One row per', 'yalla-exams' ); ?>
	<select class="yl-field" style="width:auto;height:36px" data-yr-go>
		<?php
		foreach ( array(
			'user'  => __( 'Person', 'yalla-exams' ),
			'email' => __( 'Email address', 'yalla-exams' ),
			'none'  => __( 'Attempt', 'yalla-exams' ),
		) as $k => $label ) :
			?>
		<option value="
			<?php
			echo esc_url(
				$link(
					array(
						'group' => 'user' !== $k ? $k : null,
						'mode'  => 'best' !== $lb_m ? $lb_m : null,
					)
				)
			);
			?>
						" <?php selected( $lb_g, $k ); ?>><?php echo esc_html( $label ); ?></option>
		<?php endforeach; ?>
	</select></label>
	<span class="yl-grow"></span>
	<?php
	$exports(
		'leaderboard',
		array(
			'group' => $lb_g,
			'mode'  => $lb_m,
		)
	);
	?>
</div>
<?php if ( ! $lb ) : ?>
<div class="yl-empty yl-empty-lg"><span class="yl-empty-ic"><?php UI::e_icon( 'trophy', 26 ); ?></span><b><?php esc_html_e( 'No one on the leaderboard yet', 'yalla-exams' ); ?></b><?php esc_html_e( 'Graded attempts rank here.', 'yalla-exams' ); ?></div>
<?php else : ?>
<div class="yl-tbl-wrap"><table class="yl-tbl">
<thead><tr><th class="num">#</th><th><?php esc_html_e( 'Student', 'yalla-exams' ); ?></th><th><?php echo 'sum' === $lb_m ? esc_html__( 'Points', 'yalla-exams' ) : esc_html__( 'Score', 'yalla-exams' ); ?></th><th class="num"><?php esc_html_e( 'Time', 'yalla-exams' ); ?></th><th class="num"><?php esc_html_e( 'Attempts', 'yalla-exams' ); ?></th><?php echo $exam ? '' : '<th class="num">' . esc_html__( 'Exams', 'yalla-exams' ) . '</th>'; ?><th><?php esc_html_e( 'Date', 'yalla-exams' ); ?></th><th></th></tr></thead>
<tbody>
	<?php foreach ( $lb as $i => $r ) : ?>
<tr>
<td class="num"><span class="yr-rank <?php echo $i < 3 ? 'top' : ''; ?>"><?php echo (int) ( $i + 1 ); ?></span></td>
<td><span class="yr-person"><span class="yl-av"><?php echo esc_html( Results::initials( $r['name'] ) ); ?></span><span class="t"><b><?php echo esc_html( $r['name'] ); ?></b><span><?php echo esc_html( $r['email'] ); ?></span></span></span></td>
<td class="yr-num">
		<?php
		if ( 'sum' === $lb_m ) :
			?>
	<b><?php echo esc_html( $r['score'] + 0 ); ?></b>
			<?php
else :
	?>
	<span class="yr-bar" aria-hidden="true"><i style="width:<?php echo esc_attr( min( 100, max( 0, $r['percent'] ) ) ); ?>%"></i></span><b><?php echo esc_html( $pct( $r['percent'] ) ); ?></b><?php endif; ?></td>
<td class="num"><?php echo $r['time'] ? esc_html( Results::duration( $r['time'] ) ) : '—'; ?></td>
<td class="num"><?php echo esc_html( number_format_i18n( $r['tries'] ) ); ?></td>
		<?php echo $exam ? '' : '<td class="num">' . esc_html( number_format_i18n( $r['exams'] ) ) . '</td>'; ?>
<td class="yl-mut yr-num"><?php echo esc_html( Results::when( $r['date'], 'M j, Y' ) ); ?></td>
<td class="yl-actions"><a class="yl-btn" href="<?php echo esc_url( Admin::url( 'results', array( 'attempt' => $r['attempt'] ) ) ); ?>"><?php esc_html_e( 'Open', 'yalla-exams' ); ?></a></td>
</tr>
	<?php endforeach; ?>
</tbody></table></div>
<?php endif; ?>
</section>
