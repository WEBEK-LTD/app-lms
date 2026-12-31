<?php
/**
 * Fluent, front page: the newest articles.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_ids = get_posts(
	array(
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
<section class="fl-sec fl-journal">
	<div class="fl-wrap">
		<?php yalla_fl_head( 'journal', $yalla_blog ? yalla_fl_btn( __( 'All articles', 'yalla' ), get_permalink( $yalla_blog ), 'line' ) : '' ); ?>
		<div class="fl-posts"><?php array_map( 'yalla_fl_post', $yalla_ids ); ?></div>
	</div>
</section>
