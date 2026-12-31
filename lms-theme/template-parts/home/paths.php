<?php
/**
 * Front page: learning paths. Academy shows one path at a time with tabs,
 * Noir a row of path cards. $args (from the Elementor widget) can set the
 * texts, the layout ('tabs' or 'cards'), how many paths and the heading id.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_a     = wp_parse_args(
	isset( $args ) ? (array) $args : array(),
	array(
		'layout'  => '',
		'count'   => 0,
		'eyebrow' => null,
		'title'   => yalla_theme_copy( 'paths_title' ),
		'lead'    => null,
		'button'  => __( 'All paths', 'yalla' ),
		'hid'     => 'yl-h-paths',
		'uid'     => '',
	)
);
$yalla_cards = 'cards' === $yalla_a['layout'] || ( 'tabs' !== $yalla_a['layout'] && 'noir' === yalla_theme_base_style() );
$yalla_ids   = yalla_theme_path_ids( $yalla_a['count'] ? (int) $yalla_a['count'] : ( $yalla_cards ? 3 : 4 ) );
if ( ! $yalla_ids ) {
	return;
}
$yalla_all = get_post_type_archive_link( 'yalla_path' );
$yalla_eb  = null === $yalla_a['eyebrow'] ? yalla_theme_copy( 'paths_eyebrow' ) : (string) $yalla_a['eyebrow'];
$yalla_ld  = null === $yalla_a['lead'] ? yalla_theme_copy( 'paths_lead' ) : (string) $yalla_a['lead'];
$yalla_u   = sanitize_key( $yalla_a['uid'] );
?>
<section class="yl-sec yl-wrap yl-home-paths" aria-labelledby="<?php echo esc_attr( $yalla_a['hid'] ); ?>">
	<?php
	if ( $yalla_cards ) {
		yalla_theme_section_head(
			array(
				'id'      => $yalla_a['hid'],
				'eyebrow' => $yalla_eb,
				'title'   => $yalla_a['title'],
				'lead'    => $yalla_ld,
				'actions' => $yalla_a['button'] && $yalla_all ? yalla_theme_button( $yalla_a['button'], $yalla_all, 'is-soft is-sm', 'arrow-right' ) : '',
			)
		);
		echo '<div class="yl-grid g3">';
		foreach ( $yalla_ids as $yalla_id ) {
			get_template_part( 'template-parts/cards/path', null, array( 'id' => $yalla_id ) );
		}
		echo '</div></section>';
		return;
	}
	$yalla_tabs = '';
	if ( count( $yalla_ids ) > 1 ) {
		$yalla_tabs = '<div class="yl-toggle" role="tablist" aria-label="' . esc_attr__( 'Learning paths', 'yalla' ) . '">';
		foreach ( $yalla_ids as $yalla_i => $yalla_id ) {
			$yalla_tabs .= '<button type="button" role="tab" id="yl-pt-' . esc_attr( $yalla_u ) . (int) $yalla_id . '" aria-controls="yl-pp-' . esc_attr( $yalla_u ) . (int) $yalla_id . '" aria-selected="' . ( 0 === $yalla_i ? 'true' : 'false' ) . '"' . ( 0 === $yalla_i ? '' : ' tabindex="-1"' ) . ' data-yl-tab>' . esc_html( get_the_title( $yalla_id ) ) . '</button>';
		}
		$yalla_tabs .= '</div>';
	}
	yalla_theme_section_head(
		array(
			'id'      => $yalla_a['hid'],
			'eyebrow' => $yalla_eb,
			'title'   => $yalla_a['title'],
			'lead'    => $yalla_ld,
		)
	);
	if ( $yalla_tabs ) {
		echo '<div class="yl-shead-tabs" data-yl-tabs>' . $yalla_tabs; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above.
	}
	foreach ( $yalla_ids as $yalla_i => $yalla_id ) :
		$yalla_p = yalla_theme_path( $yalla_id );
		?>
	<div class="yl-prog" role="tabpanel" id="yl-pp-<?php echo esc_attr( $yalla_u ) . (int) $yalla_id; ?>" aria-labelledby="yl-pt-<?php echo esc_attr( $yalla_u ) . (int) $yalla_id; ?>"<?php echo 0 === $yalla_i ? '' : ' hidden'; ?>>
		<div class="yl-prog-card yl-panel-card">
			<div class="yl-row yl-between">
				<p class="yl-eb is-hi"><?php echo esc_html( sprintf( /* translators: %s: path */ __( 'Path · %s', 'yalla' ), $yalla_p['title'] ) ); ?></p>
				<?php if ( $yalla_p['note'] ) : ?>
				<span class="yl-chip is-panel"><?php echo esc_html( $yalla_p['note'] ); ?></span>
				<?php endif; ?>
			</div>
			<h3 class="yl-prog-t"><?php echo esc_html( $yalla_p['title'] ); ?></h3>
			<?php if ( $yalla_p['excerpt'] ) : ?>
			<p class="yl-on-mut"><?php echo esc_html( $yalla_p['excerpt'] ); ?></p>
			<?php endif; ?>
			<dl class="yl-mini">
				<div><dt><?php esc_html_e( 'Courses', 'yalla' ); ?></dt><dd><?php echo wp_kses( yalla_theme_bidi_join( array_filter( array( sprintf( /* translators: %d: courses */ _n( '%d course', '%d courses', count( $yalla_p['courses'] ), 'yalla' ), count( $yalla_p['courses'] ) ), $yalla_p['runtime'] ? yalla_theme_runtime( $yalla_p['runtime'] ) : '' ) ) ), array( 'bdi' => array() ) ); ?></dd></div>
				<?php foreach ( array_slice( $yalla_p['facts'], 0, 3 ) as $yalla_f ) : ?>
				<div><dt><?php echo esc_html( $yalla_f[0] ); ?></dt><dd><?php echo esc_html( $yalla_f[1] ); ?></dd></div>
				<?php endforeach; ?>
				<?php if ( ! $yalla_p['facts'] ) : ?>
				<div><dt><?php esc_html_e( 'Lessons', 'yalla' ); ?></dt><dd><?php echo esc_html( yalla_theme_num( $yalla_p['lessons'] ) ); ?></dd></div>
				<?php endif; ?>
			</dl>
			<div class="yl-row yl-between yl-prog-ft">
				<div><span class="yl-on-mut yl-sm"><?php esc_html_e( 'Path from', 'yalla' ); ?></span><p class="yl-bigprice"><?php echo esc_html( $yalla_p['price'] > 0 ? yalla_theme_money( $yalla_p['price'] ) : __( 'Free', 'yalla' ) ); ?></p></div>
				<?php echo yalla_theme_button( __( 'See the path', 'yalla' ), $yalla_p['url'], 'is-cta' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
			</div>
		</div>
		<div class="yl-card yl-prog-list">
			<div class="yl-row yl-between"><b><?php esc_html_e( 'Courses in this path', 'yalla' ); ?></b><span class="yl-mut yl-sm"><?php echo esc_html( sprintf( /* translators: %d: courses */ _n( '%d course', '%d courses', count( $yalla_p['courses'] ), 'yalla' ), count( $yalla_p['courses'] ) ) ); ?></span></div>
			<ol>
				<?php foreach ( $yalla_p['courses'] as $yalla_n => $yalla_c ) : ?>
				<li><a href="<?php echo esc_url( $yalla_c['url'] ); ?>"><span class="yl-num"><?php echo esc_html( sprintf( '%02d', $yalla_n + 1 ) ); ?></span><span class="yl-grow"><b><?php echo esc_html( $yalla_c['title'] ); ?></b><span><?php echo wp_kses( yalla_theme_bidi_join( array_filter( array( $yalla_c['price_label'], $yalla_c['lessons'] ? sprintf( /* translators: %d: lessons */ _n( '%d lesson', '%d lessons', $yalla_c['lessons'], 'yalla' ), $yalla_c['lessons'] ) : '' ) ) ), array( 'bdi' => array() ) ); ?></span></span><?php yalla_theme_e_icon( 'chevron-right', 16, 'yl-flip yl-mut' ); ?></a></li>
				<?php endforeach; ?>
				<?php if ( ! empty( $yalla_p['final'] ) ) : ?>
				<li><a href="<?php echo esc_url( $yalla_p['url'] ); ?>"><span class="yl-num"><?php yalla_theme_e_icon( 'award', 15 ); ?></span><span class="yl-grow"><b><?php esc_html_e( 'Final exam and certificate', 'yalla' ); ?></b><span><?php esc_html_e( 'Included · verified certificate', 'yalla' ); ?></span></span><?php yalla_theme_e_icon( 'chevron-right', 16, 'yl-flip yl-mut' ); ?></a></li>
				<?php endif; ?>
			</ol>
		</div>
	</div>
		<?php
	endforeach;
	if ( $yalla_tabs ) {
		echo '</div>';
	}
	?>
</section>
