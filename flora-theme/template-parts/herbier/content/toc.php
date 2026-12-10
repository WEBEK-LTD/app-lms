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
		$hb_n   = 0;
		$hb_top = min( array_map( function ( $t ) { return (int) $t[2]; }, $hb_toc ) );
		foreach ( $hb_toc as $hb_t ) :
			$hb_text = (string) $hb_t[1];
			$hb_no   = '';
			// A heading that carries its own number ("3. The data we collect") keeps it, once.
			if ( preg_match( '/^\s*(\d+(?:\.\d+)*)[.)]?\s+(.+)$/u', $hb_text, $hb_m ) ) {
				$hb_no   = $hb_m[1];
				$hb_text = $hb_m[2];
			} elseif ( (int) $hb_t[2] === $hb_top ) {
				++$hb_n;
				$hb_no = str_pad( (string) $hb_n, 2, '0', STR_PAD_LEFT );
			}
			?>
			<li class="hb-toc__l<?php echo (int) $hb_t[2] === $hb_top ? 2 : 3; ?>"><a href="#<?php echo esc_attr( $hb_t[0] ); ?>"><span class="hb-mono"><?php echo esc_html( $hb_no ); ?></span><span><?php echo esc_html( $hb_text ); ?></span></a></li>
		<?php endforeach; ?>
	</ol>
</nav>
