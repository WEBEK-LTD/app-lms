<?php
/**
 * Learning path: outcomes, the courses in order, the path price and the
 * editor content (for example questions in Details blocks).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

the_post();
$yalla_p   = yalla_theme_path( get_the_ID() );
$yalla_cta = $yalla_p['cta'] ? $yalla_p['cta'] : ( $yalla_p['courses'] ? $yalla_p['courses'][0]['url'] : '' );
ob_start();
?>
<div class="yl-hero-shot yl-path-shot">
	<?php yalla_theme_media( get_the_ID(), 'yalla-portrait', '' ); ?>
	<?php if ( $yalla_p['courses'] && $yalla_p['courses'][0]['instructor'] ) : ?>
	<div class="yl-float yl-float-a"><span class="yl-float-i"><?php yalla_theme_e_icon( 'user', 17 ); ?></span><div><b><?php echo esc_html( sprintf( /* translators: %s: instructor */ __( 'Led by %s', 'yalla' ), $yalla_p['courses'][0]['instructor'] ) ); ?></b><span><?php echo esc_html( yalla_theme_instructor_role( $yalla_p['courses'][0]['team'][0]->ID ) ); ?></span></div></div>
	<?php endif; ?>
	<div class="yl-float yl-float-b"><span class="yl-float-i is-brand"><?php yalla_theme_e_icon( 'award', 17 ); ?></span><div><b><?php esc_html_e( 'Verified certificate', 'yalla' ); ?></b><span><?php esc_html_e( 'Anyone can check it', 'yalla' ); ?></span></div></div>
</div>
<?php
$yalla_aside = ob_get_clean();
ob_start();
?>
<div class="yl-row yl-hero-btns">
	<?php
	if ( $yalla_cta ) {
		echo yalla_theme_button( __( 'Start the path', 'yalla' ), $yalla_cta, 'is-cta', 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
	}
	?>
	<?php if ( $yalla_p['note'] ) : ?>
	<span class="yl-chip is-panel"><?php yalla_theme_e_icon( 'calendar', 15 ); ?><?php echo esc_html( $yalla_p['note'] ); ?></span>
	<?php endif; ?>
</div>
<dl class="yl-stats is-boxes">
	<div><dt><?php esc_html_e( 'Courses', 'yalla' ); ?></dt><dd><?php echo esc_html( sprintf( /* translators: %d: courses */ __( '%d in order', 'yalla' ), count( $yalla_p['courses'] ) ) ); ?></dd></div>
	<?php if ( $yalla_p['runtime'] ) : ?>
	<div><dt><?php esc_html_e( 'Total time', 'yalla' ); ?></dt><dd><?php echo esc_html( yalla_theme_runtime( $yalla_p['runtime'] ) ); ?></dd></div>
	<?php endif; ?>
	<div><dt><?php esc_html_e( 'Lessons', 'yalla' ); ?></dt><dd><?php echo esc_html( yalla_theme_num( $yalla_p['lessons'] ) ); ?></dd></div>
	<?php if ( $yalla_p['students'] ) : ?>
	<div><dt><?php esc_html_e( 'Students', 'yalla' ); ?></dt><dd><?php echo esc_html( yalla_theme_num( $yalla_p['students'] ) ); ?></dd></div>
	<?php endif; ?>
</dl>
<?php
$yalla_meta = ob_get_clean();
$yalla_tags = '<p class="yl-chero-tags"><span class="yl-tag is-brand">' . esc_html__( 'Learning path', 'yalla' ) . '</span>' . ( $yalla_p['level'] ? '<span class="yl-chip is-panel">' . esc_html( $yalla_p['level'] ) . '</span>' : '' ) . '</p>';
get_header(
	null,
	array(
		'head'    => 'page',
		'crumbs'  => array( array( __( 'Learning paths', 'yalla' ), get_post_type_archive_link( 'yalla_path' ) ), array( get_the_title(), '' ) ),
		'title'   => get_the_title(),
		'lead'    => $yalla_p['excerpt'],
		'aside'   => $yalla_aside,
		'meta'    => $yalla_meta,
		'eyebrow' => '',
		'pre'     => $yalla_tags,
	)
);
?>
<div class="yl-wrap">
	<?php if ( $yalla_p['outcomes'] ) : ?>
	<section class="yl-sec" aria-labelledby="yl-h-out">
		<?php
		yalla_theme_section_head(
			array(
				'id'      => 'yl-h-out',
				'eyebrow' => __( 'Outcomes', 'yalla' ),
				'title'   => __( 'What you’ll be {able to do.}', 'yalla' ),
			)
		);
		?>
		<div class="yl-grid g3">
			<?php
			foreach ( $yalla_p['outcomes'] as $yalla_i => $yalla_o ) :
				?>
			<div class="yl-card yl-outcome"><span class="yl-ib"><?php yalla_theme_e_icon( array( 'draw', 'bulb', 'design', 'award', 'exam', 'verified' )[ $yalla_i % 6 ], 18 ); ?></span><h3 class="yl-h4"><?php echo esc_html( $yalla_o[0] ); ?></h3>
				<?php
				if ( $yalla_o[1] ) :
					?>
				<p class="yl-mut yl-sm"><?php echo esc_html( $yalla_o[1] ); ?></p><?php endif; ?></div>
			<?php endforeach; ?>
		</div>
	</section>
	<?php endif; ?>
	<section class="yl-sec yl-path-g" aria-labelledby="yl-h-steps">
		<div>
			<?php
			yalla_theme_section_head(
				array(
					'id'      => 'yl-h-steps',
					'eyebrow' => __( 'The path', 'yalla' ),
					/* translators: %d: courses */
					'title'   => sprintf( _n( '%d course, {in order.}', '%d courses, {in order.}', count( $yalla_p['courses'] ), 'yalla' ), count( $yalla_p['courses'] ) ),
					'lead'    => __( 'Each course opens when you finish the one before it. Your progress carries across the whole path.', 'yalla' ),
				)
			);
			?>
			<ol class="yl-steps">
				<?php foreach ( $yalla_p['courses'] as $yalla_n => $yalla_c ) : ?>
				<li>
					<span class="yl-step-n"><?php echo esc_html( sprintf( '%02d', $yalla_n + 1 ) ); ?></span>
					<article class="yl-card yl-step">
						<?php yalla_theme_media( $yalla_c['id'], 'thumbnail', 'yl-step-media' ); ?>
						<div class="yl-grow">
							<span class="yl-tag"><?php echo esc_html( sprintf( /* translators: 1: number 2: category */ __( 'Course %1$d · %2$s', 'yalla' ), $yalla_n + 1, $yalla_c['cat'] ? $yalla_c['cat'] : $yalla_c['level'] ) ); ?></span>
							<h3 class="yl-h4"><a class="yl-stretch" href="<?php echo esc_url( $yalla_c['url'] ); ?>"><?php echo esc_html( $yalla_c['title'] ); ?></a></h3>
							<?php if ( $yalla_c['excerpt'] ) : ?>
							<p class="yl-mut yl-sm"><?php echo esc_html( wp_trim_words( $yalla_c['excerpt'], 16 ) ); ?></p>
							<?php endif; ?>
							<p class="yl-row yl-between yl-sm"><span class="yl-mut"><?php echo wp_kses( yalla_theme_bidi_join( array_filter( array( sprintf( /* translators: %d: lessons */ _n( '%d lesson', '%d lessons', $yalla_c['lessons'], 'yalla' ), $yalla_c['lessons'] ), yalla_theme_runtime( $yalla_c['runtime'] ) ) ) ), array( 'bdi' => array() ) ); ?></span><b><?php echo esc_html( $yalla_c['price_label'] ); ?></b></p>
						</div>
					</article>
				</li>
				<?php endforeach; ?>
				<?php if ( $yalla_p['final'] ) : ?>
				<li class="is-final">
					<span class="yl-step-n"><?php yalla_theme_e_icon( 'award', 16 ); ?></span>
					<article class="yl-step yl-panel-card"><div class="yl-grow"><span class="yl-tag is-brand"><?php esc_html_e( 'Final step', 'yalla' ); ?></span><h3 class="yl-h4"><?php esc_html_e( 'Final exam and certificate', 'yalla' ); ?></h3><p class="yl-on-mut yl-sm"><?php esc_html_e( 'Pass the final exam to earn a certificate with a public verification link.', 'yalla' ); ?></p></div><b><?php esc_html_e( 'Included', 'yalla' ); ?></b></article>
				</li>
				<?php endif; ?>
			</ol>
		</div>
		<aside class="yl-card yl-pathbuy">
			<p class="yl-mut yl-sm"><?php esc_html_e( 'Whole path', 'yalla' ); ?></p>
			<p class="yl-bigprice"><?php echo esc_html( $yalla_p['price'] > 0 ? yalla_theme_money( $yalla_p['price'] ) : __( 'Free', 'yalla' ) ); ?></p>
			<?php if ( yalla_theme_second_currency( $yalla_p['price'] ) ) : ?>
			<p class="yl-mut yl-sm"><?php echo esc_html( yalla_theme_second_currency( $yalla_p['price'] ) ); ?></p>
			<?php endif; ?>
			<ul class="yl-pathbuy-l">
				<?php foreach ( $yalla_p['courses'] as $yalla_c ) : ?>
				<li><span><?php echo esc_html( $yalla_c['title'] ); ?></span><span><?php echo esc_html( $yalla_c['price_label'] ); ?></span></li>
				<?php endforeach; ?>
				<?php if ( $yalla_p['saving'] > 0 ) : ?>
				<li class="is-sum"><b><?php esc_html_e( 'Bought separately', 'yalla' ); ?></b><s><?php echo esc_html( yalla_theme_money( $yalla_p['sum'] ) ); ?></s></li>
				<?php endif; ?>
			</ul>
			<?php if ( $yalla_p['saving'] > 0 ) : ?>
			<p class="yl-save"><?php yalla_theme_e_icon( 'tag', 15 ); ?><?php echo esc_html( sprintf( /* translators: %s: amount */ __( 'You save %s with the path', 'yalla' ), yalla_theme_money( $yalla_p['saving'] ) ) ); ?></p>
			<?php endif; ?>
			<?php
			if ( $yalla_cta ) {
				echo yalla_theme_button( __( 'Start the path', 'yalla' ), $yalla_cta, 'is-cta is-wide' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
			}
			?>
			<ul class="yl-buy-inc">
				<?php foreach ( $yalla_p['facts'] as $yalla_f ) : ?>
				<li><span class="yl-ib"><?php yalla_theme_e_icon( 'check', 15 ); ?></span><?php echo esc_html( $yalla_f[0] . ': ' . $yalla_f[1] ); ?></li>
				<?php endforeach; ?>
				<?php if ( $yalla_p['final'] ) : ?>
				<li><span class="yl-ib"><?php yalla_theme_e_icon( 'award', 15 ); ?></span><?php esc_html_e( 'Final exam and verified certificate', 'yalla' ); ?></li>
				<?php endif; ?>
			</ul>
		</aside>
	</section>
	<?php if ( get_the_content() ) : ?>
	<section class="yl-sec yl-path-about">
		<div class="yl-shead-t"><p class="yl-eb"><?php esc_html_e( 'Questions', 'yalla' ); ?></p><h2 class="yl-h2"><?php echo yalla_theme_accent( __( 'About the {path.}', 'yalla' ), 'yl-g' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by yalla_theme_accent(). ?></h2></div>
		<div class="yl-prose yl-entry"><?php the_content(); ?></div>
	</section>
	<?php endif; ?>
</div>
<?php
get_footer();
