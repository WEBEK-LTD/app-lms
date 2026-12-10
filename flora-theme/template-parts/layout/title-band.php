<?php
/**
 * The title band at the top of pages, posts lists and archives: breadcrumbs,
 * eyebrow, headline with its italic accent, lead text and an optional arched
 * photo.
 *
 * @package YallaFlora
 *
 * @var array $args {
 *     @type string $title   Headline HTML (escaped).
 *     @type string $eyebrow Eyebrow text.
 *     @type string $lead    Lead text (plain) or HTML in $lead_html.
 *     @type int    $image   Attachment id for the arch.
 *     @type string $extra   Extra HTML under the lead (escaped).
 *     @type string $bot     Botanical drawing name.
 *     @type string $class   Extra class.
 * }
 */

defined( 'ABSPATH' ) || exit;

$a = wp_parse_args(
	$args,
	array(
		'title'     => '',
		'eyebrow'   => '',
		'lead'      => '',
		'lead_html' => '',
		'image'     => 0,
		'extra'     => '',
		'bot'       => 'rose',
		'class'     => '',
	)
);
$img = (int) $a['image'];
?>
<header class="yf-band<?php echo $img ? ' yf-band--arch' : ''; ?><?php echo $a['class'] ? ' ' . esc_attr( $a['class'] ) : ''; ?>">
	<?php
	if ( $a['bot'] ) {
		echo yf_botanical( (string) $a['bot'], array( 'class' => 'yf-band__bot' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	}
	?>
	<div class="yf-wrap yf-band__in">
		<div class="yf-band__text">
			<?php echo yf_layout_breadcrumbs(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- from the SEO module. ?>
			<?php if ( '' !== $a['eyebrow'] ) : ?>
				<p class="yf-eyebrow"><?php echo esc_html( $a['eyebrow'] ); ?></p>
			<?php endif; ?>
			<h1 class="yf-band__title yf-h1"><?php echo $a['title']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by the caller. ?></h1>
			<?php if ( '' !== $a['lead_html'] ) : ?>
				<div class="yf-lead yf-band__lead"><?php echo wp_kses_post( $a['lead_html'] ); ?></div>
			<?php elseif ( '' !== $a['lead'] ) : ?>
				<p class="yf-lead yf-band__lead"><?php echo esc_html( $a['lead'] ); ?></p>
			<?php endif; ?>
			<?php echo $a['extra']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by the caller. ?>
		</div>
		<?php if ( $img ) : ?>
			<figure class="yf-band__media">
				<span class="yf-arch">
					<?php
					echo wp_get_attachment_image( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
						$img,
						'yf-arch',
						false,
						array(
							'loading'       => 'eager',
							'fetchpriority' => 'high',
							'decoding'      => 'async',
							'sizes'         => '(min-width: 900px) 40vw, 90vw',
						)
					);
					?>
				</span>
			</figure>
		<?php endif; ?>
	</div>
</header>
