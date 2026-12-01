<?php
/**
 * Template Name: Legal (privacy, terms, refunds)
 *
 * A contents list built from the page's H2 headings, a tab row linking the
 * other legal pages, the last-updated date and reading time.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

the_post();
$yalla_toc   = yalla_theme_toc( get_the_ID() );
$yalla_pages = get_posts(
	array(
		'post_type'      => 'page',
		'post_status'    => 'publish',
		'posts_per_page' => 8,
		'orderby'        => 'menu_order title',
		'order'          => 'ASC',
		'meta_key'       => '_wp_page_template', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- a handful of pages.
		'meta_value'     => 'page-templates/legal.php', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value
	)
);
$yalla_tabs  = '';
if ( count( $yalla_pages ) > 1 ) {
	$yalla_tabs = '<nav class="yl-pills" aria-label="' . esc_attr__( 'Legal pages', 'yalla' ) . '">';
	foreach ( $yalla_pages as $yalla_p ) {
		$yalla_on    = get_the_ID() === $yalla_p->ID;
		$yalla_tabs .= '<a href="' . esc_url( get_permalink( $yalla_p ) ) . '"' . ( $yalla_on ? ' class="on" aria-current="page"' : '' ) . '>' . esc_html( get_the_title( $yalla_p ) ) . '</a>';
	}
	$yalla_tabs .= '</nav>';
}
$yalla_meta = '<p class="yl-legal-meta"><span class="yl-chip is-panel">' . yalla_theme_icon( 'calendar', 14 ) . esc_html( sprintf( /* translators: %s: date */ __( 'Last updated: %s', 'yalla' ), get_the_modified_date() ) ) . '</span><span class="yl-chip is-panel">' . yalla_theme_icon( 'clock', 14 ) . esc_html( sprintf( /* translators: %d: minutes */ __( '%d min read', 'yalla' ), yalla_theme_reading_time( get_the_ID() ) ) ) . '</span></p>';
get_header(
	null,
	array(
		'head'    => 'page',
		'crumbs'  => array( array( get_the_title(), '' ) ),
		'eyebrow' => __( 'Legal', 'yalla' ),
		'title'   => get_the_title(),
		'lead'    => has_excerpt() ? get_the_excerpt() : '',
		'meta'    => $yalla_meta,
		'aside'   => $yalla_tabs,
	)
);
?>
<div class="yl-wrap yl-sec-sm yl-legal">
	<?php if ( $yalla_toc ) : ?>
	<aside class="yl-legal-toc yl-card">
		<nav aria-labelledby="yl-ltoc">
			<p class="yl-eb" id="yl-ltoc"><?php esc_html_e( 'On this page', 'yalla' ); ?></p>
			<ol>
				<?php foreach ( $yalla_toc as $yalla_i => $yalla_t ) : ?>
				<li><a href="#<?php echo esc_attr( $yalla_t['id'] ); ?>"><span><?php echo esc_html( sprintf( '%02d', $yalla_i + 1 ) ); ?></span><?php echo esc_html( $yalla_t['text'] ); ?></a></li>
				<?php endforeach; ?>
			</ol>
		</nav>
	</aside>
	<?php endif; ?>
	<article class="yl-prose yl-entry yl-legal-body">
		<?php the_content(); ?>
		<p class="yl-legal-end yl-card"><span class="yl-mut yl-sm"><?php echo esc_html( sprintf( /* translators: %s: date */ __( 'Effective %s', 'yalla' ), get_the_modified_date() ) ); ?></span><a class="yl-sm" href="#main"><?php esc_html_e( 'Back to top', 'yalla' ); ?><?php yalla_theme_e_icon( 'arrow-up', 14 ); ?></a></p>
	</article>
</div>
<?php
get_footer();
