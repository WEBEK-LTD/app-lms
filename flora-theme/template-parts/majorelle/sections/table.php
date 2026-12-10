<?php
/**
 * Section "table": prices, times or areas, set with hairlines; scrolls
 * sideways on small screens.
 *
 * @package YallaFlora
 * @var array $args s, uid.
 */

defined( 'ABSPATH' ) || exit;

$s    = $args['s'];
$uid  = $args['uid'];
$head = array_map( 'yf_mj_t', (array) ( $s['head'] ?? array() ) );
$rows = array_values( array_filter( (array) ( $s['rows'] ?? array() ), 'is_array' ) );
if ( ! $rows ) {
	return;
}
$note = yf_mj_t( $s['note'] ?? '' );
?>
<div class="mj-wrap mj-table">
	<?php echo yf_mj_head( $s, $uid ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	<div class="mj-table__scroll" tabindex="0" role="region" aria-labelledby="<?php echo esc_attr( $uid ); ?>-t">
		<table class="mj-table__t">
			<?php if ( array_filter( $head ) ) : ?>
				<thead><tr><?php foreach ( $head as $h ) : ?><th scope="col"><?php echo esc_html( $h ); ?></th><?php endforeach; ?></tr></thead>
			<?php endif; ?>
			<tbody>
				<?php foreach ( $rows as $r ) : ?>
					<tr>
						<?php foreach ( array_values( $r ) as $k => $cell ) : ?>
							<?php if ( 0 === $k ) : ?>
								<th scope="row"><?php echo esc_html( yf_mj_t( $cell ) ); ?></th>
							<?php else : ?>
								<td><?php echo esc_html( yf_mj_t( $cell ) ); ?></td>
							<?php endif; ?>
						<?php endforeach; ?>
					</tr>
				<?php endforeach; ?>
			</tbody>
		</table>
	</div>
	<?php if ( '' !== $note ) : ?>
		<p class="mj-table__note"><?php echo esc_html( $note ); ?></p>
	<?php endif; ?>
</div>
