<?php
/**
 * A results table: my results, everyone's results, one exam's history.
 *
 * Each cell is array( kind, text, value ): kind link | person | text | score | pill | button | review.
 *
 * @var array $a      Attributes (title).
 * @var array $cols   Columns.
 * @var array $labels Column labels.
 * @var array $rows   [ { id, cells } ].
 * @var array $opt    review, hide, explain, pdf, per, sort ([ column, asc|desc ]), summary.
 * @package YallaExams
 */

use YallaExams\Core\UI;
use YallaExams\Frontend\View;

defined( 'ABSPATH' ) || exit;

if ( ! empty( $opt['sort'] ) && in_array( $opt['sort'][0], $cols, true ) ) {
	$yx_col = $opt['sort'][0];
	$yx_dir = 'asc' === $opt['sort'][1] ? 1 : -1;
	usort(
		$rows,
		function ( $x, $y ) use ( $yx_col, $yx_dir ) {
			$vx = $x['cells'][ $yx_col ][2] ?? '';
			$vy = $y['cells'][ $yx_col ][2] ?? '';
			if ( '' === $vx || '' === $vy || is_numeric( $vx ) ) {
				$vx = '' === $vx ? $x['cells'][ $yx_col ][1] : $vx;
				$vy = '' === $vy ? $y['cells'][ $yx_col ][1] : $vy;
			}
			return $yx_dir * ( is_numeric( $vx ) && is_numeric( $vy ) ? ( (float) $vx <=> (float) $vy ) : strnatcasecmp( (string) $vx, (string) $vy ) );
		}
	);
}
$yx_ctx = ! empty( $a['id'] ) && empty( $a['category'] ) ? 'history' : 'my';

echo View::head( (string) ( $a['title'] ?? '' ), sprintf( /* translators: %d: number of results */ _n( '%d result', '%d results', count( $rows ), 'yalla-exams' ), count( $rows ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside.
?>
<div class="yxf-tbl-wrap">
<table class="yxf-tbl yxf-stack" data-yx-list data-per="<?php echo esc_attr( (int) ( $opt['per'] ?? 0 ) ); ?>">
	<thead><tr>
	<?php foreach ( $cols as $c ) : ?>
		<th scope="col" class="<?php echo in_array( $c, array( 'score', 'points', 'duration' ), true ) ? 'num' : ''; ?>"><?php echo '' === $labels[ $c ] ? '<span class="yxf-sr">' . esc_html__( 'Actions', 'yalla-exams' ) . '</span>' : esc_html( $labels[ $c ] ); ?></th>
	<?php endforeach; ?>
	</tr></thead>
	<tbody>
	<?php foreach ( $rows as $r ) : ?>
		<tr data-yx-item>
		<?php
		foreach ( $cols as $i => $c ) :
			$cell = $r['cells'][ $c ] ?? array( 'text', '', '' );
			$tag  = 0 === $i ? 'th' : 'td';
			$cls  = in_array( $c, array( 'score', 'points', 'duration' ), true ) ? 'num' : ( 'details' === $c ? 'act' : '' );
			echo '<' . $tag . ( 'th' === $tag ? ' scope="row"' : '' ) . ' class="' . esc_attr( $cls ) . '" data-label="' . esc_attr( $labels[ $c ] ) . '">'; // phpcs:ignore WordPress.Security.EscapeOutput -- fixed tag.
			switch ( $cell[0] ) {
				case 'link':
					echo '<a href="' . esc_url( $cell[2] ) . '">' . esc_html( $cell[1] ) . '</a>';
					break;
				case 'person':
					echo '<span class="yxf-person">' . ( '' !== $cell[2] ? '<img class="yxf-av" src="' . esc_url( $cell[2] ) . '" alt="" width="28" height="28" loading="lazy">' : '<span class="yxf-av" aria-hidden="true">' . esc_html( UI::initials( $cell[1] ) ) . '</span>' ) . '<b>' . esc_html( $cell[1] ) . '</b></span>';
					break;
				case 'score':
					echo '<b class="yxf-score">' . esc_html( $cell[1] ) . '</b>';
					break;
				case 'pill':
					echo '<span class="yxf-pill is-' . esc_attr( $cell[2] ) . '">' . esc_html( $cell[1] ) . '</span>';
					break;
				case 'button':
					echo '<a class="yxf-btn yxf-btn-sm" href="' . esc_url( $cell[2] ) . '">' . esc_html( $cell[1] ) . '</a>';
					break;
				case 'review':
					echo '<button type="button" class="yxf-btn yxf-btn-sm" data-yx-review="' . esc_attr( $cell[2] ) . '" data-ctx="' . esc_attr( $yx_ctx ) . '" data-pdf="' . ( ! empty( $opt['pdf'] ) ? '1' : '0' ) . '">' . esc_html( $cell[1] ) . '</button>';
					break;
				default:
					echo esc_html( (string) $cell[1] );
			}
			echo '</' . $tag . '>'; // phpcs:ignore WordPress.Security.EscapeOutput -- fixed tag.
		endforeach;
		?>
		</tr>
	<?php endforeach; ?>
	</tbody>
</table>
</div>
<nav class="yxf-pager" data-yx-pager hidden aria-label="<?php esc_attr_e( 'Pages', 'yalla-exams' ); ?>"></nav>
