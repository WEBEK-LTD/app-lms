<?php
/**
 * One number as a tile ([yalla_exams_stat layout="tile"], Stat number widget, points).
 *
 * @var array  $a     Attributes.
 * @var string $value Value.
 * @var string $label What it is.
 * @var string $icon  Icon ('' none).
 * @var string $note  Small line under it.
 * @package YallaExams
 */

use YallaExams\Core\UI;

defined( 'ABSPATH' ) || exit;
?>
<div class="yxf-stat">
	<?php if ( '' !== $icon ) : ?>
	<span class="yxf-stat-ic" aria-hidden="true"><?php UI::e_icon( $icon, 22 ); ?></span>
	<?php endif; ?>
	<div><b class="yxf-stat-n"><?php echo esc_html( $value ); ?></b><span class="yxf-stat-l"><?php echo esc_html( $label ); ?></span>
	<?php if ( '' !== $note ) : ?>
	<span class="yxf-stat-x"><?php echo esc_html( $note ); ?></span>
	<?php endif; ?>
	</div>
</div>
