<?php
/**
 * Stage section "stage" (LIGHT-STAGE §6.2): a giant word behind, the
 * bouquet cut-out in front on a lit floor with its reflection, petals at
 * three depths, a beam from above, the round slider with its progress
 * ring, and the glass card (No., stems, price per stem, price, add).
 *
 * Slides: Design › Majorelle › Hero slides, else the featured products,
 * else the best sellers. Everything on the card is read from the product.
 *
 * @package YallaFlora
 * @var array $args s, uid, index.
 */

defined( 'ABSPATH' ) || exit;

$s   = $args['s'];
$uid = $args['uid'];

$rows = array();
foreach ( (array) ( $s['slides'] ?? yf_opt( 'mj.slides', array() ) ) as $r ) {
	$pid = is_array( $r ) ? absint( $r['product'] ?? 0 ) : absint( $r );
	if ( $pid ) {
		$rows[] = array(
			'id'   => $pid,
			'word' => is_array( $r ) ? trim( (string) yf_pick( (array) ( $r['word'] ?? array() ) ) ) : '',
		);
	}
}
$auto = ! $rows;
if ( ! $rows && function_exists( 'wc_get_featured_product_ids' ) ) {
	foreach ( array_slice( array_intersect( array_map( 'intval', wc_get_featured_product_ids() ), yf_mj_all_ids() ), 0, 5 ) as $pid ) {
		$rows[] = array(
			'id'   => (int) $pid,
			'word' => '',
		);
	}
}
if ( ! $rows ) {
	foreach ( yf_mj_product_ids( 'best', 5 ) as $pid ) {
		$rows[] = array(
			'id'   => (int) $pid,
			'word' => '',
		);
	}
}
$slides = array();
foreach ( $rows as $r ) {
	$d = yf_mj_pdata( $r['id'] );
	if ( $d && ( $d['cut'] || $d['att'] ) ) {
		$d['word'] = '' !== $r['word'] ? $r['word'] : yf_mj_giant_word( $d );
		$slides[]  = $d;
	}
}
if ( ! $slides ) {
	return;
}
if ( $auto ) {
	// Chosen automatically: a cut-out with a known stem count opens the stage
	// (its card then shows stems and price per stem), keeping the order otherwise.
	$rank = array();
	foreach ( $slides as $k => $d ) {
		$rank[] = array( ( $d['cut'] ? 0 : 2 ) + ( $d['stems'] ? 0 : 1 ), $k, $d );
	}
	sort( $rank );
	$slides = array_column( $rank, 2 );
	if ( ! $slides[0]['cut'] || ! $slides[0]['stems'] ) {
		// None has both: the best seller that has both opens instead.
		foreach ( yf_mj_product_ids( 'best', 24 ) as $pid ) {
			$d = yf_mj_pdata( $pid );
			if ( $d && $d['cut'] && $d['stems'] && ! in_array( $d['id'], array_column( $slides, 'id' ), true ) ) {
				$d['word'] = yf_mj_giant_word( $d );
				array_unshift( $slides, $d );
				$slides = array_slice( $slides, 0, 5 );
				break;
			}
		}
	}
}
$first = $slides[0];
$tag   = 0 === (int) ( $args['index'] ?? 1 ) ? 'h1' : 'h2';
$title = yf_mj_t( $s['title'] ?? '' );
$lead  = yf_mj_t( $s['lead'] ?? '' );
$n     = count( $slides );
$petals = array(
	// x %, y %, size px, rotation, depth (1 far … 3 near).
	array( 8, 18, 34, 20, 1 ), array( 22, 64, 18, -40, 1 ), array( 70, 12, 26, 60, 1 ), array( 88, 46, 16, 10, 1 ),
	array( 14, 40, 46, -15, 2 ), array( 78, 28, 40, 35, 2 ), array( 60, 72, 30, -60, 2 ), array( 36, 10, 22, 80, 2 ),
	array( 4, 76, 64, 30, 3 ), array( 92, 70, 58, -25, 3 ), array( 48, 86, 38, 50, 3 ),
);
?>
<div class="mj-stage" data-mj-stage data-mj-interval="6500" style="<?php echo esc_attr( yf_mj_tint( $first['rgb'] ) ); ?>">
	<div class="mj-stage__light" aria-hidden="true">
		<i class="mj-stage__glow"></i><i class="mj-stage__glow2"></i>
		<i class="mj-stage__beam" data-yf-fx-light></i>
	</div>
	<p class="mj-stage__giant" aria-hidden="true" data-mj-depth="0.25" style="--n:<?php echo (int) max( 4, function_exists( 'mb_strlen' ) ? mb_strlen( $first['word'] ) : strlen( $first['word'] ) ); ?>"><span data-mj-giant><?php echo esc_html( $first['word'] ); ?></span></p>
	<div class="mj-stage__petals" aria-hidden="true">
		<?php foreach ( $petals as $i => $p ) : ?>
			<i class="mj-petal mj-petal--d<?php echo (int) $p[4]; ?>" data-mj-depth="<?php echo esc_attr( (string) ( $p[4] * 0.6 ) ); ?>" style="--x:<?php echo (int) $p[0]; ?>%;--y:<?php echo (int) $p[1]; ?>%;--s:<?php echo (int) $p[2]; ?>px;--r:<?php echo (int) $p[3]; ?>deg;--i:<?php echo (int) $i; ?>"></i>
		<?php endforeach; ?>
	</div>
	<div class="mj-stage__floor" aria-hidden="true">
		<svg viewBox="0 0 800 160" preserveAspectRatio="none" data-yf-fx-floor><ellipse cx="400" cy="80" rx="390" ry="70"/><ellipse cx="400" cy="80" rx="300" ry="52"/><ellipse cx="400" cy="80" rx="200" ry="34"/></svg>
		<i class="mj-stage__pool"></i>
	</div>
	<div class="mj-stage__objs" data-mj-turn data-mj-cursor="turn">
		<?php foreach ( $slides as $i => $d ) : ?>
			<figure class="mj-stage__obj<?php echo 0 === $i ? ' is-on' : ''; ?><?php echo yf_mj_is_pale( $d['rgb'] ) ? ' is-pale' : ''; ?>" data-i="<?php echo (int) $i; ?>" data-word="<?php echo esc_attr( $d['word'] ); ?>" data-tint="<?php echo esc_attr( yf_mj_tint( $d['rgb'] ) ); ?>"<?php echo 0 === $i ? '' : ' aria-hidden="true"'; ?>>
				<?php echo yf_mj_obj( $d, 'mj-stage__img', array( 'eager' => 0 === $i, 'sizes' => '(min-width: 900px) 520px, 80vw' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
			</figure>
		<?php endforeach; ?>
		<canvas class="mj-stage__fx" aria-hidden="true"></canvas>
	</div>

	<div class="mj-stage__lede">
		<?php if ( '' !== $title ) : ?>
			<<?php echo $tag; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- h1|h2. ?> class="mj-stage__title" id="<?php echo esc_attr( $uid ); ?>-t" data-mj-split><?php echo yf_mj_title( $title ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></<?php echo $tag; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
		<?php endif; ?>
		<?php if ( '' !== $lead ) : ?>
			<p class="mj-stage__lead"><?php echo esc_html( $lead ); ?></p>
		<?php endif; ?>
	</div>

	<?php if ( $n > 1 ) : ?>
		<ol class="mj-stage__thumbs" aria-label="<?php esc_attr_e( 'Bouquets on the stage', 'yalla-flora' ); ?>">
			<?php foreach ( $slides as $i => $d ) : ?>
				<li>
					<button type="button" class="mj-thumb<?php echo 0 === $i ? ' is-on' : ''; ?>" data-mj-go="<?php echo (int) $i; ?>" aria-label="<?php echo esc_attr( $d['name'] ); ?>"<?php echo 0 === $i ? ' aria-current="true"' : ''; ?>>
						<svg class="mj-thumb__ring" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30"/><circle cx="32" cy="32" r="30" pathLength="100"/></svg>
						<?php echo yf_mj_obj( $d, 'mj-thumb__img', array( 'small' => true, 'alt' => '' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
						<span class="mj-thumb__no mj-num"><?php echo esc_html( sprintf( '%02d', $i + 1 ) ); ?></span>
					</button>
				</li>
			<?php endforeach; ?>
		</ol>
	<?php endif; ?>

	<div class="mj-stage__cards">
		<?php foreach ( $slides as $i => $d ) : ?>
			<aside class="mj-stage__card mj-glass<?php echo 0 === $i ? ' is-on' : ''; ?>" data-i="<?php echo (int) $i; ?>"<?php echo 0 === $i ? '' : ' hidden'; ?> aria-label="<?php echo esc_attr( $d['name'] ); ?>">
				<p class="mj-stage__cardtop mj-mono"><span>No. <span class="mj-num"><?php echo esc_html( $d['no'] ); ?></span></span><?php echo $d['today'] ? '<span class="mj-rose">' . esc_html__( 'Same-day', 'yalla-flora' ) . '</span>' : ''; ?></p>
				<h3 class="mj-stage__name"><a href="<?php echo esc_url( $d['link'] ); ?>"><?php echo esc_html( $d['name'] ); ?></a></h3>
				<dl class="mj-facts">
					<?php if ( $d['stems'] ) : ?>
						<div><dt><?php esc_html_e( 'Stems', 'yalla-flora' ); ?></dt><dd class="mj-num"><?php echo esc_html( (string) $d['stems'] ); ?></dd></div>
						<div><dt><?php esc_html_e( 'Per stem', 'yalla-flora' ); ?></dt><dd class="mj-num"><?php echo esc_html( $d['stem'] ); ?></dd></div>
					<?php endif; ?>
					<div><dt><?php esc_html_e( 'Price', 'yalla-flora' ); ?></dt><dd class="mj-num"><?php echo '' !== $d['was'] ? '<s>' . esc_html( $d['was'] ) . '</s> ' : ''; ?><?php echo esc_html( $d['price'] ); ?></dd></div>
				</dl>
				<?php echo yf_mj_add( $d, 'mj-btn mj-btn--block mj-stage__add', $d['simple'] ? __( 'Add to basket', 'yalla-flora' ) : __( 'Choose a size', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
			</aside>
		<?php endforeach; ?>
	</div>
	<p class="mj-stage__scroll mj-mono" aria-hidden="true"><span><?php esc_html_e( 'Scroll', 'yalla-flora' ); ?></span><i></i></p>
	<span class="mj-sr" aria-live="polite" data-mj-stage-live></span>
</div>
