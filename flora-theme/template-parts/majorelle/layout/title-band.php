<?php
/**
 * Majorelle title band: breadcrumbs, eyebrow, the title set large at the
 * start and the lead at the end, over a hairline.
 *
 * @package YallaFlora
 *
 * @var array $args title (escaped HTML), lead, eyebrow, wc (compact).
 */

defined( 'ABSPATH' ) || exit;

$title = isset( $args['title'] ) ? (string) $args['title'] : '';
$lead  = isset( $args['lead'] ) ? (string) $args['lead'] : '';
$eye   = isset( $args['eyebrow'] ) ? (string) $args['eyebrow'] : '';
$small = ! empty( $args['wc'] );
?>
<header class="mj-titleband<?php echo $small ? ' mj-titleband--small' : ''; ?>">
	<div class="mj-wrap">
		<?php
		if ( function_exists( 'yf_breadcrumbs' ) ) {
			yf_breadcrumbs();
		}
		?>
		<div class="mj-titleband__in">
			<div>
				<?php if ( '' !== $eye ) : ?>
					<?php echo yf_mj_eyebrow( $eye ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
				<?php endif; ?>
				<h1 class="<?php echo $small ? 'mj-h2' : 'mj-h1'; ?>"><?php echo $title; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by the caller. ?></h1>
			</div>
			<?php if ( '' !== $lead ) : ?>
				<p class="mj-lead"><?php echo esc_html( $lead ); ?></p>
			<?php endif; ?>
		</div>
	</div>
</header>
