<?php
/**
 * Stage section "ring" (LIGHT-STAGE §6.5): every product on a turning 3D
 * ring. The page carries the whole catalogue as data (number, name, price,
 * link, cut-out); the script keeps at most 24 on the ring at once and
 * loads their pictures only near the front. Without script: a rail of the
 * first ones and a link to the shop.
 *
 * @package YallaFlora
 * @var array $args s, uid.
 */

defined( 'ABSPATH' ) || exit;

$s   = $args['s'];
$uid = $args['uid'];
$ids = yf_mj_all_ids();
if ( count( $ids ) < 3 ) {
	return;
}
$items = array();
foreach ( $ids as $id ) {
	$d = yf_mj_pdata( $id );
	if ( ! $d || ( ! $d['cut'] && ! $d['att'] ) ) {
		continue;
	}
	$src = $d['cut'] ? $d['cut']['url_sm'] : (string) wp_get_attachment_image_url( $d['att'], 'woocommerce_thumbnail' );
	$items[] = array(
		'id'   => $d['id'],
		'no'   => $d['no'],
		'name' => $d['name'],
		'link' => $d['link'],
		'img'  => $src,
		'cut'  => $d['cut'] ? 1 : 0,
		'p'    => $d['price'],
		'w'    => $d['was'],
		'c'    => $d['cats'] ? implode( ' · ', array_slice( $d['cats'], 0, 2 ) ) : '',
	);
}
$total = count( $items );
$count = '<p class="mj-ring__count"><b class="mj-num" data-mj-ring-n>' . esc_html( sprintf( '%03d', 1 ) ) . '</b><span class="mj-num">/' . esc_html( sprintf( '%03d', $total ) ) . '</span></p>';
?>
<div class="mj-ringsec">
	<div class="mj-wrap">
		<?php echo yf_mj_head( $s, $uid, array( 'aside' => $count, 'under' => true, 'class' => 'mj-head--ring' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	</div>
	<div class="mj-ring" data-mj-ring data-mj-cursor="drag" tabindex="0" role="group" aria-roledescription="<?php esc_attr_e( 'carousel', 'yalla-flora' ); ?>" aria-label="<?php esc_attr_e( 'Every product. Use the arrow keys to turn.', 'yalla-flora' ); ?>">
		<div class="mj-ring__plate" aria-hidden="true"></div>
		<ul class="mj-ring__rail">
			<?php foreach ( array_slice( $items, 0, 24 ) as $it ) : ?>
				<li><a href="<?php echo esc_url( $it['link'] ); ?>"><img src="<?php echo esc_url( $it['img'] ); ?>" alt="" loading="lazy" decoding="async" width="180" height="180"><span><?php echo esc_html( $it['name'] ); ?></span></a></li>
			<?php endforeach; ?>
		</ul>
		<script type="application/json" data-mj-ring-data><?php echo wp_json_encode( $items, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP ); ?></script>
	</div>
	<div class="mj-ring__meta" aria-live="polite">
		<h3 class="mj-ring__name"><a data-mj-ring-link href="<?php echo esc_url( $items[0]['link'] ); ?>"><?php echo esc_html( $items[0]['name'] ); ?></a></h3>
		<p class="mj-mono mj-ring__line"><span>No. <span class="mj-num" data-mj-ring-no><?php echo esc_html( $items[0]['no'] ); ?></span></span> · <span data-mj-ring-cat><?php echo esc_html( $items[0]['c'] ); ?></span> · <s class="mj-num" data-mj-ring-was><?php echo esc_html( $items[0]['w'] ); ?></s> <span class="mj-num" data-mj-ring-price><?php echo esc_html( $items[0]['p'] ); ?></span></p>
		<div class="mj-arrows">
			<button type="button" class="mj-round mj-round--glass" data-mj-ring-prev aria-label="<?php esc_attr_e( 'Previous', 'yalla-flora' ); ?>"><?php echo yf_mj_arrow(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></button>
			<button type="button" class="mj-round mj-round--rose" data-mj-ring-next aria-label="<?php esc_attr_e( 'Next', 'yalla-flora' ); ?>"><?php echo yf_mj_arrow(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></button>
		</div>
	</div>
</div>
