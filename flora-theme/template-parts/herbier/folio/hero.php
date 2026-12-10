<?php
/**
 * Herbier section: hero.
 *
 * Never a photograph with a headline on it. "full" is the specimen
 * index of the first screen: the title set to the start, a stack of
 * numbered figures that turn one into the next, the living clock and the
 * colour strip of the whole shop. "split" sets one figure between rulers
 * beside the title; "arch" (Majorelle's word) becomes a tall figure cut by
 * a petal; "minimal" is the title alone on its rule.
 *
 * @package YallaFlora
 *
 * @var array $args s (section), ctx.
 */

defined( 'ABSPATH' ) || exit;

$s      = $args['s'];
$ctx    = $args['ctx'];
$style  = isset( $s['style'] ) ? (string) $s['style'] : 'split';
$images = array();
if ( ! empty( $s['images'] ) && is_array( $s['images'] ) ) {
	$images = $s['images'];
} elseif ( ! empty( $s['image'] ) ) {
	$images = array( $s['image'] );
}
$ids = array();
foreach ( $images as $im ) {
	$id = yf_hb_image_id( $im );
	if ( $id ) {
		$ids[] = array(
			'id'  => $id,
			'ref' => is_string( $im ) ? $im : '',
		);
	}
}
$first   = 0 === (int) ( $ctx['index'] ?? 0 );
$tag     = $first ? 'h1' : 'h2';
$eyebrow = yf_hb_clean_eyebrow( yf_hb_t( $s['eyebrow'] ?? '' ) );
$title   = yf_hb_title( $s['title'] ?? '' );
$lead    = yf_hb_t( $s['lead'] ?? '' );
$no      = yf_hb_section_no();
if ( 'full' !== $style && 'minimal' !== $style && ! $ids ) {
	$style = 'minimal';
}
?>
<div class="hb-wrap hb-hero hb-hero--<?php echo esc_attr( $style ); ?>">
	<div class="hb-hero__text">
		<p class="hb-label"><span class="hb-mono">§ <?php echo esc_html( $no ); ?></span><?php echo '' !== $eyebrow ? ' <span class="hb-label__t">' . esc_html( $eyebrow ) . '</span>' : ''; ?></p>
		<<?php echo esc_html( $tag ); ?> class="hb-hero__t" data-hb-split><?php echo $title; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by yf_hb_title(). ?></<?php echo esc_html( $tag ); ?>>
		<?php if ( '' !== $lead ) : ?>
			<p class="hb-hero__lead"><?php echo esc_html( $lead ); ?></p>
		<?php endif; ?>
		<?php echo yf_hb_ctas( $s['cta'] ?? array() ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<?php if ( 'full' === $style ) : ?>
			<div class="hb-hero__data">
				<?php echo yf_hb_clock_html( 'hero' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
				<?php $count = yf_hb_specimen_count(); ?>
				<?php if ( $count ) : ?>
					<p class="hb-hero__count"><span class="hb-hero__num hb-mono" data-hb-count="<?php echo (int) $count; ?>"><?php echo esc_html( yf_hb_no( $count ) ); ?></span><span><?php echo esc_html( _n( 'specimen filed', 'specimens filed', $count, 'yalla-flora' ) ); ?></span></p>
				<?php endif; ?>
			</div>
		<?php endif; ?>
	</div>
	<?php if ( $ids && 'minimal' !== $style ) : ?>
		<div class="hb-hero__figs" data-hb-cycle<?php echo count( $ids ) > 1 ? ' data-hb-cycle-n="' . count( $ids ) . '"' : ''; ?>>
			<?php
			foreach ( $ids as $k => $im ) :
				$name = '';
				$link = '';
				if ( 0 === strpos( $im['ref'], 'product:' ) ) {
					$parts = explode( ':', $im['ref'] );
					$pid   = yf_hb_post_id( 'product', $parts[1] );
					if ( $pid ) {
						$name = get_the_title( $pid );
						$link = (string) get_permalink( $pid );
						$pno  = yf_hb_no( yf_hb_catalogue_no( $pid ) );
					}
				}
				?>
				<figure class="hb-hero__fig<?php echo 0 === $k ? ' is-on' : ''; ?>" data-hb-cycle-item<?php echo 0 === $k ? '' : ' aria-hidden="true"'; ?>>
					<span class="hb-fig__ruler hb-fig__ruler--x" aria-hidden="true"></span>
					<span class="hb-hero__frame">
						<?php
						echo wp_get_attachment_image(
							$im['id'],
							'large',
							false,
							array(
								'loading'       => 0 === $k && $first ? 'eager' : 'lazy',
								'fetchpriority' => 0 === $k && $first ? 'high' : 'auto',
								'sizes'         => '(min-width: 1000px) 42vw, 100vw',
								'alt'           => $name,
							)
						);
						?>
					</span>
					<figcaption class="hb-fig__cap">
						<span class="hb-mono">Fig. <?php echo (int) ( $k + 1 ); ?>/<?php echo count( $ids ); ?></span>
						<?php if ( '' !== $link ) : ?>
							<a href="<?php echo esc_url( $link ); ?>"><?php echo esc_html( $name ); ?></a>
							<span class="hb-mono"><?php echo esc_html( $pno ); ?></span>
						<?php endif; ?>
					</figcaption>
				</figure>
			<?php endforeach; ?>
			<?php if ( count( $ids ) > 1 ) : ?>
				<ol class="hb-hero__ticks" aria-label="<?php esc_attr_e( 'Figures', 'yalla-flora' ); ?>">
					<?php foreach ( $ids as $k => $im ) : ?>
						<li><button type="button" data-hb-cycle-go="<?php echo (int) $k; ?>"<?php echo 0 === $k ? ' aria-current="true"' : ''; ?>><?php echo wp_get_attachment_image( $im['id'], 'thumbnail', false, array( 'loading' => 'lazy', 'alt' => '' ) ); ?><span class="hb-mono"><span class="screen-reader-text">Fig. </span><?php echo (int) ( $k + 1 ); ?></span></button></li>
					<?php endforeach; ?>
				</ol>
			<?php endif; ?>
		</div>
	<?php endif; ?>
</div>
<?php if ( 'full' === $style ) : ?>
	<div class="hb-wrap hb-hero__strip">
		<p class="hb-label"><span class="hb-mono">↘</span> <?php esc_html_e( 'Shop by colour — every specimen, sorted by hue', 'yalla-flora' ); ?></p>
		<?php echo yf_hb_strip_html( array( 'context' => 'home' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	</div>
<?php endif; ?>
