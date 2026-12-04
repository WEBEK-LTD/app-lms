<?php
/**
 * The signed-in person's place ([yalla_exams_rank], User rank widget).
 *
 * @var array      $a     Attributes.
 * @var array|null $r     { rank, total, row }.
 * @var string     $type  exam | site | category.
 * @var string     $where Exam or category name.
 * @var string     $title Heading.
 * @package YallaExams
 */

use YallaExams\Core\UI;
use YallaExams\Frontend\Charts;

defined( 'ABSPATH' ) || exit;

$yx_where = '' !== $where ? $where : __( 'All exams', 'yalla-exams' );
?>
<div class="yxf-rank">
	<span class="yxf-rank-ic" aria-hidden="true"><?php UI::e_icon( 'trophy', 26 ); ?></span>
	<div class="yxf-rank-b">
		<p class="yxf-eyebrow"><?php echo esc_html( $title ); ?> · <?php echo esc_html( $yx_where ); ?></p>
		<?php if ( $r && $r['rank'] ) : ?>
		<p class="yxf-rank-v"><b><?php echo esc_html( '#' . $r['rank'] ); ?></b><span><?php echo esc_html( sprintf( /* translators: %d: number of people */ _n( 'of %d person', 'of %d people', $r['total'], 'yalla-exams' ), $r['total'] ) ); ?></span></p>
		<p class="yxf-sub"><?php echo esc_html( sprintf( /* translators: %s: score */ __( 'Your score on the board: %s', 'yalla-exams' ), Charts::num( $r['row']['percent'] ) . '%' ) ); ?></p>
		<?php else : ?>
		<p class="yxf-rank-v"><b>—</b></p>
		<p class="yxf-sub"><?php esc_html_e( 'Finish an exam to get a place on the leaderboard.', 'yalla-exams' ); ?></p>
		<?php endif; ?>
	</div>
</div>
