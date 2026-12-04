<?php
/**
 * A card with one chart or more (progress, results by score, activity).
 *
 * @var array  $a      Attributes.
 * @var string $title  Heading.
 * @var string $sub    Line under it.
 * @var array  $charts [ [ name, HTML ('' = no data) ] ].
 * @var string $empty  Text when there is nothing to draw.
 * @package YallaExams
 */

use YallaExams\Frontend\View;

defined( 'ABSPATH' ) || exit;
?>
<div class="yxf-panel">
<?php
echo View::head( $title, $sub ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside.
foreach ( $charts as $c ) {
	if ( '' !== $c[0] && count( $charts ) > 1 ) {
		echo '<h3 class="yxf-h3">' . esc_html( $c[0] ) . '</h3>';
	}
	echo '' !== $c[1] ? $c[1] : View::blank( '' !== $empty ? $empty : __( 'Nothing to show yet', 'yalla-exams' ), '', 'bar-chart' ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped by Charts and View.
}
?>
</div>
