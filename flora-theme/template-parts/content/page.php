<?php
/**
 * A page: title band (with the featured image in an arch), then its content.
 * Pages built with Elementor or the Yalla Editor are drawn full width.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$built = yf_layout_has_builder( get_the_ID() );
$wc    = yf_layout_is_wc_page();
$full  = ! empty( $args['full'] );

if ( $built ) :
	?>
	<div id="post-<?php the_ID(); ?>" <?php post_class( 'yf-built-content' ); ?>>
		<?php the_content(); ?>
	</div>
	<?php
	return;
endif;

yf_part(
	'layout/title-band',
	array(
		'title' => yf_layout_title_html(),
		'lead'  => has_excerpt() ? wp_strip_all_tags( get_the_excerpt() ) : '',
		'image' => ( ! $wc && has_post_thumbnail() ) ? (int) get_post_thumbnail_id() : 0,
		'bot'   => $wc ? '' : 'rose',
		'class' => $wc ? 'yf-band--compact' : '',
	)
);
?>
<div id="post-<?php the_ID(); ?>" <?php post_class( 'yf-page' ); ?>>
	<div class="<?php echo ( $wc || $full ) ? 'yf-wrap' : 'yf-wrap yf-wrap--narrow'; ?> yf-page__body <?php echo $wc ? 'yf-wc-page' : 'yf-prose'; ?>">
		<?php
		the_content();
		wp_link_pages(
			array(
				'before' => '<nav class="yf-pager yf-pager--inline"><span>' . esc_html__( 'Pages:', 'yalla-flora' ) . '</span>',
				'after'  => '</nav>',
			)
		);
		?>
	</div>
</div>
<?php
if ( ! $wc && ( comments_open() || get_comments_number() ) ) {
	comments_template();
}
