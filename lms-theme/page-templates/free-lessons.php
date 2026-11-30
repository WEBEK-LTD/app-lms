<?php
/**
 * Template Name: Free lessons
 *
 * Every lesson marked as a free preview in a published course.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

the_post();
$yalla_all  = yalla_theme_free_lessons();
$yalla_cat  = isset( $_GET['subject'] ) ? sanitize_key( wp_unslash( $_GET['subject'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only filter.
$yalla_list = $yalla_cat ? array_values(
	array_filter(
		$yalla_all,
		function ( $l ) use ( $yalla_cat ) {
			return has_term( $yalla_cat, 'yl_course_category', $l['course'] );
		}
	)
) : $yalla_all;
$yalla_secs = array_sum( wp_list_pluck( $yalla_all, 'runtime' ) );
$yalla_inst = array();
foreach ( $yalla_all as $yalla_l ) {
	$yalla_inst[ (int) get_post_field( 'post_author', $yalla_l['course'] ) ] = true;
}
$yalla_first = $yalla_all ? $yalla_all[0] : null;
ob_start();
if ( $yalla_first ) :
	$yalla_fc = has_post_thumbnail( $yalla_first['id'] ) ? $yalla_first['id'] : $yalla_first['course'];
	?>
<a class="yl-freehero" href="<?php echo esc_url( $yalla_first['url'] ); ?>">
	<?php yalla_theme_media( $yalla_fc, 'yalla-card', 'yl-freehero-media', '<span class="yl-play is-lg" aria-hidden="true">' . yalla_theme_icon( 'play', 26 ) . '</span>' ); ?>
	<span class="yl-freehero-cap"><small><?php esc_html_e( 'Start here', 'yalla' ); ?></small><b><?php echo esc_html( $yalla_first['title'] ); ?></b></span>
	<?php if ( $yalla_first['runtime'] ) : ?>
	<span class="yl-dur"><?php echo esc_html( yalla_theme_clock( $yalla_first['runtime'] ) ); ?></span>
	<?php endif; ?>
</a>
	<?php
endif;
$yalla_aside = ob_get_clean();
ob_start();
?>
<dl class="yl-stats is-inline">
	<div><dt><?php esc_html_e( 'Free lessons', 'yalla' ); ?></dt><dd><?php echo esc_html( yalla_theme_num( count( $yalla_all ) ) ); ?></dd></div>
	<?php if ( $yalla_secs ) : ?>
	<div><dt><?php esc_html_e( 'Of video', 'yalla' ); ?></dt><dd><?php echo esc_html( yalla_theme_runtime( $yalla_secs ) ); ?></dd></div>
	<?php endif; ?>
	<div><dt><?php esc_html_e( 'Instructors', 'yalla' ); ?></dt><dd><?php echo esc_html( yalla_theme_num( count( $yalla_inst ) ) ); ?></dd></div>
</dl>
<?php
$yalla_meta = ob_get_clean();
$yalla_btns = '';
if ( $yalla_first ) {
	$yalla_btns .= yalla_theme_button( __( 'Start watching', 'yalla' ), $yalla_first['url'], 'is-cta', 'arrow' );
}
if ( ! is_user_logged_in() ) {
	$yalla_btns .= yalla_theme_button( __( 'Create a free account', 'yalla' ), wp_registration_url(), 'is-ghost' );
}
get_header(
	null,
	array(
		'head'    => 'page',
		'eyebrow' => __( 'No card, no trial — just watch', 'yalla' ),
		'title'   => get_the_title(),
		'lead'    => has_excerpt() ? get_the_excerpt() : __( 'Full lessons from our courses, open to everyone. Watch, follow along and see how each instructor teaches before you enrol.', 'yalla' ),
		'aside'   => $yalla_aside,
		'meta'    => '<div class="yl-row yl-hero-btns">' . $yalla_btns . '</div>' . $yalla_meta,
	)
);
$yalla_cats = yalla_theme_course_categories( 8 );
?>
<div class="yl-wrap yl-sec-sm">
	<?php if ( $yalla_cats ) : ?>
	<div class="yl-bar-row">
		<nav class="yl-pills is-light" aria-label="<?php esc_attr_e( 'Subjects', 'yalla' ); ?>">
			<a href="<?php echo esc_url( get_permalink() ); ?>"<?php echo $yalla_cat ? '' : ' class="on" aria-current="page"'; ?>><?php esc_html_e( 'All subjects', 'yalla' ); ?> <small><?php echo (int) count( $yalla_all ); ?></small></a>
			<?php foreach ( $yalla_cats as $yalla_c ) : ?>
			<a href="<?php echo esc_url( add_query_arg( 'subject', $yalla_c->slug, get_permalink() ) ); ?>"<?php echo $yalla_cat === $yalla_c->slug ? ' class="on" aria-current="page"' : ''; ?>><?php echo esc_html( $yalla_c->name ); ?></a>
			<?php endforeach; ?>
		</nav>
	</div>
	<?php endif; ?>
	<?php if ( $yalla_list ) : ?>
	<div class="yl-grid g3">
		<?php
		foreach ( $yalla_list as $yalla_l ) {
			get_template_part( 'template-parts/cards/lesson', null, array( 'lesson' => $yalla_l ) );
		}
		?>
	</div>
	<?php else : ?>
		<?php get_template_part( 'template-parts/empty' ); ?>
	<?php endif; ?>
	<?php if ( get_the_content() ) : ?>
	<div class="yl-prose yl-entry yl-sec-sm"><?php the_content(); ?></div>
	<?php endif; ?>
	<?php if ( ! is_user_logged_in() ) : ?>
	<section class="yl-banner yl-panel-card yl-signup">
		<div>
			<p class="yl-eb is-hi"><?php esc_html_e( 'Free account', 'yalla' ); ?></p>
			<h2 class="yl-h2"><?php echo yalla_theme_accent( __( 'Save your place. {Keep your notes.}', 'yalla' ), 'yl-hi' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by yalla_theme_accent(). ?></h2>
			<ul class="yl-ticks">
				<li><?php yalla_theme_e_icon( 'check', 16 ); ?><?php esc_html_e( 'Pick up every lesson where you stopped', 'yalla' ); ?></li>
				<li><?php yalla_theme_e_icon( 'check', 16 ); ?><?php esc_html_e( 'Save courses to your wishlist', 'yalla' ); ?></li>
				<li><?php yalla_theme_e_icon( 'check', 16 ); ?><?php esc_html_e( 'Get reminders before live classes', 'yalla' ); ?></li>
			</ul>
		</div>
		<div class="yl-row">
			<?php echo yalla_theme_button( __( 'Sign up free', 'yalla' ), wp_registration_url(), 'is-cta' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
			<?php echo yalla_theme_button( __( 'Log in', 'yalla' ), wp_login_url( get_permalink() ), 'is-ghost' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		</div>
	</section>
	<?php endif; ?>
</div>
<?php
get_footer();
