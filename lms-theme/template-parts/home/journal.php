<?php
/**
 * Front page: latest journal posts.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_ids = get_posts(
	array(
		'post_type'           => 'post',
		'posts_per_page'      => 3,
		'fields'              => 'ids',
		'no_found_rows'       => true,
		'ignore_sticky_posts' => true,
	)
);
if ( ! $yalla_ids ) {
	return;
}
$yalla_blog = (int) get_option( 'page_for_posts' );
?>
<section class="yl-sec yl-wrap yl-home-journal" aria-labelledby="yl-h-journal">
	<?php
	yalla_theme_section_head(
		array(
			'id'      => 'yl-h-journal',
			'eyebrow' => yalla_theme_copy( 'journal_eyebrow' ),
			'title'   => yalla_theme_copy( 'journal_title' ),
			'actions' => $yalla_blog ? yalla_theme_button( __( 'All articles', 'yalla' ), get_permalink( $yalla_blog ), 'is-line is-sm', 'arrow-right' ) : '',
		)
	);
	?>
	<div class="yl-grid g3">
		<?php
		foreach ( $yalla_ids as $yalla_id ) {
			get_template_part( 'template-parts/cards/post', null, array( 'id' => $yalla_id ) );
		}
		?>
	</div>
</section>
