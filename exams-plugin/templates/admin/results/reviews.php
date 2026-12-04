<?php
/**
 * Exam reviews: the stars and comments students leave, with a summary,
 * filters and hide, show and delete.
 *
 * @package YallaExams
 */

use YallaExams\Core\Access;
use YallaExams\Core\Admin;
use YallaExams\Core\UI;
use YallaExams\Results\Filters;
use YallaExams\Results\Question_Reports;
use YallaExams\Results\Results;
use YallaExams\Results\Reviews;
use YallaExams\Results\Screens;

defined( 'ABSPATH' ) || exit;

// phpcs:disable WordPress.Security.NonceVerification -- read-only filters.
$f      = Filters::read();
$stars  = isset( $_GET['stars'] ) ? min( 5, absint( $_GET['stars'] ) ) : 0;
$status = isset( $_GET['status'] ) ? sanitize_key( $_GET['status'] ) : '';
$texts  = ! empty( $_GET['texts'] );
$paged  = isset( $_GET['p'] ) ? max( 1, absint( $_GET['p'] ) ) : 1;
// phpcs:enable
$status    = in_array( $status, array( 'publish', 'hidden' ), true ) ? $status : '';
$per       = 20;
$res       = Reviews::find(
	$f + array(
		'stars'  => $stars,
		'status' => $status,
		'texts'  => $texts,
		'limit'  => $per,
		'offset' => ( $paged - 1 ) * $per,
	)
);
$sum       = $res['summary'];
$keep      = Filters::args( $f );
$here      = array_filter(
	array(
		'stars'  => $stars ? $stars : null,
		'status' => $status ? $status : null,
		'texts'  => $texts ? 1 : null,
	)
);
$write     = yalla_exams()->gate()->can_write();
$star_html = function ( $n ) {
	$out = '<span class="yr-stars" role="img" aria-label="' . esc_attr( sprintf( /* translators: %d: stars */ __( '%d out of 5 stars', 'yalla-exams' ), $n ) ) . '">';
	for ( $i = 1; $i <= 5; $i++ ) {
		$out .= UI::icon( $i <= $n ? 'star-fill' : 'star', 16, $i <= $n ? '' : 'off' );
	}
	return $out . '</span>';
};
?>
<div class="yr-hd">
<div><div class="sub"><?php esc_html_e( 'Reports', 'yalla-exams' ); ?></div><h1 class="yl-h1"><?php esc_html_e( 'Exam reviews', 'yalla-exams' ); ?></h1></div>
</div>
<?php
Screens::bar( 'exams-reviews', array_intersect_key( $keep, array_flip( array( 'exam', 'course', 'cat', 'from', 'to', 'range' ) ) ), array( 'exams-reports' => array_sum( Question_Reports::open_counts( $f['exams'] ) ) ) );
Filters::form(
	'exams-reviews',
	$f,
	array(
		'hidden' => $here,
		'search' => __( 'Search reviews and names…', 'yalla-exams' ),
		'saved'  => 'exams-reviews',
	)
);
if ( ! $sum['count'] && ! $res['total'] ) :
	?>
<div class="yl-tile yl-card yl-empty yl-empty-lg"><span class="yl-empty-ic"><?php UI::e_icon( 'star', 26 ); ?></span><b><?php esc_html_e( 'No reviews yet', 'yalla-exams' ); ?></b><?php esc_html_e( 'Turn on Exam › Results › Ask for a rating to let students rate an exam when they finish it.', 'yalla-exams' ); ?></div>
	<?php
	return;
endif;
?>
<div class="yr-grid2 yr-aside">
<aside class="yl-tile yr-card" style="align-self:start">
	<div class="yr-kpi" style="grid-template-columns:1fr;margin:0">
		<div style="display:flex;align-items:flex-end;gap:12px"><b style="margin:0"><?php echo null !== $sum['average'] ? esc_html( number_format_i18n( $sum['average'], 1 ) ) : '—'; ?></b><span style="padding-bottom:6px"><?php echo $star_html( (int) round( (float) $sum['average'] ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- static SVG. ?></span></div>
		<small><?php echo esc_html( sprintf( /* translators: 1: reviews 2: with text */ __( '%1$s ratings · %2$s with a comment', 'yalla-exams' ), number_format_i18n( $sum['count'] ), number_format_i18n( $sum['texts'] ) ) ); ?></small>
	</div>
	<div class="yr-dist" style="margin-top:18px">
		<?php
		for ( $i = 5; $i >= 1; $i-- ) :
			$n = (int) $sum['stars'][ $i ];
			$w = $sum['count'] ? round( $n * 100 / $sum['count'] ) : 0;
			?>
		<a href="<?php echo esc_url( Admin::url( 'exams-reviews', $keep + array_merge( $here, array( 'stars' => $stars === $i ? null : $i ) ) ) ); ?>" style="display:grid;grid-template-columns:34px minmax(0,1fr) 40px;gap:10px;align-items:center;color:inherit;text-decoration:none;<?php echo $stars === $i ? 'font-weight:700' : ''; ?>" data-tip="<?php echo esc_attr( sprintf( /* translators: 1: stars 2: count */ __( '%1$d stars · %2$s', 'yalla-exams' ), $i, number_format_i18n( $n ) ) ); ?>"><span class="yr-num"><?php echo (int) $i; ?> ★</span><i><u style="width:<?php echo (int) $w; ?>%"></u></i><span><?php echo esc_html( $w . '%' ); ?></span></a>
		<?php endfor; ?>
	</div>
	<div style="display:grid;gap:8px;margin-top:20px">
		<span class="yr-pick" role="group" aria-label="<?php esc_attr_e( 'Show', 'yalla-exams' ); ?>">
			<?php
			foreach ( array(
				''        => __( 'All', 'yalla-exams' ),
				'publish' => __( 'Shown', 'yalla-exams' ),
				'hidden'  => __( 'Hidden', 'yalla-exams' ),
			) as $k => $label ) :
				?>
			<label><input type="radio" name="yr-st" data-yr-go-radio="<?php echo esc_url( Admin::url( 'exams-reviews', $keep + array_merge( $here, array( 'status' => $k ? $k : null ) ) ) ); ?>" <?php checked( $status, $k ); ?>><span><?php echo esc_html( $label ); ?></span></label>
			<?php endforeach; ?>
		</span>
		<a class="yl-btn <?php echo $texts ? '' : 'ghost'; ?>" href="<?php echo esc_url( Admin::url( 'exams-reviews', $keep + array_merge( $here, array( 'texts' => $texts ? null : 1 ) ) ) ); ?>"<?php echo $texts ? ' aria-current="true"' : ''; ?>><?php UI::e_icon( 'message-circle', 15 ); ?><?php esc_html_e( 'With a comment only', 'yalla-exams' ); ?></a>
	</div>
</aside>
<section class="yl-tile yr-list" style="margin:0">
	<div class="yr-tool"><span class="count"><?php echo esc_html( sprintf( /* translators: %s: number */ _n( '%s review', '%s reviews', $res['total'], 'yalla-exams' ), number_format_i18n( $res['total'] ) ) ); ?></span></div>
	<?php if ( ! $res['rows'] ) : ?>
	<div class="yl-empty"><b><?php esc_html_e( 'No reviews match these filters', 'yalla-exams' ); ?></b></div>
	<?php endif; ?>
	<?php
	foreach ( $res['rows'] as $r ) :
		$p      = Results::person( $r );
		$name   = $r['anonymous'] ? __( 'Anonymous', 'yalla-exams' ) : $p['name'];
		$can    = Access::can_manage( $r['exam_id'] ) && $write;
		$hidden = 'hidden' === $r['status'];
		?>
	<article class="yr-review <?php echo $hidden ? 'hidden' : ''; ?>">
		<span class="yl-av"><?php echo esc_html( Results::initials( $name ) ); ?></span>
		<div style="min-width:0">
			<div class="who"><b><?php echo esc_html( $name ); ?></b> <?php echo $star_html( $r['stars'] ); // phpcs:ignore WordPress.Security.EscapeOutput -- static SVG. ?> <span class="yl-tag" data-yr-state<?php echo $hidden ? '' : ' hidden'; ?>><?php esc_html_e( 'Hidden', 'yalla-exams' ); ?></span></div>
			<div class="who"><span><a href="<?php echo esc_url( Admin::url( 'exams-reviews', array( 'exam' => $r['exam_id'] ) ) ); ?>" style="color:inherit"><?php echo esc_html( get_the_title( $r['exam_id'] ) ); ?></a> · <?php echo esc_html( Results::when( $r['at'], 'M j, Y' ) ); ?><?php echo $r['anonymous'] && ! $p['guest'] ? ' · ' . esc_html( $p['name'] ) : ''; ?></span></div>
			<?php if ( '' !== trim( $r['text'] ) ) : ?>
			<p dir="auto"><?php echo esc_html( $r['text'] ); ?></p>
			<?php endif; ?>
		</div>
		<div class="acts">
			<?php if ( $r['attempt'] && Access::can_see_results( $r['exam_id'] ) ) : ?>
			<a class="yl-btn ghost" href="<?php echo esc_url( Admin::url( 'results', array( 'attempt' => $r['attempt'] ) ) ); ?>" aria-label="<?php esc_attr_e( 'Open the result', 'yalla-exams' ); ?>" data-tip="<?php esc_attr_e( 'Open the result', 'yalla-exams' ); ?>"><?php UI::e_icon( 'external-link', 15 ); ?></a>
			<?php endif; ?>
			<?php if ( $can ) : ?>
			<button class="yl-btn ghost" type="button" data-yr-review="hide" data-id="<?php echo esc_attr( $r['id'] ); ?>"<?php echo $hidden ? ' hidden' : ''; ?>><?php UI::e_icon( 'eye-off', 15 ); ?><?php esc_html_e( 'Hide', 'yalla-exams' ); ?></button>
			<button class="yl-btn ghost" type="button" data-yr-review="show" data-id="<?php echo esc_attr( $r['id'] ); ?>"<?php echo $hidden ? '' : ' hidden'; ?>><?php UI::e_icon( 'eye', 15 ); ?><?php esc_html_e( 'Show', 'yalla-exams' ); ?></button>
			<button class="yl-btn ghost danger" type="button" data-yr-review="delete" data-id="<?php echo esc_attr( $r['id'] ); ?>" aria-label="<?php esc_attr_e( 'Delete', 'yalla-exams' ); ?>"><?php UI::e_icon( 'trash-2', 15 ); ?></button>
			<?php endif; ?>
		</div>
	</article>
	<?php endforeach; ?>
	<?php
	Filters::pager(
		$res['total'],
		$per,
		$paged,
		function ( $n ) use ( $keep, $here ) {
			return Admin::url( 'exams-reviews', $keep + $here + ( $n > 1 ? array( 'p' => $n ) : array() ) );
		}
	);
	?>
</section>
</div>
