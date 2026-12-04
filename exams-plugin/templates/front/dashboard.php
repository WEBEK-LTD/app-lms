<?php
/**
 * The student dashboard ([yalla_exams_dashboard], My results / dashboard widget).
 *
 * @var array    $a      Attributes.
 * @var \WP_User $user   Signed-in person.
 * @var array    $rows   Attempts (newest first, without abandoned ones).
 * @var array    $graded Graded attempts.
 * @var array    $by     Per exam: id, title, url, attempts, best, average, last, passed, pass, series, cols, rcols.
 * @var array    $certs  exam id => [ exam title, url, code, date ].
 * @var array    $days   Y-m-d => attempts (90 days).
 * @var array    $cols   Columns of the results table.
 * @var array    $ecols  Columns of the per-exam summary.
 * @var int      $time   Seconds on exams.
 * @var int      $passed Exams passed.
 * @var float    $avg    Average score or null.
 * @package YallaExams
 */

use YallaExams\Core\UI;
use YallaExams\Frontend\Charts;
use YallaExams\Frontend\Settings_Ext;
use YallaExams\Frontend\View;

defined( 'ABSPATH' ) || exit;

$yx_id    = $a['_uid'];
$yx_tabs  = array(
	'overview' => array( __( 'Overview', 'yalla-exams' ), 'layout-dashboard' ),
	'results'  => array( __( 'Results', 'yalla-exams' ), 'clipboard-list' ),
	'exams'    => array( __( 'By exam', 'yalla-exams' ), 'clipboard-check' ),
	'certs'    => array( __( 'Certificates', 'yalla-exams' ), 'award' ),
);
$yx_taken = count(
	array_filter(
		$by,
		function ( $e ) {
			return $e['attempts'] > 0;
		}
	)
);
$yx_ecl   = Settings_Ext::exam_columns();
$yx_kpis  = array(
	array( 'clipboard-check', (string) $yx_taken, _n( 'Exam taken', 'Exams taken', $yx_taken, 'yalla-exams' ) ),
	array( 'repeat', (string) count( $rows ), _n( 'Attempt', 'Attempts', count( $rows ), 'yalla-exams' ) ),
	array( 'award', (string) $passed, _n( 'Exam passed', 'Exams passed', $passed, 'yalla-exams' ) ),
	array( 'percent', null === $avg ? '—' : Charts::num( $avg ) . '%', __( 'Average score', 'yalla-exams' ) ),
	array( 'clock', View::duration( $time ), __( 'Time on exams', 'yalla-exams' ) ),
);
?>
<header class="yxf-dash-hd">
	<img class="yxf-av yxf-av-lg" src="<?php echo esc_url( get_avatar_url( $user->ID, array( 'size' => 112 ) ) ); ?>" alt="" width="56" height="56">
	<div>
		<p class="yxf-eyebrow"><?php esc_html_e( 'Exam dashboard', 'yalla-exams' ); ?></p>
		<h2 class="yxf-h"><?php echo esc_html( sprintf( /* translators: %s: name */ __( 'Hello, %s', 'yalla-exams' ), UI::user_name( $user ) ) ); ?></h2>
	</div>
</header>
<ul class="yxf-kpis">
	<?php foreach ( $yx_kpis as $k ) : ?>
	<li><span class="yxf-kpi-ic" aria-hidden="true"><?php UI::e_icon( $k[0], 18 ); ?></span><b><?php echo esc_html( $k[1] ); ?></b><span><?php echo esc_html( $k[2] ); ?></span></li>
	<?php endforeach; ?>
</ul>

<div class="yxf-tabs" role="tablist" aria-label="<?php esc_attr_e( 'Dashboard', 'yalla-exams' ); ?>" data-yx-tabs hidden>
	<?php
	$yx_first = true;
	foreach ( $yx_tabs as $k => $t ) :
		?>
	<button type="button" role="tab" id="<?php echo esc_attr( $yx_id . '-t-' . $k ); ?>" aria-controls="<?php echo esc_attr( $yx_id . '-p-' . $k ); ?>" aria-selected="<?php echo $yx_first ? 'true' : 'false'; ?>" tabindex="<?php echo $yx_first ? '0' : '-1'; ?>"><?php UI::e_icon( $t[1], 17 ); ?><span><?php echo esc_html( $t[0] ); ?></span></button>
		<?php
		$yx_first = false;
	endforeach;
	?>
</div>

<section class="yxf-tabp" role="tabpanel" id="<?php echo esc_attr( $yx_id . '-p-overview' ); ?>" aria-labelledby="<?php echo esc_attr( $yx_id . '-t-overview' ); ?>">
	<h3 class="yxf-h3 yxf-tabh"><?php esc_html_e( 'Overview', 'yalla-exams' ); ?></h3>
	<div class="yxf-dash-grid">
		<div class="yxf-panel">
			<?php
			$yx_items = array();
			foreach ( $days as $d => $n ) {
				$yx_items[] = array( wp_date( 'j M', strtotime( $d . ' 12:00 UTC' ) ), $n, sprintf( /* translators: 1: date 2: attempts */ _n( '%1$s: %2$d attempt', '%1$s: %2$d attempts', $n, 'yalla-exams' ), wp_date( get_option( 'date_format' ), strtotime( $d . ' 12:00 UTC' ) ), $n ) );
			}
			echo View::head( __( 'Activity', 'yalla-exams' ), __( 'Attempts per day, last 90 days', 'yalla-exams' ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside.
			// phpcs:disable WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
			echo Charts::columns(
				$yx_items,
				array(
					'title' => __( 'Attempts per day', 'yalla-exams' ),
					'label' => __( 'Day', 'yalla-exams' ),
					'value' => __( 'Attempts', 'yalla-exams' ),
				)
			);
			// phpcs:enable WordPress.Security.EscapeOutput.OutputNotEscaped
			?>
		</div>
		<div class="yxf-panel">
			<?php
			echo View::head( __( 'Progress', 'yalla-exams' ), __( 'Score on your last attempts', 'yalla-exams' ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside.
			$yx_last = array_reverse( array_slice( $graded, 0, 20 ) );
			if ( count( $yx_last ) > 1 ) {
				$yx_labels = array();
				foreach ( $yx_last as $r ) {
					$yx_labels[] = wp_date( 'j M', strtotime( $r['finished_at'] . ' UTC' ) );
				}
				// phpcs:disable WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
				echo Charts::lines(
					$yx_labels,
					array( array( __( 'Score', 'yalla-exams' ), array_map( 'floatval', wp_list_pluck( $yx_last, 'percent' ) ), 'b' ) ),
					array(
						'title' => __( 'Score on your last attempts', 'yalla-exams' ),
						'unit'  => '%',
						'max'   => 100,
						'area'  => true,
					)
				);
				// phpcs:enable WordPress.Security.EscapeOutput.OutputNotEscaped
			} else {
				echo View::blank( __( 'Finish two exams to see your progress', 'yalla-exams' ), '', 'chart-line' ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside.
			}
			?>
		</div>
		<div class="yxf-panel yxf-span2">
			<?php
			echo View::head( __( 'Best scores', 'yalla-exams' ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside.
			$yx_best = array_filter(
				$by,
				function ( $e ) {
					return null !== $e['best'];
				}
			);
			uasort(
				$yx_best,
				function ( $x, $y ) {
					return $y['best'] <=> $x['best'];
				}
			);
			if ( $yx_best ) {
				echo '<ul class="yxf-bests">';
				foreach ( array_slice( $yx_best, 0, 8 ) as $e ) {
					echo '<li><a href="' . esc_url( $e['url'] ) . '">' . esc_html( $e['title'] ) . '</a><b>' . esc_html( Charts::num( $e['best'] ) . '%' ) . '</b>' . Charts::meter( $e['best'], $e['passed'] ? 'ok' : 'b', $e['title'] ) . '</li>'; // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside.
				}
				echo '</ul>';
			} else {
				echo View::blank( __( 'No scores yet', 'yalla-exams' ), '', 'trophy' ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside.
			}
			?>
		</div>
	</div>
</section>

<section class="yxf-tabp" role="tabpanel" id="<?php echo esc_attr( $yx_id . '-p-results' ); ?>" aria-labelledby="<?php echo esc_attr( $yx_id . '-t-results' ); ?>">
	<h3 class="yxf-h3 yxf-tabh"><?php esc_html_e( 'Results', 'yalla-exams' ); ?></h3>
	<?php
	if ( $rows ) {
		// phpcs:disable WordPress.Security.EscapeOutput.OutputNotEscaped -- template escapes.
		echo UI::render(
			'front/results',
			array(
				'a'      => array( 'title' => '' ),
				'cols'   => $cols,
				'labels' => View::col_labels(),
				'rows'   => View::table_rows( $rows, $cols, array( 'review' => true ) ),
				'opt'    => array(
					'review' => true,
					'pdf'    => true,
					'per'    => 15,
				),
			)
		);
		// phpcs:enable WordPress.Security.EscapeOutput.OutputNotEscaped
	} else {
		echo View::blank( __( 'No results yet', 'yalla-exams' ), __( 'Exams you take, and your results, show here.', 'yalla-exams' ), 'clipboard-check' ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside.
	}
	?>
</section>

<section class="yxf-tabp" role="tabpanel" id="<?php echo esc_attr( $yx_id . '-p-exams' ); ?>" aria-labelledby="<?php echo esc_attr( $yx_id . '-t-exams' ); ?>">
	<h3 class="yxf-h3 yxf-tabh"><?php esc_html_e( 'By exam', 'yalla-exams' ); ?></h3>
	<?php if ( ! $by ) : ?>
		<?php echo View::blank( __( 'No exams yet', 'yalla-exams' ), '', 'clipboard-check' ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside. ?>
	<?php else : ?>
	<ul class="yxf-exrows">
		<?php
		foreach ( $by as $e ) :
			$yx_cols = $e['cols'] ? $e['cols'] : $ecols;
			?>
		<li class="yxf-exrow">
			<div class="yxf-exrow-hd">
				<?php if ( in_array( 'exam', $yx_cols, true ) ) : ?>
				<h4 class="yxf-h4"><a href="<?php echo esc_url( $e['url'] ); ?>"><?php echo esc_html( $e['title'] ); ?></a></h4>
				<?php endif; ?>
				<?php if ( in_array( 'passed', $yx_cols, true ) ) : ?>
					<?php if ( ! $e['attempts'] ) : ?>
				<span class="yxf-pill is-mut"><?php esc_html_e( 'Not taken', 'yalla-exams' ); ?></span>
					<?php else : ?>
				<span class="yxf-pill is-<?php echo $e['passed'] ? 'ok' : 'bad'; ?>"><?php echo $e['passed'] ? esc_html__( 'Passed', 'yalla-exams' ) : esc_html__( 'Not passed yet', 'yalla-exams' ); ?></span>
					<?php endif; ?>
				<?php endif; ?>
			</div>
			<dl class="yxf-exrow-f">
				<?php
				foreach ( $yx_cols as $c ) {
					switch ( $c ) {
						case 'attempts':
							$v = (string) $e['attempts'];
							break;
						case 'best':
							$v = null === $e['best'] ? '—' : Charts::num( $e['best'] ) . '%';
							break;
						case 'average':
							$v = null === $e['average'] ? '—' : Charts::num( $e['average'] ) . '%';
							break;
						case 'last':
							$v = $e['last'] ? View::date( $e['last']['finished_at'] ? $e['last']['finished_at'] : $e['last']['started_at'] ) : '—';
							break;
						default:
							continue 2;
					}
					echo '<div><dt>' . esc_html( $yx_ecl[ $c ] ) . '</dt><dd>' . esc_html( $v ) . '</dd></div>';
				}
				if ( in_array( 'progress', $yx_cols, true ) ) {
					echo '<div class="yxf-exrow-p"><dt>' . esc_html( $yx_ecl['progress'] ) . '</dt><dd>' . Charts::meter( null === $e['best'] ? 0 : $e['best'], $e['passed'] ? 'ok' : 'b', $e['title'] ) . '</dd></div>'; // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside.
				}
				?>
			</dl>
			<?php
			$yx_mine = array_values(
				array_filter(
					$rows,
					function ( $r ) use ( $e ) {
						return (int) $r['exam_id'] === $e['id'];
					}
				)
			);
			if ( $yx_mine ) :
				$yx_rc = $e['rcols'] ? $e['rcols'] : array_values( array_diff( $cols, array( 'exam' ) ) );
				?>
			<details class="yxf-more"><summary><?php echo esc_html( sprintf( /* translators: %d: number of attempts */ _n( 'Show %d attempt', 'Show %d attempts', count( $yx_mine ), 'yalla-exams' ), count( $yx_mine ) ) ); ?></summary>
				<?php
				// phpcs:disable WordPress.Security.EscapeOutput.OutputNotEscaped -- template escapes.
				echo UI::render(
					'front/results',
					array(
						'a'      => array(
							'title' => '',
							'id'    => $e['id'],
						),
						'cols'   => $yx_rc,
						'labels' => View::col_labels(),
						'rows'   => View::table_rows( $yx_mine, $yx_rc, array( 'review' => true ) ),
						'opt'    => array(
							'review' => true,
							'pdf'    => true,
						),
					)
				);
				// phpcs:enable WordPress.Security.EscapeOutput.OutputNotEscaped
				?>
			</details>
			<?php else : ?>
			<a class="yxf-btn yxf-btn-sm" href="<?php echo esc_url( $e['url'] ); ?>"><?php esc_html_e( 'Take the exam', 'yalla-exams' ); ?></a>
			<?php endif; ?>
		</li>
		<?php endforeach; ?>
	</ul>
	<?php endif; ?>
</section>

<section class="yxf-tabp" role="tabpanel" id="<?php echo esc_attr( $yx_id . '-p-certs' ); ?>" aria-labelledby="<?php echo esc_attr( $yx_id . '-t-certs' ); ?>">
	<h3 class="yxf-h3 yxf-tabh"><?php esc_html_e( 'Certificates', 'yalla-exams' ); ?></h3>
	<?php if ( ! $certs ) : ?>
		<?php echo View::blank( __( 'No certificates yet', 'yalla-exams' ), __( 'Certificates of the exams you pass show here.', 'yalla-exams' ), 'award' ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside. ?>
	<?php else : ?>
	<ul class="yxf-certs">
		<?php
		$yx_verify = (int) \YallaExams\Core\Settings::get( 'verify_page', 0 );
		foreach ( $certs as $c ) :
			?>
		<li><span class="yxf-cert-ic" aria-hidden="true"><?php UI::e_icon( 'award', 22 ); ?></span><div><b><?php echo esc_html( $c[0] ); ?></b><span><?php echo esc_html( $c[3] ); ?> · <code><?php echo esc_html( $c[2] ); ?></code></span></div>
			<a class="yxf-btn yxf-btn-sm" href="<?php echo esc_url( $c[1] ); ?>"><?php esc_html_e( 'Open', 'yalla-exams' ); ?></a>
			<?php if ( $yx_verify && 'publish' === get_post_status( $yx_verify ) ) : ?>
			<a class="yxf-btn yxf-btn-sm yxf-btn-ghost" href="<?php echo esc_url( add_query_arg( 'code', rawurlencode( $c[2] ), get_permalink( $yx_verify ) ) ); ?>"><?php esc_html_e( 'Check', 'yalla-exams' ); ?></a>
			<?php endif; ?>
		</li>
		<?php endforeach; ?>
	</ul>
	<?php endif; ?>
</section>
