<?php
/**
 * Section: collections in arches — product categories framed like shop
 * windows, every other one set lower, with the number of designs.
 *
 * @package YallaFlora
 * @var array $args id, s, ctx, uid, def.
 */

defined( 'ABSPATH' ) || exit;

$s     = $args['s'];
$tiles = array();
foreach ( (array) $s['items'] as $it ) {
	$term = '' !== $it['cat'] ? yf_sections_term( $it['cat'], 'product_cat' ) : null;
	if ( ! $term ) {
		continue;
	}
	$tiles[] = array(
		'term'  => $term,
		'name'  => '' !== trim( $it['title'] ) ? $it['title'] : $term->name,
		'image' => ! empty( $it['image'] ) ? $it['image'] : yf_sections_term_image( $term ),
	);
}
if ( ! $tiles ) {
	foreach ( yf_sections_top_categories( (int) $s['limit'] ) as $term ) {
		$tiles[] = array(
			'term'  => $term,
			'name'  => $term->name,
			'image' => yf_sections_term_image( $term ),
		);
	}
}
if ( ! $tiles ) {
	echo yf_sec_note( __( 'Add product categories to the shop to show them here.', 'yalla-flora' ), $args['ctx'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	return;
}
$cols = '3' === (string) $s['columns'] ? 3 : 4;
$arts = array( 'peony', 'rose', 'ranunculus', 'eucalyptus' );

echo yf_sec_open( $args, 'yf-s-cats' . ( $s['stagger'] ? ' yf-s-cats--stagger' : '' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
?>
<div class="yf-wrap">
	<?php echo yf_sec_head( $args, array( 'link_fallback' => yf_sec_shop_url() ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
	<ul class="yf-s-cats__grid" role="list" style="--yf-cols:<?php echo (int) $cols; ?>">
		<?php foreach ( $tiles as $i => $t ) : ?>
			<?php
			$link = get_term_link( $t['term'] );
			if ( is_wp_error( $link ) ) {
				continue;
			}
			?>
			<li class="yf-s-cats__item"<?php echo yf_sec_reveal( $i % $cols ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
				<a class="yf-s-cats__link" href="<?php echo esc_url( $link ); ?>">
					<span class="yf-arch yf-s-cats__arch">
						<?php
						echo yf_sec_img( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
							$t['image'],
							array(
								'size'  => 'yf-arch',
								'sizes' => '(min-width: 1024px) ' . ( 3 === $cols ? '30vw' : '23vw' ) . ', 46vw',
								'alt'   => '',
								'art'   => $arts[ $i % count( $arts ) ],
							)
						);
						?>
					</span>
					<span class="yf-s-cats__meta">
						<span class="yf-s-cats__name"><?php echo esc_html( $t['name'] ); ?></span>
						<?php if ( $s['count'] && $t['term']->count ) : ?>
							<span class="yf-s-cats__count"><?php echo esc_html( sprintf( /* translators: %s: number of designs */ _n( '%s design', '%s designs', (int) $t['term']->count, 'yalla-flora' ), yf_num( $t['term']->count ) ) ); ?></span>
						<?php endif; ?>
						<?php echo yf_sec_arrow(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
					</span>
				</a>
			</li>
		<?php endforeach; ?>
	</ul>
</div>
</section>
