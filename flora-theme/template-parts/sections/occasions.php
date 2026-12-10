<?php
/**
 * Section: occasions — a row of small arched photographs, each opening its
 * product tag or category. Scrolls sideways on phones; arrows on larger
 * screens.
 *
 * @package YallaFlora
 * @var array $args id, s, ctx, uid, def.
 */

defined( 'ABSPATH' ) || exit;

$s     = $args['s'];
$uid   = $args['uid'];
$shop  = yf_sec_shop_url();
$items = array();
foreach ( (array) $s['items'] as $i => $it ) {
	if ( '' === trim( $it['title'] ) ) {
		continue;
	}
	$term  = '' !== trim( $it['term'] ) ? yf_sections_term( $it['term'] ) : null;
	$href  = '';
	$attrs = '';
	if ( ! empty( $it['url'] ) ) {
		list( $href, $attrs ) = yf_sec_href( $it['url'] );
	} elseif ( $term ) {
		$link = get_term_link( $term );
		$href = is_wp_error( $link ) ? '' : $link;
	}
	if ( '' === $href ) {
		// No such tag yet: a search of the shop for the occasion.
		$href = add_query_arg(
			array(
				's'         => $it['title'],
				'post_type' => 'product',
			),
			home_url( '/' )
		);
	}
	$items[] = array(
		'title' => $it['title'],
		'href'  => $href,
		'attrs' => $attrs,
		'image' => ! empty( $it['image'] ) ? $it['image'] : yf_sections_term_image( $term ),
		'count' => $term ? (int) $term->count : 0,
	);
}
if ( ! $items ) {
	echo yf_sec_note( __( 'Add occasions to show them here.', 'yalla-flora' ), $args['ctx'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	return;
}

// The first occasions section on the page is the hero's "Choose by occasion" target.
$anchor                           = empty( $GLOBALS['yf_sections_occ_anchor'] ) ? array( 'id' => 'yf-occasions' ) : array();
$GLOBALS['yf_sections_occ_anchor'] = true; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- the module's own flag.
$arts                             = array( 'rose', 'peony', 'ranunculus', 'eucalyptus' );

echo yf_sec_open( $args, 'yf-s-occ', $anchor ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
?>
<div class="yf-wrap" data-yf-carousel>
	<div class="yf-s-occ__top">
		<?php
		echo yf_sec_head( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			$args,
			array(
				'link_fallback' => $shop,
				'class'         => 'yf-s-head--inline',
			)
		);
		?>
		<div class="yf-s-nav" aria-hidden="false">
			<button type="button" class="yf-icon-btn yf-s-nav__btn" data-yf-prev aria-label="<?php esc_attr_e( 'Previous occasions', 'yalla-flora' ); ?>"><svg class="yf-flip" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7"/></svg></button>
			<button type="button" class="yf-icon-btn yf-s-nav__btn" data-yf-next aria-label="<?php esc_attr_e( 'More occasions', 'yalla-flora' ); ?>"><svg class="yf-flip" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M9 5l7 7-7 7"/></svg></button>
		</div>
	</div>
	<ul class="yf-s-track yf-s-occ__track" data-yf-track role="list" tabindex="0" aria-label="<?php esc_attr_e( 'Occasions', 'yalla-flora' ); ?>">
		<?php foreach ( $items as $i => $it ) : ?>
			<li class="yf-s-occ__item"<?php echo yf_sec_reveal( $i % 6 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
				<a class="yf-s-occ__link" href="<?php echo esc_url( $it['href'] ); ?>"<?php echo $it['attrs']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
					<span class="yf-arch yf-s-occ__arch">
						<?php
						echo yf_sec_img( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
							$it['image'],
							array(
								'size'  => 'yf-card',
								'sizes' => '(min-width: 1024px) 160px, 34vw',
								'w'     => 320,
								'h'     => 400,
								'art'   => $arts[ $i % count( $arts ) ],
								'alt'   => '',
							)
						);
						?>
					</span>
					<span class="yf-s-occ__name"><?php echo esc_html( $it['title'] ); ?></span>
					<?php if ( $it['count'] ) : ?>
						<span class="yf-s-occ__count"><?php echo esc_html( sprintf( /* translators: %s: number of designs */ _n( '%s design', '%s designs', $it['count'], 'yalla-flora' ), yf_num( $it['count'] ) ) ); ?></span>
					<?php endif; ?>
				</a>
			</li>
		<?php endforeach; ?>
	</ul>
</div>
</section>
