<?php
/**
 * Author page: an instructor profile when the person teaches (bio, numbers,
 * courses, reviews), the post archive otherwise.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_u = get_queried_object();
if ( ! $yalla_u instanceof WP_User || ! in_array( (int) $yalla_u->ID, yalla_theme_instructor_ids(), true ) ) {
	get_template_part( 'home' );
	return;
}
$yalla_uid  = (int) $yalla_u->ID;
$yalla_st   = yalla_theme_instructor_stats( $yalla_uid );
$yalla_list = yalla_theme_template_url( 'page-templates/instructors.php' );
get_header(
	null,
	array(
		'head'   => 'instructor',
		'user'   => $yalla_uid,
		'crumbs' => array_filter( array( $yalla_list ? array( __( 'Instructors', 'yalla' ), $yalla_list ) : null, array( yalla_theme_person_name( $yalla_u ), '' ) ) ),
	)
);
$yalla_reviews = $yalla_st['courses'] ? yalla_theme_reviews( 4, 1, $yalla_st['courses'] ) : array();
?>
<div class="yl-wrap yl-profile">
	<div class="yl-profile-main">
		<section class="yl-csec">
			<p class="yl-eb"><?php echo esc_html( sprintf( /* translators: %s: first name */ __( 'About %s', 'yalla' ), $yalla_u->first_name ? $yalla_u->first_name : yalla_theme_person_name( $yalla_u ) ) ); ?></p>
			<?php if ( $yalla_u->description ) : ?>
			<div class="yl-prose"><?php echo wp_kses_post( wpautop( $yalla_u->description ) ); ?></div>
			<?php endif; ?>
		</section>
		<?php if ( $yalla_st['courses'] ) : ?>
		<section class="yl-csec" aria-labelledby="yl-h-pc">
			<?php
			yalla_theme_section_head(
				array(
					'id'      => 'yl-h-pc',
					'eyebrow' => __( 'Courses', 'yalla' ),
					/* translators: %s: name */
					'title'   => sprintf( __( 'Courses by {%s}', 'yalla' ), yalla_theme_person_name( $yalla_u ) ),
				)
			);
			?>
			<div class="yl-grid g2">
				<?php
				foreach ( $yalla_st['courses'] as $yalla_cid ) {
					get_template_part( 'template-parts/cards/course', null, array( 'id' => $yalla_cid ) );
				}
				?>
			</div>
		</section>
		<?php endif; ?>
		<?php if ( $yalla_reviews ) : ?>
		<section class="yl-csec" aria-labelledby="yl-h-pr">
			<?php
			yalla_theme_section_head(
				array(
					'id'      => 'yl-h-pr',
					'eyebrow' => __( 'Reviews', 'yalla' ),
					'title'   => __( 'What students {say.}', 'yalla' ),
				)
			);
			?>
			<div class="yl-grid g2">
				<?php
				foreach ( $yalla_reviews as $yalla_r ) {
					get_template_part(
						'template-parts/cards/review',
						null,
						array(
							'review' => $yalla_r,
							'time'   => true,
						)
					);
				}
				?>
			</div>
		</section>
		<?php endif; ?>
	</div>
	<aside class="yl-profile-side">
		<div class="yl-card yl-glance">
			<p class="yl-eb"><?php esc_html_e( 'At a glance', 'yalla' ); ?></p>
			<dl>
				<div><dt><?php esc_html_e( 'Students', 'yalla' ); ?></dt><dd><?php echo esc_html( yalla_theme_num( $yalla_st['students'] ) ); ?></dd></div>
				<div><dt><?php esc_html_e( 'Courses', 'yalla' ); ?></dt><dd><?php echo esc_html( yalla_theme_num( count( $yalla_st['courses'] ) ) ); ?></dd></div>
				<div><dt><?php esc_html_e( 'Average rating', 'yalla' ); ?></dt><dd><?php echo esc_html( $yalla_st['reviews'] ? yalla_theme_num( $yalla_st['rating'], 1 ) : '–' ); ?></dd></div>
				<div><dt><?php esc_html_e( 'Reviews', 'yalla' ); ?></dt><dd><?php echo esc_html( yalla_theme_num( $yalla_st['reviews'] ) ); ?></dd></div>
			</dl>
		</div>
		<?php if ( $yalla_u->user_url ) : ?>
		<div class="yl-card yl-details">
			<p class="yl-eb"><?php esc_html_e( 'Details', 'yalla' ); ?></p>
			<ul><li><?php yalla_theme_e_icon( 'link', 16 ); ?><a href="<?php echo esc_url( $yalla_u->user_url ); ?>" rel="noopener"><?php echo esc_html( wp_parse_url( $yalla_u->user_url, PHP_URL_HOST ) ); ?></a></li></ul>
		</div>
		<?php endif; ?>
		<?php
		foreach ( yalla_theme_path_ids( 20 ) as $yalla_pid ) {
			$yalla_p    = yalla_theme_path( $yalla_pid );
			$yalla_mine = array_filter(
				$yalla_p['courses'],
				function ( $c ) use ( $yalla_st ) {
					return in_array( $c['id'], $yalla_st['courses'], true );
				}
			);
			if ( ! $yalla_mine ) {
				continue;
			}
			?>
		<div class="yl-panel-card yl-side-path">
			<p class="yl-eb is-hi"><?php esc_html_e( 'Learning path', 'yalla' ); ?></p>
			<h2 class="yl-h4"><?php echo esc_html( $yalla_p['title'] ); ?></h2>
			<?php if ( $yalla_p['excerpt'] ) : ?>
			<p class="yl-on-mut yl-sm"><?php echo esc_html( wp_trim_words( $yalla_p['excerpt'], 18 ) ); ?></p>
			<?php endif; ?>
			<div class="yl-row yl-between"><b><?php echo esc_html( yalla_theme_money( $yalla_p['price'] ) ); ?></b><?php echo yalla_theme_button( __( 'See the path', 'yalla' ), $yalla_p['url'], 'is-cta is-xs' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></div>
		</div>
			<?php
			break;
		}
		?>
	</aside>
</div>
<?php
get_footer();
