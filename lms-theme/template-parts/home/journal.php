<?php
/**
 * Front page: latest journal posts. $args (from the Elementor widget) can set
 * the texts, how many posts, a category and the button label.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_a   = wp_parse_args(
	isset( $args ) ? (array) $args : array(),
	array(
		'count'    => 3,
		'category' => 0,
		'eyebrow'  => yalla_theme_copy( 'journal_eyebrow' ),
		'title'    => yalla_theme_copy( 'journal_title' ),
		'button'   => __( 'All articles', 'yalla' ),
		'hid'      => 'yl-h-journal',
	)
);
$yalla_ids = get_posts(
	array(
		'post_type'           => 'post',
		'posts_per_page'      => max( 1, min( 12, (int) $yalla_a['count'] ) ),
		'cat'                 => (int) $yalla_a['category'],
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
<section class="yl-sec yl-wrap yl-home-journal" aria-labelledby="<?php echo esc_attr( $yalla_a['hid'] ); ?>">
	<?php
	yalla_theme_section_head(
		array(
			'id'      => $yalla_a['hid'],
			'eyebrow' => $yalla_a['eyebrow'],
			'title'   => $yalla_a['title'],
			'actions' => $yalla_blog && $yalla_a['button'] ? yalla_theme_button( $yalla_a['button'], get_permalink( $yalla_blog ), 'is-line is-sm', 'arrow-right' ) : '',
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
