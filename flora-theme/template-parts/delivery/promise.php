<?php
/**
 * The delivery promise on a product page, as a card tag, with a live
 * countdown (assets/js/checkout.js) and the optional area checker.
 *
 * @package YallaFlora
 *
 * @var array $args data (yf_delivery_promise_data()), checker (bool).
 */

defined( 'ABSPATH' ) || exit;

$data = $args['data'];
?>
<div class="yf-dlv-promise">
	<p class="yf-tag yf-dlv-promise__tag" data-yf-promise
		<?php if ( ! empty( $data['deadline'] ) ) : ?>
			data-deadline="<?php echo esc_attr( (string) (int) $data['deadline'] ); ?>"
			data-now="<?php echo esc_attr( (string) time() ); ?>"
			data-tpl="<?php echo esc_attr( $data['template'] ); ?>"
			data-after="<?php echo esc_attr( $data['after'] ); ?>"
		<?php endif; ?>
	>
		<svg class="yf-dlv-promise__ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 21c0-6 0-9 0-12"/><path d="M12 13c-2.5 0-4.5-1.6-5-4 2.5 0 4.5 1.6 5 4z"/><path d="M12 10c2.2 0 4-1.4 4.5-3.6-2.2 0-4 1.4-4.5 3.6z"/><circle cx="12" cy="6" r="2.2"/></svg>
		<span class="yf-dlv-promise__text" data-yf-promise-text><?php echo esc_html( $data['text'] ); ?></span>
	</p>
	<?php if ( ! empty( $args['checker'] ) ) : ?>
		<details class="yf-dlv-promise__more">
			<summary><?php esc_html_e( 'Check delivery to your area', 'yalla-flora' ); ?></summary>
			<?php yf_part( 'delivery/checker', array( 'title' => '', 'compact' => true ) ); ?>
		</details>
	<?php endif; ?>
</div>
