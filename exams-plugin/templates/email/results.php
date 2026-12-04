<?php
/**
 * The result inside an email: a score card and, when the exam asks for it,
 * each question with the answer given, the correct answer and the points.
 *
 * @var array  $card   percent, score, max, passed, pending, pass_label, time, correct, wrong, skipped, show_score.
 * @var array  $rows   Rows from Player::result_view() plus img (URL) and msg (HTML).
 * @var bool   $table  Show the answers.
 * @var string $dir    ltr | rtl.
 * @var string $brand  Brand colour.
 *
 * @package YallaExams
 */

defined( 'ABSPATH' ) || exit;

$al  = 'rtl' === $dir ? 'right' : 'left';
$ok  = '#15803d';
$bad = '#b91c1c';
$mut = '#71717a';
?>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:18px 0;border:1px solid #e4e4e7;border-radius:12px;border-collapse:separate">
<tr>
	<td style="padding:18px 20px;vertical-align:middle;text-align:<?php echo esc_attr( $al ); ?>">
		<?php if ( ! empty( $card['show_score'] ) ) : ?>
		<div style="font-size:34px;line-height:1;font-weight:800;color:#0b0b0c;letter-spacing:-1px"><?php echo $card['pending'] ? '—' : esc_html( ( $card['percent'] + 0 ) . '%' ); ?></div>
		<div style="margin-top:6px;font-size:13px;color:<?php echo esc_attr( $mut ); ?>"><?php echo esc_html( sprintf( /* translators: 1: score 2: max */ __( '%1$s of %2$s points', 'yalla-exams' ), $card['pending'] ? '—' : ( $card['score'] + 0 ), $card['max'] + 0 ) ); ?></div>
		<?php endif; ?>
	</td>
	<td style="padding:18px 20px;vertical-align:middle;text-align:<?php echo 'rtl' === $dir ? 'left' : 'right'; ?>">
		<?php if ( $card['pending'] ) : ?>
		<span style="display:inline-block;padding:5px 12px;border-radius:999px;background:#fef3c7;color:#92400e;font-size:13px;font-weight:700"><?php esc_html_e( 'Waiting for grading', 'yalla-exams' ); ?></span>
		<?php else : ?>
		<span style="display:inline-block;padding:5px 12px;border-radius:999px;background:<?php echo $card['passed'] ? '#dcfce7' : '#fee2e2'; ?>;color:<?php echo esc_attr( $card['passed'] ? $ok : $bad ); ?>;font-size:13px;font-weight:700"><?php echo $card['passed'] ? esc_html__( 'Passed', 'yalla-exams' ) : esc_html__( 'Not passed', 'yalla-exams' ); ?></span>
		<?php endif; ?>
		<div style="margin-top:6px;font-size:12px;color:<?php echo esc_attr( $mut ); ?>"><?php echo esc_html( sprintf( /* translators: %s: pass mark */ __( 'Pass mark %s', 'yalla-exams' ), $card['pass_label'] ) ); ?></div>
	</td>
</tr>
<tr><td colspan="2" style="border-top:1px solid #e4e4e7;padding:12px 20px;font-size:13px;color:#3f3f46;text-align:<?php echo esc_attr( $al ); ?>">
	<?php
	echo esc_html(
		implode(
			'  ·  ',
			array_filter(
				array(
					/* translators: %d: count */
					sprintf( __( '%d right', 'yalla-exams' ), $card['correct'] ),
					/* translators: %d: count */
					sprintf( __( '%d wrong', 'yalla-exams' ), $card['wrong'] ),
					/* translators: %d: count */
					$card['skipped'] ? sprintf( __( '%d skipped', 'yalla-exams' ), $card['skipped'] ) : '',
					/* translators: %s: duration */
					'' !== $card['time'] ? sprintf( __( 'time %s', 'yalla-exams' ), $card['time'] ) : '',
				)
			)
		)
	);
	?>
</td></tr>
</table>
<?php if ( $table && $rows ) : ?>
<h2 style="margin:24px 0 10px;font-size:16px;font-weight:700;color:#0b0b0c"><?php esc_html_e( 'Your answers', 'yalla-exams' ); ?></h2>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse">
	<?php
	foreach ( $rows as $r ) :
		if ( ! empty( $r['info'] ) ) {
			continue;
		}
		$col = $r['pending'] ? '#b45309' : ( ! $r['scored'] ? $mut : ( $r['correct'] ? $ok : $bad ) );
		?>
	<tr><td style="padding:14px 0;border-top:1px solid #e4e4e7;text-align:<?php echo esc_attr( $al ); ?>;vertical-align:top">
		<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
			<td style="width:30px;vertical-align:top;padding-top:1px"><span style="display:inline-block;width:24px;height:24px;line-height:24px;text-align:center;border-radius:7px;background:#f4f4f5;color:<?php echo esc_attr( $col ); ?>;font-size:12px;font-weight:700"><?php echo (int) $r['num']; ?></span></td>
			<td style="vertical-align:top;text-align:<?php echo esc_attr( $al ); ?>">
				<div style="font-weight:600;color:#0b0b0c" dir="auto"><?php echo esc_html( $r['title'] ); ?></div>
				<?php if ( ! empty( $r['img'] ) ) : ?>
				<img src="<?php echo esc_url( $r['img'] ); ?>" alt="" style="display:block;max-width:100%;height:auto;margin:8px 0;border-radius:8px;border:0">
				<?php endif; ?>
				<div style="margin-top:4px;font-size:14px;color:#3f3f46"><span style="color:<?php echo esc_attr( $mut ); ?>"><?php esc_html_e( 'Your answer:', 'yalla-exams' ); ?></span> <span dir="auto"><?php echo '' !== (string) $r['answer'] ? esc_html( $r['answer'] ) : esc_html__( 'Skipped', 'yalla-exams' ); ?></span></div>
				<?php if ( '' !== (string) $r['correct_txt'] && $r['scored'] && ! $r['correct'] ) : ?>
				<div style="margin-top:2px;font-size:14px;color:#3f3f46"><span style="color:<?php echo esc_attr( $mut ); ?>"><?php esc_html_e( 'Correct answer:', 'yalla-exams' ); ?></span> <span dir="auto" style="color:<?php echo esc_attr( $ok ); ?>"><?php echo esc_html( $r['correct_txt'] ); ?></span></div>
				<?php endif; ?>
				<?php if ( '' !== (string) ( $r['feedback'] ?? '' ) ) : ?>
				<div style="margin-top:6px;font-size:13px;color:#3f3f46;background:#f4f4f5;border-radius:8px;padding:8px 10px" dir="auto"><?php echo esc_html( $r['feedback'] ); ?></div>
				<?php endif; ?>
				<?php if ( '' !== (string) ( $r['msg'] ?? '' ) ) : ?>
				<div style="margin-top:6px;font-size:13px;color:#3f3f46" dir="auto"><?php echo wp_kses_post( $r['msg'] ); ?></div>
				<?php endif; ?>
			</td>
			<td style="width:70px;vertical-align:top;text-align:<?php echo 'rtl' === $dir ? 'left' : 'right'; ?>;font-size:13px;font-weight:700;color:<?php echo esc_attr( $col ); ?>;white-space:nowrap"><?php echo $r['scored'] ? esc_html( ( $r['pending'] ? '—' : ( $r['score'] + 0 ) ) . ' / ' . ( $r['max'] + 0 ) ) : ''; ?></td>
		</tr></table>
	</td></tr>
	<?php endforeach; ?>
</table>
<?php endif; ?>
