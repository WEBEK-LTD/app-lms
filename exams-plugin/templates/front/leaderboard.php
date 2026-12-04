<?php
/**
 * A leaderboard ([yalla_exams_leaderboard], Leaderboard widget).
 *
 * @var array  $a       Attributes.
 * @var string $type    exam | site | category.
 * @var array  $rows    Rows (Data::leaderboard()).
 * @var int    $total   People on the board.
 * @var int    $per     Rows per page (0: no pages).
 * @var bool   $avatars Pictures.
 * @var string $color   Colour of the top three ('' theme colour).
 * @var int    $width   Width in px (0: full).
 * @var string $points  plain | of_max.
 * @var string $mode    avg | best | first | total.
 * @var string $title   Heading.
 * @var string $css     Extra CSS (Settings).
 * @var int    $me      Signed-in user.
 * @var array  $cols    Columns: rank, name, score, points, time, attempts.
 * @package YallaExams
 */

use YallaExams\Core\UI;
use YallaExams\Frontend\Charts;
use YallaExams\Frontend\View;

defined( 'ABSPATH' ) || exit;

$yx_labels = array(
	'avg'   => __( 'Average score', 'yalla-exams' ),
	'best'  => __( 'Best score', 'yalla-exams' ),
	'first' => __( 'First attempt', 'yalla-exams' ),
	'total' => __( 'Total points', 'yalla-exams' ),
);
$yx_style  = ( $width > 0 ? 'max-width:' . (int) $width . 'px;' : '' ) . ( $color ? '--yxf-top:' . $color . ';' : '' );
if ( '' !== $css ) {
	echo '<style>' . $css . '</style>'; // phpcs:ignore WordPress.Security.EscapeOutput -- Settings › Extra CSS, tags stripped; only staff write it.
}
?>
<div class="yxf-board"<?php echo '' !== $yx_style ? ' style="' . esc_attr( $yx_style ) . '"' : ''; ?>>
<?php
echo View::head( $title, sprintf( /* translators: 1: how the score is counted 2: number of people */ _n( '%1$s · %2$d person', '%1$s · %2$d people', $total, 'yalla-exams' ), $yx_labels[ $mode ] ?? $yx_labels['best'], $total ), 'trophy' ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside.
if ( ! $rows ) {
	echo View::blank( __( 'No scores yet', 'yalla-exams' ), __( 'The first finished exams show here.', 'yalla-exams' ), 'trophy' ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside.
	echo '</div>';
	return;
}
?>
<ol class="yxf-lb" data-yx-list data-per="<?php echo esc_attr( $per ); ?>">
	<?php
	foreach ( $rows as $r ) :
		$yx_me    = $me && (int) $r['person']['id'] === (int) $me;
		$yx_score = 'total' === $mode ? Charts::num( $r['points'], 2 ) : Charts::num( $r['percent'] ) . '%';
		?>
	<li class="yxf-lb-r<?php echo $r['rank'] <= 3 ? ' is-top is-top-' . (int) $r['rank'] : ''; ?><?php echo $yx_me ? ' is-me' : ''; ?>" data-yx-item<?php echo $yx_me ? ' aria-current="true"' : ''; ?>>
		<?php if ( in_array( 'rank', $cols, true ) ) : ?>
		<span class="yxf-lb-n"><span class="yxf-sr"><?php esc_html_e( 'Place', 'yalla-exams' ); ?> </span><?php echo esc_html( (string) $r['rank'] ); ?></span>
		<?php endif; ?>
		<span class="yxf-lb-p">
			<?php if ( $avatars ) : ?>
				<?php if ( '' !== $r['person']['url'] ) : ?>
			<img class="yxf-av" src="<?php echo esc_url( $r['person']['url'] ); ?>" alt="" width="36" height="36" loading="lazy">
				<?php else : ?>
			<span class="yxf-av" aria-hidden="true"><?php echo esc_html( UI::initials( $r['person']['name'] ) ); ?></span>
				<?php endif; ?>
			<?php endif; ?>
			<b><?php echo esc_html( $r['person']['name'] ); ?><?php echo $yx_me ? ' <em class="yxf-you">' . esc_html__( 'You', 'yalla-exams' ) . '</em>' : ''; ?></b>
		</span>
		<span class="yxf-lb-m">
			<?php if ( in_array( 'points', $cols, true ) && 'total' !== $mode ) : ?>
			<span class="yxf-lb-pts"><span class="yxf-sr"><?php esc_html_e( 'Points:', 'yalla-exams' ); ?> </span><?php echo esc_html( 'of_max' === $points ? Charts::num( $r['points'], 2 ) . ' / ' . Charts::num( $r['max'], 2 ) : Charts::num( $r['points'], 2 ) ); ?></span>
			<?php endif; ?>
			<?php if ( in_array( 'time', $cols, true ) ) : ?>
			<span class="yxf-lb-t"><span class="yxf-sr"><?php esc_html_e( 'Time:', 'yalla-exams' ); ?> </span><?php UI::e_icon( 'clock', 14 ); ?><?php echo esc_html( View::duration( $r['time'] ) ); ?></span>
			<?php endif; ?>
			<?php if ( in_array( 'attempts', $cols, true ) ) : ?>
			<span class="yxf-lb-t"><?php echo esc_html( sprintf( /* translators: %d: number of attempts */ _n( '%d attempt', '%d attempts', $r['attempts'], 'yalla-exams' ), $r['attempts'] ) ); ?></span>
			<?php endif; ?>
		</span>
		<?php if ( in_array( 'score', $cols, true ) || 'total' === $mode ) : ?>
		<span class="yxf-lb-s"><span class="yxf-sr"><?php echo esc_html( $yx_labels[ $mode ] ?? '' ); ?>: </span><?php echo esc_html( $yx_score ); ?></span>
		<?php endif; ?>
	</li>
	<?php endforeach; ?>
</ol>
<nav class="yxf-pager" data-yx-pager hidden aria-label="<?php esc_attr_e( 'Pages', 'yalla-exams' ); ?>"></nav>
</div>
