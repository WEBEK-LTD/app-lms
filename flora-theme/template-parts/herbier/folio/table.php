<?php
/**
 * Herbier section: a table, set like a catalogue's price list.
 *
 * @package YallaFlora
 *
 * @var array $args s, ctx.
 */

defined( 'ABSPATH' ) || exit;

$s    = $args['s'];
$head = isset( $s['head'] ) && is_array( $s['head'] ) ? $s['head'] : array();
$rows = isset( $s['rows'] ) && is_array( $s['rows'] ) ? $s['rows'] : array();
if ( ! $rows ) {
	return;
}
$note = yf_hb_t( $s['note'] ?? '' );
?>
<div class="hb-wrap hb-tablesec">
	<?php echo yf_hb_sec_head( $s ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	<div class="hb-table-wrap" role="region" tabindex="0" aria-label="<?php echo esc_attr( yf_hb_plain( $s['title'] ?? '' ) ); ?>">
		<table class="hb-table">
			<?php if ( $head ) : ?>
				<thead><tr>
					<?php foreach ( $head as $h ) : ?>
						<th scope="col"><?php echo esc_html( yf_hb_plain( $h ) ); ?></th>
					<?php endforeach; ?>
				</tr></thead>
			<?php endif; ?>
			<tbody>
				<?php foreach ( $rows as $row ) : ?>
					<tr>
						<?php
						foreach ( (array) $row as $c => $cell ) :
							$v = yf_hb_html( $cell );
							if ( 0 === $c ) :
								?>
								<th scope="row"><?php echo $v; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- cleaned. ?></th>
							<?php else : ?>
								<td<?php echo preg_match( '/^[\d\s.,:–—-]+(MAD|DH|h|min|%)?$/u', wp_strip_all_tags( $v ) ) ? ' class="hb-mono"' : ''; ?>><?php echo $v; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- cleaned. ?></td>
								<?php
							endif;
						endforeach;
						?>
					</tr>
				<?php endforeach; ?>
			</tbody>
		</table>
	</div>
	<?php if ( '' !== $note ) : ?>
		<p class="hb-note-line"><?php echo esc_html( $note ); ?></p>
	<?php endif; ?>
</div>
