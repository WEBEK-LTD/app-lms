<?php
/**
 * Category pills for the journal.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_ac_cats = get_categories(
	array(
		'orderby'    => 'count',
		'order'      => 'DESC',
		'hide_empty' => true,
		'number'     => 8,
		'exclude'    => array( (int) get_option( 'default_category' ) ),
	)
);
if ( ! $yalla_ac_cats ) {
	return;
}
$yalla_ac_blog_id  = (int) get_option( 'page_for_posts' );
$yalla_ac_blog_url = $yalla_ac_blog_id ? get_permalink( $yalla_ac_blog_id ) : home_url( '/' );
$yalla_ac_current  = is_category() ? get_queried_object_id() : 0;
?>
<nav class="yac-pills" aria-label="<?php esc_attr_e( 'Article categories', 'yalla' ); ?>">
	<a class="yac-pill<?php echo $yalla_ac_current ? '' : ' is-active'; ?>" href="<?php echo esc_url( $yalla_ac_blog_url ); ?>"<?php echo $yalla_ac_current ? '' : ' aria-current="page"'; ?>><?php esc_html_e( 'All', 'yalla' ); ?></a>
	<?php foreach ( $yalla_ac_cats as $yalla_ac_cat ) : ?>
		<a class="yac-pill<?php echo $yalla_ac_current === $yalla_ac_cat->term_id ? ' is-active' : ''; ?>" href="<?php echo esc_url( get_category_link( $yalla_ac_cat ) ); ?>"<?php echo $yalla_ac_current === $yalla_ac_cat->term_id ? ' aria-current="page"' : ''; ?>><?php echo esc_html( $yalla_ac_cat->name ); ?></a>
	<?php endforeach; ?>
</nav>
