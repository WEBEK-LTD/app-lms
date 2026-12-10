<?php
/**
 * Section: hero — the atelier. Split (headline beside a tall arch with a
 * turning wax seal), full photograph with a text panel, or slideshow
 * (crossfade, pauses on hover and focus, off with reduced motion).
 *
 * @package YallaFlora
 * @var array $args id, s (settings), ctx, uid, def.
 */

defined( 'ABSPATH' ) || exit;

$s       = $args['s'];
$uid     = $args['uid'];
$variant = in_array( $s['variant'], array( 'split', 'panel', 'slideshow' ), true ) ? $s['variant'] : 'split';
$shop    = yf_sec_shop_url();

// The delivery promise: live from the delivery settings when asked and known.
$promise = trim( (string) $s['promise'] );
if ( $s['promise_live'] && function_exists( 'yf_delivery_promise' ) ) {
	$live    = trim( wp_strip_all_tags( (string) yf_delivery_promise() ) );
	$promise = '' !== $live ? $live : $promise;
}

$seal    = $s['seal'] ? yf_sec_seal( $s['seal_text'], 'yf-s-hero__seal' ) : '';
// The second button goes to the occasions below when the home page shows them.
$to_occasions = $shop;
if ( 'home' === $args['ctx']['builder'] && function_exists( 'yf_sections_home_rows' ) ) {
	foreach ( yf_sections_home_rows() as $yf_row ) {
		if ( 'occasions' === $yf_row['id'] && $yf_row['on'] ) {
			$to_occasions = '#yf-occasions';
		}
	}
}
$buttons = yf_sec_btn( $s['btn1'], $s['btn1_url'], $shop, 'primary', 'yf-btn--lg' ) . yf_sec_btn( $s['btn2'], $s['btn2_url'], $to_occasions, 'ghost', 'yf-btn--lg' );

$promise_html = '' !== $promise ? '<p class="yf-s-hero__promise">' . yf_sec_icon( 'clock', 20 ) . '<span>' . esc_html( $promise ) . '</span></p>' : '';

// Slides: the slideshow's own, or the main text and photograph.
$slides = array();
if ( 'slideshow' === $variant ) {
	foreach ( (array) $s['slides'] as $i => $sl ) {
		if ( '' === trim( $sl['title'] ) && empty( $sl['image'] ) ) {
			continue;
		}
		$slides[] = array(
			'title' => '' !== trim( $sl['title'] ) ? $sl['title'] : $s['title'],
			'lead'  => $sl['lead'],
			'btn'   => $sl['btn'],
			'url'   => $sl['url'],
			'image' => yf_sections_image_or_fallback( $sl['image'], $i ),
		);
	}
	if ( count( $slides ) < 2 ) {
		$variant = 'panel';
	}
}
$image = yf_sections_image_or_fallback( $s['image'], 0 );

echo yf_sec_open( $args, 'yf-s-hero yf-s-hero--' . $variant ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.

if ( 'split' === $variant ) :
	?>
	<div class="yf-wrap yf-s-hero__grid">
		<div class="yf-s-hero__text">
			<?php echo yf_sec_eyebrow( $s['eyebrow'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			<?php echo yf_sec_title( $s['title'], $uid . '-h', 'h1', 'yf-display yf-s-hero__title' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			<?php if ( '' !== trim( $s['lead'] ) ) : ?>
				<p class="yf-lead yf-s-hero__lead"><?php echo esc_html( $s['lead'] ); ?></p>
			<?php endif; ?>
			<?php if ( '' !== $buttons ) : ?>
				<div class="yf-s-hero__actions"><?php echo $buttons; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></div>
			<?php endif; ?>
			<?php echo $promise_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		</div>
		<div class="yf-s-hero__media">
			<?php echo yf_sec_art( 'eucalyptus', 'yf-s-hero__art' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			<figure class="yf-arch yf-s-hero__arch">
				<?php
				echo yf_sec_img( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
					$image,
					array(
						'size'  => 'yf-arch',
						'eager' => true,
						'sizes' => '(min-width: 1024px) 40vw, 88vw',
						'class' => 'yf-s-hero__img',
						'w'     => 720,
						'h'     => 960,
						'art'   => 'peony',
					)
				);
				?>
			</figure>
			<?php echo $seal; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		</div>
	</div>
	<?php
elseif ( 'panel' === $variant ) :
	?>
	<div class="yf-s-hero__bleed">
		<?php
		echo yf_sec_img( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			$image,
			array(
				'size'  => 'yf-wide',
				'eager' => true,
				'sizes' => '100vw',
				'class' => 'yf-s-hero__bg',
				'w'     => 1920,
				'h'     => 1080,
				'art'   => 'rose',
			)
		);
		?>
	</div>
	<div class="yf-wrap yf-s-hero__over">
		<div class="yf-s-hero__panel">
			<?php echo yf_sec_eyebrow( $s['eyebrow'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			<?php echo yf_sec_title( $s['title'], $uid . '-h', 'h1', 'yf-display yf-s-hero__title' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			<?php if ( '' !== trim( $s['lead'] ) ) : ?>
				<p class="yf-lead yf-s-hero__lead"><?php echo esc_html( $s['lead'] ); ?></p>
			<?php endif; ?>
			<?php if ( '' !== $buttons ) : ?>
				<div class="yf-s-hero__actions"><?php echo $buttons; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></div>
			<?php endif; ?>
			<?php echo $promise_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			<?php echo $seal; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		</div>
	</div>
	<?php
else :
	$n = count( $slides );
	?>
	<div class="yf-s-hero__show" data-yf-slides data-interval="<?php echo esc_attr( (string) max( 6, (int) $s['interval'] ) * 1000 ); ?>" aria-roledescription="carousel" aria-label="<?php echo esc_attr( wp_strip_all_tags( str_replace( array( '{', '}' ), '', $s['title'] ) ) ); ?>">
		<div class="yf-s-hero__bleed">
			<?php foreach ( $slides as $i => $sl ) : ?>
				<div class="yf-s-hero__frame<?php echo 0 === $i ? ' is-on' : ''; ?>" data-yf-frame>
					<?php
					echo yf_sec_img( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
						$sl['image'],
						array(
							'size'  => 'yf-wide',
							'eager' => 0 === $i,
							'sizes' => '100vw',
							'class' => 'yf-s-hero__bg',
							'w'     => 1920,
							'h'     => 1080,
							'art'   => 0 === $i % 2 ? 'rose' : 'peony',
						)
					);
					?>
				</div>
			<?php endforeach; ?>
		</div>
		<div class="yf-wrap yf-s-hero__over">
			<div class="yf-s-hero__panel">
				<?php echo yf_sec_eyebrow( $s['eyebrow'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				<div class="yf-s-hero__slides">
					<?php foreach ( $slides as $i => $sl ) : ?>
						<div class="yf-s-hero__slide<?php echo 0 === $i ? ' is-on' : ''; ?>" data-yf-slide role="group" aria-roledescription="slide" aria-label="<?php echo esc_attr( sprintf( /* translators: 1: slide number, 2: number of slides */ __( '%1$s of %2$s', 'yalla-flora' ), $i + 1, $n ) ); ?>"<?php echo 0 === $i ? '' : ' aria-hidden="true"'; ?>>
							<?php echo yf_sec_title( $sl['title'], 0 === $i ? $uid . '-h' : '', 0 === $i ? 'h1' : 'p', 'yf-display yf-s-hero__title' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
							<?php if ( '' !== trim( $sl['lead'] ) ) : ?>
								<p class="yf-lead yf-s-hero__lead"><?php echo esc_html( $sl['lead'] ); ?></p>
							<?php endif; ?>
							<?php $b = yf_sec_btn( '' !== trim( $sl['btn'] ) ? $sl['btn'] : $s['btn1'], $sl['url'], $shop, 'primary', 'yf-btn--lg' ); ?>
							<?php if ( '' !== $b ) : ?>
								<div class="yf-s-hero__actions"><?php echo $b; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></div>
							<?php endif; ?>
						</div>
					<?php endforeach; ?>
				</div>
				<div class="yf-s-hero__ctrl">
					<div class="yf-s-hero__dots">
						<?php foreach ( $slides as $i => $sl ) : ?>
							<button type="button" class="yf-s-hero__dot<?php echo 0 === $i ? ' is-on' : ''; ?>" data-yf-dot="<?php echo (int) $i; ?>" aria-label="<?php echo esc_attr( sprintf( /* translators: %d: slide number */ __( 'Show slide %d', 'yalla-flora' ), $i + 1 ) ); ?>"<?php echo 0 === $i ? ' aria-current="true"' : ''; ?>><span></span></button>
						<?php endforeach; ?>
					</div>
					<button type="button" class="yf-s-hero__pause" data-yf-pause aria-label="<?php esc_attr_e( 'Pause the slideshow', 'yalla-flora' ); ?>">
						<svg class="yf-s-i-pause" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false"><path d="M4 2.5v9M10 2.5v9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
						<svg class="yf-s-i-play" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false"><path d="M4.5 2.5l7 4.5-7 4.5z" fill="currentColor"/></svg>
					</button>
				</div>
				<?php echo $promise_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				<?php echo $seal; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			</div>
		</div>
	</div>
	<?php
endif;
echo '</section>';
