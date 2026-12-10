<?php
/**
 * Section "hero". Styles:
 *   full    — an ink field across the page, the headline set very large, and
 *             an arched window where the photographs follow one another
 *             (with the name and price of the piece shown, linked);
 *   split   — headline and photograph side by side on paper;
 *   arch    — a tall arch beside the headline (occasion pages);
 *   minimal — the headline alone over a hairline (policies, contact).
 *
 * @package YallaFlora
 * @var array $args s, uid, tone, index.
 */

defined( 'ABSPATH' ) || exit;

$s     = $args['s'];
$uid   = $args['uid'];
$style = in_array( $s['style'] ?? 'full', array( 'full', 'split', 'arch', 'minimal' ), true ) ? ( $s['style'] ?? 'full' ) : 'full';
$title = yf_mj_t( $s['title'] ?? '' );
$lead  = yf_mj_t( $s['lead'] ?? '' );
$eye   = yf_mj_t( $s['eyebrow'] ?? '' );
$cta   = yf_mj_buttons( $s['cta'] ?? array() );
$first = 0 === (int) $args['index'];
$tag   = $first ? 'h1' : 'h2';
$crumb = $first && ! is_front_page() && function_exists( 'yf_breadcrumbs' ) ? yf_layout_capture( 'yf_breadcrumbs' ) : '';

// Photographs: a list for the slideshow, or one.
$refs = array();
if ( ! empty( $s['images'] ) && is_array( $s['images'] ) ) {
	$refs = $s['images'];
} elseif ( ! empty( $s['image'] ) ) {
	$refs = array( $s['image'] );
}
$refs = array_values( array_filter( $refs ) );

$heading = '' !== $title ? '<' . $tag . ' class="mj-hero__title ' . ( 'minimal' === $style ? 'mj-h1' : 'mj-display' ) . '" id="' . esc_attr( $uid ) . '-t" data-mj-split>' . yf_mj_title( $title ) . '</' . $tag . '>' : '';
$intro   = ( '' !== $eye ? yf_mj_eyebrow( $eye ) : '' );

if ( 'minimal' === $style ) :
	?>
	<div class="mj-wrap mj-hero mj-hero--minimal">
		<?php echo $crumb; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- from the SEO module. ?>
		<div class="mj-hero__grid">
			<div class="mj-hero__text"><?php echo $intro . $heading; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above. ?></div>
			<div class="mj-hero__side">
				<?php if ( '' !== $lead ) : ?>
					<p class="mj-lead" data-mj-rise><?php echo esc_html( $lead ); ?></p>
				<?php endif; ?>
				<?php echo $cta; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
			</div>
		</div>
	</div>
	<?php
	return;
endif;

if ( 'full' === $style ) :
	$slides = array();
	foreach ( array_slice( $refs, 0, 6 ) as $i => $ref ) {
		$img = yf_mj_img(
			$ref,
			'large',
			array(
				'class'         => 'mj-hero__img',
				'alt'           => '',
				'sizes'         => '(min-width: 900px) 34vw, 80vw',
				'loading'       => 0 === $i ? 'eager' : 'lazy',
				'fetchpriority' => 0 === $i ? 'high' : 'auto',
			)
		);
		if ( '' === $img ) {
			continue;
		}
		$name = '';
		$link = '';
		$pr   = '';
		if ( is_string( $ref ) && 0 === strpos( $ref, 'product:' ) && yf_wc() ) {
			$pid = yf_mj_post_id( 'product', explode( ':', $ref )[1] );
			$p   = $pid ? wc_get_product( $pid ) : null;
			if ( $p ) {
				$name = $p->get_name();
				$link = $p->get_permalink();
				$pr   = yf_mj_price( $p );
			}
		}
		$slides[] = array(
			'img'  => $img,
			'name' => $name,
			'link' => $link,
			'pr'   => $pr,
			'tone' => yf_mj_tone_of( $ref ),
		);
	}
	$many = count( $slides ) > 1;
	?>
	<div class="mj-hero mj-hero--full"<?php echo $many ? ' data-mj-slides role="region" aria-roledescription="' . esc_attr__( 'carousel', 'yalla-flora' ) . '" aria-label="' . esc_attr( wp_strip_all_tags( $title ) ) . '"' : ''; ?>>
		<?php echo yf_mj_ornament( 'khatam', 'mj-hero__star' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
		<div class="mj-wrap mj-hero__grid">
			<div class="mj-hero__text">
				<?php echo $intro . $heading; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above. ?>
				<?php if ( '' !== $lead ) : ?>
					<p class="mj-lead mj-hero__lead" data-mj-rise style="--mj-delay:120ms"><?php echo esc_html( $lead ); ?></p>
				<?php endif; ?>
				<?php echo $cta; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
			</div>
			<?php if ( $slides ) : ?>
				<div class="mj-hero__stage">
					<div class="mj-hero__window">
						<?php echo yf_mj_ornament( 'arch', 'mj-hero__archline' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
						<div class="mj-hero__arch">
							<?php foreach ( $slides as $i => $sl ) : ?>
								<figure class="mj-hero__slide mj-obj mj-obj--ivory<?php echo 0 === $i ? ' is-on' : ''; ?>" data-mj-slide aria-roledescription="<?php esc_attr_e( 'slide', 'yalla-flora' ); ?>" aria-label="<?php echo esc_attr( ( $i + 1 ) . ' / ' . count( $slides ) ); ?>" aria-hidden="<?php echo 0 === $i ? 'false' : 'true'; ?>"><?php echo $sl['img']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- wp_get_attachment_image(). ?></figure>
							<?php endforeach; ?>
						</div>
					</div>
					<div class="mj-hero__meta">
						<div class="mj-hero__caps">
							<?php foreach ( $slides as $i => $sl ) : ?>
								<?php if ( '' !== $sl['name'] ) : ?>
									<a class="mj-hero__cap<?php echo 0 === $i ? ' is-on' : ''; ?>" href="<?php echo esc_url( $sl['link'] ); ?>" data-mj-cap<?php echo 0 === $i ? '' : ' tabindex="-1"'; ?>><span class="mj-hero__capname"><?php echo esc_html( $sl['name'] ); ?></span><span class="mj-hero__capprice"><?php echo wp_kses_post( $sl['pr'] ); ?></span></a>
								<?php endif; ?>
							<?php endforeach; ?>
						</div>
						<?php if ( $many ) : ?>
							<div class="mj-hero__ctrl">
								<button type="button" class="mj-hero__step" data-mj-step="-1" aria-label="<?php esc_attr_e( 'Previous photograph', 'yalla-flora' ); ?>"><?php echo yf_mj_arrow(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></button>
								<button type="button" class="mj-hero__step mj-hero__step--next" data-mj-step="1" aria-label="<?php esc_attr_e( 'Next photograph', 'yalla-flora' ); ?>"><?php echo yf_mj_arrow(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></button>
							</div>
						<?php endif; ?>
					</div>
					<?php if ( $many ) : ?>
						<ol class="mj-hero__time" dir="ltr">
							<?php foreach ( $slides as $i => $sl ) : ?>
								<li><button type="button" class="mj-hero__mark" data-mj-mark aria-current="<?php echo 0 === $i ? 'true' : 'false'; ?>" aria-label="<?php echo esc_attr( sprintf( /* translators: 1: number, 2: count */ __( 'Photograph %1$d of %2$d', 'yalla-flora' ), $i + 1, count( $slides ) ) ); ?>"><span class="mj-hero__markno"><?php echo esc_html( sprintf( '%02d', $i + 1 ) ); ?></span><span class="mj-hero__bar"><i></i></span></button></li>
							<?php endforeach; ?>
						</ol>
						<p class="mj-sr" aria-live="polite" data-mj-live></p>
					<?php endif; ?>
				</div>
				<?php if ( $many ) : ?>
					<button type="button" class="mj-hero__peek mj-obj mj-obj--ivory" data-mj-peek aria-label="<?php esc_attr_e( 'Next photograph', 'yalla-flora' ); ?>"><?php echo $slides[1]['img']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- wp_get_attachment_image(). ?></button>
				<?php endif; ?>
			<?php endif; ?>
		</div>
	</div>
	<?php
	return;
endif;

// split / arch.
$img = $refs ? yf_mj_img(
	$refs[0],
	'large',
	array(
		'class'         => 'mj-hero__img',
		'alt'           => '',
		'sizes'         => '(min-width: 900px) 42vw, 92vw',
		'loading'       => $first ? 'eager' : 'lazy',
		'fetchpriority' => $first ? 'high' : 'auto',
	)
) : '';
?>
<div class="mj-wrap mj-hero mj-hero--<?php echo esc_attr( $style ); ?>">
	<?php echo $crumb; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- from the SEO module. ?>
	<div class="mj-hero__grid">
		<div class="mj-hero__text">
			<?php echo $intro . $heading; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above. ?>
			<?php if ( '' !== $lead ) : ?>
				<p class="mj-lead" data-mj-rise style="--mj-delay:120ms"><?php echo esc_html( $lead ); ?></p>
			<?php endif; ?>
			<?php echo $cta; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		</div>
		<?php if ( '' !== $img ) : ?>
			<figure class="mj-hero__media">
				<?php if ( 'arch' === $style ) : ?>
					<?php echo yf_mj_ornament( 'arch', 'mj-hero__archline' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
				<?php endif; ?>
				<span class="mj-obj<?php echo 'arch' === $style ? ' mj-obj--arch' : ''; ?>" data-mj-reveal><?php echo $img; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- wp_get_attachment_image(). ?></span>
			</figure>
		<?php endif; ?>
	</div>
</div>
