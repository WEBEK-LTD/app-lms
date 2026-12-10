<?php
/**
 * Majorelle page: its stored sections (docs/MAJORELLE.md) when it has them;
 * a builder's layout full width; otherwise a title band and the text.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$sections = yf_mj_page_sections( get_the_ID() );
$built    = yf_layout_has_builder( get_the_ID() );
$wc       = yf_layout_is_wc_page();

if ( $sections && ! $built ) :
	?>
	<div id="post-<?php the_ID(); ?>" <?php post_class( 'mj-page' ); ?>>
		<?php yf_mj_sections( $sections ); ?>
	</div>
	<?php
	return;
endif;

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
		'wc'    => $wc,
	)
);
?>
<div id="post-<?php the_ID(); ?>" <?php post_class( 'mj-page' ); ?>>
	<div class="mj-wrap <?php echo $wc ? 'mj-wc-page' : 'mj-wrap--narrow mj-body mj-page__text'; ?>">
		<?php
		the_content();
		wp_link_pages();
		?>
	</div>
</div>
<?php
if ( ! $wc && ( comments_open() || get_comments_number() ) ) {
	comments_template();
}
