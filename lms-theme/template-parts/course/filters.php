<?php
/**
 * Catalogue filters (a plain GET form; the theme script submits on change).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_f       = $args['filters'];
$yalla_want    = (array) yalla_theme_lms_setting( 'design.preferred_course_filters', array( 'Keyword Search', 'Category', 'Tag', 'Difficulty Level', 'Price Type' ) );
$yalla_term    = is_tax() ? get_queried_object() : null;
$yalla_base    = yalla_theme_courses_url();
$yalla_cats    = in_array( 'Category', $yalla_want, true ) ? yalla_theme_course_categories( 20 ) : array();
$yalla_tags    = in_array( 'Tag', $yalla_want, true ) && taxonomy_exists( 'yl_course_tag' ) ? get_terms(
	array(
		'taxonomy'   => 'yl_course_tag',
		'hide_empty' => true,
		'number'     => 16,
		'orderby'    => 'count',
		'order'      => 'DESC',
	)
) : array();
$yalla_tags    = is_wp_error( $yalla_tags ) ? array() : $yalla_tags;
$yalla_advisor = yalla_theme_template_url( 'page-templates/contact.php' );
?>
<aside class="yl-filters" aria-labelledby="yl-filters-h">
	<details class="yl-filters-box yl-card" open data-yl-filters>
		<summary class="yl-filters-hd"><span id="yl-filters-h"><?php yalla_theme_e_icon( 'filter', 17 ); ?><?php esc_html_e( 'Filters', 'yalla' ); ?></span><a class="yl-sm yl-mut" href="<?php echo esc_url( $yalla_base ); ?>"><?php esc_html_e( 'Clear all', 'yalla' ); ?></a></summary>
		<form method="get" action="<?php echo esc_url( $yalla_base ); ?>" data-yl-filter-form>
			<?php echo yalla_theme_action_fields( $yalla_base, array( 's', in_array( 'Keyword Search', $yalla_want, true ) ? 'post_type' : '', 'yl_cat', 'yl_tag', 'yl_level', 'yl_price', 'yl_sort' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
			<?php if ( in_array( 'Keyword Search', $yalla_want, true ) ) : ?>
			<div class="yl-fgroup">
				<label class="yl-fgroup-t" for="yl-fq"><?php esc_html_e( 'Keyword', 'yalla' ); ?></label>
				<input class="yl-field" type="search" id="yl-fq" name="s" value="<?php echo esc_attr( $yalla_f['q'] ); ?>" placeholder="<?php esc_attr_e( 'Course or topic', 'yalla' ); ?>">
				<input type="hidden" name="post_type" value="yl_course">
			</div>
			<?php endif; ?>
			<?php if ( $yalla_cats ) : ?>
			<fieldset class="yl-fgroup">
				<legend class="yl-fgroup-t"><?php esc_html_e( 'Category', 'yalla' ); ?></legend>
				<?php foreach ( $yalla_cats as $yalla_c ) : ?>
				<label class="yl-check"><input type="checkbox" name="yl_cat[]" value="<?php echo esc_attr( $yalla_c->slug ); ?>" <?php checked( in_array( $yalla_c->slug, $yalla_f['cat'], true ) ); ?> data-yl-autosubmit><span><?php echo esc_html( $yalla_c->name ); ?></span><small><?php echo esc_html( yalla_theme_num( $yalla_c->count ) ); ?></small></label>
				<?php endforeach; ?>
			</fieldset>
			<?php endif; ?>
			<?php if ( in_array( 'Difficulty Level', $yalla_want, true ) ) : ?>
			<fieldset class="yl-fgroup">
				<legend class="yl-fgroup-t"><?php esc_html_e( 'Level', 'yalla' ); ?></legend>
				<?php foreach ( yalla_theme_levels() as $yalla_k => $yalla_label ) : ?>
				<label class="yl-check"><input type="checkbox" name="yl_level[]" value="<?php echo esc_attr( $yalla_k ); ?>" <?php checked( in_array( $yalla_k, $yalla_f['level'], true ) ); ?> data-yl-autosubmit><span><?php echo esc_html( $yalla_label ); ?></span></label>
				<?php endforeach; ?>
			</fieldset>
			<?php endif; ?>
			<?php if ( in_array( 'Price Type', $yalla_want, true ) ) : ?>
			<fieldset class="yl-fgroup">
				<legend class="yl-fgroup-t"><?php esc_html_e( 'Price', 'yalla' ); ?></legend>
				<?php
				foreach ( array(
					''     => __( 'Any', 'yalla' ),
					'free' => __( 'Free', 'yalla' ),
					'paid' => __( 'Paid', 'yalla' ),
				) as $yalla_k => $yalla_label ) :
					?>
				<label class="yl-check is-radio"><input type="radio" name="yl_price" value="<?php echo esc_attr( $yalla_k ); ?>" <?php checked( $yalla_f['price'], $yalla_k ); ?> data-yl-autosubmit><span><?php echo esc_html( $yalla_label ); ?></span></label>
				<?php endforeach; ?>
			</fieldset>
			<?php endif; ?>
			<?php if ( $yalla_tags ) : ?>
			<fieldset class="yl-fgroup">
				<legend class="yl-fgroup-t"><?php esc_html_e( 'Tags', 'yalla' ); ?></legend>
				<div class="yl-tagpick">
				<?php foreach ( $yalla_tags as $yalla_t ) : ?>
					<label><input type="checkbox" name="yl_tag[]" value="<?php echo esc_attr( $yalla_t->slug ); ?>" <?php checked( in_array( $yalla_t->slug, $yalla_f['tag'], true ) ); ?> data-yl-autosubmit><span><?php echo esc_html( $yalla_t->name ); ?></span></label>
				<?php endforeach; ?>
				</div>
			</fieldset>
			<?php endif; ?>
			<?php if ( $yalla_f['sort'] ) : ?>
			<input type="hidden" name="yl_sort" value="<?php echo esc_attr( $yalla_f['sort'] ); ?>">
			<?php endif; ?>
			<button class="yl-btn is-dark is-sm is-wide yl-filters-go" type="submit"><?php esc_html_e( 'Show courses', 'yalla' ); ?></button>
		</form>
	</details>
	<?php if ( $yalla_advisor && 'academy' === yalla_theme_style() ) : ?>
	<div class="yl-advisor yl-panel-card">
		<b><?php esc_html_e( 'Not sure where to start?', 'yalla' ); ?></b>
		<p class="yl-on-mut"><?php esc_html_e( 'Tell us what you want to learn and an advisor will suggest a course or a path.', 'yalla' ); ?></p>
		<?php echo yalla_theme_button( __( 'Talk to an advisor', 'yalla' ), $yalla_advisor, 'is-cta is-sm is-wide' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	</div>
	<?php endif; ?>
</aside>
