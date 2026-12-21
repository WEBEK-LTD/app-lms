<?php
/**
 * Ruban: the home page (docs/RUBAN.md §6). Stage 1: the send sentence with
 * its trays, the result seal, the stage with the hero product, and what
 * can reach the recipient on the chosen day. Later stages add moments,
 * tags, the flash band, best sellers, the shop, reviews, the app and the
 * footer.
 *
 * Without JavaScript the sentence still shows the visitor's answers and the
 * page lists what can arrive; the script makes every blank live.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

get_header();

$rb_st = yf_rb_state();
?>
<div class="rb-home" data-rb-home data-rb-ribbon-root<?php echo yf_rb_runs_attr(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>>
	<?php
	// The hero and what can arrive today, then each stage 2 section: its own part (template-parts/ruban/home/<id>.php).
	yf_part( 'ruban/home/hero', array( 'state' => $rb_st ) );
	yf_part( 'ruban/home/today', array( 'state' => $rb_st ) );
	?>
	<?php
	// Stage 2 sections, each its own part (template-parts/ruban/home/<id>.php), drawn when present.
	foreach ( yf_rb_home_sections() as $rb_sec ) {
		if ( is_readable( YF_DIR . 'template-parts/ruban/home/' . $rb_sec . '.php' ) ) {
			yf_part( 'ruban/home/' . $rb_sec, array( 'state' => $rb_st ) );
		}
	}
	?>
</div>
<?php
get_footer();
