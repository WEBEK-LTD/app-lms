<?php
/**
 * Exam results: every result, results by exam, the review queue, attempts
 * not finished and attempts in progress. Filters, sorting, saved views,
 * bulk actions and exports. One attempt opens in attempt.php.
 *
 * @package YallaExams
 */

use YallaExams\Core\Access;
use YallaExams\Core\Admin;
use YallaExams\Core\UI;
use YallaExams\Results\Filters;
use YallaExams\Results\Question_Reports;
use YallaExams\Results\Results;
use YallaExams\Results\Screens;
use YallaExams\Stats\Stats;

defined( 'ABSPATH' ) || exit;

// phpcs:disable WordPress.Security.NonceVerification -- read-only filters.
if ( isset( $_GET['attempt'] ) ) {
	UI::template( 'admin/results/attempt' );
	return;
}
$f      = Filters::read();
$tab    = isset( $_GET['tab'] ) ? sanitize_key( $_GET['tab'] ) : '';
$paged  = isset( $_GET['p'] ) ? max( 1, absint( $_GET['p'] ) ) : 1;
$sort   = isset( $_GET['sort'] ) ? sanitize_key( $_GET['sort'] ) : 'date';
$dir    = isset( $_GET['dir'] ) && 'asc' === $_GET['dir'] ? 'asc' : 'desc';
$result = isset( $_GET['result'] ) ? sanitize_key( $_GET['result'] ) : '';
$unread = ! empty( $_GET['unread'] );
// phpcs:enable
$tabs = array(
	'all'        => __( 'All results', 'yalla-exams' ),
	'exams'      => __( 'By exam', 'yalla-exams' ),
	'pending'    => __( 'In review', 'yalla-exams' ),
	'unfinished' => __( 'Not finished', 'yalla-exams' ),
	'progress'   => __( 'In progress', 'yalla-exams' ),
);
// Older links: the overview, questions and leaderboard tabs moved to Statistics.
if ( in_array( $tab, array( 'overview', 'questions', 'leaderboard' ), true ) ) {
	$tab = 'all';
}
if ( 'reports' === $tab ) {
	UI::template( 'admin/results/reports' );
	return;
}
$tab       = isset( $tabs[ $tab ] ) ? $tab : 'all';
$result    = in_array( $result, array( 'passed', 'failed' ), true ) && 'all' === $tab ? $result : '';
$sort      = in_array( $sort, array( 'date', 'score', 'points', 'duration', 'exam' ), true ) ? $sort : 'date';
$keep      = Filters::args( $f );
$base      = $f;
$counts    = array(
	'all'        => Results::count( $base ),
	'pending'    => Results::count( $base + array( 'group' => 'pending' ) ),
	'unfinished' => Results::count( $base + array( 'group' => 'unfinished' ) ),
	'progress'   => Results::count( $base + array( 'group' => 'progress' ) ),
);
$url       = function ( array $more = array() ) use ( $keep, $tab, $result, $unread, $sort, $dir ) {
	$a = array_merge(
		$keep,
		array(
			'tab'    => 'all' !== $tab ? $tab : null,
			'result' => $result ? $result : null,
			'unread' => $unread ? 1 : null,
			'sort'   => 'date' !== $sort ? $sort : null,
			'dir'    => 'desc' !== $dir ? $dir : null,
		),
		$more
	);
	return Admin::url(
		'results',
		array_filter(
			$a,
			function ( $v ) {
				return null !== $v && '' !== $v;
			}
		)
	);
};
$group     = 'all' === $tab ? $result : ( 'exams' === $tab ? '' : $tab );
$export    = function ( $format ) use ( $f, $group, $unread ) {
	return wp_nonce_url(
		add_query_arg(
			array_filter(
				array(
					'action' => 'yalla_exam_export',
					'format' => $format,
					'exam'   => $f['exam'],
					'course' => $f['course'],
					'cat'    => $f['cat'],
					'user'   => $f['user'],
					'from'   => $f['from'],
					'to'     => $f['to'],
					's'      => $f['s'],
					'group'  => $group,
					'read'   => $unread ? '0' : '',
				),
				function ( $v ) {
					return '' !== (string) $v && 0 !== $v;
				}
			),
			admin_url( 'admin-post.php' )
		),
		'yalla_exam_export'
	);
};
$exam      = $f['exam'] ? get_post( $f['exam'] ) : null;
$labels    = Results::status_labels();
$reports   = array_sum( Question_Reports::open_counts( $f['exams'] ) );
$manage    = current_user_can( 'manage_yalla_exams' );
$write     = yalla_exams()->gate()->can_write();
$view_keep = array_intersect_key( $keep, array_flip( array( 'exam', 'course', 'cat', 'from', 'to', 'range' ) ) );

/** Status tag for an attempt row: array( class, text ). */
$status_tag = function ( $a ) use ( $labels ) {
	if ( 'graded' === $a['status'] ) {
		return (int) $a['passed'] ? array( 'ok', __( 'Passed', 'yalla-exams' ) ) : array( 'b', __( 'Failed', 'yalla-exams' ) );
	}
	if ( 'pending' === $a['status'] ) {
		/* translators: %d: answers waiting for grading */
		return array( 'w', sprintf( _n( 'In review · %d answer', 'In review · %d answers', max( 1, (int) $a['pending'] ), 'yalla-exams' ), max( 1, (int) $a['pending'] ) ) );
	}
	return array( '', $labels[ $a['status'] ] ?? $a['status'] );
};
?>
<div class="yr-hd">
<div>
	<?php if ( $exam ) : ?>
	<a class="yr-crumb" href="<?php echo esc_url( Admin::url( 'exams' ) ); ?>"><?php UI::e_icon( 'arrow-left', 15, 'ye-flip-ic' ); ?><?php esc_html_e( 'Exams', 'yalla-exams' ); ?></a>
	<?php else : ?>
	<div class="sub"><?php esc_html_e( 'Reports', 'yalla-exams' ); ?></div>
	<?php endif; ?>
	<h1 class="yl-h1"><?php echo $exam ? esc_html( $exam->post_title ) : esc_html__( 'Exam results', 'yalla-exams' ); ?></h1>
</div>
<div class="yr-acts">
	<?php if ( $exam && Access::can_manage( $exam->ID ) ) : ?>
	<a class="yl-btn" href="<?php echo esc_url( Admin::url( 'exam', array( 'id' => $exam->ID ) ) ); ?>"><?php UI::e_icon( 'pencil', 15 ); ?><?php esc_html_e( 'Edit exam', 'yalla-exams' ); ?></a>
	<?php endif; ?>
	<a class="yl-btn" href="<?php echo esc_url( Admin::url( 'exams-stats', $view_keep ) ); ?>"><?php UI::e_icon( 'chart-line', 15 ); ?><?php esc_html_e( 'Statistics', 'yalla-exams' ); ?></a>
	<span class="yr-menu">
		<button class="yl-btn pri" type="button" aria-haspopup="true" aria-expanded="false"><?php UI::e_icon( 'download', 15 ); ?><span><?php esc_html_e( 'Export', 'yalla-exams' ); ?></span><?php UI::e_icon( 'chevron-down', 14 ); ?></button>
		<span class="yr-pop" role="menu">
			<span class="h"><?php esc_html_e( 'These results', 'yalla-exams' ); ?></span>
			<a role="menuitem" href="<?php echo esc_url( $export( 'xlsx' ) ); ?>"><?php UI::e_icon( 'file-text', 16 ); ?><?php esc_html_e( 'Excel (.xlsx)', 'yalla-exams' ); ?></a>
			<a role="menuitem" href="<?php echo esc_url( $export( 'csv' ) ); ?>"><?php UI::e_icon( 'file', 16 ); ?><?php esc_html_e( 'CSV', 'yalla-exams' ); ?></a>
			<a role="menuitem" href="<?php echo esc_url( $export( 'json' ) ); ?>"><?php UI::e_icon( 'file', 16 ); ?><?php esc_html_e( 'JSON', 'yalla-exams' ); ?></a>
		</span>
	</span>
</div>
</div>
<?php
Screens::bar( 'results', $view_keep, array( 'exams-reports' => $reports ) );
Filters::form(
	'results',
	$f,
	array(
		'hidden' => array_filter(
			array(
				'tab'    => 'all' !== $tab ? $tab : null,
				'result' => $result ? $result : null,
			)
		),
		'saved'  => 'results',
	)
);
?>
<div class="yl-tabsbar">
<nav class="yl-ptabs" aria-label="<?php esc_attr_e( 'Results', 'yalla-exams' ); ?>">
	<?php foreach ( $tabs as $k => $label ) : ?>
	<a class="<?php echo $k === $tab ? 'on' : ''; ?>" href="<?php echo esc_url( Admin::url( 'results', $keep + ( 'all' !== $k ? array( 'tab' => $k ) : array() ) ) ); ?>"<?php echo $k === $tab ? ' aria-current="page"' : ''; ?>><?php echo esc_html( $label ); ?><?php echo isset( $counts[ $k ] ) ? '<span>' . esc_html( number_format_i18n( $counts[ $k ] ) ) . '</span>' : ''; ?></a>
	<?php endforeach; ?>
</nav>
</div>
<?php
/* ------------------------------------------------------------ by exam */
if ( 'exams' === $tab ) :
	$order = isset( $_GET['order'] ) ? sanitize_key( $_GET['order'] ) : 'attempts'; // phpcs:ignore WordPress.Security.NonceVerification
	$list  = Stats::per_exam( $f, $order );
	if ( ! $list ) :
		?>
<div class="yl-tile yl-card yl-empty yl-empty-lg"><span class="yl-empty-ic"><?php UI::e_icon( 'bar-chart', 26 ); ?></span><b><?php esc_html_e( 'No results for these filters', 'yalla-exams' ); ?></b><?php esc_html_e( 'When students finish an exam, it shows up here with its numbers.', 'yalla-exams' ); ?></div>
		<?php
		return;
	endif;
	?>
<div class="yl-tile yr-list">
<div class="yr-tool"><span class="count"><?php echo esc_html( sprintf( /* translators: %s: number */ _n( '%s exam', '%s exams', count( $list ), 'yalla-exams' ), number_format_i18n( count( $list ) ) ) ); ?></span><span class="yl-grow"></span>
	<label class="yl-mut" style="font-size:13.5px;display:inline-flex;gap:8px;align-items:center"><?php esc_html_e( 'Sort by', 'yalla-exams' ); ?>
	<select class="yl-field" style="width:auto;height:36px" data-yr-go>
		<?php
		foreach ( array(
			'attempts'  => __( 'Most results', 'yalla-exams' ),
			'last'      => __( 'Latest result', 'yalla-exams' ),
			'average'   => __( 'Highest average', 'yalla-exams' ),
			'pass_rate' => __( 'Highest pass rate', 'yalla-exams' ),
			'title'     => __( 'Title', 'yalla-exams' ),
		) as $k => $label ) :
			?>
		<option value="
			<?php
			echo esc_url(
				Admin::url(
					'results',
					$keep + array(
						'tab'   => 'exams',
						'order' => $k,
					)
				)
			);
			?>
						" <?php selected( $order, $k ); ?>><?php echo esc_html( $label ); ?></option>
		<?php endforeach; ?>
	</select></label>
</div>
<div class="yl-tbl-wrap"><table class="yl-tbl">
<thead><tr><th><?php esc_html_e( 'Exam', 'yalla-exams' ); ?></th><th class="num"><?php esc_html_e( 'Finished', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Average', 'yalla-exams' ); ?></th><th class="num"><?php esc_html_e( 'Pass rate', 'yalla-exams' ); ?></th><th class="num"><?php esc_html_e( 'Avg. time', 'yalla-exams' ); ?></th><th class="num"><?php esc_html_e( 'In review', 'yalla-exams' ); ?></th><th class="num"><?php esc_html_e( 'Not finished', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Latest', 'yalla-exams' ); ?></th><th></th></tr></thead>
<tbody>
	<?php
	foreach ( $list as $e ) :
		$av = $e['average'];
		?>
<tr>
<td><span class="yr-exam-cell"><a href="<?php echo esc_url( Admin::url( 'results', array( 'exam' => $e['id'] ) ) ); ?>"><?php echo esc_html( '' !== $e['title'] ? $e['title'] : __( '(no title)', 'yalla-exams' ) ); ?></a><span><?php echo esc_html( sprintf( /* translators: %s: number */ _n( '%s student', '%s students', $e['users'], 'yalla-exams' ), number_format_i18n( $e['users'] ) ) ); ?><?php echo $e['unread'] ? ' · ' . esc_html( sprintf( /* translators: %s: number */ __( '%s new', 'yalla-exams' ), number_format_i18n( $e['unread'] ) ) ) : ''; ?></span></span></td>
<td class="num"><?php echo esc_html( number_format_i18n( $e['finished'] ) ); ?></td>
<td class="yr-num">
		<?php
		if ( null !== $av ) :
			?>
	<span class="yr-bar" aria-hidden="true"><i class="<?php echo $av < 50 ? 'b' : ( $av < 70 ? 'w' : '' ); ?>" style="width:<?php echo esc_attr( min( 100, max( 0, $av ) ) ); ?>%"></i></span><?php echo esc_html( number_format_i18n( $av, 1 ) . '%' ); ?>
			<?php
else :
	?>
	—<?php endif; ?></td>
<td class="num"><?php echo null !== $e['pass_rate'] ? esc_html( $e['pass_rate'] . '%' ) : '—'; ?></td>
<td class="num"><?php echo null !== $e['time'] ? esc_html( Results::duration( $e['time'] ) ) : '—'; ?></td>
<td class="num">
		<?php
		echo $e['pending'] ? '<a class="yl-tag w" href="' . esc_url(
			Admin::url(
				'results',
				array(
					'exam' => $e['id'],
					'tab'  => 'pending',
				)
			)
		) . '">' . esc_html( number_format_i18n( $e['pending'] ) ) . '</a>' : '0';
		?>
				</td>
<td class="num"><?php echo esc_html( number_format_i18n( $e['unfinished'] + $e['open'] ) ); ?></td>
<td class="yl-mut"><?php echo esc_html( Results::when( $e['last'] ) ); ?></td>
<td class="yl-actions"><a class="yl-btn" href="<?php echo esc_url( Admin::url( 'exams-stats', array( 'exam' => $e['id'] ) ) ); ?>" aria-label="<?php echo esc_attr( sprintf( /* translators: %s: exam */ __( 'Statistics of %s', 'yalla-exams' ), $e['title'] ) ); ?>"><?php UI::e_icon( 'chart-line', 15 ); ?></a><a class="yl-btn" href="<?php echo esc_url( Admin::url( 'results', array( 'exam' => $e['id'] ) ) ); ?>"><?php esc_html_e( 'Results', 'yalla-exams' ); ?></a></td>
</tr>
	<?php endforeach; ?>
</tbody></table></div>
</div>
	<?php
	return;
endif;

/* ------------------------------------------------------------ attempts */
$per  = Admin::per_page();
$args = $base + array(
	'group'  => $group,
	'limit'  => $per,
	'offset' => ( $paged - 1 ) * $per,
	'sort'   => $sort,
	'dir'    => $dir,
);
if ( $unread ) {
	$args['read'] = '0';
}
$res      = Results::find( $args );
$rows     = $res['rows'];
$finlist  = in_array( $tab, array( 'all', 'pending' ), true );
$sort_url = function ( $k, $d ) use ( $url ) {
	return $url(
		array(
			'sort' => 'date' === $k && 'desc' === $d ? null : $k,
			'dir'  => 'desc' === $d ? null : $d,
			'p'    => null,
		)
	);
};
if ( 'all' === $tab ) :
	?>
<div class="yr-chips" style="margin:0 0 12px">
	<?php
	foreach ( array(
		''       => __( 'Everyone', 'yalla-exams' ),
		'passed' => __( 'Passed', 'yalla-exams' ),
		'failed' => __( 'Failed', 'yalla-exams' ),
	) as $k => $label ) :
		?>
	<a class="yl-btn <?php echo $k === $result ? '' : 'ghost'; ?>" style="height:32px" href="
		<?php
		echo esc_url(
			$url(
				array(
					'result' => $k ? $k : null,
					'p'      => null,
				)
			)
		);
		?>
						"<?php echo $k === $result ? ' aria-current="true"' : ''; ?>><?php echo esc_html( $label ); ?></a>
	<?php endforeach; ?>
	<a class="yl-btn <?php echo $unread ? '' : 'ghost'; ?>" style="height:32px" href="
	<?php
	echo esc_url(
		$url(
			array(
				'unread' => $unread ? null : 1,
				'p'      => null,
			)
		)
	);
	?>
						"<?php echo $unread ? ' aria-current="true"' : ''; ?>><span class="yr-dot" aria-hidden="true"></span><?php esc_html_e( 'New only', 'yalla-exams' ); ?></a>
</div>
	<?php
endif;
if ( ! $rows ) :
	$empty = array(
		'all'        => array( 'bar-chart', __( 'No results yet', 'yalla-exams' ), __( 'Finished exams show up here. Try another exam or period if you expected some.', 'yalla-exams' ) ),
		'pending'    => array( 'circle-check', __( 'Nothing to grade', 'yalla-exams' ), __( 'Essays, long answers and uploaded files waiting for a grade show up here.', 'yalla-exams' ) ),
		'unfinished' => array( 'history', __( 'No unfinished attempts', 'yalla-exams' ), __( 'Attempts that were left or ran out of time without being submitted show up here.', 'yalla-exams' ) ),
		'progress'   => array( 'timer', __( 'Nobody is taking an exam right now', 'yalla-exams' ), __( 'Attempts that are open right now show up here.', 'yalla-exams' ) ),
	);
	$e     = $empty[ $tab ];
	?>
<div class="yl-tile yl-card yl-empty yl-empty-lg"><span class="yl-empty-ic"><?php UI::e_icon( $e[0], 26 ); ?></span><b><?php echo esc_html( $e[1] ); ?></b><?php echo esc_html( $e[2] ); ?></div>
	<?php
	return;
endif;
?>
<form class="yl-tile yr-list" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" data-yr-bulk data-yr-cols="results">
<input type="hidden" name="action" value="yalla_exams_results_bulk">
<input type="hidden" name="back" value="<?php echo esc_url( $url( array( 'p' => $paged > 1 ? $paged : null ) ) ); ?>">
<?php wp_nonce_field( 'yalla_exams_results_bulk' ); ?>
<div class="yr-tool">
	<span class="count"><?php echo esc_html( sprintf( /* translators: %s: number */ _n( '%s result', '%s results', $res['total'], 'yalla-exams' ), number_format_i18n( $res['total'] ) ) ); ?></span>
	<span class="yl-grow"></span>
	<span class="yr-menu">
		<button class="yl-btn ghost" type="button" aria-haspopup="true" aria-expanded="false"><?php UI::e_icon( 'sliders-horizontal', 15 ); ?><span><?php esc_html_e( 'Columns', 'yalla-exams' ); ?></span></button>
		<span class="yr-pop" role="menu">
			<?php
			foreach ( array(
				'exam'     => __( 'Exam', 'yalla-exams' ),
				'started'  => __( 'Started', 'yalla-exams' ),
				'duration' => __( 'Duration', 'yalla-exams' ),
				'score'    => __( 'Score', 'yalla-exams' ),
				'points'   => __( 'Points', 'yalla-exams' ),
				'leaves'   => __( 'Window leaves', 'yalla-exams' ),
			) as $k => $label ) :
				?>
			<label><input type="checkbox" data-yr-col="<?php echo esc_attr( $k ); ?>" checked> <?php echo esc_html( $label ); ?></label>
			<?php endforeach; ?>
		</span>
	</span>
</div>
<div class="yl-tbl-wrap"><table class="yl-tbl">
<thead><tr>
<th class="yr-ck"><input type="checkbox" data-yr-all aria-label="<?php esc_attr_e( 'Pick all on this page', 'yalla-exams' ); ?>"></th>
<th><?php esc_html_e( 'Student', 'yalla-exams' ); ?></th>
<?php
if ( ! $f['exam'] ) {
	Filters::sort_th( __( 'Exam', 'yalla-exams' ), 'exam', $sort, $dir, $sort_url, 'c-exam' );
}
Filters::sort_th( __( 'Started', 'yalla-exams' ), 'date', $sort, $dir, $sort_url, 'c-started' );
Filters::sort_th( __( 'Duration', 'yalla-exams' ), 'duration', $sort, $dir, $sort_url, 'c-duration num' );
if ( $finlist ) {
	Filters::sort_th( __( 'Score', 'yalla-exams' ), 'score', $sort, $dir, $sort_url, 'c-score' );
	Filters::sort_th( __( 'Points', 'yalla-exams' ), 'points', $sort, $dir, $sort_url, 'c-points num' );
}
?>
<th class="c-leaves num"><?php esc_html_e( 'Leaves', 'yalla-exams' ); ?></th>
<th><?php esc_html_e( 'Status', 'yalla-exams' ); ?></th><th><span class="screen-reader-text"><?php esc_html_e( 'Actions', 'yalla-exams' ); ?></span></th>
</tr></thead>
<tbody>
<?php
foreach ( $rows as $a ) :
	$p     = Results::person( $a );
	$tag   = $status_tag( $a );
	$fin   = in_array( $a['status'], array( 'graded', 'pending' ), true );
	$isnew = $fin && empty( $a['is_read'] );
	$pct   = (float) $a['percent'];
	?>
<tr class="<?php echo $isnew ? 'unread' : ''; ?>" data-id="<?php echo (int) $a['id']; ?>">
<td class="yr-ck"><input type="checkbox" name="ids[]" value="<?php echo (int) $a['id']; ?>" aria-label="<?php echo esc_attr( sprintf( /* translators: %s: name */ __( 'Pick the result of %s', 'yalla-exams' ), $p['name'] ) ); ?>"></td>
<td><span class="yr-person"><span class="yl-av"><?php echo esc_html( Results::initials( $p['name'] ) ); ?></span><span class="t"><b><?php echo $isnew ? '<span class="yr-dot" title="' . esc_attr__( 'New', 'yalla-exams' ) . '"></span>' : ''; ?><?php echo esc_html( $p['name'] ); ?></b><span><?php echo esc_html( trim( ( $p['guest'] ? __( 'Guest', 'yalla-exams' ) . ' · ' : '' ) . $p['email'], ' ·' ) ); ?></span></span></span></td>
	<?php if ( ! $f['exam'] ) : ?>
<td class="c-exam"><span class="yr-exam-cell"><a href="
		<?php
		echo esc_url(
			$url(
				array(
					'exam' => $a['exam_id'],
					'p'    => null,
				)
			)
		);
		?>
														"><?php echo esc_html( get_the_title( $a['exam_id'] ) ); ?></a><span><?php echo esc_html( sprintf( /* translators: %d: attempt number */ __( 'Attempt %d', 'yalla-exams' ), $a['attempt'] ) ); ?></span></span></td>
	<?php endif; ?>
<td class="c-started yl-mut yr-num"><?php echo esc_html( Results::when( $a['started_at'] ) ); ?></td>
<td class="c-duration num"><?php echo $fin || $a['time_spent'] ? esc_html( Results::duration( $a['time_spent'] ) ) : '—'; ?></td>
	<?php if ( $finlist ) : ?>
<td class="c-score yr-num">
		<?php
		if ( 'graded' === $a['status'] ) :
			?>
	<span class="yr-bar" aria-hidden="true"><i class="<?php echo (int) $a['passed'] ? '' : 'b'; ?>" style="width:<?php echo esc_attr( min( 100, max( 0, $pct ) ) ); ?>%"></i></span><b><?php echo esc_html( ( $pct + 0 ) . '%' ); ?></b>
			<?php
else :
	?>
	—<?php endif; ?></td>
<td class="c-points num"><?php echo $fin ? esc_html( ( 'graded' === $a['status'] ? ( (float) $a['score'] + 0 ) : '—' ) . ' / ' . ( (float) $a['max_score'] + 0 ) ) : '—'; ?></td>
	<?php endif; ?>
<td class="c-leaves num">
	<?php if ( 'violations' === $a['note'] ) : ?>
	<span class="yl-tag b" title="<?php esc_attr_e( 'Submitted automatically after too many leaves', 'yalla-exams' ); ?>"><?php echo (int) $a['violations']; ?></span>
	<?php else : ?>
	<span class="yl-tag <?php echo $a['violations'] ? 'w' : ''; ?>"><?php echo (int) $a['violations']; ?></span>
	<?php endif; ?>
</td>
<td><span class="yl-tag <?php echo esc_attr( $tag[0] ); ?>"><?php echo esc_html( $tag[1] ); ?></span><?php echo 'timeout' === $a['note'] ? '<div class="yl-mut" style="font-size:12px;margin-top:4px">' . esc_html__( 'Time ran out', 'yalla-exams' ) . '</div>' : ''; ?></td>
<td class="yl-actions"><a class="yl-btn <?php echo 'pending' === $a['status'] ? 'pri' : ''; ?>" href="<?php echo esc_url( Admin::url( 'results', array( 'attempt' => $a['id'] ) ) ); ?>"><?php echo 'pending' === $a['status'] ? esc_html__( 'Grade', 'yalla-exams' ) : esc_html__( 'Open', 'yalla-exams' ); ?></a></td>
</tr>
<?php endforeach; ?>
</tbody></table></div>
<?php
Filters::pager(
	$res['total'],
	$per,
	$paged,
	function ( $n ) use ( $url ) {
		return $url( array( 'p' => $n > 1 ? $n : null ) );
	}
);
?>
<div class="yr-bulk" role="region" aria-label="<?php esc_attr_e( 'Bulk actions', 'yalla-exams' ); ?>">
	<b data-yr-picked></b>
	<?php if ( $write ) : ?>
	<button class="yl-btn" type="submit" name="do" value="read"><?php UI::e_icon( 'eye', 15 ); ?><?php esc_html_e( 'Mark read', 'yalla-exams' ); ?></button>
	<button class="yl-btn" type="submit" name="do" value="unread"><?php UI::e_icon( 'eye-off', 15 ); ?><?php esc_html_e( 'Mark unread', 'yalla-exams' ); ?></button>
	<?php endif; ?>
	<button class="yl-btn" type="submit" name="do" value="xlsx"><?php UI::e_icon( 'download', 15 ); ?><?php esc_html_e( 'Excel', 'yalla-exams' ); ?></button>
	<button class="yl-btn" type="submit" name="do" value="csv"><?php esc_html_e( 'CSV', 'yalla-exams' ); ?></button>
	<button class="yl-btn" type="submit" name="do" value="json"><?php esc_html_e( 'JSON', 'yalla-exams' ); ?></button>
	<?php if ( $manage && $write ) : ?>
	<button class="yl-btn danger" type="submit" name="do" value="delete" data-yr-confirm="<?php esc_attr_e( 'Delete the picked results? Their answers are removed for good and the attempts no longer count.', 'yalla-exams' ); ?>"><?php UI::e_icon( 'trash-2', 15 ); ?><?php esc_html_e( 'Delete', 'yalla-exams' ); ?></button>
	<?php endif; ?>
</div>
</form>
