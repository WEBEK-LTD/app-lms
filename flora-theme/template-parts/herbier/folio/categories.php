<?php
/**
 * Herbier section: categories as the families of the herbarium. "tiles"
 * is a numbered list where each family shows its specimens' count and
 * colour band; the photograph follows the pointer. "rail" scrolls sideways.
 *
 * @package YallaFlora
 *
 * @var array $args s, ctx.
 */

defined( 'ABSPATH' ) || exit;

$s     = $args['s'];
$slugs = isset( $s['slugs'] ) && is_array( $s['slugs'] ) ? $s['slugs'] : array();
$terms = array();
foreach ( $slugs as $slug ) {
	$t = yf_hb_term( (string) $slug );
	if ( $t ) {
		$terms[] = $t;
	}
}
if ( ! $terms && function_exists( 'yf_sections_top_categories' ) ) {
	$terms = (array) yf_sections_top_categories( 8 );
}
if ( ! $terms ) {
	return;
}
$layout = isset( $s['layout'] ) ? (string) $s['layout'] : 'tiles';
?>
<div class="hb-wrap">
	<?php echo yf_hb_sec_head( $s ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	<ol class="hb-fam-list hb-fam-list--<?php echo esc_attr( $layout ); ?>" data-hb-hover-figs>
		<?php
		foreach ( $terms as $k => $t ) :
			$link = get_term_link( $t );
			if ( is_wp_error( $link ) ) {
				continue;
			}
			$img = yf_hb_image_id( 'cat:' . $t->slug );
			?>
			<li class="hb-fam" data-hb-reveal style="--i:<?php echo (int) $k; ?>">
				<a class="hb-fam__in" href="<?php echo esc_url( $link ); ?>">
					<span class="hb-fam__no hb-mono"><?php echo esc_html( str_pad( (string) ( $k + 1 ), 2, '0', STR_PAD_LEFT ) ); ?></span>
					<span class="hb-fam__name"><?php echo esc_html( $t->name ); ?></span>
					<span class="hb-fam__count hb-mono"><?php echo esc_html( yf_hb_no( (int) $t->count ) ); ?></span>
					<span class="hb-fam__go" aria-hidden="true">→</span>
					<?php if ( $img ) : ?>
						<span class="hb-fam__fig" aria-hidden="true"><?php echo wp_get_attachment_image( $img, 'medium_large', false, array( 'loading' => 'lazy', 'alt' => '' ) ); ?></span>
					<?php endif; ?>
				</a>
			</li>
		<?php endforeach; ?>
	</ol>
</div>
