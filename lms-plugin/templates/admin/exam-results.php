<?php
/**
 * Exam results: overview, all attempts, review queue, unfinished attempts,
 * question statistics and the leaderboard. One attempt opens in
 * exam-results-attempt.php.
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Admin\Yalla_Admin;
use YallaLMS\Exams\Exam;
use YallaLMS\Exams\Exam_Admin;
use YallaLMS\Courses\Post_Types;

defined( 'ABSPATH' ) || exit;

// phpcs:disable WordPress.Security.NonceVerification -- read-only filters.
if ( isset( $_GET['attempt'] ) ) {
	UI::template( 'admin/exam-results-attempt' );
	return;
}
$f     = array(
	'exam'   => isset( $_GET['exam'] ) ? absint( $_GET['exam'] ) : 0,
	'course' => isset( $_GET['course'] ) ? absint( $_GET['course'] ) : 0,
	'from'   => isset( $_GET['from'] ) ? sanitize_text_field( wp_unslash( $_GET['from'] ) ) : '',
	'to'     => isset( $_GET['to'] ) ? sanitize_text_field( wp_unslash( $_GET['to'] ) ) : '',
	's'      => isset( $_GET['s'] ) ? sanitize_text_field( wp_unslash( $_GET['s'] ) ) : '',
	'result' => isset( $_GET['result'] ) ? sanitize_key( $_GET['result'] ) : '',
);
$tab   = isset( $_GET['tab'] ) ? sanitize_key( $_GET['tab'] ) : '';
$paged = isset( $_GET['p'] ) ? max( 1, absint( $_GET['p'] ) ) : 1;
// phpcs:enable
foreach ( array( 'from', 'to' ) as $k ) {
	$f[ $k ] = preg_match( '/^\d{4}-\d{2}-\d{2}$/', $f[ $k ] ) ? $f[ $k ] : '';
}
$f['result'] = in_array( $f['result'], array( 'passed', 'failed' ), true ) ? $f['result'] : '';

$scope = Exam_Admin::result_scope( get_current_user_id() );
if ( $f['exam'] && null !== $scope && ! in_array( $f['exam'], $scope, true ) ) {
	$f['exam'] = 0;
}
$exam = $f['exam'] ? get_post( $f['exam'] ) : null;
if ( $exam && Exam::TYPE !== $exam->post_type ) {
	$exam      = null;
	$f['exam'] = 0;
}
$tabs = array(
	'overview'    => __( 'Overview', 'yalla-lms' ),
	'all'         => __( 'All results', 'yalla-lms' ),
	'pending'     => __( 'In review', 'yalla-lms' ),
	'unfinished'  => __( 'Not finished', 'yalla-lms' ),
	'questions'   => __( 'Questions', 'yalla-lms' ),
	'leaderboard' => __( 'Leaderboard', 'yalla-lms' ),
	'reports'     => __( 'Reports', 'yalla-lms' ),
);
$tab  = isset( $tabs[ $tab ] ) ? $tab : 'overview';

$base   = array(
	'exams'  => $scope,
	'exam'   => $f['exam'],
	'course' => $f['course'],
	'from'   => $f['from'],
	'to'     => $f['to'],
	's'      => $f['s'],
);
$counts = array(
	'all'        => Exam_Admin::count( $base ),
	'pending'    => Exam_Admin::count( $base + array( 'group' => 'pending' ) ),
	'unfinished' => Exam_Admin::count( $base + array( 'group' => 'unfinished' ) ),
	'reports'    => array_sum( $f['exam'] ? array_intersect_key( \YallaLMS\Exams\Question_Reports::open_counts( $scope ), array( $f['exam'] => 1 ) ) : \YallaLMS\Exams\Question_Reports::open_counts( $scope ) ),
);
$url    = function ( array $args = array() ) use ( $f, $tab ) {
	$a = array_merge(
		array(
			'exam'   => $f['exam'] ? $f['exam'] : null,
			'course' => $f['course'] ? $f['course'] : null,
			'from'   => $f['from'] ? $f['from'] : null,
			'to'     => $f['to'] ? $f['to'] : null,
			's'      => '' !== $f['s'] ? $f['s'] : null,
			'tab'    => $tab,
		),
		$args
	);
	return Yalla_Admin::url(
		'results',
		array_filter(
			$a,
			function ( $v ) {
				return null !== $v && '' !== $v;
			}
		)
	);
};
$export = wp_nonce_url(
	add_query_arg(
		array_filter(
			array(
				'action' => 'yalla_exam_export',
				'exam'   => $f['exam'] ? $f['exam'] : '',
				'course' => $f['course'] ? $f['course'] : '',
				'from'   => $f['from'],
				'to'     => $f['to'],
				's'      => $f['s'],
				'group'  => in_array( $tab, array( 'pending', 'unfinished' ), true ) ? $tab : ( 'all' === $tab && $f['result'] ? $f['result'] : '' ),
			),
			function ( $v ) {
				return '' !== (string) $v;
			}
		),
		admin_url( 'admin-post.php' )
	),
	'yalla_exam_export'
);

$exams = get_posts(
	array(
		'post_type'      => Exam::TYPE,
		'post_status'    => array( 'publish', 'draft' ),
		'posts_per_page' => 100,
		'orderby'        => 'title',
		'order'          => 'ASC',
		'post__in'       => null === $scope ? array() : ( $scope ? $scope : array( 0 ) ),
	)
);
$cids  = array();
foreach ( $exams as $e ) {
	$c = Exam_Admin::course_of( $e->ID );
	if ( $c ) {
		$cids[ $c ] = true;
	}
}
$courses = $cids ? get_posts(
	array(
		'post_type'      => Post_Types::COURSE,
		'post_status'    => 'any',
		'post__in'       => array_keys( $cids ),
		'posts_per_page' => -1,
		'orderby'        => 'title',
		'order'          => 'ASC',
	)
) : array();
$labels  = Exam_Admin::status_labels();
$s       = $exam ? Exam::settings( $exam->ID ) : null;

/** Status tag for an attempt row. */
$status_tag = function ( $a ) use ( $labels ) {
	if ( 'graded' === $a['status'] ) {
		return (int) $a['passed'] ? array( 'ok', __( 'Passed', 'yalla-lms' ) ) : array( 'b', __( 'Failed', 'yalla-lms' ) );
	}
	if ( 'pending' === $a['status'] ) {
		/* translators: %d: answers waiting for grading */
		return array( 'w', sprintf( _n( 'In review · %d answer', 'In review · %d answers', $a['pending'], 'yalla-lms' ), $a['pending'] ) );
	}
	return array( '', $labels[ $a['status'] ] ?? $a['status'] );
};

$rows_table = function ( array $rows, $show_exam ) use ( $status_tag ) {
	if ( ! $rows ) {
		return;
	}
	?>
	<div class="yl-tbl-wrap"><table class="yl-tbl">
	<thead><tr><th><?php esc_html_e( 'Student', 'yalla-lms' ); ?></th>
	<?php
	if ( $show_exam ) :
		?>
		<th><?php esc_html_e( 'Exam', 'yalla-lms' ); ?></th><?php endif; ?><th><?php esc_html_e( 'Started', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Duration', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Score', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Points', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Window leaves', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Status', 'yalla-lms' ); ?></th><th></th></tr></thead>
	<tbody>
	<?php
	foreach ( $rows as $a ) :
		$p   = Exam_Admin::person( $a );
		$tag = $status_tag( $a );
		$fin = in_array( $a['status'], array( 'graded', 'pending' ), true );
		?>
	<tr>
	<td><span class="yr-person"><span class="yl-av"><?php echo esc_html( Exam_Admin::initials( $p['name'] ) ); ?></span><span class="t"><b><?php echo esc_html( $p['name'] ); ?></b><span><?php echo esc_html( ( $p['guest'] ? __( 'Guest', 'yalla-lms' ) . ' · ' : '' ) . $p['email'] ); ?></span></span></span></td>
		<?php
		if ( $show_exam ) :
			?>
	<td><b style="font-weight:600"><?php echo esc_html( get_the_title( $a['exam_id'] ) ); ?></b><div class="yl-mut" style="font-size:12.5px"><?php echo esc_html( sprintf( /* translators: %d: attempt number */ __( 'Attempt %d', 'yalla-lms' ), $a['attempt'] ) ); ?></div></td><?php endif; ?>
	<td class="yl-mut"><?php echo esc_html( Exam_Admin::when( $a['started_at'] ) ); ?></td>
	<td class="num"><?php echo $fin || $a['time_spent'] ? esc_html( Exam_Admin::duration( $a['time_spent'] ) ) : '—'; ?></td>
	<td class="num"><?php echo 'graded' === $a['status'] ? '<b>' . esc_html( ( (float) $a['percent'] + 0 ) . '%' ) . '</b>' : '—'; ?></td>
	<td class="num"><?php echo $fin ? esc_html( ( 'graded' === $a['status'] ? ( (float) $a['score'] + 0 ) : '—' ) . ' / ' . ( (float) $a['max_score'] + 0 ) ) : '—'; ?></td>
	<td>
		<?php
		if ( 'violations' === $a['note'] ) :
			?>
			<span class="yl-tag b"><?php echo esc_html( sprintf( /* translators: %d: count */ __( '%d · auto-submitted', 'yalla-lms' ), $a['violations'] ) ); ?></span>
			<?php
		else :
			?>
			<span class="yl-tag <?php echo $a['violations'] ? 'w' : ''; ?>"><?php echo (int) $a['violations']; ?></span><?php endif; ?></td>
	<td><span class="yl-tag <?php echo esc_attr( $tag[0] ); ?>"><?php echo esc_html( $tag[1] ); ?></span><?php echo 'timeout' === $a['note'] ? '<div class="yl-mut" style="font-size:12px;margin-top:4px">' . esc_html__( 'Time ran out', 'yalla-lms' ) . '</div>' : ''; ?></td>
	<td class="yl-actions"><a class="yl-btn <?php echo 'pending' === $a['status'] ? 'pri' : ''; ?>" href="<?php echo esc_url( Yalla_Admin::url( 'results', array( 'attempt' => $a['id'] ) ) ); ?>"><?php echo 'pending' === $a['status'] ? esc_html__( 'Grade now', 'yalla-lms' ) : esc_html__( 'Details', 'yalla-lms' ); ?></a></td>
	</tr>
	<?php endforeach; ?>
	</tbody></table></div>
	<?php
};
?>
<div class="yl-hd yr-hd">
<div>
	<?php if ( $exam ) : ?>
	<a class="yr-crumb" href="<?php echo esc_url( Yalla_Admin::url( 'exams' ) ); ?>"><?php UI::e_icon( 'arrow-left', 15 ); ?><?php esc_html_e( 'Exams', 'yalla-lms' ); ?></a>
	<?php else : ?>
	<div class="yl-mut" style="font-size:14px"><?php esc_html_e( 'Results', 'yalla-lms' ); ?></div>
	<?php endif; ?>
	<h1 class="yl-h1"><?php echo $exam ? esc_html( $exam->post_title ) : esc_html__( 'Exam results', 'yalla-lms' ); ?></h1>
</div>
<div style="display:flex;gap:8px;flex-wrap:wrap">
	<?php if ( $exam && Exam_Admin::can_manage( $exam->ID ) ) : ?>
	<a class="yl-btn" href="<?php echo esc_url( Yalla_Admin::url( 'exam', array( 'id' => $exam->ID ) ) ); ?>"><?php UI::e_icon( 'pencil', 15 ); ?><?php esc_html_e( 'Edit exam', 'yalla-lms' ); ?></a>
	<?php endif; ?>
	<a class="yl-btn" href="<?php echo esc_url( add_query_arg( 'format', 'xlsx', $export ) ); ?>"><?php UI::e_icon( 'download', 15 ); ?><?php esc_html_e( 'Excel', 'yalla-lms' ); ?></a>
	<a class="yl-btn" href="<?php echo esc_url( $export ); ?>"><?php UI::e_icon( 'download', 15 ); ?><?php esc_html_e( 'CSV', 'yalla-lms' ); ?></a>
</div>
</div>
<?php
if ( $exam ) :
	$yalla_rt = \YallaLMS\Exams\Exam_Extras::rating_summary( $exam->ID );
	if ( $yalla_rt['count'] ) :
		?>
<div class="yl-alert" style="margin:0 0 14px" data-yl-rating><?php UI::e_icon( 'star-fill', 17 ); ?><span><?php echo esc_html( sprintf( /* translators: 1: average 2: count */ _n( 'Average rating %1$s out of 5, from %2$d student.', 'Average rating %1$s out of 5, from %2$d students.', $yalla_rt['count'], 'yalla-lms' ), number_format( $yalla_rt['average'], 1 ), $yalla_rt['count'] ) ); ?></span></div>
		<?php
	endif;
endif;
?>

<form class="yr-filters" method="get" action="<?php echo esc_url( admin_url( 'admin.php' ) ); ?>" style="margin-bottom:14px">
	<input type="hidden" name="page" value="yalla"><input type="hidden" name="view" value="results"><input type="hidden" name="tab" value="<?php echo esc_attr( $tab ); ?>">
	<select class="yl-field" name="exam" aria-label="<?php esc_attr_e( 'Exam', 'yalla-lms' ); ?>" onchange="this.form.submit()">
		<option value=""><?php esc_html_e( 'All exams', 'yalla-lms' ); ?></option>
		<?php foreach ( $exams as $e ) : ?>
		<option value="<?php echo (int) $e->ID; ?>" <?php selected( $f['exam'], $e->ID ); ?>><?php echo esc_html( $e->post_title ); ?></option>
		<?php endforeach; ?>
	</select>
	<?php if ( $courses ) : ?>
	<select class="yl-field" name="course" aria-label="<?php esc_attr_e( 'Course', 'yalla-lms' ); ?>" onchange="this.form.submit()">
		<option value=""><?php esc_html_e( 'All courses', 'yalla-lms' ); ?></option>
		<?php foreach ( $courses as $c ) : ?>
		<option value="<?php echo (int) $c->ID; ?>" <?php selected( $f['course'], $c->ID ); ?>><?php echo esc_html( $c->post_title ); ?></option>
		<?php endforeach; ?>
	</select>
	<?php endif; ?>
	<input class="yl-field" type="date" name="from" value="<?php echo esc_attr( $f['from'] ); ?>" aria-label="<?php esc_attr_e( 'From', 'yalla-lms' ); ?>" title="<?php esc_attr_e( 'From', 'yalla-lms' ); ?>">
	<input class="yl-field" type="date" name="to" value="<?php echo esc_attr( $f['to'] ); ?>" aria-label="<?php esc_attr_e( 'To', 'yalla-lms' ); ?>" title="<?php esc_attr_e( 'To', 'yalla-lms' ); ?>">
	<input class="yl-field" type="search" name="s" value="<?php echo esc_attr( $f['s'] ); ?>" placeholder="<?php esc_attr_e( 'Search name, email, attempt…', 'yalla-lms' ); ?>" aria-label="<?php esc_attr_e( 'Search attempts', 'yalla-lms' ); ?>">
	<button class="yl-btn" type="submit"><?php UI::e_icon( 'filter', 15 ); ?><?php esc_html_e( 'Filter', 'yalla-lms' ); ?></button>
	<?php if ( $f['course'] || $f['from'] || $f['to'] || '' !== $f['s'] ) : ?>
	<a class="yl-btn ghost" href="
		<?php
		echo esc_url(
			Yalla_Admin::url(
				'results',
				array_filter(
					array(
						'exam' => $f['exam'] ? $f['exam'] : null,
						'tab'  => $tab,
					)
				)
			)
		);
		?>
									"><?php esc_html_e( 'Clear', 'yalla-lms' ); ?></a>
	<?php endif; ?>
</form>

<div class="yl-tabsbar">
<nav class="yl-ptabs" aria-label="<?php esc_attr_e( 'Results', 'yalla-lms' ); ?>">
	<?php foreach ( $tabs as $k => $label ) : ?>
	<a class="<?php echo $k === $tab ? 'on' : ''; ?>" href="
		<?php
		echo esc_url(
			$url(
				array(
					'tab' => $k,
					'p'   => null,
				)
			)
		);
		?>
				"<?php echo $k === $tab ? ' aria-current="page"' : ''; ?>><?php echo esc_html( $label ); ?>
		<?php
		if ( isset( $counts[ $k ] ) ) :
			?>
		<span><?php echo esc_html( number_format_i18n( $counts[ $k ] ) ); ?></span><?php endif; ?></a>
	<?php endforeach; ?>
</nav>
</div>

<?php
if ( 'reports' === $tab ) :
	UI::template(
		'admin/exam-question-reports',
		array(
			'exam_id' => $f['exam'],
			'scope'   => $scope,
		)
	);
elseif ( 'overview' === $tab ) :
	$all  = Exam_Admin::find( $base + array( 'limit' => 5000 ) )['rows'];
	$st   = Exam_Admin::stats( $all, $s ? $s['pass_mark'] : null );
	$hard = array_slice( Exam_Admin::question_stats( $all ), 0, 5 );
	$max  = 1;
	foreach ( $st['buckets'] as $b ) {
		$max = max( $max, $b[0] + $b[1] );
	}
	?>
<div class="yr-kpi">
	<div class="yl-tile"><span class="k"><?php esc_html_e( 'Attempts', 'yalla-lms' ); ?></span><b><?php echo esc_html( number_format_i18n( $st['attempts'] ) ); ?></b><small><?php echo esc_html( sprintf( /* translators: %d: count */ _n( '%d student', '%d students', $st['students'], 'yalla-lms' ), $st['students'] ) ); ?></small></div>
	<div class="yl-tile"><span class="k"><?php esc_html_e( 'Average score', 'yalla-lms' ); ?></span><b><?php echo null !== $st['average'] ? esc_html( $st['average'] . '%' ) : '—'; ?></b><small><?php echo null !== $st['median'] ? esc_html( sprintf( /* translators: %s: percent */ __( 'median %s%%', 'yalla-lms' ), $st['median'] ) ) : esc_html__( 'No graded attempts yet', 'yalla-lms' ); ?></small></div>
	<div class="yl-tile"><span class="k"><?php esc_html_e( 'Pass rate', 'yalla-lms' ); ?></span><b><?php echo null !== $st['pass_rate'] ? esc_html( $st['pass_rate'] . '%' ) : '—'; ?></b><small><?php echo $s ? esc_html( sprintf( /* translators: %d: percent */ __( 'pass mark %d%%', 'yalla-lms' ), $s['pass_mark'] ) ) : esc_html__( 'across these exams', 'yalla-lms' ); ?></small></div>
	<div class="yl-tile"><span class="k"><?php esc_html_e( 'Average time', 'yalla-lms' ); ?></span><b><?php echo null !== $st['time'] ? esc_html( Exam_Admin::duration( $st['time'] ) ) : '—'; ?></b><small><?php echo $s && $s['time_limit'] ? esc_html( sprintf( /* translators: %s: time limit */ __( 'of %s', 'yalla-lms' ), Exam_Admin::duration( $s['time_limit'] * 60 ) ) ) : ( $s ? esc_html__( 'no time limit', 'yalla-lms' ) : '' ); /* Several exams: no single limit to name. */ ?></small></div>
	<div class="yl-tile"><span class="k"><?php esc_html_e( 'Waiting for grading', 'yalla-lms' ); ?></span><b><?php echo esc_html( number_format_i18n( $st['pending'] ) ); ?></b><small>
	<?php
	if ( $st['pending'] ) :
		?>
		<a href="<?php echo esc_url( $url( array( 'tab' => 'pending' ) ) ); ?>" style="color:var(--warn)"><?php esc_html_e( 'Grade them now', 'yalla-lms' ); ?></a>
		<?php
	else :
		esc_html_e( 'All caught up', 'yalla-lms' );
	endif;
	?>
	</small></div>
</div>
<div class="yr-two">
	<div class="yl-tile yr-chart">
	<div class="yr-chart-hd"><b class="yl-h2"><?php esc_html_e( 'Score distribution', 'yalla-lms' ); ?></b><span class="yr-legend"><span><i></i><?php esc_html_e( 'Failed', 'yalla-lms' ); ?></span><span><i class="p"></i><?php esc_html_e( 'Passed', 'yalla-lms' ); ?></span></span></div>
	<div class="yr-bars" role="img" aria-label="<?php esc_attr_e( 'Number of graded attempts in each 10% score band', 'yalla-lms' ); ?>">
		<?php
		foreach ( $st['buckets'] as $i => $b ) :
			$tot = $b[0] + $b[1];
			$h   = $tot ? max( 2, round( $tot * 100 / $max ) ) : 0;
			?>
		<div><span style="bottom:calc(<?php echo (int) $h; ?>% + 6px)"><?php echo (int) $tot; ?></span>
			<?php
			if ( $b[1] ) :
				?>
			<i style="height:<?php echo esc_attr( round( $b[1] * 100 / $max, 2 ) ); ?>%"></i><?php endif; ?>
			<?php
			if ( $b[0] ) :
				?>
			<i class="p" style="height:<?php echo esc_attr( round( $b[0] * 100 / $max, 2 ) ); ?>%"></i><?php endif; ?></div>
		<?php endforeach; ?>
	</div>
	<div class="yr-lbls">
	<?php
	for ( $i = 0; $i < 10; $i++ ) :
		?>
		<span><?php echo (int) ( $i * 10 ); ?></span><?php endfor; ?></div>
	</div>
	<div class="yl-tile yr-hq">
	<div class="yr-hq-hd"><b class="yl-h2"><?php esc_html_e( 'Hardest questions', 'yalla-lms' ); ?></b><a href="<?php echo esc_url( $url( array( 'tab' => 'questions' ) ) ); ?>"><?php esc_html_e( 'All questions', 'yalla-lms' ); ?><?php UI::e_icon( 'chevron-right', 14, 'ye-flip-ic' ); ?></a></div>
	<?php if ( ! $hard ) : ?>
	<div class="yl-empty"><?php esc_html_e( 'Shows once students have finished the exam.', 'yalla-lms' ); ?></div>
	<?php else : ?>
	<table class="yl-tbl"><thead><tr><th><?php esc_html_e( 'Question', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Correct', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Most chosen wrong', 'yalla-lms' ); ?></th></tr></thead><tbody>
		<?php
		foreach ( $hard as $h ) :
			$cls = $h['rate'] < 40 ? 'b' : ( $h['rate'] < 60 ? 'w' : '' );
			?>
	<tr><td style="white-space:normal;max-width:260px"><?php echo esc_html( wp_trim_words( $h['title'], 8, '…' ) ); ?></td><td class="num"><span class="yr-bar"><i class="<?php echo esc_attr( $cls ); ?>" style="width:<?php echo (int) $h['rate']; ?>%"></i></span><?php echo (int) $h['rate']; ?>%</td><td class="yl-mut" style="white-space:normal"><?php echo '' !== $h['top_wrong'] ? esc_html( wp_trim_words( $h['top_wrong'], 6, '…' ) . ' · ' . $h['top_wrong_pct'] . '%' ) : esc_html( sprintf( /* translators: %d: percent */ __( 'average %d%% of the points', 'yalla-lms' ), $h['avg'] ) ); ?></td></tr>
		<?php endforeach; ?>
	</tbody></table>
	<?php endif; ?>
	</div>
</div>
<div class="yl-tile yr-list">
	<div class="yr-tool"><b class="yl-h2"><?php esc_html_e( 'Latest attempts', 'yalla-lms' ); ?></b><span class="yl-grow"></span><a class="yl-btn ghost" href="<?php echo esc_url( $url( array( 'tab' => 'all' ) ) ); ?>"><?php esc_html_e( 'All results', 'yalla-lms' ); ?></a></div>
	<?php
	$latest = array_slice( $all, 0, 8 );
	if ( $latest ) {
		$rows_table( $latest, ! $exam );
	} else {
		echo '<div class="yl-empty yl-empty-lg"><span class="yl-empty-ic">' . UI::icon( 'bar-chart', 26 ) . '</span><b>' . esc_html__( 'No results yet', 'yalla-lms' ) . '</b>' . esc_html__( 'Finished attempts show here with their scores.', 'yalla-lms' ) . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput
	}
	?>
</div>
	<?php
elseif ( in_array( $tab, array( 'all', 'pending', 'unfinished' ), true ) ) :
	$group = 'all' === $tab ? $f['result'] : $tab;
	$per   = 25;
	$res   = Exam_Admin::find(
		$base + array(
			'group'  => $group,
			'limit'  => $per,
			'offset' => ( $paged - 1 ) * $per,
		)
	);
	$pages = max( 1, (int) ceil( $res['total'] / $per ) );
	?>
<div class="yl-tile yr-list">
	<?php if ( 'all' === $tab ) : ?>
	<div class="yr-tool"><nav class="yl-ptabs" aria-label="<?php esc_attr_e( 'Result', 'yalla-lms' ); ?>">
		<?php
		foreach ( array(
			''       => __( 'Any result', 'yalla-lms' ),
			'passed' => __( 'Passed', 'yalla-lms' ),
			'failed' => __( 'Failed', 'yalla-lms' ),
		) as $k => $label ) :
			?>
		<a class="<?php echo $k === $f['result'] ? 'on' : ''; ?>" href="
			<?php
			echo esc_url(
				$url(
					array(
						'result' => $k,
						'p'      => null,
					)
				)
			);
			?>
					"><?php echo esc_html( $label ); ?></a>
		<?php endforeach; ?>
	</nav><span class="yl-grow"></span><span class="yl-mut" style="font-size:13.5px"><?php echo esc_html( sprintf( /* translators: %s: count */ _n( '%s attempt', '%s attempts', $res['total'], 'yalla-lms' ), number_format_i18n( $res['total'] ) ) ); ?></span></div>
	<?php endif; ?>
	<?php
	if ( $res['rows'] ) {
		$rows_table( $res['rows'], ! $exam );
	} else {
		$empty = array(
			'all'        => array( __( 'No results match', 'yalla-lms' ), __( 'Try other filters or dates.', 'yalla-lms' ) ),
			'pending'    => array( __( 'Nothing to grade', 'yalla-lms' ), __( 'Essays, long answers and uploads that need you show here.', 'yalla-lms' ) ),
			'unfinished' => array( __( 'No unfinished attempts', 'yalla-lms' ), __( 'Attempts in progress, abandoned or out of time show here.', 'yalla-lms' ) ),
		);
		echo '<div class="yl-empty yl-empty-lg"><span class="yl-empty-ic">' . UI::icon( 'pending' === $tab ? 'circle-check' : 'bar-chart', 26 ) . '</span><b>' . esc_html( $empty[ $tab ][0] ) . '</b>' . esc_html( $empty[ $tab ][1] ) . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput
	}
	if ( $pages > 1 ) :
		?>
	<div class="yl-pager">
		<?php if ( $paged > 1 ) : ?>
		<a class="yl-btn" href="
			<?php
			echo esc_url(
				$url(
					array(
						'p'      => $paged - 1,
						'result' => $f['result'],
					)
				)
			);
			?>
								"><?php esc_html_e( 'Previous', 'yalla-lms' ); ?></a>
		<?php endif; ?>
		<span class="yl-mut"><?php echo esc_html( sprintf( /* translators: 1: page 2: pages */ __( 'Page %1$d of %2$d', 'yalla-lms' ), $paged, $pages ) ); ?></span>
		<?php if ( $paged < $pages ) : ?>
		<a class="yl-btn" href="
			<?php
			echo esc_url(
				$url(
					array(
						'p'      => $paged + 1,
						'result' => $f['result'],
					)
				)
			);
			?>
								"><?php esc_html_e( 'Next', 'yalla-lms' ); ?></a>
		<?php endif; ?>
	</div>
	<?php endif; ?>
</div>
	<?php
elseif ( 'questions' === $tab ) :
	$all = Exam_Admin::find( $base + array( 'limit' => 5000 ) )['rows'];
	$qst = Exam_Admin::question_stats( $all );
	?>
<div class="yl-tile yr-list">
	<?php if ( ! $qst ) : ?>
	<div class="yl-empty yl-empty-lg"><span class="yl-empty-ic"><?php UI::e_icon( 'list-checks', 26 ); ?></span><b><?php esc_html_e( 'No answers yet', 'yalla-lms' ); ?></b><?php esc_html_e( 'How each question did shows once students finish the exam.', 'yalla-lms' ); ?></div>
	<?php else : ?>
	<div class="yl-tbl-wrap"><table class="yl-tbl">
	<thead><tr><th><?php esc_html_e( 'Question', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Type', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Answered', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Correct', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Average points', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Skipped', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Most chosen wrong', 'yalla-lms' ); ?></th></tr></thead>
	<tbody>
		<?php
		foreach ( $qst as $h ) :
			$cls = $h['rate'] < 40 ? 'b' : ( $h['rate'] < 60 ? 'w' : '' );
			?>
	<tr><td style="white-space:normal;min-width:240px"><a href="<?php echo esc_url( Yalla_Admin::url( 'bank', array( 'q' => $h['id'] ) ) ); ?>"><b style="font-weight:600"><?php echo esc_html( wp_trim_words( $h['title'], 14, '…' ) ); ?></b></a></td>
	<td><span class="yl-tag"><?php echo esc_html( $h['type'] ); ?></span></td>
	<td class="num"><?php echo (int) $h['seen']; ?></td>
	<td class="num"><span class="yr-bar"><i class="<?php echo esc_attr( $cls ); ?>" style="width:<?php echo (int) $h['rate']; ?>%"></i></span><?php echo (int) $h['rate']; ?>%</td>
	<td class="num"><?php echo (int) $h['avg']; ?>%</td>
	<td class="num"><?php echo (int) $h['skipped']; ?></td>
	<td class="yl-mut" style="white-space:normal"><?php echo '' !== $h['top_wrong'] ? esc_html( wp_trim_words( $h['top_wrong'], 8, '…' ) . ' · ' . $h['top_wrong_pct'] . '%' ) : '—'; ?></td></tr>
		<?php endforeach; ?>
	</tbody></table></div>
	<?php endif; ?>
</div>
	<?php
else :
	$all   = Exam_Admin::find( $base + array( 'limit' => 5000 ) )['rows'];
	$board = Exam_Admin::leaderboard( $all );
	?>
<div class="yl-tile yr-list">
	<?php if ( ! $board ) : ?>
	<div class="yl-empty yl-empty-lg"><span class="yl-empty-ic"><?php UI::e_icon( 'trophy', 26 ); ?></span><b><?php esc_html_e( 'No graded attempts yet', 'yalla-lms' ); ?></b><?php esc_html_e( 'The best result of each student shows here.', 'yalla-lms' ); ?></div>
	<?php else : ?>
	<div class="yl-tbl-wrap"><table class="yl-tbl">
	<thead><tr><th>#</th><th><?php esc_html_e( 'Student', 'yalla-lms' ); ?></th>
		<?php
		if ( ! $exam ) :
			?>
		<th><?php esc_html_e( 'Exam', 'yalla-lms' ); ?></th><?php endif; ?><th><?php esc_html_e( 'Best score', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Points', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Time', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Attempts', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Date', 'yalla-lms' ); ?></th></tr></thead>
	<tbody>
		<?php
		foreach ( $board as $i => $row ) :
			$a = $row['a'];
			$p = Exam_Admin::person( $a );
			?>
	<tr><td><span class="yr-rank<?php echo $i < 3 ? ' top' : ''; ?>"><?php echo (int) ( $i + 1 ); ?></span></td>
	<td><span class="yr-person"><span class="yl-av"><?php echo esc_html( Exam_Admin::initials( $p['name'] ) ); ?></span><span class="t"><b><?php echo esc_html( $p['name'] ); ?></b><span><?php echo esc_html( $p['email'] ); ?></span></span></span></td>
			<?php
			if ( ! $exam ) :
				?>
	<td><?php echo esc_html( get_the_title( $a['exam_id'] ) ); ?></td><?php endif; ?>
	<td class="num"><b><?php echo esc_html( ( (float) $a['percent'] + 0 ) . '%' ); ?></b></td>
	<td class="num"><?php echo esc_html( ( (float) $a['score'] + 0 ) . ' / ' . ( (float) $a['max_score'] + 0 ) ); ?></td>
	<td class="num"><?php echo esc_html( Exam_Admin::duration( $a['time_spent'] ) ); ?></td>
	<td class="num"><?php echo (int) $row['tries']; ?></td>
	<td class="yl-mut"><a href="<?php echo esc_url( Yalla_Admin::url( 'results', array( 'attempt' => $a['id'] ) ) ); ?>"><?php echo esc_html( Exam_Admin::when( $a['finished_at'] ? $a['finished_at'] : $a['started_at'], get_option( 'date_format' ) ) ); ?></a></td></tr>
		<?php endforeach; ?>
	</tbody></table></div>
	<?php endif; ?>
</div>
<?php endif; ?>
