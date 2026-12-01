<?php
/**
 * Yalla Academy Program tracks (one tab per track).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

use Elementor\Controls_Manager;
use Elementor\Repeater;

/**
 * Tabs, one per track: description, facts, price (store currency, with the second currency line), button and the courses in that track.
 */
class Yalla_AC_Widget_Program extends Yalla_AC_Widget_Base {

	/**
	 * Widget name.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'yac-program';
	}

	/**
	 * Widget title in the Elementor panel.
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'Yalla Academy Program parts', 'yalla' );
	}

	/**
	 * Widget icon in the Elementor panel.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'eicon-tabs';
	}

	/**
	 * Course categories (Yalla LMS) for the select control.
	 *
	 * @return array
	 */
	private function course_cats() {
		$out   = array( '' => __( '— None —', 'yalla' ) );
		$terms = taxonomy_exists( 'yl_course_category' ) ? get_terms(
			array(
				'taxonomy'   => 'yl_course_category',
				'hide_empty' => false,
			)
		) : array();
		if ( $terms && ! is_wp_error( $terms ) ) {
			foreach ( $terms as $t ) {
				$out[ $t->term_id ] = $t->name;
			}
		}
		return $out;
	}

	/**
	 * The widget's settings.
	 */
	protected function register_controls() {
		$this->start_controls_section( 'head', array( 'label' => __( 'Heading', 'yalla' ) ) );
		$this->heading_controls(
			array(
				'kicker'    => __( 'THE PROGRAM', 'yalla' ),
				'title'     => __( 'One academy.', 'yalla' ),
				'title_dim' => __( 'Two tracks.', 'yalla' ),
			)
		);
		$this->end_controls_section();

		$this->start_controls_section( 'parts_s', array( 'label' => __( 'Parts', 'yalla' ) ) );
		$r = new Repeater();
		$r->add_control(
			'tab',
			array(
				'label'   => __( 'Tab label', 'yalla' ),
				'type'    => Controls_Manager::TEXT,
				'default' => __( 'Studio', 'yalla' ),
			)
		);
		$r->add_control(
			'kicker',
			array(
				'label'   => __( 'Small label', 'yalla' ),
				'type'    => Controls_Manager::TEXT,
				'default' => __( 'TRACK 1 · STUDIO', 'yalla' ),
			)
		);
		$r->add_control(
			'status',
			array(
				'label'   => __( 'Status pill', 'yalla' ),
				'type'    => Controls_Manager::TEXT,
				'default' => __( 'Open now', 'yalla' ),
			)
		);
		$r->add_control(
			'title',
			array(
				'label'   => __( 'Title', 'yalla' ),
				'type'    => Controls_Manager::TEXT,
				'default' => __( 'Build your app', 'yalla' ),
			)
		);
		$r->add_control(
			'desc',
			array(
				'label'   => __( 'Description', 'yalla' ),
				'type'    => Controls_Manager::TEXTAREA,
				'default' => __( 'From a demo to a finished app: the Studio editor, pages, elements, your brand and your content.', 'yalla' ),
			)
		);
		$r->add_control(
			'facts',
			array(
				'label'   => __( 'Facts (one per line: Label | Value)', 'yalla' ),
				'type'    => Controls_Manager::TEXTAREA,
				'rows'    => 4,
				'default' => __( "Format | Online, at your pace\nLessons | Short, with screenshots\nExam | After the last lesson\nAward | Certificate", 'yalla' ),
			)
		);
		$r->add_control(
			'price_aud',
			array(
				'label'       => __( 'Price (numbers only, in the store currency)', 'yalla' ),
				'type'        => Controls_Manager::NUMBER,
				'default'     => '',
				'min'         => 0,
				'description' => __( 'Shown with the second currency line under it (Customizer › Yalla Academy › Prices). Empty: the text below.', 'yalla' ),
			)
		);
		$r->add_control(
			'price',
			array(
				'label'   => __( 'Price text when there is no amount (for example "Free")', 'yalla' ),
				'type'    => Controls_Manager::TEXT,
				'default' => __( 'Free', 'yalla' ),
			)
		);
		$r->add_control(
			'price_label',
			array(
				'label'   => __( 'Price label', 'yalla' ),
				'type'    => Controls_Manager::TEXT,
				'default' => __( 'Courses', 'yalla' ),
			)
		);
		$r->add_control(
			'btn',
			array(
				'label'   => __( 'Button text', 'yalla' ),
				'type'    => Controls_Manager::TEXT,
				'default' => __( 'Explore the track', 'yalla' ),
			)
		);
		$r->add_control(
			'link',
			array(
				'label' => __( 'Button link', 'yalla' ),
				'type'  => Controls_Manager::URL,
			)
		);
		$r->add_control(
			'show_list',
			array(
				'label'     => __( 'Show course list', 'yalla' ),
				'type'      => Controls_Manager::SWITCHER,
				'default'   => 'yes',
				'separator' => 'before',
			)
		);
		$r->add_control(
			'cat',
			array(
				'label'     => __( 'Courses from a category', 'yalla' ),
				'type'      => Controls_Manager::SELECT,
				'options'   => $this->course_cats(),
				'default'   => '',
				'condition' => array( 'show_list' => 'yes' ),
			)
		);
		$r->add_control(
			'manual',
			array(
				'label'     => __( 'Or type the list (one per line: Title | small text | link)', 'yalla' ),
				'type'      => Controls_Manager::TEXTAREA,
				'rows'      => 5,
				'condition' => array( 'show_list' => 'yes' ),
			)
		);
		$this->add_control(
			'parts',
			array(
				'type'        => Controls_Manager::REPEATER,
				'fields'      => $r->get_controls(),
				'title_field' => '{{{ tab }}}',
				'default'     => array(
					array(
						'tab' => __( 'Studio', 'yalla' ),
					),
					array(
						'tab'    => __( 'Publishing', 'yalla' ),
						'kicker' => __( 'TRACK 2 · PUBLISHING', 'yalla' ),
						'status' => __( 'Open now', 'yalla' ),
						'title'  => __( 'Publish to the stores', 'yalla' ),
						'desc'   => __( 'Developer accounts, store listings, builds and updates, step by step.', 'yalla' ),
					),
				),
			)
		);
		$this->end_controls_section();
	}

	/**
	 * Course rows for a part.
	 *
	 * @param array $p Part settings.
	 * @return array<int, array{t:string,m:string,u:string}>
	 */
	private function rows( $p ) {
		$rows = array();
		if ( ! empty( $p['manual'] ) ) {
			foreach ( preg_split( '/\r?\n/', $p['manual'] ) as $line ) {
				$bits = array_map( 'trim', explode( '|', $line ) );
				if ( '' !== $bits[0] ) {
					$rows[] = array(
						't' => $bits[0],
						'm' => $bits[1] ?? '',
						'u' => $bits[2] ?? '',
					);
				}
			}
			return $rows;
		}
		if ( ! empty( $p['cat'] ) && post_type_exists( 'yl_course' ) ) {
			$q = get_posts(
				array(
					'post_type'      => 'yl_course',
					'posts_per_page' => 20,
					'orderby'        => 'menu_order date',
					'order'          => 'ASC',
					'tax_query'      => array( // phpcs:ignore WordPress.DB.SlowDBQuery -- one category, a short list.
						array(
							'taxonomy' => 'yl_course_category',
							'terms'    => (int) $p['cat'],
						),
					), // phpcs:ignore WordPress.DB.SlowDBQuery
				)
			);
			foreach ( $q as $c ) {
				$rows[] = array(
					't' => get_the_title( $c ),
					'm' => wp_trim_words( get_the_excerpt( $c ), 10 ),
					'u' => get_permalink( $c ),
				);
			}
		}
		return $rows;
	}

	/**
	 * Widget output on the page.
	 */
	protected function render() {
		$s     = $this->get_settings_for_display();
		$parts = (array) $s['parts'];
		$uid   = 'yac-prog-' . $this->get_id();
		if ( ! $parts ) {
			return;
		}
		ob_start();
		if ( count( $parts ) > 1 ) {
			echo '<div class="yac-tabs__list" role="tablist" aria-label="' . esc_attr( $s['title'] ? $s['title'] : __( 'Program parts', 'yalla' ) ) . '">';
			foreach ( $parts as $i => $p ) {
				printf(
					'<button type="button" class="yac-tabs__btn" role="tab" id="%1$s-tab-%2$d" aria-controls="%1$s-panel-%2$d" aria-selected="%3$s" tabindex="%4$d">%5$s</button>',
					esc_attr( $uid ),
					(int) $i,
					0 === $i ? 'true' : 'false',
					0 === $i ? 0 : -1,
					esc_html( $p['tab'] )
				);
			}
			echo '</div>';
		}
		$tabs = ob_get_clean();

		echo '<div class="yac-w" id="program" data-yac-tabs>';
		$this->heading( $s, $tabs );
		foreach ( $parts as $i => $p ) {
			$rows = 'yes' === ( $p['show_list'] ?? '' ) ? $this->rows( $p ) : array();
			printf( '<div class="yac-tabs__panel" role="tabpanel" id="%1$s-panel-%2$d" aria-labelledby="%1$s-tab-%2$d"%3$s>', esc_attr( $uid ), (int) $i, 0 === $i ? '' : ' hidden' );
			echo '<div class="yac-prog"' . ( $rows ? '' : ' style="grid-template-columns:1fr"' ) . '>';
			echo '<div class="yac-prog__card">';
			echo '<div class="yac-prog__top"><span class="yac-prog__kicker">' . esc_html( $p['kicker'] ) . '</span>';
			if ( $p['status'] ) {
				echo '<span class="yac-prog__status">' . esc_html( $p['status'] ) . '</span>';
			}
			echo '</div>';
			echo '<h3 class="yac-prog__title">' . esc_html( $p['title'] ) . '</h3>';
			if ( $p['desc'] ) {
				echo '<p class="yac-prog__desc">' . esc_html( $p['desc'] ) . '</p>';
			}
			$facts = array_filter( array_map( 'trim', preg_split( '/\r?\n/', (string) $p['facts'] ) ) );
			if ( $facts ) {
				echo '<div class="yac-facts">';
				foreach ( $facts as $f ) {
					$b = array_map( 'trim', explode( '|', $f ) );
					echo '<div class="yac-fact"><span>' . esc_html( $b[0] ) . '</span><b>' . esc_html( $b[1] ?? '' ) . '</b></div>';
				}
				echo '</div>';
			}
			echo '<div class="yac-prog__foot">';
			$amount = (float) ( $p['price_aud'] ?? 0 );
			if ( $amount > 0 ) {
				echo '<div class="yac-prog__price">' . ( $p['price_label'] ? '<small>' . esc_html( $p['price_label'] ) . '</small>' : '' ) . yalla_ac_price_html( $amount, array( 'context' => 'card' ) ) . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput -- built from escaped parts.
			} elseif ( ! empty( $p['price'] ) && ! is_numeric( $p['price'] ) ) {
				echo '<div class="yac-prog__price">' . ( $p['price_label'] ? '<small>' . esc_html( $p['price_label'] ) . '</small>' : '' ) . '<b class="yac-prog__free">' . esc_html( $p['price'] ) . '</b></div>';
			}
			$this->button( $p['link'], $p['btn'], 'yac-btn yac-btn--red', false );
			echo '</div></div>';

			if ( $rows ) {
				echo '<div class="yac-prog__list"><div class="yac-prog__listhead">' . esc_html( sprintf( /* translators: %s: track name */ __( 'In %s', 'yalla' ), $p['tab'] ) ) . '<span>' . esc_html( sprintf( _n( '%d item', '%d items', count( $rows ), 'yalla' ), count( $rows ) ) ) . '</span></div>';
				foreach ( $rows as $n => $row ) {
					$tag  = $row['u'] ? 'a' : 'div';
					$href = $row['u'] ? ' href="' . esc_url( $row['u'] ) . '"' : '';
					echo '<' . $tag . ' class="yac-crow"' . $href . '><span class="yac-crow__n">' . esc_html( str_pad( (string) ( $n + 1 ), 2, '0', STR_PAD_LEFT ) ) . '</span><span class="yac-crow__t"><b>' . esc_html( $row['t'] ) . '</b>' . ( $row['m'] ? '<span>' . esc_html( $row['m'] ) . '</span>' : '' ) . '</span>' . ( $row['u'] ? yalla_ac_icon( 'chev', 18 ) : '' ) . '</' . $tag . '>'; // phpcs:ignore WordPress.Security.EscapeOutput
				}
				echo '</div>';
			}
			echo '</div></div>';
		}
		echo '</div>';
	}
}
