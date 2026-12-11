<?php
/**
 * Herbier section: the Colour Bloom and the colour families
 * (docs/GREENHOUSE.md §6.5–6.6).
 *
 * Every product is one petal: its colour read from its own photograph, its
 * length 120 + 250 × its log-scaled price, sorted by hue around the circle
 * (whites and neutrals last). The petals are drawn here as SVG, so the bloom
 * is there before any script; assets/js/herbier-home.js turns it (drag, the
 * wheel, the arrow keys, with inertia and a snap to a petal) and the glass
 * lens reads the product under the notch. The families list gives the real
 * counts; hovering one dims the other petals, choosing one keeps only that
 * colour and links to the shop filtered by it.
 *
 * @package YallaFlora
 *
 * @var array $args { s: section, ctx: context }
 */

defined( 'ABSPATH' ) || exit;

$s    = isset( $args['s'] ) ? (array) $args['s'] : array();
$rows = yf_hb_rows();
if ( ! $rows ) {
	return;
}
$n    = count( $rows );
$fams = yf_hb_family_counts();
$lab  = yf_hb_family_labels();

$first = yf_hb_rows_by_ids( array( yf_hb_bloom_start() ) );
$first = $first ? $first[0] : $rows[0];
$title = isset( $s['title'] ) && '' !== yf_hb_t( $s['title'] ) ? yf_hb_t( $s['title'] ) : __( 'Every flower, one {bloom.}', 'yalla-flora' );
$lead  = isset( $s['lead'] ) && '' !== yf_hb_t( $s['lead'] ) ? yf_hb_t( $s['lead'] ) : __( 'Each petal is one product, in the colour read from its own photo, its length set by its price. Turn the bloom with a finger or the wheel; the petal under the lens tells you what it is.', 'yalla-flora' );
/* translators: %s: number of products */
$kick = isset( $s['eyebrow'] ) && '' !== yf_hb_t( $s['eyebrow'] ) ? yf_hb_t( $s['eyebrow'] ) : sprintf( __( 'All %s · read from their photos', 'yalla-flora' ), number_format_i18n( $n ) );
$shop = yf_wc() ? wc_get_page_permalink( 'shop' ) : home_url( '/' );
?>
<div class="hb-cb" id="hb-bloom" data-hb-bloom data-shop="<?php echo esc_url( $shop ); ?>">
	<div class="hb-wrap hb-cb__in">
		<header class="hb-cb__t">
			<p class="hb-kick"><?php echo esc_html( $kick ); ?></p>
			<h2 class="hb-h2"><?php echo yf_hb_title( $title ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h2>
			<p class="hb-lead"><?php echo esc_html( $lead ); ?></p>
		</header>

		<?php if ( $fams ) : ?>
			<div class="hb-cb__fam" role="group" aria-label="<?php esc_attr_e( 'Colour families', 'yalla-flora' ); ?>" data-hb-fams>
				<?php foreach ( $fams as $f ) : ?>
					<button type="button" class="hb-fam-b<?php echo $f['key'] === $first['f'] ? ' is-cur' : ''; ?>" data-hb-fam="<?php echo esc_attr( $f['key'] ); ?>" aria-pressed="false">
						<i style="background:<?php echo esc_attr( $f['swatch'] ); ?>" aria-hidden="true"></i><span class="hb-fam-b__l"><?php echo esc_html( $f['label'] ); ?></span> <span class="hb-m"><?php echo esc_html( number_format_i18n( $f['n'] ) ); ?></span>
					</button>
				<?php endforeach; ?>
				<a class="hb-cb__go hb-btn hb-btn--s" href="<?php echo esc_url( $shop ); ?>" data-hb-fam-go hidden><span data-hb-fam-go-t></span><span class="hb-btn__arrow" aria-hidden="true"><?php echo yf_hb_icon( 'arrow_forward', 16 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span></a>
			</div>
		<?php endif; ?>

		<?php echo yf_hb_bloom_html( $rows, (int) $first['id'], 'full' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<p class="hb-cb__hint hb-m" aria-hidden="true"><?php esc_html_e( 'Turn with your thumb', 'yalla-flora' ); ?></p>
	</div>
	<?php echo yf_hb_rows_print(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- JSON, escaped for a script tag. ?>
</div>
