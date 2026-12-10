<?php
/**
 * Journal categories as chips under the title band.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$cats = get_categories(
	array(
		'hide_empty' => true,
		'number'     => 8,
		'orderby'    => 'count',
		'order'      => 'DESC',
	)
);
if ( count( $cats ) < 2 ) {
	return;
}
$current = is_category() ? (int) get_queried_object_id() : 0;
$all     = (int) get_option( 'page_for_posts' ) ? get_permalink( (int) get_option( 'page_for_posts' ) ) : home_url( '/' );
?>
<ul class="yf-chips yf-band__chips">
	<li><a class="yf-chip<?php echo $current ? '' : ' is-on'; ?>" href="<?php echo esc_url( $all ); ?>"<?php echo $current ? '' : ' aria-current="page"'; ?>><?php esc_html_e( 'All stories', 'yalla-flora' ); ?></a></li>
	<?php foreach ( $cats as $c ) : ?>
		<li><a class="yf-chip<?php echo $current === (int) $c->term_id ? ' is-on' : ''; ?>" href="<?php echo esc_url( get_category_link( $c ) ); ?>"<?php echo $current === (int) $c->term_id ? ' aria-current="page"' : ''; ?>><?php echo esc_html( $c->name ); ?></a></li>
	<?php endforeach; ?>
</ul>
