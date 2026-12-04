<?php
/**
 * Lists and grids of exams ([yalla_exams_list], Exam list widget).
 *
 * @var array  $a      Attributes.
 * @var array  $cards  Exams (Data::exam_card()).
 * @var string $layout grid | list | table | compact.
 * @var int    $cols   Columns of the grid.
 * @var bool   $search Search box.
 * @var bool   $filter Category filter.
 * @var array  $cats   Categories in the list: id => name.
 * @var bool   $image  Pictures.
 * @var bool   $meta   Facts under the title.
 * @var int    $per    Exams per page (0: all on one page).
 * @var string $title  Heading.
 * @package YallaExams
 */

use YallaExams\Core\UI;
use YallaExams\Frontend\Charts;
use YallaExams\Frontend\View;

defined( 'ABSPATH' ) || exit;

$yx_meta  = function ( $c ) {
	$out = array();
	if ( $c['questions'] ) {
		/* translators: %d: number of questions */
		$out[] = array( 'list-checks', sprintf( _n( '%d question', '%d questions', $c['questions'], 'yalla-exams' ), $c['questions'] ) );
	}
	if ( $c['minutes'] ) {
		/* translators: %d: minutes */
		$out[] = array( 'timer', sprintf( __( '%d min', 'yalla-exams' ), $c['minutes'] ) );
	}
	if ( null !== $c['rating']['avg'] ) {
		$out[] = array( 'star-fill', Charts::num( $c['rating']['avg'] ) );
	}
	if ( $c['taken'] ) {
		/* translators: %d: number of attempts */
		$out[] = array( 'users', sprintf( _n( '%d taken', '%d taken', $c['taken'], 'yalla-exams' ), $c['taken'] ) );
	}
	return $out;
};
$yx_attrs = function ( $c ) {
	return ' data-yx-item data-title="' . esc_attr( mb_strtolower( $c['title'] . ' ' . $c['excerpt'] ) ) . '" data-cats="' . esc_attr( implode( ' ', array_keys( $c['cats'] ) ) ) . '"';
};

echo View::head( $title ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside.

if ( ! $cards ) {
	echo View::blank( __( 'No exams to show yet', 'yalla-exams' ), __( 'Published exams show here.', 'yalla-exams' ), 'clipboard-check' ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside.
	return;
}
?>
<?php if ( $search || $filter ) : ?>
<div class="yxf-tools">
	<?php if ( $search ) : ?>
	<label class="yxf-search"><?php UI::e_icon( 'search', 18 ); ?><span class="yxf-sr"><?php esc_html_e( 'Search exams', 'yalla-exams' ); ?></span><input type="search" data-yx-search placeholder="<?php esc_attr_e( 'Search exams', 'yalla-exams' ); ?>" autocomplete="off"></label>
	<?php endif; ?>
	<?php if ( $filter ) : ?>
	<div class="yxf-chips" role="group" aria-label="<?php esc_attr_e( 'Categories', 'yalla-exams' ); ?>">
		<button type="button" class="yxf-chip is-on" data-yx-cat="" aria-pressed="true"><?php esc_html_e( 'All', 'yalla-exams' ); ?></button>
		<?php foreach ( $cats as $yx_id => $yx_name ) : ?>
		<button type="button" class="yxf-chip" data-yx-cat="<?php echo esc_attr( $yx_id ); ?>" aria-pressed="false"><?php echo esc_html( $yx_name ); ?></button>
		<?php endforeach; ?>
	</div>
	<?php endif; ?>
</div>
<?php endif; ?>

<?php if ( 'table' === $layout ) : ?>
<div class="yxf-tbl-wrap"><table class="yxf-tbl yxf-stack" data-yx-list data-per="<?php echo esc_attr( $per ); ?>">
	<thead><tr><th scope="col"><?php esc_html_e( 'Exam', 'yalla-exams' ); ?></th><th scope="col"><?php esc_html_e( 'Category', 'yalla-exams' ); ?></th><th scope="col" class="num"><?php esc_html_e( 'Questions', 'yalla-exams' ); ?></th><th scope="col" class="num"><?php esc_html_e( 'Time', 'yalla-exams' ); ?></th><th scope="col" class="num"><?php esc_html_e( 'Taken', 'yalla-exams' ); ?></th></tr></thead>
	<tbody>
	<?php foreach ( $cards as $c ) : ?>
		<tr<?php echo $yx_attrs( $c ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped in the closure. ?>><th scope="row"><a href="<?php echo esc_url( $c['url'] ); ?>"><?php echo esc_html( $c['title'] ); ?></a></th><td data-label="<?php esc_attr_e( 'Category', 'yalla-exams' ); ?>"><?php echo esc_html( $c['cats'] ? implode( ', ', $c['cats'] ) : '—' ); ?></td><td class="num" data-label="<?php esc_attr_e( 'Questions', 'yalla-exams' ); ?>"><?php echo esc_html( (string) $c['questions'] ); ?></td><td class="num" data-label="<?php esc_attr_e( 'Time', 'yalla-exams' ); ?>"><?php echo $c['minutes'] ? esc_html( sprintf( /* translators: %d: minutes */ __( '%d min', 'yalla-exams' ), $c['minutes'] ) ) : '—'; ?></td><td class="num" data-label="<?php esc_attr_e( 'Taken', 'yalla-exams' ); ?>"><?php echo esc_html( (string) $c['taken'] ); ?></td></tr>
	<?php endforeach; ?>
	</tbody>
</table></div>
<?php elseif ( 'compact' === $layout ) : ?>
<ol class="yxf-compact" data-yx-list data-per="<?php echo esc_attr( $per ); ?>">
	<?php foreach ( $cards as $c ) : ?>
	<li<?php echo $yx_attrs( $c ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped in the closure. ?>><a href="<?php echo esc_url( $c['url'] ); ?>"><?php echo esc_html( $c['title'] ); ?></a><span><?php echo esc_html( implode( ' · ', wp_list_pluck( $yx_meta( $c ), 1 ) ) ); ?></span></li>
	<?php endforeach; ?>
</ol>
<?php else : ?>
<ul class="yxf-cards <?php echo 'list' === $layout ? 'is-list' : 'yxf-cols-' . (int) $cols; ?>" data-yx-list data-per="<?php echo esc_attr( $per ); ?>">
	<?php foreach ( $cards as $c ) : ?>
	<li class="yxf-card"<?php echo $yx_attrs( $c ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped in the closure. ?>>
		<?php if ( $image ) : ?>
		<a class="yxf-card-img" href="<?php echo esc_url( $c['url'] ); ?>" tabindex="-1" aria-hidden="true">
			<?php if ( $c['image'] ) : ?>
			<img src="<?php echo esc_url( $c['image'] ); ?>" alt="" loading="lazy" decoding="async">
			<?php else : ?>
			<span class="yxf-card-ph"><?php UI::e_icon( 'clipboard-check', 34 ); ?></span>
			<?php endif; ?>
		</a>
		<?php endif; ?>
		<div class="yxf-card-b">
			<?php if ( $c['cats'] ) : ?>
			<p class="yxf-eyebrow"><?php echo esc_html( implode( ' · ', $c['cats'] ) ); ?></p>
			<?php endif; ?>
			<h3 class="yxf-card-t"><a href="<?php echo esc_url( $c['url'] ); ?>"><?php echo esc_html( $c['title'] ); ?></a></h3>
			<?php if ( '' !== $c['excerpt'] ) : ?>
			<p class="yxf-card-x"><?php echo esc_html( $c['excerpt'] ); ?></p>
			<?php endif; ?>
			<?php if ( $meta ) : ?>
			<ul class="yxf-facts">
				<?php foreach ( $yx_meta( $c ) as $m ) : ?>
				<li><?php UI::e_icon( $m[0], 15 ); ?><span><?php echo esc_html( $m[1] ); ?></span></li>
				<?php endforeach; ?>
			</ul>
			<?php endif; ?>
		</div>
		<div class="yxf-card-f"><a class="yxf-btn yxf-btn-pri" href="<?php echo esc_url( $c['url'] ); ?>"><?php esc_html_e( 'Start exam', 'yalla-exams' ); ?><span class="yxf-sr">: <?php echo esc_html( $c['title'] ); ?></span><?php UI::e_icon( is_rtl() ? 'arrow-left' : 'arrow-right', 16 ); ?></a></div>
	</li>
	<?php endforeach; ?>
</ul>
<?php endif; ?>
<p class="yxf-none" data-yx-none hidden><?php esc_html_e( 'No exams match.', 'yalla-exams' ); ?></p>
<nav class="yxf-pager" data-yx-pager hidden aria-label="<?php esc_attr_e( 'Pages', 'yalla-exams' ); ?>"></nav>
