<?php
/**
 * An exam chain: steps, the next exam, and the report at the end.
 *
 * @var array $a    Attributes (title).
 * @var array $c    Chain rules (Chains::rules()).
 * @var array $p    Progress: steps, done, next, complete.
 * @var int   $from This page (the exam page links back to it).
 * @package YallaExams
 */

use YallaExams\Chains\Chains;
use YallaExams\Core\UI;
use YallaExams\Frontend\Charts;
use YallaExams\Frontend\View;

defined( 'ABSPATH' ) || exit;

$yx_n   = count( $p['steps'] );
$yx_pct = $yx_n ? round( $p['done'] * 100 / $yx_n ) : 0;
$yx_url = function ( $s ) use ( $from ) {
	return $from ? add_query_arg( 'yx_from', $from, $s['url'] ) : $s['url'];
};
?>
<div class="yxf-chain-hd">
	<?php echo View::head( isset( $a['title'] ) && '' !== (string) $a['title'] ? (string) $a['title'] : $c['title'], $c['description'], 'list-ordered' ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside. ?>
	<div class="yxf-chain-prog">
		<p><b><?php echo esc_html( $p['done'] . ' / ' . $yx_n ); ?></b> <span><?php esc_html_e( 'done', 'yalla-exams' ); ?></span></p>
		<?php echo Charts::meter( $yx_pct, $p['complete'] ? 'ok' : 'b', __( 'Chain progress', 'yalla-exams' ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside. ?>
	</div>
</div>

<ol class="yxf-steps">
	<?php
	foreach ( $p['steps'] as $i => $s ) :
		$yx_state = $s['done'] ? 'done' : ( $s['open'] ? 'now' : 'locked' );
		?>
	<li class="yxf-step is-<?php echo esc_attr( $yx_state ); ?>"<?php echo 'now' === $yx_state ? ' aria-current="step"' : ''; ?>>
		<span class="yxf-step-dot" aria-hidden="true">
			<?php
			if ( 'done' === $yx_state ) {
				UI::e_icon( 'check', 16 );
			} elseif ( 'locked' === $yx_state ) {
				UI::e_icon( 'lock', 14 );
			} else {
				echo esc_html( (string) ( $i + 1 ) );
			}
			?>
		</span>
		<div class="yxf-step-b">
			<h3 class="yxf-h4"><?php echo esc_html( $s['title'] ); ?></h3>
			<p class="yxf-sub">
				<?php
				$yx_meta = array( sprintf( /* translators: %d: questions */ _n( '%d question', '%d questions', $s['totals']['questions'], 'yalla-exams' ), $s['totals']['questions'] ) );
				if ( $s['time'] ) {
					$yx_meta[] = sprintf( /* translators: %d: minutes */ __( '%d min', 'yalla-exams' ), $s['time'] );
				}
				if ( ! empty( $c['needs_pass'][ $s['exam'] ] ) ) {
					$yx_meta[] = __( 'Pass to continue', 'yalla-exams' );
				}
				echo esc_html( implode( ' · ', $yx_meta ) );
				?>
			</p>
			<?php if ( $s['best'] ) : ?>
			<p class="yxf-step-score"><?php echo esc_html( sprintf( /* translators: %s: score */ __( 'Your best: %s', 'yalla-exams' ), wp_strip_all_tags( View::score( $s['best'] ) ) ) ); ?>
				<?php if ( $s['taken'] && ! $s['done'] ) : ?>
				<span class="yxf-pill is-bad"><?php esc_html_e( 'Not passed yet', 'yalla-exams' ); ?></span>
				<?php endif; ?>
			</p>
			<?php endif; ?>
		</div>
		<div class="yxf-step-go">
			<?php if ( 'now' === $yx_state ) : ?>
			<a class="yxf-btn yxf-btn-pri" href="<?php echo esc_url( $yx_url( $s ) ); ?>"><?php echo $s['taken'] ? esc_html__( 'Try again', 'yalla-exams' ) : esc_html__( 'Start', 'yalla-exams' ); ?></a>
			<?php elseif ( 'done' === $yx_state ) : ?>
			<a class="yxf-btn yxf-btn-ghost" href="<?php echo esc_url( $yx_url( $s ) ); ?>"><?php esc_html_e( 'Open', 'yalla-exams' ); ?></a>
			<?php else : ?>
			<span class="yxf-sub"><?php esc_html_e( 'Locked', 'yalla-exams' ); ?></span>
			<?php endif; ?>
		</div>
	</li>
	<?php endforeach; ?>
</ol>

<?php
if ( $p['complete'] ) :
	$yx_r = Chains::report( $c, $p );
	?>
<section class="yxf-chain-end" aria-labelledby="<?php echo esc_attr( $a['_uid'] . '-end' ); ?>">
	<span class="yxf-chain-end-ic" aria-hidden="true"><?php UI::e_icon( 'trophy', 26 ); ?></span>
	<h3 class="yxf-h3" id="<?php echo esc_attr( $a['_uid'] . '-end' ); ?>"><?php esc_html_e( 'Chain complete', 'yalla-exams' ); ?></h3>
	<?php if ( $c['report'] ) : ?>
	<ul class="yxf-kpis is-3">
		<li><b><?php echo esc_html( $yx_r['counted'] . ' / ' . $yx_r['of'] ); ?></b><span><?php echo 'pass_quiz' === $c['count'] ? esc_html__( 'Exams passed', 'yalla-exams' ) : esc_html__( 'Exams taken', 'yalla-exams' ); ?></span></li>
		<li><b><?php echo esc_html( null === $yx_r['average'] ? '—' : $yx_r['average'] . '%' ); ?></b><span><?php esc_html_e( 'Average of best scores', 'yalla-exams' ); ?></span></li>
		<li><b><?php echo esc_html( (string) $yx_r['passed'] ); ?></b><span><?php esc_html_e( 'Passed', 'yalla-exams' ); ?></span></li>
	</ul>
	<table class="yxf-tbl yxf-stack">
		<caption class="screen-reader-text"><?php esc_html_e( 'Chain report', 'yalla-exams' ); ?></caption>
		<thead><tr><th scope="col"><?php esc_html_e( 'Exam', 'yalla-exams' ); ?></th><th scope="col"><?php esc_html_e( 'Best score', 'yalla-exams' ); ?></th><th scope="col"><?php esc_html_e( 'Result', 'yalla-exams' ); ?></th></tr></thead>
		<tbody>
		<?php
		foreach ( $p['steps'] as $s ) :
			$yx_st = $s['best'] ? View::status( $s['best'] ) : array( __( 'Not taken', 'yalla-exams' ), 'mut' );
			?>
			<tr>
				<th scope="row" data-label="<?php esc_attr_e( 'Exam', 'yalla-exams' ); ?>"><?php echo esc_html( $s['title'] ); ?></th>
				<td data-label="<?php esc_attr_e( 'Best score', 'yalla-exams' ); ?>"><?php echo $s['best'] ? esc_html( wp_strip_all_tags( View::score( $s['best'] ) ) ) : '—'; ?></td>
				<td data-label="<?php esc_attr_e( 'Result', 'yalla-exams' ); ?>"><span class="yxf-pill is-<?php echo esc_attr( $yx_st[1] ); ?>"><?php echo esc_html( $yx_st[0] ); ?></span></td>
			</tr>
		<?php endforeach; ?>
		</tbody>
	</table>
	<?php endif; ?>
	<?php if ( $c['retake'] ) : ?>
	<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
		<input type="hidden" name="action" value="<?php echo esc_attr( Chains::RETAKE ); ?>">
		<input type="hidden" name="id" value="<?php echo (int) $c['id']; ?>">
		<?php wp_nonce_field( Chains::RETAKE . $c['id'], '_yxnonce', true ); ?>
		<button type="submit" class="yxf-btn"<?php echo ! empty( $a['_edit'] ) ? ' disabled' : ''; ?>><?php UI::e_icon( 'rotate-ccw', 17 ); ?><span><?php esc_html_e( 'Take the chain again', 'yalla-exams' ); ?></span></button>
	</form>
	<?php endif; ?>
</section>
<?php endif; ?>
