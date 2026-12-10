<?php
/**
 * Herbier: the head of a content page. A catalogue entry, not a banner:
 * a reference number, the title set large to the start, the lead to the
 * end, breadcrumbs as a path, an optional figure.
 *
 * @package YallaFlora
 *
 * @var array $args eyebrow, title (safe HTML), lead, no, meta (safe HTML), image (attachment id), extra (safe HTML).
 */

defined( 'ABSPATH' ) || exit;

$hb_a = wp_parse_args(
	$args,
	array(
		'eyebrow' => '',
		'title'   => '',
		'lead'    => '',
		'no'      => '',
		'meta'    => '',
		'image'   => 0,
		'extra'   => '',
	)
);
?>
<header class="hb-title<?php echo $hb_a['image'] ? ' has-figure' : ''; ?>">
	<div class="hb-wrap hb-title__in">
		<div class="hb-title__ref">
			<?php if ( function_exists( 'yf_breadcrumbs' ) ) : ?>
				<div class="hb-crumbs"><?php yf_breadcrumbs(); ?></div>
			<?php endif; ?>
			<?php if ( '' !== $hb_a['eyebrow'] || '' !== $hb_a['no'] ) : ?>
				<p class="hb-label"><?php if ( '' !== $hb_a['no'] ) : ?><span class="hb-mono"><?php echo esc_html( $hb_a['no'] ); ?></span> <?php endif; ?><?php echo esc_html( $hb_a['eyebrow'] ); ?></p>
			<?php endif; ?>
		</div>
		<h1 class="hb-title__h"><?php echo $hb_a['title']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- safe HTML from the caller. ?></h1>
		<?php if ( '' !== $hb_a['lead'] ) : ?>
			<p class="hb-title__lead"><?php echo esc_html( $hb_a['lead'] ); ?></p>
		<?php endif; ?>
		<?php if ( '' !== $hb_a['meta'] ) : ?>
			<div class="hb-title__meta"><?php echo $hb_a['meta']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- safe HTML from the caller. ?></div>
		<?php endif; ?>
		<?php if ( '' !== $hb_a['extra'] ) : ?>
			<div class="hb-title__extra"><?php echo $hb_a['extra']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- safe HTML from the caller. ?></div>
		<?php endif; ?>
		<?php if ( $hb_a['image'] ) : ?>
			<figure class="hb-title__fig hb-petal" data-hb-reveal>
				<?php echo wp_get_attachment_image( (int) $hb_a['image'], 'large', false, array( 'fetchpriority' => 'high', 'loading' => 'eager' ) ); ?>
				<figcaption class="hb-mono">Fig. 1</figcaption>
			</figure>
		<?php endif; ?>
	</div>
</header>
