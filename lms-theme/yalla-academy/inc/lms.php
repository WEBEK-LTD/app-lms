<?php
/**
 * Yalla LMS in the Yalla Academy look: the course card, the course page's
 * script, and extra student dashboard sections.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Course post type.
 *
 * @return string
 */
function yalla_ac_course_type() {
	return 'yl_course';
}

/**
 * Course card (course list, home page, sliders): photo, category badge,
 * level, title, summary, price and an arrow.
 *
 * @param WP_Post|int $course Course.
 */
function yalla_ac_course_card( $course ) {
	$course = get_post( $course );
	$c      = $course ? yalla_theme_course( $course->ID ) : null;
	if ( ! $c ) {
		return;
	}
	$id   = $c['id'];
	$cat  = $c['cats'] ? $c['cats'][0] : null;
	$tone = $cat && (int) $cat->term_id % 2 ? 'red' : 'navy';
	?>
	<article class="yac-card yac-ccard">
		<a class="yac-ccard__media" href="<?php echo esc_url( $c['url'] ); ?>" tabindex="-1" aria-hidden="true">
			<?php
			if ( has_post_thumbnail( $id ) ) {
				echo get_the_post_thumbnail( $id, 'yac-card', array( 'loading' => 'lazy' ) );
			} else {
				yalla_ac_placeholder();
			}
			?>
		</a>
		<?php if ( $cat ) : ?>
			<span class="yac-tag yac-tag--<?php echo esc_attr( $tone ); ?>"><?php echo esc_html( $cat->name ); ?></span>
		<?php endif; ?>
		<div class="yac-ccard__body">
			<?php if ( $c['level'] ) : ?>
				<div class="yac-ccard__cat"><?php echo esc_html( $c['level'] ); ?></div>
			<?php endif; ?>
			<h3 class="yac-ccard__title"><a href="<?php echo esc_url( $c['url'] ); ?>"><?php echo esc_html( $c['title'] ); ?></a></h3>
			<?php if ( $c['excerpt'] ) : ?>
				<p class="yac-pcard__ex"><?php echo esc_html( wp_trim_words( $c['excerpt'], 16 ) ); ?></p>
			<?php endif; ?>
			<div class="yac-ccard__foot">
				<div class="yac-ccard__price"><?php echo $c['coming'] ? esc_html__( 'Coming soon', 'yalla' ) : wp_kses_post( yalla_ac_course_price_html( $id, 'card' ) ); ?></div>
				<span class="yac-go" aria-hidden="true"><?php echo yalla_ac_icon( 'arrow-ur', 16 ); // phpcs:ignore WordPress.Security.EscapeOutput ?></span>
			</div>
		</div>
	</article>
	<?php
}

/** Course page: the plugin's script (enrol, wishlist, reviews, retake) without its fallback styles. */
add_action(
	'wp_enqueue_scripts',
	function () {
		if ( ! is_singular( 'yl_course' ) || ! yalla_theme_lms() ) {
			return;
		}
		if ( method_exists( '\YallaLMS\Courses\Learning', 'assets' ) ) {
			\YallaLMS\Courses\Learning::assets();
		}
		wp_dequeue_style( 'yalla-learn' );
		wp_dequeue_style( 'yalla-fonts' );
		remove_action( 'wp_head', array( 'YallaLMS\Core\Design', 'head' ), 99 );
	},
	30
);

/* ------------------------------------------------ student dashboard pages */

/**
 * Enabled extra dashboard sections: slug => title, icon, page id.
 *
 * @return array
 */
function yalla_ac_dashboard_items() {
	$items = array();
	foreach ( yalla_ac_dashboard_items_defaults() as $slug => $def ) {
		if ( ! yalla_ac_opt( "dash_{$slug}_on" ) ) {
			continue;
		}
		$items[ $slug ] = array(
			'title'   => (string) yalla_ac_opt( "dash_{$slug}_label" ),
			'icon'    => $def['icon'],
			'page_id' => yalla_ac_dashboard_page_id( $slug ),
		);
	}
	/**
	 * Extra sections of the student dashboard (Yalla Academy).
	 *
	 * @param array $items slug => title, icon, page_id.
	 */
	return (array) apply_filters( 'yalla_ac_dashboard_items', $items );
}

/**
 * Page that holds the content of an extra dashboard section.
 *
 * @param string $slug Section.
 * @return int
 */
function yalla_ac_dashboard_page_id( $slug ) {
	$id = (int) yalla_ac_opt( "dash_{$slug}_page" );
	if ( $id ) {
		return $id;
	}
	$defs = yalla_ac_dashboard_items_defaults();
	foreach ( isset( $defs[ $slug ]['slugs'] ) ? (array) $defs[ $slug ]['slugs'] : array() as $path ) {
		$page = get_page_by_path( $path );
		if ( $page ) {
			return (int) $page->ID;
		}
	}
	return 0;
}

/* The sections in the Yalla LMS dashboard menu (Yalla LMS 1.3.5 and later; earlier versions ignore it). */
add_filter(
	'yalla_lms_dashboard_extra_tabs',
	function ( $tabs ) {
		foreach ( yalla_ac_dashboard_items() as $slug => $item ) {
			$tabs[ 'yac-' . $slug ] = array(
				'label'  => $item['title'],
				'icon'   => $item['icon'],
				'render' => function () use ( $item ) {
					yalla_ac_render_page_content( $item['page_id'] );
				},
			);
		}
		return $tabs;
	}
);

/**
 * Shows a WordPress page's content inside the dashboard (no frame).
 *
 * @param int $page_id Page.
 */
function yalla_ac_render_page_content( $page_id ) {
	$page = $page_id ? get_post( $page_id ) : null;
	if ( ! $page || 'publish' !== $page->post_status ) {
		echo '<p class="yac-dash-empty">' . esc_html__( 'Choose a page for this section in Appearance › Customize › Yalla Academy › Student dashboard pages.', 'yalla' ) . '</p>';
		return;
	}
	if ( post_password_required( $page ) ) {
		echo get_the_password_form( $page ); // phpcs:ignore WordPress.Security.EscapeOutput
		return;
	}
	if ( function_exists( 'yalla_editor_is_built' ) && yalla_editor_is_built( $page_id ) ) {
		echo yalla_editor_content_for( $page_id ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped when drawn.
		return;
	}
	if ( did_action( 'elementor/loaded' ) && class_exists( '\Elementor\Plugin' ) && 'builder' === get_post_meta( $page_id, '_elementor_edit_mode', true ) ) {
		echo \Elementor\Plugin::instance()->frontend->get_builder_content_for_display( $page_id, true ); // phpcs:ignore WordPress.Security.EscapeOutput
		return;
	}
	global $post;
	$previous = $post;
	$post     = $page; // phpcs:ignore WordPress.WP.GlobalVariablesOverride
	setup_postdata( $post );
	echo apply_filters( 'the_content', $page->post_content ); // phpcs:ignore WordPress.Security.EscapeOutput,WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WordPress's own filter.
	$post = $previous; // phpcs:ignore WordPress.WP.GlobalVariablesOverride
	if ( $previous ) {
		setup_postdata( $previous );
	} else {
		wp_reset_postdata();
	}
}
