<?php
/**
 * Yalla Academy Hero.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

use Elementor\Controls_Manager;
use Elementor\Repeater;

/**
 * Dark hero with badge, headline, buttons, stats and a visual with floating cards.
 */
class Yalla_AC_Widget_Hero extends Yalla_AC_Widget_Base {

	/**
	 * Widget name.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'yac-hero';
	}

	/**
	 * Widget title in the Elementor panel.
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'Yalla Academy Hero', 'yalla' );
	}

	/**
	 * Widget icon in the Elementor panel.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'eicon-header';
	}

	/**
	 * The widget's settings.
	 */
	protected function register_controls() {
		$this->start_controls_section( 'content', array( 'label' => __( 'Content', 'yalla' ) ) );
		$this->add_control(
			'badge_tag',
			array(
				'label'   => __( 'Badge tag', 'yalla' ),
				'type'    => Controls_Manager::TEXT,
				'default' => __( 'NEW', 'yalla' ),
			)
		);
		$this->add_control(
			'badge_text',
			array(
				'label'   => __( 'Badge text', 'yalla' ),
				'type'    => Controls_Manager::TEXT,
				'default' => __( 'Free courses, new every month', 'yalla' ),
			)
		);
		$this->add_control(
			'title',
			array(
				'label'   => __( 'Title', 'yalla' ),
				'type'    => Controls_Manager::TEXTAREA,
				'rows'    => 2,
				'default' => __( 'Build your app and publish it with', 'yalla' ),
			)
		);
		$this->add_control(
			'highlight',
			array(
				'label'   => __( 'Title (blue part)', 'yalla' ),
				'type'    => Controls_Manager::TEXT,
				'default' => __( 'confidence.', 'yalla' ),
			)
		);
		$this->add_control(
			'text',
			array(
				'label'   => __( 'Text', 'yalla' ),
				'type'    => Controls_Manager::TEXTAREA,
				'default' => __( 'Free online courses and step-by-step guides: build your app, make it yours and publish it to the stores.', 'yalla' ),
			)
		);
		$this->add_control(
			'btn1_text',
			array(
				'label'     => __( 'Red button', 'yalla' ),
				'type'      => Controls_Manager::TEXT,
				'default'   => __( 'Explore the courses', 'yalla' ),
				'separator' => 'before',
			)
		);
		$this->add_control(
			'btn1_link',
			array(
				'label'   => __( 'Red button link', 'yalla' ),
				'type'    => Controls_Manager::URL,
				'default' => array( 'url' => '#program' ),
			)
		);
		$this->add_control(
			'btn2_text',
			array(
				'label'   => __( 'Outline button', 'yalla' ),
				'type'    => Controls_Manager::TEXT,
				'default' => __( 'Talk to the team', 'yalla' ),
			)
		);
		$this->add_control(
			'btn2_link',
			array(
				'label' => __( 'Outline button link', 'yalla' ),
				'type'  => Controls_Manager::URL,
			)
		);
		$stats = new Repeater();
		$stats->add_control(
			'value',
			array(
				'label'   => __( 'Value', 'yalla' ),
				'type'    => Controls_Manager::TEXT,
				'default' => __( '2 tracks', 'yalla' ),
			)
		);
		$stats->add_control(
			'label',
			array(
				'label'   => __( 'Label', 'yalla' ),
				'type'    => Controls_Manager::TEXT,
				'default' => __( 'Studio and Publishing', 'yalla' ),
			)
		);
		$this->add_control(
			'stats',
			array(
				'label'       => __( 'Facts row', 'yalla' ),
				'type'        => Controls_Manager::REPEATER,
				'fields'      => $stats->get_controls(),
				'title_field' => '{{{ value }}}',
				'separator'   => 'before',
				'default'     => array(
					array(
						'value' => __( '2 tracks', 'yalla' ),
						'label' => __( 'Studio & Publishing', 'yalla' ),
					),
					array(
						'value' => __( 'Online', 'yalla' ),
						'label' => __( 'Recorded lessons', 'yalla' ),
					),
					array(
						'value' => __( 'Hands-on', 'yalla' ),
						'label' => __( 'Build your own app as you go', 'yalla' ),
					),
				),
			)
		);
		$this->end_controls_section();

		$this->start_controls_section( 'visual', array( 'label' => __( 'Visual', 'yalla' ) ) );
		$this->add_control(
			'image',
			array(
				'label' => __( 'Image (leave empty for the phone illustration)', 'yalla' ),
				'type'  => Controls_Manager::MEDIA,
			)
		);
		$this->add_control(
			'image2',
			array(
				'label'       => __( 'Second image (optional)', 'yalla' ),
				'description' => __( 'Shown as a smaller photo over the lower corner of the main image (photo collage). Leave empty for a single image.', 'yalla' ),
				'type'        => Controls_Manager::MEDIA,
				'default'     => array(
					'url' => '',
					'id'  => '',
				),
			)
		);
		$cards = new Repeater();
		$cards->add_control(
			'badge',
			array(
				'label'   => __( 'Badge', 'yalla' ),
				'type'    => Controls_Manager::SELECT,
				'default' => 'text',
				'options' => array(
					'doc'   => __( 'Icon: written exam (document)', 'yalla' ),
					'tooth' => __( 'Icon: app (phone)', 'yalla' ),
					'text'  => __( 'Short text', 'yalla' ),
				),
			)
		);
		$cards->add_control(
			'icon',
			array(
				'label'       => __( 'Short text', 'yalla' ),
				'description' => __( '“P1” / “P2” or empty show the matching icon.', 'yalla' ),
				'type'        => Controls_Manager::TEXT,
				'default'     => 'P1',
				'condition'   => array( 'badge' => 'text' ),
			)
		);
		$cards->add_control(
			'title',
			array(
				'label'   => __( 'Title', 'yalla' ),
				'type'    => Controls_Manager::TEXT,
				'default' => __( 'Studio · Build', 'yalla' ),
			)
		);
		$cards->add_control(
			'sub',
			array(
				'label'   => __( 'Subtitle', 'yalla' ),
				'type'    => Controls_Manager::TEXT,
				'default' => __( 'Short lessons with screenshots', 'yalla' ),
			)
		);
		$cards->add_control(
			'link',
			array(
				'label' => __( 'Link', 'yalla' ),
				'type'  => Controls_Manager::URL,
			)
		);
		$this->add_control(
			'cards',
			array(
				'label'       => __( 'Floating cards (max 2)', 'yalla' ),
				'type'        => Controls_Manager::REPEATER,
				'fields'      => $cards->get_controls(),
				'title_field' => '{{{ title }}}',
				'default'     => array(
					array(
						'badge' => 'doc',
						'icon'  => '',
						'title' => __( 'Studio · Build your app', 'yalla' ),
						'sub'   => __( 'Short lessons with screenshots', 'yalla' ),
					),
					array(
						'badge' => 'tooth',
						'icon'  => '',
						'title' => __( 'Publishing · Go live', 'yalla' ),
						'sub'   => __( 'Store accounts, builds and updates', 'yalla' ),
					),
				),
			)
		);
		$this->add_control(
			'chips',
			array(
				'label'   => __( 'Small labels on the image (comma separated)', 'yalla' ),
				'type'    => Controls_Manager::TEXT,
				'default' => __( 'Design, Content, Publish', 'yalla' ),
			)
		);
		$this->end_controls_section();
	}

	/**
	 * Widget output on the page.
	 */
	protected function render() {
		$s = $this->get_settings_for_display();
		?>
		<section class="yac-hero-shell">
			<div class="yac-hero-shell__inner">
				<div class="wrap yac-hero">
					<div>
						<?php if ( $s['badge_text'] ) : ?>
							<p class="yac-hero__badge">
							<?php
							if ( $s['badge_tag'] ) :
								?>
								<b><?php echo esc_html( $s['badge_tag'] ); ?></b><?php endif; ?><?php echo esc_html( $s['badge_text'] ); ?></p>
						<?php endif; ?>
						<h1 class="yac-hero__title"><?php echo esc_html( $s['title'] ); ?>
						<?php
						if ( $s['highlight'] ) :
							?>
							<span class="yac-hl"><?php echo esc_html( $s['highlight'] ); ?></span><?php endif; ?></h1>
						<?php if ( $s['text'] ) : ?>
							<p class="yac-hero__text"><?php echo esc_html( $s['text'] ); ?></p>
						<?php endif; ?>
						<div class="yac-btnrow">
							<?php
							$this->button( $s['btn1_link'], $s['btn1_text'], 'yac-btn yac-btn--red yac-btn--lg', true );
							$this->button( $s['btn2_link'], $s['btn2_text'], 'yac-btn yac-btn--ghost-light yac-btn--lg' );
							?>
						</div>
						<?php if ( ! empty( $s['stats'] ) ) : ?>
							<div class="yac-hero__stats">
								<?php foreach ( $s['stats'] as $st ) : ?>
									<div class="yac-hero__stat"><b><?php echo esc_html( $st['value'] ); ?></b><span><?php echo esc_html( $st['label'] ); ?></span></div>
								<?php endforeach; ?>
							</div>
						<?php endif; ?>
					</div>
					<?php $inset = $this->inset_html( $s['image2'] ?? array() ); ?>
					<div class="yac-hero__visual<?php echo $inset ? ' yac-hero__visual--collage' : ''; ?>">
						<div class="yac-hero__frame<?php echo empty( $s['image']['url'] ) ? ' yac-blueprint' : ''; ?>">
							<?php
							if ( ! empty( $s['image']['id'] ) ) {
								echo wp_get_attachment_image(
									$s['image']['id'],
									'large',
									false,
									array(
										'loading'       => 'eager',
										'fetchpriority' => 'high',
									)
								);
							} elseif ( ! empty( $s['image']['url'] ) ) {
								echo '<img src="' . esc_url( $s['image']['url'] ) . '" alt="">';
							} else {
								echo yalla_ac_device_svg(); // phpcs:ignore WordPress.Security.EscapeOutput
							}
							?>
						</div>
						<?php
						echo $inset; // phpcs:ignore WordPress.Security.EscapeOutput
						foreach ( array_slice( (array) $s['cards'], 0, 2 ) as $i => $c ) {
							$tag  = ! empty( $c['link']['url'] ) ? 'a' : 'div';
							$href = 'a' === $tag ? ' href="' . esc_url( $c['link']['url'] ) . '"' : '';
							echo '<' . $tag . ' class="yac-float yac-float--' . ( $i + 1 ) . '"' . $href . '>' . yalla_ac_float_badge( $c, $i ) . '<span><b>' . esc_html( $c['title'] ) . '</b><span>' . esc_html( $c['sub'] ) . '</span></span></' . $tag . '>'; // phpcs:ignore WordPress.Security.EscapeOutput
						}
						$chips = array_filter( array_map( 'trim', explode( ',', (string) $s['chips'] ) ) );
						if ( $chips && empty( $s['image']['url'] ) ) {
							echo '<div class="yac-hero__chips" aria-hidden="true">';
							foreach ( $chips as $chip ) {
								echo '<span>' . esc_html( $chip ) . '</span>';
							}
							echo '</div>';
						}
						?>
					</div>
				</div>
			</div>
		</section>
		<?php
	}

	/**
	 * Second, smaller photo of the collage.
	 *
	 * @param array $v Media control value.
	 * @return string
	 */
	protected function inset_html( $v ) {
		if ( ! is_array( $v ) ) {
			return '';
		}
		if ( ! empty( $v['id'] ) ) {
			$img = wp_get_attachment_image(
				(int) $v['id'],
				'medium_large',
				false,
				array(
					'loading'  => 'eager',
					'decoding' => 'async',
					'sizes'    => '(max-width: 1100px) 40vw, 250px',
				)
			);
		} elseif ( ! empty( $v['url'] ) && false === strpos( $v['url'], 'placeholder' ) ) {
			$img = '<img src="' . esc_url( $v['url'] ) . '" alt="">';
		} else {
			$img = '';
		}
		return $img ? '<figure class="yac-hero__inset">' . $img . '</figure>' : '';
	}
}
