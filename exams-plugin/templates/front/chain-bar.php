<?php
/**
 * The bar on an exam page opened from a chain.
 *
 * @var array  $c    Chain rules.
 * @var array  $p    Progress.
 * @var int    $pos  This exam's step (1-based).
 * @var int    $exam This exam.
 * @var string $back The chain's page ('' when unknown).
 * @package YallaExams
 */

use YallaExams\Core\UI;
use YallaExams\Frontend\Frontend;

defined( 'ABSPATH' ) || exit;

$yx_next = null;
foreach ( $p['steps'] as $i => $s ) {
	if ( $i + 1 === $pos + 1 ) {
		$yx_next = $s;
	}
}
?>
<nav class="yxf yxf-chainbar<?php echo Frontend::academy() ? ' yxf-ac' : ''; ?>" aria-label="<?php esc_attr_e( 'Exam chain', 'yalla-exams' ); ?>">
	<div class="yxf-chainbar-in">
		<span class="yxf-chainbar-ic" aria-hidden="true"><?php UI::e_icon( 'list-ordered', 18 ); ?></span>
		<p><b><?php echo esc_html( $c['title'] ); ?></b> <span><?php echo esc_html( sprintf( /* translators: 1: step 2: steps */ __( 'Exam %1$d of %2$d', 'yalla-exams' ), $pos, count( $p['steps'] ) ) ); ?></span></p>
		<ol class="yxf-chainbar-dots" aria-hidden="true">
			<?php foreach ( $p['steps'] as $i => $s ) : ?>
			<li class="<?php echo esc_attr( ( $s['done'] ? 'is-done' : '' ) . ( $i + 1 === $pos ? ' is-here' : '' ) ); ?>"></li>
			<?php endforeach; ?>
		</ol>
		<?php if ( '' !== $back ) : ?>
		<a class="yxf-btn yxf-btn-sm yxf-btn-ghost" href="<?php echo esc_url( $back ); ?>"><?php esc_html_e( 'Back to the chain', 'yalla-exams' ); ?></a>
		<?php endif; ?>
		<?php if ( $yx_next ) : ?>
		<a class="yxf-btn yxf-btn-sm yxf-btn-pri" href="<?php echo esc_url( $yx_next['url'] ); ?>"><?php esc_html_e( 'Next exam', 'yalla-exams' ); ?><?php UI::e_icon( is_rtl() ? 'arrow-left' : 'arrow-right', 16 ); ?></a>
		<?php endif; ?>
	</div>
</nav>
