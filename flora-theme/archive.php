<?php
/**
 * Archives (categories, tags, authors, dates) of the journal.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

get_header();

$yf_eyebrow = __( 'Journal', 'yalla-flora' );
if ( is_category() ) {
	$yf_eyebrow = __( 'Journal · Topic', 'yalla-flora' );
} elseif ( is_tag() ) {
	$yf_eyebrow = __( 'Journal · Tag', 'yalla-flora' );
} elseif ( is_author() ) {
	$yf_eyebrow = __( 'Journal · Written by', 'yalla-flora' );
} elseif ( is_date() ) {
	$yf_eyebrow = __( 'Journal · Archive', 'yalla-flora' );
}

yf_part(
	'layout/title-band',
	array(
		'eyebrow'   => $yf_eyebrow,
		'title'     => yf_accent( wp_strip_all_tags( get_the_archive_title() ) ),
		'lead_html' => get_the_archive_description(),
		'extra'     => ( is_category() || is_tag() ) ? yf_get_part( 'content/cat-chips' ) : '',
		'bot'       => 'olive',
	)
);
?>
<div class="yf-section yf-section--tight">
	<div class="yf-wrap">
		<?php if ( have_posts() ) : ?>
			<div class="yf-posts">
				<?php
				$yf_i = 0;
				while ( have_posts() ) :
					the_post();
					yf_part(
						'content/card',
						array(
							'post'    => get_post(),
							'variant' => ( 0 === $yf_i && ! is_paged() ) ? 'lead' : 'std',
							'heading' => 'h2',
						)
					);
					++$yf_i;
				endwhile;
				?>
			</div>
			<?php echo yf_layout_pagination(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		<?php else : ?>
			<?php yf_part( 'content/none' ); ?>
		<?php endif; ?>
	</div>
</div>
<?php
get_footer();
