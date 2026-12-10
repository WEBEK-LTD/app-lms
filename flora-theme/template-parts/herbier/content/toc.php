<?php
/**
 * Herbier: a table of contents (legal pages, long prose). The current
 * part is marked while reading.
 *
 * @package YallaFlora
 *
 * @var array $args toc: [ [id, text, level], … ].
 */

defined( 'ABSPATH' ) || exit;

$hb_toc = isset( $args['toc'] ) ? (array) $args['toc'] : array();
if ( ! $hb_toc ) {
	return;
}
?>
<nav class="hb-toc" aria-label="<?php esc_attr_e( 'Contents', 'yalla-flora' ); ?>" data-hb-toc>
	<p class="hb-label"><?php esc_html_e( 'Contents', 'yalla-flora' ); ?></p>
	<ol>
		<?php
		$hb_n = 0;
		foreach ( $hb_toc as $hb_t ) :
			if ( 2 === $hb_t[2] || 3 === $hb_t[2] ) {
				++$hb_n;
			}
			?>
			<li class="hb-toc__l<?php echo (int) $hb_t[2]; ?>"><a href="#<?php echo esc_attr( $hb_t[0] ); ?>"><span class="hb-mono"><?php echo esc_html( str_pad( (string) $hb_n, 2, '0', STR_PAD_LEFT ) ); ?></span><span><?php echo esc_html( $hb_t[1] ); ?></span></a></li>
		<?php endforeach; ?>
	</ol>
</nav>
