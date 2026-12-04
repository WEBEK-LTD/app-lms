<?php
/**
 * Exam categories ([yalla_exam_categories], Exam categories widget).
 *
 * @var array  $a     Attributes.
 * @var array  $items [ { id, name, desc, count, url } ].
 * @var string $title Heading.
 * @var bool   $desc  Show descriptions.
 * @var int    $cols  Columns.
 * @package YallaExams
 */

use YallaExams\Core\UI;
use YallaExams\Frontend\View;

defined( 'ABSPATH' ) || exit;

echo View::head( $title ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside.
if ( ! $items ) {
	echo View::blank( __( 'No exam categories yet', 'yalla-exams' ), '', 'folder' ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside.
	return;
}
?>
<ul class="yxf-cats yxf-cols-<?php echo (int) $cols; ?>">
	<?php foreach ( $items as $c ) : ?>
	<li><a class="yxf-cat" href="<?php echo esc_url( $c['url'] ); ?>">
		<span class="yxf-cat-ic" aria-hidden="true"><?php UI::e_icon( 'folder', 22 ); ?></span>
		<span class="yxf-cat-b"><b><?php echo esc_html( $c['name'] ); ?></b>
		<?php if ( $desc && '' !== $c['desc'] ) : ?>
		<span class="yxf-cat-d"><?php echo esc_html( wp_trim_words( $c['desc'], 18, '…' ) ); ?></span>
		<?php endif; ?>
		<span class="yxf-cat-n"><?php echo esc_html( sprintf( /* translators: %d: number of exams */ _n( '%d exam', '%d exams', $c['count'], 'yalla-exams' ), $c['count'] ) ); ?></span></span>
		<span class="yxf-cat-go" aria-hidden="true"><?php UI::e_icon( is_rtl() ? 'arrow-left' : 'arrow-right', 18 ); ?></span>
	</a></li>
	<?php endforeach; ?>
</ul>
