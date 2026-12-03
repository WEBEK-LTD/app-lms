<?php
/**
 * Yalla Editor's basic and general widgets: heading, text, image, button,
 * icon, icon box, image box, divider, spacer, video, icon list, tabs,
 * accordion, counter, progress bar, testimonial, star rating, gallery,
 * social links, alert, HTML, shortcode, map and anchor.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * A one-line text setting, ready to print.
 *
 * @param mixed $v Value.
 * @return string
 */
function yalla_editor_txt( $v ) {
	return wp_kses( is_scalar( $v ) ? (string) $v : '', yalla_editor_inline_tags() );
}

/**
 * Alignment (start, centre, end, justified).
 *
 * @param string $sel     Selector.
 * @param bool   $justify Offer justified.
 * @param string $label   Label.
 * @return array
 */
function yalla_editor_c_align( $sel = '{{SELF}}', $justify = false, $label = '' ) {
	$opts = array(
		'start'  => array( __( 'Start', 'yalla' ), 'arrow-left' ),
		'center' => array( __( 'Centre', 'yalla' ), 'minus' ),
		'end'    => array( __( 'End', 'yalla' ), 'arrow-right' ),
	);
	if ( $justify ) {
		$opts['justify'] = array( __( 'Justified', 'yalla' ), 'menu' );
	}
	return array(
		'type'       => 'choose',
		'label'      => $label ? $label : __( 'Alignment', 'yalla' ),
		'default'    => '',
		'responsive' => true,
		'options'    => $opts,
		'css'        => array( $sel => 'text-align:{{V}}' ),
	);
}

/**
 * A colour control.
 *
 * @param string $label Label.
 * @param string $sel   Selector.
 * @param string $prop  CSS property.
 * @return array
 */
function yalla_editor_c_color( $label, $sel, $prop = 'color' ) {
	return array(
		'type'    => 'color',
		'label'   => $label,
		'default' => '',
		'css'     => array( $sel => $prop . ':{{V}}' ),
	);
}

/**
 * A size control.
 *
 * @param string $label   Label.
 * @param string $sel     Selector.
 * @param string $prop    CSS property.
 * @param array  $units   Units.
 * @param int    $max     Maximum.
 * @param string $fallback Default.
 * @return array
 */
function yalla_editor_c_size( $label, $sel, $prop, array $units = array( 'px' ), $max = 300, $fallback = '' ) {
	return array(
		'type'       => 'slider',
		'label'      => $label,
		'default'    => $fallback,
		'units'      => $units,
		'max'        => $max,
		'responsive' => true,
		'css'        => array( $sel => $prop . ':{{V}}' ),
	);
}

/**
 * A typography group.
 *
 * @param string $sel   Selector.
 * @param string $label Label.
 * @return array
 */
function yalla_editor_c_typo( $sel, $label = '' ) {
	return array(
		'type'  => 'typography',
		'label' => $label,
		'sel'   => $sel,
	);
}

/**
 * Heading tags.
 *
 * @return array
 */
function yalla_editor_heading_tags() {
	return array(
		'h1'   => 'H1',
		'h2'   => 'H2',
		'h3'   => 'H3',
		'h4'   => 'H4',
		'h5'   => 'H5',
		'h6'   => 'H6',
		'div'  => 'div',
		'span' => 'span',
		'p'    => 'p',
	);
}

/**
 * A tag from the heading tags, or a fallback.
 *
 * @param string $tag      Tag.
 * @param string $fallback Fallback.
 * @return string
 */
function yalla_editor_tag( $tag, $fallback = 'h2' ) {
	return isset( yalla_editor_heading_tags()[ $tag ] ) ? $tag : $fallback;
}

/**
 * A picture from a media setting.
 *
 * @param mixed  $m     Media.
 * @param string $size  Image size.
 * @param string $css_class Class.
 * @param string $alt   Alternative text when the picture has none.
 * @return string
 */
function yalla_editor_img( $m, $size = 'large', $css_class = '', $alt = '' ) {
	if ( ! is_array( $m ) || empty( $m['url'] ) ) {
		return '';
	}
	$alt = isset( $m['alt'] ) ? $m['alt'] : $alt;
	if ( ! empty( $m['id'] ) && wp_attachment_is_image( (int) $m['id'] ) ) {
		$attrs = array(
			'class'   => $css_class,
			'loading' => 'lazy',
		);
		if ( '' !== $alt ) {
			$attrs['alt'] = $alt;
		}
		return (string) wp_get_attachment_image( (int) $m['id'], $size, false, $attrs );
	}
	return '<img src="' . esc_url( $m['url'] ) . '" alt="' . esc_attr( $alt ) . '" class="' . esc_attr( $css_class ) . '" loading="lazy">';
}

/**
 * Image sizes offered.
 *
 * @return array
 */
function yalla_editor_image_sizes() {
	return array(
		'thumbnail'    => __( 'Thumbnail', 'yalla' ),
		'medium'       => __( 'Medium', 'yalla' ),
		'medium_large' => __( 'Medium large', 'yalla' ),
		'large'        => __( 'Large', 'yalla' ),
		'full'         => __( 'Full size', 'yalla' ),
	);
}

/**
 * Registers the basic and general widgets.
 */
function yalla_editor_basic_widgets() {
	$self = '{{SELF}}';

	/* Heading */
	yalla_editor_register_widget(
		'heading',
		array(
			'title'    => __( 'Heading', 'yalla' ),
			'icon'     => 'article',
			'group'    => 'basic',
			'keywords' => array( 'title', 'text', 'h1', 'h2' ),
			'controls' => yalla_editor_section(
				'content',
				__( 'Heading', 'yalla' ),
				array(
					'title' => array(
						'type'    => 'text',
						'label'   => __( 'Title', 'yalla' ),
						'default' => __( 'Add your heading here', 'yalla' ),
						'rows'    => 2,
					),
					'link'  => array(
						'type'    => 'url',
						'label'   => __( 'Link', 'yalla' ),
						'default' => array(),
					),
					'tag'   => array(
						'type'    => 'select',
						'label'   => __( 'HTML tag', 'yalla' ),
						'default' => 'h2',
						'options' => yalla_editor_heading_tags(),
					),
					'size'  => array(
						'type'    => 'select',
						'label'   => __( 'Size', 'yalla' ),
						'default' => '',
						'options' => array(
							''   => __( 'Default', 'yalla' ),
							'sm' => __( 'Small', 'yalla' ),
							'md' => __( 'Medium', 'yalla' ),
							'lg' => __( 'Large', 'yalla' ),
							'xl' => __( 'Extra large', 'yalla' ),
						),
					),
					'align' => yalla_editor_c_align( $self, true ),
				)
			) + yalla_editor_section(
				'style',
				__( 'Heading', 'yalla' ),
				array(
					'color' => yalla_editor_c_color( __( 'Text colour', 'yalla' ), $self . ' .ye-heading' ),
					'typo'  => yalla_editor_c_typo( $self . ' .ye-heading' ),
				)
			),
			'render'   => function ( $s ) {
				$tag   = yalla_editor_tag( $s['tag'] );
				$size  = in_array( $s['size'], array( 'sm', 'md', 'lg', 'xl' ), true ) ? ' ye-size-' . $s['size'] : '';
				$title = yalla_editor_txt( $s['title'] );
				if ( '' === $title ) {
					return '';
				}
				return '<' . $tag . ' class="ye-heading' . $size . '">' . yalla_editor_maybe_link( $title, $s['link'] ) . '</' . $tag . '>';
			},
		)
	);

	/* Text editor */
	yalla_editor_register_widget(
		'text',
		array(
			'title'    => __( 'Text editor', 'yalla' ),
			'icon'     => 'list',
			'group'    => 'basic',
			'keywords' => array( 'paragraph', 'wysiwyg', 'content' ),
			'controls' => yalla_editor_section(
				'content',
				__( 'Text', 'yalla' ),
				array(
					'text'  => array(
						'type'    => 'editor',
						'label'   => __( 'Text', 'yalla' ),
						'default' => '<p>' . __( 'Write your text here. Select it to make words bold, add links or lists.', 'yalla' ) . '</p>',
					),
					'cols'  => array(
						'type'       => 'select',
						'label'      => __( 'Columns', 'yalla' ),
						'default'    => '',
						'responsive' => true,
						'options'    => array(
							''  => __( 'Default', 'yalla' ),
							'1' => '1',
							'2' => '2',
							'3' => '3',
						),
						'css'        => array( '{{SELF}} .ye-text' => 'columns:{{V}};column-gap:32px' ),
					),
					'align' => yalla_editor_c_align( $self, true ),
				)
			) + yalla_editor_section(
				'style',
				__( 'Text', 'yalla' ),
				array(
					'color'  => yalla_editor_c_color( __( 'Text colour', 'yalla' ), $self . ' .ye-text' ),
					'lcolor' => yalla_editor_c_color( __( 'Link colour', 'yalla' ), $self . ' .ye-text a' ),
					'typo'   => yalla_editor_c_typo( $self . ' .ye-text' ),
				)
			),
			'render'   => function ( $s ) {
				$text = trim( (string) $s['text'] );
				if ( '' === $text ) {
					return '';
				}
				// Cleaned when it was saved (by what the author may post).
				return '<div class="ye-text">' . do_shortcode( wpautop( $text ) ) . '</div>';
			},
		)
	);

	/* Image */
	yalla_editor_register_widget(
		'image',
		array(
			'title'    => __( 'Image', 'yalla' ),
			'icon'     => 'grid',
			'group'    => 'basic',
			'keywords' => array( 'picture', 'photo', 'img' ),
			'controls' => yalla_editor_section(
				'content',
				__( 'Image', 'yalla' ),
				array(
					'image'   => array(
						'type'    => 'media',
						'label'   => __( 'Choose a picture', 'yalla' ),
						'default' => array(),
					),
					'size'    => array(
						'type'    => 'select',
						'label'   => __( 'Image size', 'yalla' ),
						'default' => 'large',
						'options' => yalla_editor_image_sizes(),
					),
					'align'   => yalla_editor_c_align( $self ),
					'caption' => array(
						'type'    => 'text',
						'label'   => __( 'Caption', 'yalla' ),
						'default' => '',
					),
					'link'    => array(
						'type'    => 'url',
						'label'   => __( 'Link', 'yalla' ),
						'default' => array(),
					),
				)
			) + yalla_editor_section(
				'style',
				__( 'Image', 'yalla' ),
				array(
					'w'       => yalla_editor_c_size( __( 'Width', 'yalla' ), $self . ' img', 'width', array( '%', 'px', 'vw' ), 1600 ),
					'maxw'    => yalla_editor_c_size( __( 'Maximum width', 'yalla' ), $self . ' img', 'max-width', array( '%', 'px', 'vw' ), 1600 ),
					'h'       => yalla_editor_c_size( __( 'Height', 'yalla' ), $self . ' img', 'height', array( 'px', 'vh' ), 1200 ),
					'fit'     => array(
						'type'    => 'select',
						'label'   => __( 'Fit', 'yalla' ),
						'default' => '',
						'options' => array(
							''        => __( 'Default', 'yalla' ),
							'cover'   => __( 'Cover', 'yalla' ),
							'contain' => __( 'Contain', 'yalla' ),
						),
						'css'     => array( $self . ' img' => 'object-fit:{{V}}' ),
					),
					'opacity' => array(
						'type'    => 'slider',
						'label'   => __( 'Opacity', 'yalla' ),
						'default' => '',
						'units'   => array( '' ),
						'max'     => 1,
						'step'    => 0.05,
						'css'     => array( $self . ' img' => 'opacity:{{V}}' ),
					),
					'radius'  => array(
						'type'       => 'dims',
						'label'      => __( 'Corner radius', 'yalla' ),
						'default'    => array(),
						'units'      => array( 'px', '%' ),
						'prop'       => 'border-radius',
						'sel'        => $self . ' img',
						'corners'    => true,
						'responsive' => true,
					),
					'bd'      => array(
						'type'  => 'border',
						'label' => __( 'Border', 'yalla' ),
						'sel'   => $self . ' img',
					),
					'shadow'  => array(
						'type'    => 'shadow',
						'label'   => __( 'Shadow', 'yalla' ),
						'default' => array(),
						'css'     => array( $self . ' img' => 'box-shadow:{{V}}' ),
					),
				)
			) + yalla_editor_section(
				'style',
				__( 'Caption', 'yalla' ),
				array(
					'ccolor' => yalla_editor_c_color( __( 'Text colour', 'yalla' ), $self . ' figcaption' ),
					'ctypo'  => yalla_editor_c_typo( $self . ' figcaption' ),
				)
			),
			'render'   => function ( $s ) {
				$img = yalla_editor_img( $s['image'], isset( yalla_editor_image_sizes()[ $s['size'] ] ) ? $s['size'] : 'large', 'ye-img' );
				if ( '' === $img ) {
					return '';
				}
				$img = yalla_editor_maybe_link( $img, $s['link'] );
				$cap = yalla_editor_txt( $s['caption'] );
				return '<figure class="ye-figure">' . $img . ( '' !== $cap ? '<figcaption>' . $cap . '</figcaption>' : '' ) . '</figure>';
			},
		)
	);

	/* Button */
	yalla_editor_register_widget(
		'button',
		array(
			'title'    => __( 'Button', 'yalla' ),
			'icon'     => 'arrow-up-right',
			'group'    => 'basic',
			'keywords' => array( 'link', 'cta' ),
			'controls' => yalla_editor_section(
				'content',
				__( 'Button', 'yalla' ),
				array(
					'text'    => array(
						'type'    => 'text',
						'label'   => __( 'Text', 'yalla' ),
						'default' => __( 'Click here', 'yalla' ),
					),
					'link'    => array(
						'type'    => 'url',
						'label'   => __( 'Link', 'yalla' ),
						'default' => array( 'url' => '#' ),
					),
					'variant' => array(
						'type'    => 'select',
						'label'   => __( 'Type', 'yalla' ),
						'default' => 'pri',
						'options' => array(
							'pri'   => __( 'Main (brand colour)', 'yalla' ),
							'line'  => __( 'Outline', 'yalla' ),
							'soft'  => __( 'Soft', 'yalla' ),
							'dark'  => __( 'Dark', 'yalla' ),
							'ghost' => __( 'Text only', 'yalla' ),
						),
					),
					'size'    => array(
						'type'    => 'select',
						'label'   => __( 'Size', 'yalla' ),
						'default' => '',
						'options' => array(
							'xs' => __( 'Extra small', 'yalla' ),
							'sm' => __( 'Small', 'yalla' ),
							''   => __( 'Medium', 'yalla' ),
							'lg' => __( 'Large', 'yalla' ),
						),
					),
					'icon'    => array(
						'type'    => 'icon',
						'label'   => __( 'Icon', 'yalla' ),
						'default' => '',
					),
					'ipos'    => array(
						'type'    => 'choose',
						'label'   => __( 'Icon position', 'yalla' ),
						'default' => 'after',
						'options' => array(
							'before' => array( __( 'Before', 'yalla' ), 'arrow-left' ),
							'after'  => array( __( 'After', 'yalla' ), 'arrow-right' ),
						),
						'show_if' => array( 'icon' => array_keys( yalla_theme_icons() ) ),
					),
					'align'   => yalla_editor_c_align( $self, true ),
					'cssid'   => array(
						'type'    => 'hidden',
						'label'   => __( 'Button ID', 'yalla' ),
						'default' => '',
						'input'   => 'text',
					),
				)
			) + yalla_editor_section(
				'style',
				__( 'Button', 'yalla' ),
				array(
					'typo'   => yalla_editor_c_typo( $self . ' .yl-btn' ),
					'color'  => yalla_editor_c_color( __( 'Text colour', 'yalla' ), $self . ' .yl-btn' ),
					'bg'     => yalla_editor_c_color( __( 'Background colour', 'yalla' ), $self . ' .yl-btn', 'background-color' ),
					'hcolor' => yalla_editor_c_color( __( 'Text colour on hover', 'yalla' ), $self . ' .yl-btn:hover' ),
					'hbg'    => yalla_editor_c_color( __( 'Background on hover', 'yalla' ), $self . ' .yl-btn:hover', 'background-color' ),
					'hbd'    => yalla_editor_c_color( __( 'Border colour on hover', 'yalla' ), $self . ' .yl-btn:hover', 'border-color' ),
					'bd'     => array(
						'type'  => 'border',
						'label' => __( 'Border', 'yalla' ),
						'sel'   => $self . ' .yl-btn',
					),
					'radius' => array(
						'type'       => 'dims',
						'label'      => __( 'Corner radius', 'yalla' ),
						'default'    => array(),
						'units'      => array( 'px', '%', 'em' ),
						'prop'       => 'border-radius',
						'sel'        => $self . ' .yl-btn',
						'corners'    => true,
						'responsive' => false,
					),
					'pad'    => array(
						'type'       => 'dims',
						'label'      => __( 'Padding', 'yalla' ),
						'default'    => array(),
						'units'      => array( 'px', 'em' ),
						'prop'       => 'padding',
						'sel'        => $self . ' .yl-btn',
						'responsive' => true,
					),
					'h'      => yalla_editor_c_size( __( 'Height', 'yalla' ), $self . ' .yl-btn', 'height', array( 'px', 'em' ), 120 ),
					'shadow' => array(
						'type'    => 'shadow',
						'label'   => __( 'Shadow', 'yalla' ),
						'default' => array(),
						'css'     => array( $self . ' .yl-btn' => 'box-shadow:{{V}}' ),
					),
				)
			),
			'render'   => function ( $s ) {
				$text = yalla_editor_txt( $s['text'] );
				if ( '' === $text && '' === $s['icon'] ) {
					return '';
				}
				$cls  = 'yl-btn is-' . ( in_array( $s['variant'], array( 'pri', 'line', 'soft', 'dark', 'ghost' ), true ) ? $s['variant'] : 'pri' );
				$cls .= in_array( $s['size'], array( 'xs', 'sm', 'lg' ), true ) ? ' is-' . $s['size'] : '';
				$cls .= 'justify' === $s['align'] ? ' is-wide' : '';
				$icon = $s['icon'] ? yalla_theme_icon( $s['icon'], 18, 'ye-btn-i' ) : '';
				$in   = 'before' === $s['ipos'] ? $icon . '<span>' . $text . '</span>' : '<span>' . $text . '</span>' . $icon;
				$id   = preg_match( '/^[A-Za-z][\w-]{0,63}$/', (string) $s['cssid'] ) ? ' id="' . esc_attr( $s['cssid'] ) . '"' : '';
				$url  = is_array( $s['link'] ) && ! empty( $s['link']['url'] ) ? $s['link'] : array( 'url' => '#' );
				return '<div class="ye-btn-wrap">' . yalla_editor_link_open( $url, $cls, $id ) . $in . '</a></div>';
			},
		)
	);

	/* Icon */
	yalla_editor_register_widget(
		'icon',
		array(
			'title'    => __( 'Icon', 'yalla' ),
			'icon'     => 'star',
			'group'    => 'basic',
			'keywords' => array( 'symbol' ),
			'controls' => yalla_editor_section(
				'content',
				__( 'Icon', 'yalla' ),
				array(
					'icon'  => array(
						'type'    => 'icon',
						'label'   => __( 'Icon', 'yalla' ),
						'default' => 'star',
					),
					'view'  => array(
						'type'    => 'select',
						'label'   => __( 'View', 'yalla' ),
						'default' => '',
						'options' => array(
							''        => __( 'Default', 'yalla' ),
							'stacked' => __( 'Stacked (filled shape)', 'yalla' ),
							'framed'  => __( 'Framed (outlined shape)', 'yalla' ),
						),
					),
					'shape' => array(
						'type'    => 'select',
						'label'   => __( 'Shape', 'yalla' ),
						'default' => 'circle',
						'options' => array(
							'circle'  => __( 'Circle', 'yalla' ),
							'rounded' => __( 'Rounded', 'yalla' ),
							'square'  => __( 'Square', 'yalla' ),
						),
						'show_if' => array( 'view' => array( 'stacked', 'framed' ) ),
					),
					'link'  => array(
						'type'    => 'url',
						'label'   => __( 'Link', 'yalla' ),
						'default' => array(),
					),
					'label' => array(
						'type'    => 'text',
						'label'   => __( 'Text for screen readers', 'yalla' ),
						'default' => '',
					),
					'align' => yalla_editor_c_align( $self ),
				)
			) + yalla_editor_section(
				'style',
				__( 'Icon', 'yalla' ),
				array(
					'color'  => yalla_editor_c_color( __( 'Icon colour', 'yalla' ), $self . ' .ye-icon' ),
					'bg'     => yalla_editor_c_color( __( 'Shape colour', 'yalla' ), $self . ' .ye-icon.is-stacked', 'background-color' ),
					'bdc'    => yalla_editor_c_color( __( 'Frame colour', 'yalla' ), $self . ' .ye-icon.is-framed', 'border-color' ),
					'hcolor' => yalla_editor_c_color( __( 'Icon colour on hover', 'yalla' ), $self . ' .ye-icon:hover' ),
					'size'   => yalla_editor_c_size( __( 'Size', 'yalla' ), $self . ' .ye-icon', '--ye-i', array( 'px' ), 300, '' ),
					'pad'    => yalla_editor_c_size( __( 'Space around the icon', 'yalla' ), $self . ' .ye-icon', 'padding', array( 'px', 'em' ), 120 ),
					'rotate' => array(
						'type'    => 'number',
						'label'   => __( 'Rotate (degrees)', 'yalla' ),
						'default' => '',
						'min'     => -360,
						'max'     => 360,
						'css'     => array( $self . ' .ye-icon svg' => 'transform:rotate({{V}}deg)' ),
					),
				)
			),
			'render'   => function ( $s ) {
				if ( '' === $s['icon'] ) {
					return '';
				}
				$view = in_array( $s['view'], array( 'stacked', 'framed' ), true ) ? ' is-' . $s['view'] . ' is-' . sanitize_html_class( $s['shape'] ) : '';
				$sr   = '' !== trim( (string) $s['label'] ) ? '<span class="screen-reader-text">' . esc_html( wp_strip_all_tags( $s['label'] ) ) . '</span>' : '';
				$html = '<span class="ye-icon' . $view . '">' . yalla_theme_icon( $s['icon'], 48 ) . $sr . '</span>';
				return '<div class="ye-icon-wrap">' . yalla_editor_maybe_link( $html, $s['link'] ) . '</div>';
			},
		)
	);

	/* Icon box and image box */
	foreach ( array( 'icon-box', 'image-box' ) as $kind ) {
		$is_icon = 'icon-box' === $kind;
		$media   = $is_icon
			? array(
				'icon' => array(
					'type'    => 'icon',
					'label'   => __( 'Icon', 'yalla' ),
					'default' => 'bulb',
				),
				'view' => array(
					'type'    => 'select',
					'label'   => __( 'View', 'yalla' ),
					'default' => 'stacked',
					'options' => array(
						''        => __( 'Default', 'yalla' ),
						'stacked' => __( 'Stacked (filled shape)', 'yalla' ),
						'framed'  => __( 'Framed (outlined shape)', 'yalla' ),
					),
				),
			)
			: array(
				'image' => array(
					'type'    => 'media',
					'label'   => __( 'Choose a picture', 'yalla' ),
					'default' => array(),
				),
			);
		yalla_editor_register_widget(
			$kind,
			array(
				'title'    => $is_icon ? __( 'Icon box', 'yalla' ) : __( 'Image box', 'yalla' ),
				'icon'     => $is_icon ? 'bulb' : 'article',
				'group'    => 'general',
				'keywords' => array( 'feature', 'card', 'service' ),
				'controls' => yalla_editor_section(
					'content',
					$is_icon ? __( 'Icon box', 'yalla' ) : __( 'Image box', 'yalla' ),
					$media + array(
						'title' => array(
							'type'    => 'text',
							'label'   => __( 'Title', 'yalla' ),
							'default' => __( 'This is the heading', 'yalla' ),
						),
						'desc'  => array(
							'type'    => 'textarea',
							'label'   => __( 'Description', 'yalla' ),
							'default' => __( 'A short line about this. Click to edit it.', 'yalla' ),
						),
						'link'  => array(
							'type'    => 'url',
							'label'   => __( 'Link', 'yalla' ),
							'default' => array(),
						),
						'pos'   => array(
							'type'       => 'choose',
							'label'      => $is_icon ? __( 'Icon position', 'yalla' ) : __( 'Picture position', 'yalla' ),
							'default'    => 'top',
							'responsive' => true,
							'options'    => array(
								'start' => array( __( 'Start', 'yalla' ), 'arrow-left' ),
								'top'   => array( __( 'Top', 'yalla' ), 'chevron-up' ),
								'end'   => array( __( 'End', 'yalla' ), 'arrow-right' ),
							),
							'css'        => array( '{{SELF}} .ye-box' => 'flex-direction:{{V}}' ),
							'map'        => array(
								'start' => 'flex-direction:row',
								'top'   => 'flex-direction:column',
								'end'   => 'flex-direction:row-reverse',
							),
						),
						'tag'   => array(
							'type'    => 'select',
							'label'   => __( 'Title HTML tag', 'yalla' ),
							'default' => 'h3',
							'options' => yalla_editor_heading_tags(),
						),
						'align' => yalla_editor_c_align( '{{SELF}} .ye-box', true ),
					)
				) + yalla_editor_section(
					'style',
					$is_icon ? __( 'Icon', 'yalla' ) : __( 'Picture', 'yalla' ),
					$is_icon
						? array(
							'icolor' => yalla_editor_c_color( __( 'Icon colour', 'yalla' ), $self . ' .ye-icon' ),
							'ibg'    => yalla_editor_c_color( __( 'Shape colour', 'yalla' ), $self . ' .ye-icon.is-stacked', 'background-color' ),
							'isize'  => yalla_editor_c_size( __( 'Size', 'yalla' ), $self . ' .ye-icon', '--ye-i', array( 'px' ), 200 ),
							'igap'   => yalla_editor_c_size( __( 'Space after', 'yalla' ), $self . ' .ye-box', 'gap', array( 'px' ), 100 ),
						)
						: array(
							'iw'      => yalla_editor_c_size( __( 'Width', 'yalla' ), $self . ' .ye-box-media', 'width', array( '%', 'px' ), 800 ),
							'igap'    => yalla_editor_c_size( __( 'Space after', 'yalla' ), $self . ' .ye-box', 'gap', array( 'px' ), 100 ),
							'iradius' => array(
								'type'    => 'dims',
								'label'   => __( 'Corner radius', 'yalla' ),
								'default' => array(),
								'units'   => array( 'px', '%' ),
								'prop'    => 'border-radius',
								'sel'     => $self . ' .ye-box-media img',
								'corners' => true,
							),
						)
				) + yalla_editor_section(
					'style',
					__( 'Content', 'yalla' ),
					array(
						'tcolor' => yalla_editor_c_color( __( 'Title colour', 'yalla' ), $self . ' .ye-box-title' ),
						'ttypo'  => yalla_editor_c_typo( $self . ' .ye-box-title', __( 'Title typography', 'yalla' ) ),
						'dcolor' => yalla_editor_c_color( __( 'Description colour', 'yalla' ), $self . ' .ye-box-desc' ),
						'dtypo'  => yalla_editor_c_typo( $self . ' .ye-box-desc', __( 'Description typography', 'yalla' ) ),
					)
				),
				'render'   => function ( $s ) use ( $is_icon ) {
					if ( $is_icon ) {
						$view  = in_array( $s['view'], array( 'stacked', 'framed' ), true ) ? ' is-' . $s['view'] . ' is-circle' : '';
						$media = $s['icon'] ? '<span class="ye-icon' . $view . '">' . yalla_theme_icon( $s['icon'], 40 ) . '</span>' : '';
					} else {
						$media = yalla_editor_img( $s['image'], 'large' );
					}
					$tag   = yalla_editor_tag( $s['tag'], 'h3' );
					$title = yalla_editor_txt( $s['title'] );
					$desc  = trim( (string) $s['desc'] );
					$out   = '<div class="ye-box">';
					if ( '' !== $media ) {
						$out .= '<div class="ye-box-media">' . yalla_editor_maybe_link( $media, $s['link'] ) . '</div>';
					}
					$out .= '<div class="ye-box-body">';
					if ( '' !== $title ) {
						$out .= '<' . $tag . ' class="ye-box-title">' . yalla_editor_maybe_link( $title, $s['link'] ) . '</' . $tag . '>';
					}
					if ( '' !== $desc ) {
						$out .= '<p class="ye-box-desc">' . nl2br( esc_html( $desc ) ) . '</p>';
					}
					return $out . '</div></div>';
				},
			)
		);
	}

	/* Divider */
	yalla_editor_register_widget(
		'divider',
		array(
			'title'    => __( 'Divider', 'yalla' ),
			'icon'     => 'minus',
			'group'    => 'basic',
			'keywords' => array( 'line', 'separator', 'hr' ),
			'controls' => yalla_editor_section(
				'content',
				__( 'Divider', 'yalla' ),
				array(
					'style' => array(
						'type'    => 'select',
						'label'   => __( 'Style', 'yalla' ),
						'default' => 'solid',
						'options' => array(
							'solid'  => __( 'Solid', 'yalla' ),
							'dashed' => __( 'Dashed', 'yalla' ),
							'dotted' => __( 'Dotted', 'yalla' ),
							'double' => __( 'Double', 'yalla' ),
						),
						'css'     => array( '{{SELF}} .ye-divider-line' => 'border-block-start-style:{{V}}' ),
					),
					'w'     => yalla_editor_c_size( __( 'Width', 'yalla' ), '{{SELF}} .ye-divider', 'width', array( '%', 'px' ), 1600, '' ),
					'align' => array(
						'type'       => 'choose',
						'label'      => __( 'Alignment', 'yalla' ),
						'default'    => '',
						'responsive' => true,
						'options'    => array(
							'start'  => array( __( 'Start', 'yalla' ), 'arrow-left' ),
							'center' => array( __( 'Centre', 'yalla' ), 'minus' ),
							'end'    => array( __( 'End', 'yalla' ), 'arrow-right' ),
						),
						'css'        => array( '{{SELF}} .ye-divider' => 'margin-inline:{{V}}' ),
						'map'        => array(
							'start'  => 'margin-inline:0 auto',
							'center' => 'margin-inline:auto',
							'end'    => 'margin-inline:auto 0',
						),
					),
					'el'    => array(
						'type'    => 'choose',
						'label'   => __( 'Add in the middle', 'yalla' ),
						'default' => '',
						'options' => array(
							''     => array( __( 'Nothing', 'yalla' ), 'close' ),
							'text' => array( __( 'Text', 'yalla' ), 'article' ),
							'icon' => array( __( 'Icon', 'yalla' ), 'star' ),
						),
					),
					'text'  => array(
						'type'    => 'text',
						'label'   => __( 'Text', 'yalla' ),
						'default' => __( 'Divider', 'yalla' ),
						'show_if' => array( 'el' => 'text' ),
					),
					'icon'  => array(
						'type'    => 'icon',
						'label'   => __( 'Icon', 'yalla' ),
						'default' => 'star',
						'show_if' => array( 'el' => 'icon' ),
					),
				)
			) + yalla_editor_section(
				'style',
				__( 'Divider', 'yalla' ),
				array(
					'color'  => yalla_editor_c_color( __( 'Colour', 'yalla' ), '{{SELF}} .ye-divider-line', 'border-color' ),
					'weight' => yalla_editor_c_size( __( 'Weight', 'yalla' ), '{{SELF}} .ye-divider-line', 'border-block-start-width', array( 'px' ), 20, '' ),
					'gap'    => yalla_editor_c_size( __( 'Space above and below', 'yalla' ), '{{SELF}} .ye-divider', 'padding-block', array( 'px' ), 200, '' ),
					'ecolor' => yalla_editor_c_color( __( 'Text or icon colour', 'yalla' ), '{{SELF}} .ye-divider-el' ),
					'etypo'  => yalla_editor_c_typo( '{{SELF}} .ye-divider-el' ),
				)
			),
			'render'   => function ( $s ) {
				$mid = '';
				if ( 'text' === $s['el'] && '' !== trim( (string) $s['text'] ) ) {
					$mid = '<span class="ye-divider-el">' . yalla_editor_txt( $s['text'] ) . '</span><span class="ye-divider-line"></span>';
				} elseif ( 'icon' === $s['el'] && $s['icon'] ) {
					$mid = '<span class="ye-divider-el">' . yalla_theme_icon( $s['icon'], 20 ) . '</span><span class="ye-divider-line"></span>';
				}
				return '<div class="ye-divider" role="separator"><span class="ye-divider-line"></span>' . $mid . '</div>';
			},
		)
	);

	/* Spacer */
	yalla_editor_register_widget(
		'spacer',
		array(
			'title'    => __( 'Spacer', 'yalla' ),
			'icon'     => 'arrow-up',
			'group'    => 'basic',
			'keywords' => array( 'space', 'gap' ),
			'controls' => yalla_editor_section(
				'content',
				__( 'Spacer', 'yalla' ),
				array(
					'h' => yalla_editor_c_size( __( 'Height', 'yalla' ), '{{SELF}} .ye-spacer', 'height', array( 'px', 'vh', 'em' ), 600, '50px' ),
				)
			),
			'render'   => function () {
				return '<div class="ye-spacer" aria-hidden="true"></div>';
			},
		)
	);

	/* Video */
	yalla_editor_register_widget(
		'video',
		array(
			'title'    => __( 'Video', 'yalla' ),
			'icon'     => 'video',
			'group'    => 'basic',
			'keywords' => array( 'youtube', 'vimeo', 'player', 'mp4' ),
			'controls' => yalla_editor_section(
				'content',
				__( 'Video', 'yalla' ),
				array(
					'src'      => array(
						'type'    => 'select',
						'label'   => __( 'Source', 'yalla' ),
						'default' => 'youtube',
						'options' => array(
							'youtube' => 'YouTube',
							'vimeo'   => 'Vimeo',
							'hosted'  => __( 'From the media library', 'yalla' ),
						),
					),
					'url'      => array(
						'type'    => 'url',
						'label'   => __( 'Video address', 'yalla' ),
						'default' => array(),
						'show_if' => array( 'src' => array( 'youtube', 'vimeo' ) ),
						'plain'   => true,
					),
					'file'     => array(
						'type'    => 'media',
						'label'   => __( 'Video file', 'yalla' ),
						'default' => array(),
						'library' => 'video',
						'show_if' => array( 'src' => 'hosted' ),
					),
					'poster'   => array(
						'type'    => 'media',
						'label'   => __( 'Cover picture', 'yalla' ),
						'default' => array(),
						'show_if' => array( 'src' => 'hosted' ),
					),
					'ratio'    => array(
						'type'    => 'select',
						'label'   => __( 'Shape', 'yalla' ),
						'default' => '16/9',
						'options' => array(
							'16/9' => '16:9',
							'21/9' => '21:9',
							'4/3'  => '4:3',
							'3/2'  => '3:2',
							'1/1'  => '1:1',
							'9/16' => '9:16',
						),
						'css'     => array( '{{SELF}} .ye-video' => 'aspect-ratio:{{V}}' ),
					),
					'autoplay' => array(
						'type'    => 'switch',
						'label'   => __( 'Play on its own (muted)', 'yalla' ),
						'default' => '',
					),
					'loop'     => array(
						'type'    => 'switch',
						'label'   => __( 'Loop', 'yalla' ),
						'default' => '',
					),
					'controls' => array(
						'type'    => 'switch',
						'label'   => __( 'Player controls', 'yalla' ),
						'default' => 'yes',
					),
					'start'    => array(
						'type'    => 'number',
						'label'   => __( 'Start at (seconds)', 'yalla' ),
						'default' => '',
						'min'     => 0,
						'max'     => 86400,
						'show_if' => array( 'src' => array( 'youtube', 'vimeo' ) ),
					),
				)
			) + yalla_editor_section(
				'style',
				__( 'Video', 'yalla' ),
				array(
					'radius' => array(
						'type'    => 'dims',
						'label'   => __( 'Corner radius', 'yalla' ),
						'default' => array(),
						'units'   => array( 'px', '%' ),
						'prop'    => 'border-radius',
						'sel'     => '{{SELF}} .ye-video',
						'corners' => true,
					),
				)
			),
			'render'   => 'yalla_editor_render_video',
		)
	);

	/* Icon list */
	yalla_editor_register_widget(
		'icon-list',
		array(
			'title'    => __( 'Icon list', 'yalla' ),
			'icon'     => 'check-circle',
			'group'    => 'general',
			'keywords' => array( 'list', 'bullets', 'features' ),
			'controls' => yalla_editor_section(
				'content',
				__( 'List', 'yalla' ),
				array(
					'items'  => array(
						'type'        => 'repeater',
						'label'       => __( 'Items', 'yalla' ),
						'title_field' => 'text',
						'fields'      => array(
							'text' => array(
								'type'    => 'text',
								'label'   => __( 'Text', 'yalla' ),
								'default' => __( 'List item', 'yalla' ),
							),
							'icon' => array(
								'type'    => 'icon',
								'label'   => __( 'Icon', 'yalla' ),
								'default' => 'check',
							),
							'link' => array(
								'type'    => 'url',
								'label'   => __( 'Link', 'yalla' ),
								'default' => array(),
							),
						),
						'default'     => array(
							array(
								'_id'  => 'a1',
								'text' => __( 'List item one', 'yalla' ),
								'icon' => 'check',
							),
							array(
								'_id'  => 'a2',
								'text' => __( 'List item two', 'yalla' ),
								'icon' => 'check',
							),
							array(
								'_id'  => 'a3',
								'text' => __( 'List item three', 'yalla' ),
								'icon' => 'check',
							),
						),
					),
					'layout' => array(
						'type'    => 'choose',
						'label'   => __( 'Layout', 'yalla' ),
						'default' => '',
						'options' => array(
							''       => array( __( 'One under the other', 'yalla' ), 'list' ),
							'inline' => array( __( 'In a row', 'yalla' ), 'arrow-right' ),
						),
					),
					'align'  => array(
						'type'       => 'choose',
						'label'      => __( 'Alignment', 'yalla' ),
						'default'    => '',
						'responsive' => true,
						'options'    => array(
							'flex-start' => array( __( 'Start', 'yalla' ), 'arrow-left' ),
							'center'     => array( __( 'Centre', 'yalla' ), 'minus' ),
							'flex-end'   => array( __( 'End', 'yalla' ), 'arrow-right' ),
						),
						'css'        => array( '{{SELF}} .ye-ilist' => 'justify-content:{{V}};align-items:{{V}}' ),
					),
				)
			) + yalla_editor_section(
				'style',
				__( 'List', 'yalla' ),
				array(
					'space'  => yalla_editor_c_size( __( 'Space between', 'yalla' ), '{{SELF}} .ye-ilist', 'gap', array( 'px' ), 80 ),
					'icolor' => yalla_editor_c_color( __( 'Icon colour', 'yalla' ), '{{SELF}} .ye-ilist svg' ),
					'isize'  => yalla_editor_c_size( __( 'Icon size', 'yalla' ), '{{SELF}} .ye-ilist svg', 'width', array( 'px' ), 80 ),
					'tcolor' => yalla_editor_c_color( __( 'Text colour', 'yalla' ), '{{SELF}} .ye-ilist li' ),
					'ttypo'  => yalla_editor_c_typo( '{{SELF}} .ye-ilist li' ),
				)
			),
			'render'   => function ( $s ) {
				$out = '';
				foreach ( (array) $s['items'] as $it ) {
					$text = isset( $it['text'] ) ? yalla_editor_txt( $it['text'] ) : '';
					$icon = ! empty( $it['icon'] ) ? yalla_theme_icon( $it['icon'], 18 ) : '';
					if ( '' === $text && '' === $icon ) {
						continue;
					}
					$out .= '<li>' . yalla_editor_maybe_link( $icon . '<span>' . $text . '</span>', isset( $it['link'] ) ? $it['link'] : array() ) . '</li>';
				}
				return '' === $out ? '' : '<ul class="ye-ilist' . ( 'inline' === $s['layout'] ? ' is-inline' : '' ) . '">' . $out . '</ul>';
			},
		)
	);

	/* Tabs and accordion */
	$panes      = array(
		'type'        => 'repeater',
		'label'       => __( 'Items', 'yalla' ),
		'title_field' => 'title',
		'fields'      => array(
			'title'   => array(
				'type'    => 'text',
				'label'   => __( 'Title', 'yalla' ),
				'default' => __( 'Title', 'yalla' ),
			),
			'content' => array(
				'type'    => 'editor',
				'label'   => __( 'Content', 'yalla' ),
				'default' => '<p>' . __( 'Content of this item.', 'yalla' ) . '</p>',
			),
		),
		'default'     => array(
			array(
				'_id'     => 'p1',
				'title'   => __( 'First item', 'yalla' ),
				'content' => '<p>' . __( 'Content of the first item.', 'yalla' ) . '</p>',
			),
			array(
				'_id'     => 'p2',
				'title'   => __( 'Second item', 'yalla' ),
				'content' => '<p>' . __( 'Content of the second item.', 'yalla' ) . '</p>',
			),
			array(
				'_id'     => 'p3',
				'title'   => __( 'Third item', 'yalla' ),
				'content' => '<p>' . __( 'Content of the third item.', 'yalla' ) . '</p>',
			),
		),
	);
	$pane_style = array(
		'tcolor'  => yalla_editor_c_color( __( 'Title colour', 'yalla' ), '{{SELF}} .ye-pane-t' ),
		'tacolor' => yalla_editor_c_color( __( 'Open title colour', 'yalla' ), '{{SELF}} .ye-pane-t.is-on, {{SELF}} details[open] > .ye-pane-t' ),
		'tbg'     => yalla_editor_c_color( __( 'Title background', 'yalla' ), '{{SELF}} .ye-pane-t', 'background-color' ),
		'ttypo'   => yalla_editor_c_typo( '{{SELF}} .ye-pane-t', __( 'Title typography', 'yalla' ) ),
		'ccolor'  => yalla_editor_c_color( __( 'Content colour', 'yalla' ), '{{SELF}} .ye-pane-c' ),
		'cbg'     => yalla_editor_c_color( __( 'Content background', 'yalla' ), '{{SELF}} .ye-pane-c', 'background-color' ),
		'ctypo'   => yalla_editor_c_typo( '{{SELF}} .ye-pane-c', __( 'Content typography', 'yalla' ) ),
		'lcolor'  => yalla_editor_c_color( __( 'Border colour', 'yalla' ), '{{SELF}} .ye-tabs, {{SELF}} .ye-pane-t, {{SELF}} .ye-pane-c, {{SELF}} .ye-acc details', 'border-color' ),
	);
	yalla_editor_register_widget(
		'tabs',
		array(
			'title'    => __( 'Tabs', 'yalla' ),
			'icon'     => 'menu',
			'group'    => 'general',
			'keywords' => array( 'tab', 'panels' ),
			'script'   => true,
			'controls' => yalla_editor_section(
				'content',
				__( 'Tabs', 'yalla' ),
				array(
					'items' => $panes,
					'type'  => array(
						'type'    => 'choose',
						'label'   => __( 'Layout', 'yalla' ),
						'default' => '',
						'options' => array(
							''         => array( __( 'Across', 'yalla' ), 'arrow-right' ),
							'vertical' => array( __( 'Down the side', 'yalla' ), 'chevron-down' ),
						),
					),
				)
			) + yalla_editor_section( 'style', __( 'Tabs', 'yalla' ), $pane_style ),
			'render'   => function ( $s, $ctx ) {
				$items = array_values( (array) $s['items'] );
				if ( ! $items ) {
					return '';
				}
				$base = 'ye-t-' . $ctx['id'];
				$nav  = '';
				$body = '';
				foreach ( $items as $i => $it ) {
					$tid   = $base . '-' . $i;
					$on    = 0 === $i;
					$nav  .= '<button type="button" role="tab" class="ye-pane-t' . ( $on ? ' is-on' : '' ) . '" id="' . esc_attr( $tid ) . '-t" aria-controls="' . esc_attr( $tid ) . '" aria-selected="' . ( $on ? 'true' : 'false' ) . '"' . ( $on ? '' : ' tabindex="-1"' ) . '>' . yalla_editor_txt( isset( $it['title'] ) ? $it['title'] : '' ) . '</button>';
					$body .= '<div role="tabpanel" class="ye-pane-c" id="' . esc_attr( $tid ) . '" aria-labelledby="' . esc_attr( $tid ) . '-t"' . ( $on ? '' : ' hidden' ) . '>' . yalla_editor_rich( isset( $it['content'] ) ? $it['content'] : '' ) . '</div>';
				}
				return '<div class="ye-tabs' . ( 'vertical' === $s['type'] ? ' is-vertical' : '' ) . '" data-ye-tabs><div class="ye-tabs-nav" role="tablist">' . $nav . '</div><div class="ye-tabs-body">' . $body . '</div></div>';
			},
		)
	);
	yalla_editor_register_widget(
		'accordion',
		array(
			'title'    => __( 'Accordion', 'yalla' ),
			'icon'     => 'chevron-down',
			'group'    => 'general',
			'keywords' => array( 'toggle', 'faq', 'collapse' ),
			'script'   => true,
			'controls' => yalla_editor_section(
				'content',
				__( 'Accordion', 'yalla' ),
				array(
					'items' => $panes,
					'first' => array(
						'type'    => 'switch',
						'label'   => __( 'First item open', 'yalla' ),
						'default' => 'yes',
					),
					'one'   => array(
						'type'    => 'switch',
						'label'   => __( 'One open at a time', 'yalla' ),
						'default' => 'yes',
					),
					'icon'  => array(
						'type'    => 'choose',
						'label'   => __( 'Icon', 'yalla' ),
						'default' => 'chevron',
						'options' => array(
							'chevron' => array( __( 'Arrow', 'yalla' ), 'chevron-down' ),
							'plus'    => array( __( 'Plus', 'yalla' ), 'plus' ),
						),
					),
					'tag'   => array(
						'type'    => 'select',
						'label'   => __( 'Title HTML tag', 'yalla' ),
						'default' => 'div',
						'options' => array(
							'div' => 'div',
							'h2'  => 'H2',
							'h3'  => 'H3',
							'h4'  => 'H4',
						),
					),
					'faq'   => array(
						'type'    => 'switch',
						'label'   => __( 'Mark as questions and answers for search engines', 'yalla' ),
						'default' => '',
					),
				)
			) + yalla_editor_section( 'style', __( 'Accordion', 'yalla' ), $pane_style ),
			'render'   => function ( $s ) {
				$items = array_values( (array) $s['items'] );
				if ( ! $items ) {
					return '';
				}
				$icon = 'plus' === $s['icon'] ? 'plus' : 'chevron-down';
				$tag  = in_array( $s['tag'], array( 'h2', 'h3', 'h4' ), true ) ? $s['tag'] : '';
				$out  = '<div class="ye-acc"' . ( 'yes' === $s['one'] ? ' data-ye-one' : '' ) . '>';
				$faq  = array();
				foreach ( $items as $i => $it ) {
					$title = yalla_editor_txt( isset( $it['title'] ) ? $it['title'] : '' );
					$body  = yalla_editor_rich( isset( $it['content'] ) ? $it['content'] : '' );
					$t     = $tag ? '<' . $tag . ' class="ye-pane-h">' . $title . '</' . $tag . '>' : '<span class="ye-pane-h">' . $title . '</span>';
					$out  .= '<details' . ( 0 === $i && 'yes' === $s['first'] ? ' open' : '' ) . '><summary class="ye-pane-t">' . $t . yalla_theme_icon( $icon, 20, 'ye-pane-i' ) . '</summary><div class="ye-pane-c">' . $body . '</div></details>';
					$faq[] = array(
						'@type'          => 'Question',
						'name'           => wp_strip_all_tags( $title ),
						'acceptedAnswer' => array(
							'@type' => 'Answer',
							'text'  => wp_strip_all_tags( $body ),
						),
					);
				}
				$out .= '</div>';
				if ( 'yes' === $s['faq'] ) {
					$out .= '<script type="application/ld+json">' . wp_json_encode(
						array(
							'@context'   => 'https://schema.org',
							'@type'      => 'FAQPage',
							'mainEntity' => $faq,
						),
						JSON_HEX_TAG | JSON_UNESCAPED_UNICODE
					) . '</script>';
				}
				return $out;
			},
		)
	);

	/* Counter */
	yalla_editor_register_widget(
		'counter',
		array(
			'title'    => __( 'Counter', 'yalla' ),
			'icon'     => 'timer',
			'group'    => 'general',
			'keywords' => array( 'number', 'stats' ),
			'script'   => true,
			'controls' => yalla_editor_section(
				'content',
				__( 'Counter', 'yalla' ),
				array(
					'from'   => array(
						'type'    => 'number',
						'label'   => __( 'Start number', 'yalla' ),
						'default' => '0',
					),
					'to'     => array(
						'type'    => 'number',
						'label'   => __( 'End number', 'yalla' ),
						'default' => '100',
					),
					'prefix' => array(
						'type'    => 'text',
						'label'   => __( 'Before the number', 'yalla' ),
						'default' => '',
					),
					'suffix' => array(
						'type'    => 'text',
						'label'   => __( 'After the number', 'yalla' ),
						'default' => '+',
					),
					'ms'     => array(
						'type'    => 'number',
						'label'   => __( 'Animation time (ms)', 'yalla' ),
						'default' => '2000',
						'min'     => 0,
						'max'     => 10000,
					),
					'sep'    => array(
						'type'    => 'switch',
						'label'   => __( 'Thousands separator', 'yalla' ),
						'default' => 'yes',
					),
					'title'  => array(
						'type'    => 'text',
						'label'   => __( 'Title', 'yalla' ),
						'default' => __( 'Happy students', 'yalla' ),
					),
					'align'  => yalla_editor_c_align( '{{SELF}} .ye-counter' ),
				)
			) + yalla_editor_section(
				'style',
				__( 'Counter', 'yalla' ),
				array(
					'ncolor' => yalla_editor_c_color( __( 'Number colour', 'yalla' ), '{{SELF}} .ye-counter-n' ),
					'ntypo'  => yalla_editor_c_typo( '{{SELF}} .ye-counter-n', __( 'Number typography', 'yalla' ) ),
					'tcolor' => yalla_editor_c_color( __( 'Title colour', 'yalla' ), '{{SELF}} .ye-counter-t' ),
					'ttypo'  => yalla_editor_c_typo( '{{SELF}} .ye-counter-t', __( 'Title typography', 'yalla' ) ),
				)
			),
			'render'   => function ( $s ) {
				$to   = is_numeric( $s['to'] ) ? (float) $s['to'] : 0;
				$from = is_numeric( $s['from'] ) ? (float) $s['from'] : 0;
				$dec  = max( strlen( substr( strrchr( (string) $s['to'], '.' ), 1 ) ), 0 );
				$show = number_format( $to, $dec, '.', 'yes' === $s['sep'] ? ',' : '' );
				return '<div class="ye-counter"><div class="ye-counter-n"><span>' . yalla_editor_txt( $s['prefix'] ) . '</span><span class="ye-counter-v" data-ye-count="' . esc_attr( (string) $to ) . '" data-from="' . esc_attr( (string) $from ) . '" data-ms="' . esc_attr( (string) (int) $s['ms'] ) . '" data-dec="' . (int) $dec . '" data-sep="' . ( 'yes' === $s['sep'] ? ',' : '' ) . '">' . esc_html( $show ) . '</span><span>' . yalla_editor_txt( $s['suffix'] ) . '</span></div>' . ( '' !== trim( (string) $s['title'] ) ? '<div class="ye-counter-t">' . yalla_editor_txt( $s['title'] ) . '</div>' : '' ) . '</div>';
			},
		)
	);

	/* Progress bar */
	yalla_editor_register_widget(
		'progress',
		array(
			'title'    => __( 'Progress bar', 'yalla' ),
			'icon'     => 'level',
			'group'    => 'general',
			'keywords' => array( 'skill', 'bar', 'percent' ),
			'script'   => true,
			'controls' => yalla_editor_section(
				'content',
				__( 'Progress bar', 'yalla' ),
				array(
					'title' => array(
						'type'    => 'text',
						'label'   => __( 'Title', 'yalla' ),
						'default' => __( 'My skill', 'yalla' ),
					),
					'pct'   => array(
						'type'    => 'number',
						'label'   => __( 'Percent', 'yalla' ),
						'default' => '50',
						'min'     => 0,
						'max'     => 100,
					),
					'show'  => array(
						'type'    => 'switch',
						'label'   => __( 'Show the percent', 'yalla' ),
						'default' => 'yes',
					),
					'inner' => array(
						'type'    => 'text',
						'label'   => __( 'Text inside the bar', 'yalla' ),
						'default' => '',
					),
				)
			) + yalla_editor_section(
				'style',
				__( 'Progress bar', 'yalla' ),
				array(
					'bar'    => yalla_editor_c_color( __( 'Bar colour', 'yalla' ), '{{SELF}} .ye-prog-fill', 'background-color' ),
					'track'  => yalla_editor_c_color( __( 'Track colour', 'yalla' ), '{{SELF}} .ye-prog-track', 'background-color' ),
					'h'      => yalla_editor_c_size( __( 'Height', 'yalla' ), '{{SELF}} .ye-prog-track', 'height', array( 'px' ), 80 ),
					'tcolor' => yalla_editor_c_color( __( 'Title colour', 'yalla' ), '{{SELF}} .ye-prog-top' ),
					'ttypo'  => yalla_editor_c_typo( '{{SELF}} .ye-prog-top' ),
				)
			),
			'render'   => function ( $s ) {
				$pct = max( 0, min( 100, (int) $s['pct'] ) );
				$top = '';
				if ( '' !== trim( (string) $s['title'] ) || 'yes' === $s['show'] ) {
					$top = '<div class="ye-prog-top"><span>' . yalla_editor_txt( $s['title'] ) . '</span>' . ( 'yes' === $s['show'] ? '<span>' . esc_html( $pct . '%' ) . '</span>' : '' ) . '</div>';
				}
				return '<div class="ye-prog">' . $top . '<div class="ye-prog-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' . (int) $pct . '"><div class="ye-prog-fill" data-ye-pct="' . (int) $pct . '" style="width:' . (int) $pct . '%">' . yalla_editor_txt( $s['inner'] ) . '</div></div></div>';
			},
		)
	);

	/* Testimonial */
	yalla_editor_register_widget(
		'testimonial',
		array(
			'title'    => __( 'Testimonial', 'yalla' ),
			'icon'     => 'quote',
			'group'    => 'general',
			'keywords' => array( 'review', 'quote' ),
			'controls' => yalla_editor_section(
				'content',
				__( 'Testimonial', 'yalla' ),
				array(
					'text'  => array(
						'type'    => 'textarea',
						'label'   => __( 'What they said', 'yalla' ),
						'default' => __( 'The course changed how I work. Clear lessons and real projects.', 'yalla' ),
					),
					'image' => array(
						'type'    => 'media',
						'label'   => __( 'Photo', 'yalla' ),
						'default' => array(),
					),
					'name'  => array(
						'type'    => 'text',
						'label'   => __( 'Name', 'yalla' ),
						'default' => __( 'Student name', 'yalla' ),
					),
					'job'   => array(
						'type'    => 'text',
						'label'   => __( 'Title or job', 'yalla' ),
						'default' => '',
					),
					'align' => yalla_editor_c_align( '{{SELF}} .ye-testi' ),
				)
			) + yalla_editor_section(
				'style',
				__( 'Testimonial', 'yalla' ),
				array(
					'tcolor' => yalla_editor_c_color( __( 'Text colour', 'yalla' ), '{{SELF}} .ye-testi-q' ),
					'ttypo'  => yalla_editor_c_typo( '{{SELF}} .ye-testi-q', __( 'Text typography', 'yalla' ) ),
					'ncolor' => yalla_editor_c_color( __( 'Name colour', 'yalla' ), '{{SELF}} .ye-testi-n' ),
					'ntypo'  => yalla_editor_c_typo( '{{SELF}} .ye-testi-n', __( 'Name typography', 'yalla' ) ),
					'jcolor' => yalla_editor_c_color( __( 'Job colour', 'yalla' ), '{{SELF}} .ye-testi-j' ),
					'isize'  => yalla_editor_c_size( __( 'Photo size', 'yalla' ), '{{SELF}} .ye-testi img', 'width', array( 'px' ), 200 ),
				)
			),
			'render'   => function ( $s ) {
				$text = trim( (string) $s['text'] );
				if ( '' === $text ) {
					return '';
				}
				$img = yalla_editor_img( $s['image'], 'thumbnail', '', wp_strip_all_tags( (string) $s['name'] ) );
				$who = '<span class="ye-testi-n">' . yalla_editor_txt( $s['name'] ) . '</span>' . ( '' !== trim( (string) $s['job'] ) ? '<span class="ye-testi-j">' . yalla_editor_txt( $s['job'] ) . '</span>' : '' );
				return '<figure class="ye-testi"><blockquote class="ye-testi-q">' . nl2br( esc_html( $text ) ) . '</blockquote><figcaption class="ye-testi-who">' . $img . '<span>' . $who . '</span></figcaption></figure>';
			},
		)
	);

	/* Star rating */
	yalla_editor_register_widget(
		'rating',
		array(
			'title'    => __( 'Star rating', 'yalla' ),
			'icon'     => 'star',
			'group'    => 'general',
			'keywords' => array( 'stars', 'review' ),
			'controls' => yalla_editor_section(
				'content',
				__( 'Rating', 'yalla' ),
				array(
					'value' => array(
						'type'    => 'number',
						'label'   => __( 'Rating', 'yalla' ),
						'default' => '5',
						'min'     => 0,
						'max'     => 10,
						'step'    => 0.5,
					),
					'scale' => array(
						'type'    => 'select',
						'label'   => __( 'Out of', 'yalla' ),
						'default' => '5',
						'options' => array(
							'5'  => '5',
							'10' => '10',
						),
					),
					'title' => array(
						'type'    => 'text',
						'label'   => __( 'Title', 'yalla' ),
						'default' => '',
					),
					'align' => yalla_editor_c_align( '{{SELF}} .ye-rating' ),
				)
			) + yalla_editor_section(
				'style',
				__( 'Stars', 'yalla' ),
				array(
					'color' => yalla_editor_c_color( __( 'Star colour', 'yalla' ), '{{SELF}} .ye-stars-on' ),
					'off'   => yalla_editor_c_color( __( 'Empty star colour', 'yalla' ), '{{SELF}} .ye-stars' ),
					'size'  => yalla_editor_c_size( __( 'Size', 'yalla' ), '{{SELF}} .ye-stars', '--ye-i', array( 'px' ), 100 ),
				)
			),
			'render'   => function ( $s ) {
				$scale = '10' === $s['scale'] ? 10 : 5;
				$val   = max( 0, min( $scale, (float) $s['value'] ) );
				$star  = str_repeat( yalla_theme_icon( 'star', 20 ), $scale );
				/* translators: 1: rating, 2: out of. */
				$label = sprintf( __( 'Rated %1$s out of %2$s', 'yalla' ), yalla_theme_num( $val, floor( $val ) === $val ? 0 : 1 ), $scale );
				$title = '' !== trim( (string) $s['title'] ) ? '<span class="ye-rating-t">' . yalla_editor_txt( $s['title'] ) . '</span>' : '';
				return '<div class="ye-rating">' . $title . '<span class="ye-stars" role="img" aria-label="' . esc_attr( $label ) . '">' . $star . '<span class="ye-stars-on" style="width:' . esc_attr( (string) round( 100 * $val / $scale, 2 ) ) . '%">' . $star . '</span></span></div>';
			},
		)
	);

	/* Gallery */
	yalla_editor_register_widget(
		'gallery',
		array(
			'title'    => __( 'Image gallery', 'yalla' ),
			'icon'     => 'grid',
			'group'    => 'general',
			'keywords' => array( 'photos', 'images', 'grid' ),
			'controls' => yalla_editor_section(
				'content',
				__( 'Gallery', 'yalla' ),
				array(
					'images' => array(
						'type'    => 'gallery',
						'label'   => __( 'Pictures', 'yalla' ),
						'default' => array(),
					),
					'cols'   => array(
						'type'       => 'number',
						'label'      => __( 'Columns', 'yalla' ),
						'default'    => '3',
						'min'        => 1,
						'max'        => 8,
						'responsive' => true,
						'css'        => array( '{{SELF}} .ye-gallery' => 'grid-template-columns:repeat({{V}},minmax(0,1fr))' ),
					),
					'size'   => array(
						'type'    => 'select',
						'label'   => __( 'Image size', 'yalla' ),
						'default' => 'medium_large',
						'options' => yalla_editor_image_sizes(),
					),
					'ratio'  => array(
						'type'    => 'select',
						'label'   => __( 'Shape', 'yalla' ),
						'default' => '1/1',
						'options' => array(
							''     => __( 'As the picture', 'yalla' ),
							'1/1'  => '1:1',
							'4/3'  => '4:3',
							'3/2'  => '3:2',
							'16/9' => '16:9',
							'3/4'  => '3:4',
						),
						'css'     => array( '{{SELF}} .ye-gallery img' => 'aspect-ratio:{{V}};object-fit:cover' ),
					),
					'link'   => array(
						'type'    => 'select',
						'label'   => __( 'Link', 'yalla' ),
						'default' => 'file',
						'options' => array(
							''     => __( 'None', 'yalla' ),
							'file' => __( 'The full picture', 'yalla' ),
						),
					),
				)
			) + yalla_editor_section(
				'style',
				__( 'Gallery', 'yalla' ),
				array(
					'gap'    => yalla_editor_c_size( __( 'Space between', 'yalla' ), '{{SELF}} .ye-gallery', 'gap', array( 'px' ), 80 ),
					'radius' => array(
						'type'    => 'dims',
						'label'   => __( 'Corner radius', 'yalla' ),
						'default' => array(),
						'units'   => array( 'px', '%' ),
						'prop'    => 'border-radius',
						'sel'     => '{{SELF}} .ye-gallery img',
						'corners' => true,
					),
				)
			),
			'render'   => function ( $s ) {
				$out  = '';
				$size = isset( yalla_editor_image_sizes()[ $s['size'] ] ) ? $s['size'] : 'medium_large';
				foreach ( (array) $s['images'] as $m ) {
					$img = yalla_editor_img( $m, $size );
					if ( '' === $img ) {
						continue;
					}
					$out .= '<figure>' . ( 'file' === $s['link'] ? '<a href="' . esc_url( $m['url'] ) . '">' . $img . '</a>' : $img ) . '</figure>';
				}
				return '' === $out ? '' : '<div class="ye-gallery">' . $out . '</div>';
			},
		)
	);

	/* Social links */
	$nets = function_exists( 'yalla_theme_social_networks' ) ? yalla_theme_social_networks() : array();
	$nets = $nets + array(
		'whatsapp' => 'WhatsApp',
		'email'    => __( 'Email', 'yalla' ),
		'website'  => __( 'Website', 'yalla' ),
	);
	yalla_editor_register_widget(
		'social',
		array(
			'title'    => __( 'Social links', 'yalla' ),
			'icon'     => 'share',
			'group'    => 'general',
			'keywords' => array( 'facebook', 'instagram', 'follow', 'social icons' ),
			'controls' => yalla_editor_section(
				'content',
				__( 'Social links', 'yalla' ),
				array(
					'items' => array(
						'type'        => 'repeater',
						'label'       => __( 'Links', 'yalla' ),
						'title_field' => 'net',
						'fields'      => array(
							'net'  => array(
								'type'    => 'select',
								'label'   => __( 'Network', 'yalla' ),
								'default' => 'facebook',
								'options' => $nets,
							),
							'link' => array(
								'type'    => 'url',
								'label'   => __( 'Link', 'yalla' ),
								'default' => array(),
							),
						),
						'default'     => array(
							array(
								'_id' => 's1',
								'net' => 'facebook',
							),
							array(
								'_id' => 's2',
								'net' => 'instagram',
							),
							array(
								'_id' => 's3',
								'net' => 'youtube',
							),
						),
					),
					'icons' => array(
						'type'    => 'switch',
						'label'   => __( 'Show a link icon', 'yalla' ),
						'default' => '',
					),
					'align' => array(
						'type'       => 'choose',
						'label'      => __( 'Alignment', 'yalla' ),
						'default'    => '',
						'responsive' => true,
						'options'    => array(
							'flex-start' => array( __( 'Start', 'yalla' ), 'arrow-left' ),
							'center'     => array( __( 'Centre', 'yalla' ), 'minus' ),
							'flex-end'   => array( __( 'End', 'yalla' ), 'arrow-right' ),
						),
						'css'        => array( '{{SELF}} .ye-social' => 'justify-content:{{V}}' ),
					),
				)
			) + yalla_editor_section(
				'style',
				__( 'Links', 'yalla' ),
				array(
					'color'  => yalla_editor_c_color( __( 'Text colour', 'yalla' ), '{{SELF}} .ye-social a' ),
					'bg'     => yalla_editor_c_color( __( 'Background', 'yalla' ), '{{SELF}} .ye-social a', 'background-color' ),
					'hcolor' => yalla_editor_c_color( __( 'Text colour on hover', 'yalla' ), '{{SELF}} .ye-social a:hover' ),
					'gap'    => yalla_editor_c_size( __( 'Space between', 'yalla' ), '{{SELF}} .ye-social', 'gap', array( 'px' ), 60 ),
					'typo'   => yalla_editor_c_typo( '{{SELF}} .ye-social a' ),
				)
			),
			'render'   => function ( $s ) use ( $nets ) {
				$out = '';
				foreach ( (array) $s['items'] as $it ) {
					$net = isset( $it['net'], $nets[ $it['net'] ] ) ? $it['net'] : '';
					if ( '' === $net || empty( $it['link']['url'] ) ) {
						continue;
					}
					$url  = $it['link'];
					$icon = 'yes' === $s['icons'] ? yalla_theme_icon( 'email' === $net ? 'mail' : ( 'whatsapp' === $net ? 'chat' : 'link' ), 16 ) : '';
					$out .= '<li>' . yalla_editor_link_open( $url + array( 'blank' => 'yes' ) ) . $icon . '<span>' . esc_html( $nets[ $net ] ) . '</span></a></li>';
				}
				return '' === $out ? '' : '<ul class="ye-social" aria-label="' . esc_attr__( 'Follow us', 'yalla' ) . '">' . $out . '</ul>';
			},
		)
	);

	/* Alert */
	yalla_editor_register_widget(
		'alert',
		array(
			'title'    => __( 'Alert', 'yalla' ),
			'icon'     => 'info',
			'group'    => 'general',
			'keywords' => array( 'notice', 'message' ),
			'script'   => true,
			'controls' => yalla_editor_section(
				'content',
				__( 'Alert', 'yalla' ),
				array(
					'kind'  => array(
						'type'    => 'select',
						'label'   => __( 'Type', 'yalla' ),
						'default' => 'info',
						'options' => array(
							'info'    => __( 'Information', 'yalla' ),
							'success' => __( 'Success', 'yalla' ),
							'warning' => __( 'Warning', 'yalla' ),
							'danger'  => __( 'Danger', 'yalla' ),
						),
					),
					'title' => array(
						'type'    => 'text',
						'label'   => __( 'Title', 'yalla' ),
						'default' => __( 'This is an alert', 'yalla' ),
					),
					'text'  => array(
						'type'    => 'textarea',
						'label'   => __( 'Text', 'yalla' ),
						'default' => __( 'Something worth knowing.', 'yalla' ),
					),
					'close' => array(
						'type'    => 'switch',
						'label'   => __( 'Close button', 'yalla' ),
						'default' => '',
					),
				)
			) + yalla_editor_section(
				'style',
				__( 'Alert', 'yalla' ),
				array(
					'bg'     => yalla_editor_c_color( __( 'Background', 'yalla' ), '{{SELF}} .ye-alert', 'background-color' ),
					'bdc'    => yalla_editor_c_color( __( 'Border colour', 'yalla' ), '{{SELF}} .ye-alert', 'border-color' ),
					'tcolor' => yalla_editor_c_color( __( 'Title colour', 'yalla' ), '{{SELF}} .ye-alert-t' ),
					'color'  => yalla_editor_c_color( __( 'Text colour', 'yalla' ), '{{SELF}} .ye-alert-d' ),
				)
			),
			'render'   => function ( $s ) {
				$kind  = in_array( $s['kind'], array( 'info', 'success', 'warning', 'danger' ), true ) ? $s['kind'] : 'info';
				$icons = array(
					'info'    => 'info',
					'success' => 'check-circle',
					'warning' => 'error',
					'danger'  => 'error',
				);
				$close = 'yes' === $s['close'] ? '<button type="button" class="ye-alert-x" data-ye-dismiss aria-label="' . esc_attr__( 'Close', 'yalla' ) . '">' . yalla_theme_icon( 'close', 18 ) . '</button>' : '';
				$t     = '' !== trim( (string) $s['title'] ) ? '<strong class="ye-alert-t">' . yalla_editor_txt( $s['title'] ) . '</strong>' : '';
				$d     = '' !== trim( (string) $s['text'] ) ? '<span class="ye-alert-d">' . nl2br( esc_html( $s['text'] ) ) . '</span>' : '';
				return '<div class="ye-alert is-' . $kind . '" role="' . ( 'danger' === $kind ? 'alert' : 'status' ) . '">' . yalla_theme_icon( $icons[ $kind ], 20, 'ye-alert-i' ) . '<div>' . $t . $d . '</div>' . $close . '</div>';
			},
		)
	);

	/* HTML */
	yalla_editor_register_widget(
		'html',
		array(
			'title'    => __( 'HTML', 'yalla' ),
			'icon'     => 'design',
			'group'    => 'general',
			'keywords' => array( 'code', 'embed', 'custom' ),
			'controls' => yalla_editor_section(
				'content',
				__( 'HTML', 'yalla' ),
				array(
					'code' => array(
						'type'    => 'code',
						'label'   => __( 'HTML code', 'yalla' ),
						'default' => '',
					),
				)
			),
			'render'   => function ( $s, $ctx ) {
				$code = (string) $s['code'];
				if ( '' === trim( $code ) ) {
					return '';
				}
				// Scripts don't run while editing; the page shows them.
				if ( ! empty( $ctx['edit'] ) ) {
					return '<div class="ye-html">' . wp_kses_post( $code ) . '</div>';
				}
				return '<div class="ye-html">' . $code . '</div>';
			},
		)
	);

	/* Shortcode */
	yalla_editor_register_widget(
		'shortcode',
		array(
			'title'    => __( 'Shortcode', 'yalla' ),
			'icon'     => 'copy',
			'group'    => 'general',
			'keywords' => array( 'shortcode', 'plugin' ),
			'controls' => yalla_editor_section(
				'content',
				__( 'Shortcode', 'yalla' ),
				array(
					'code' => array(
						'type'    => 'textarea',
						'label'   => __( 'Shortcode', 'yalla' ),
						'default' => '',
						'help'    => __( 'For example [contact-form id="1"].', 'yalla' ),
					),
				)
			),
			'render'   => function ( $s ) {
				$code = trim( (string) $s['code'] );
				return '' === $code ? '' : '<div class="ye-shortcode">' . do_shortcode( $code ) . '</div>';
			},
		)
	);

	/* Map */
	yalla_editor_register_widget(
		'map',
		array(
			'title'    => __( 'Map', 'yalla' ),
			'icon'     => 'pin',
			'group'    => 'basic',
			'keywords' => array( 'google maps', 'location', 'address' ),
			'controls' => yalla_editor_section(
				'content',
				__( 'Map', 'yalla' ),
				array(
					'q'    => array(
						'type'    => 'text',
						'label'   => __( 'Address or place', 'yalla' ),
						'default' => '',
					),
					'zoom' => array(
						'type'    => 'number',
						'label'   => __( 'Zoom', 'yalla' ),
						'default' => '14',
						'min'     => 1,
						'max'     => 20,
					),
					'h'    => yalla_editor_c_size( __( 'Height', 'yalla' ), '{{SELF}} iframe', 'height', array( 'px', 'vh' ), 1200, '350px' ),
				)
			),
			'render'   => function ( $s ) {
				$q = trim( wp_strip_all_tags( (string) $s['q'] ) );
				if ( '' === $q ) {
					return '';
				}
				$src = add_query_arg(
					array(
						'q'      => rawurlencode( $q ),
						't'      => 'm',
						'z'      => max( 1, min( 20, (int) $s['zoom'] ) ),
						'output' => 'embed',
						'iwloc'  => 'near',
					),
					'https://maps.google.com/maps'
				);
				return '<div class="ye-map"><iframe src="' . esc_url( $src ) . '" title="' . esc_attr( $q ) . '" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>';
			},
		)
	);

	/* Anchor */
	yalla_editor_register_widget(
		'anchor',
		array(
			'title'    => __( 'Menu anchor', 'yalla' ),
			'icon'     => 'link',
			'group'    => 'general',
			'keywords' => array( 'anchor', 'jump', 'id' ),
			'controls' => yalla_editor_section(
				'content',
				__( 'Anchor', 'yalla' ),
				array(
					'anchor' => array(
						'type'    => 'hidden',
						'input'   => 'text',
						'label'   => __( 'Anchor name', 'yalla' ),
						'default' => '',
						'help'    => __( 'Link to it from a menu or button with #name.', 'yalla' ),
					),
				)
			),
			'render'   => function ( $s, $ctx ) {
				$a = preg_replace( '/[^A-Za-z0-9_-]/', '', (string) $s['anchor'] );
				if ( '' === $a ) {
					return '';
				}
				return '<span class="ye-anchor" id="' . esc_attr( $a ) . '"></span>' . ( ! empty( $ctx['edit'] ) ? '<span class="ye-anchor-note">#' . esc_html( $a ) . '</span>' : '' );
			},
		)
	);
}
add_action( 'yalla_editor_register', 'yalla_editor_basic_widgets', 5 );

/**
 * Rich text from a repeater (tabs, accordion).
 *
 * @param mixed $v Value.
 * @return string
 */
function yalla_editor_rich( $v ) {
	// Cleaned when it was saved (by what the author may post).
	return do_shortcode( wpautop( is_scalar( $v ) ? (string) $v : '' ) );
}

/**
 * The video widget.
 *
 * @param array $s Settings.
 * @return string
 */
function yalla_editor_render_video( array $s ) {
	$auto = 'yes' === $s['autoplay'];
	$loop = 'yes' === $s['loop'];
	$ctl  = 'yes' === $s['controls'];
	if ( 'hosted' === $s['src'] ) {
		if ( empty( $s['file']['url'] ) ) {
			return '';
		}
		$poster = ! empty( $s['poster']['url'] ) ? ' poster="' . esc_url( $s['poster']['url'] ) . '"' : '';
		return '<div class="ye-video"><video src="' . esc_url( $s['file']['url'] ) . '"' . $poster . ( $ctl ? ' controls' : '' ) . ( $auto ? ' autoplay muted playsinline' : '' ) . ( $loop ? ' loop' : '' ) . ' preload="metadata"></video></div>';
	}
	$url = isset( $s['url']['url'] ) ? (string) $s['url']['url'] : '';
	$src = '';
	if ( 'youtube' === $s['src'] && preg_match( '~(?:youtube\.com/(?:watch\?(?:.*&)?v=|embed/|shorts/|live/)|youtu\.be/)([A-Za-z0-9_-]{11})~', $url, $m ) ) {
		$args = array(
			'rel'            => 0,
			'modestbranding' => 1,
			'controls'       => $ctl ? 1 : 0,
		);
		if ( $auto ) {
			$args['autoplay'] = 1;
			$args['mute']     = 1;
		}
		if ( $loop ) {
			$args['loop']     = 1;
			$args['playlist'] = $m[1];
		}
		if ( (int) $s['start'] > 0 ) {
			$args['start'] = (int) $s['start'];
		}
		$src = add_query_arg( $args, 'https://www.youtube-nocookie.com/embed/' . $m[1] );
	} elseif ( 'vimeo' === $s['src'] && preg_match( '~vimeo\.com/(?:video/)?(\d+)~', $url, $m ) ) {
		$args = array(
			'dnt'      => 1,
			'controls' => $ctl ? 1 : 0,
		);
		if ( $auto ) {
			$args['autoplay'] = 1;
			$args['muted']    = 1;
		}
		if ( $loop ) {
			$args['loop'] = 1;
		}
		$src = add_query_arg( $args, 'https://player.vimeo.com/video/' . $m[1] );
		if ( (int) $s['start'] > 0 ) {
			$src .= '#t=' . (int) $s['start'] . 's';
		}
	}
	if ( '' === $src ) {
		return '';
	}
	return '<div class="ye-video"><iframe src="' . esc_url( $src ) . '" title="' . esc_attr__( 'Video', 'yalla' ) . '" loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>';
}
