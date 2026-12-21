<?php
/**
 * Ruban: the home page (stage 0, unstyled).
 *
 * The "send" sentence: "Flowers for [name] in [area] on [day] to say
 * [occasion]". It works as a plain form (GET) drawn by the server; the
 * script (assets/ruban/js/ruban.js) refreshes the list through
 * yalla-flora/v1/send as each blank changes and keeps the answers as the
 * send intent, which pre-fills the checkout. Its look comes with the
 * approved art direction.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

get_header();

// phpcs:disable WordPress.Security.NonceVerification.Recommended -- a read-only search form.
$rb_on     = function_exists( 'yf_send_on' ) && yf_send_on();
$rb_intent = $rb_on ? yf_send_intent() : array();
$rb_get    = static function ( $k, $fallback = '' ) {
	return isset( $_GET[ $k ] ) && is_scalar( $_GET[ $k ] ) ? sanitize_text_field( wp_unslash( $_GET[ $k ] ) ) : $fallback;
};
$rb_to   = mb_substr( $rb_get( 'to', (string) ( $rb_intent['name'] ?? '' ) ), 0, 40 );
$rb_zone = $rb_get( 'zone', (string) ( $rb_intent['zone'] ?? '' ) );
$rb_date = $rb_get( 'date', (string) ( $rb_intent['date'] ?? '' ) );
$rb_occ  = sanitize_title( $rb_get( 'occasion', (string) ( $rb_intent['occasion'] ?? '' ) ) );
// phpcs:enable

$rb_res = $rb_on ? yf_send_search(
	array(
		'zone'     => $rb_zone,
		'date'     => $rb_date,
		'occasion' => $rb_occ,
	)
) : array();

// Areas: the last level of the zone tree, named "City, Area".
$rb_areas = array();
if ( $rb_on && function_exists( 'yf_delivery_zones_public' ) ) {
	$rb_walk = static function ( array $nodes, array $names ) use ( &$rb_walk, &$rb_areas ) {
		foreach ( $nodes as $n ) {
			$here = array_merge( $names, array( (string) $n['name'] ) );
			if ( ! empty( $n['children'] ) ) {
				$rb_walk( (array) $n['children'], $here );
			} else {
				$rb_areas[ (string) $n['path'] ] = implode( ', ', array_reverse( array_slice( $here, 1 ) ) );
			}
		}
	};
	$rb_walk( yf_delivery_zones_public(), array() );
}

// Days: today, tomorrow and the next ten.
$rb_days = array();
if ( $rb_on ) {
	$rb_now = yf_now();
	for ( $i = 0; $i < 12; $i++ ) {
		$d             = $rb_now->modify( '+' . $i . ' day' )->format( 'Y-m-d' );
		$rb_days[ $d ] = yf_delivery_date_label( $d );
	}
}
$rb_occs = $rb_on ? yf_send_occasions() : array();
$rb_sel  = isset( $rb_res['date']['date'] ) ? (string) $rb_res['date']['date'] : $rb_date;
?>
<main id="main" class="rb-home" data-rb-send>
	<?php if ( ! $rb_on ) : ?>
		<p class="rb-note"><?php esc_html_e( 'The shop isn’t taking orders online at the moment.', 'yalla-flora' ); ?></p>
	<?php else : ?>
		<form class="rb-send" method="get" action="<?php echo esc_url( home_url( '/' ) ); ?>" data-rb-form>
			<h1 class="rb-send__s">
				<?php esc_html_e( 'Flowers for', 'yalla-flora' ); ?>
				<label><span class="screen-reader-text"><?php esc_html_e( 'Their first name', 'yalla-flora' ); ?></span><input name="to" value="<?php echo esc_attr( $rb_to ); ?>" maxlength="40" autocomplete="off" placeholder="<?php esc_attr_e( 'their name', 'yalla-flora' ); ?>"></label>
				<?php esc_html_e( 'in', 'yalla-flora' ); ?>
				<label><span class="screen-reader-text"><?php esc_html_e( 'Area', 'yalla-flora' ); ?></span><select name="zone">
					<option value=""><?php esc_html_e( 'which area', 'yalla-flora' ); ?></option>
					<?php foreach ( $rb_areas as $p => $n ) : ?>
						<option value="<?php echo esc_attr( $p ); ?>"<?php selected( $rb_zone, $p ); ?>><?php echo esc_html( $n ); ?></option>
					<?php endforeach; ?>
				</select></label>
				<?php esc_html_e( 'on', 'yalla-flora' ); ?>
				<label><span class="screen-reader-text"><?php esc_html_e( 'Delivery day', 'yalla-flora' ); ?></span><select name="date">
					<?php foreach ( $rb_days as $d => $n ) : ?>
						<option value="<?php echo esc_attr( $d ); ?>"<?php selected( $rb_sel, $d ); ?>><?php echo esc_html( $n ); ?></option>
					<?php endforeach; ?>
				</select></label>
				<?php esc_html_e( 'to say', 'yalla-flora' ); ?>
				<label><span class="screen-reader-text"><?php esc_html_e( 'Occasion', 'yalla-flora' ); ?></span><select name="occasion">
					<option value=""><?php esc_html_e( 'anything', 'yalla-flora' ); ?></option>
					<?php foreach ( $rb_occs as $slug => $n ) : ?>
						<option value="<?php echo esc_attr( $slug ); ?>"<?php selected( $rb_occ, $slug ); ?>><?php echo esc_html( $n ); ?></option>
					<?php endforeach; ?>
				</select></label>
			</h1>
			<button type="submit" class="yf-btn" data-rb-go><?php esc_html_e( 'Show what can arrive', 'yalla-flora' ); ?></button>
		</form>

		<section class="rb-results" aria-live="polite" data-rb-results>
			<p class="rb-results__count" data-rb-count>
				<?php
				if ( ! empty( $rb_res['date']['open'] ) ) {
					/* translators: 1: number of bouquets, 2: day ("Tomorrow", "Friday 12 December") */
					echo esc_html( sprintf( _n( '%1$s bouquet can arrive %2$s.', '%1$s bouquets can arrive %2$s.', (int) $rb_res['total'], 'yalla-flora' ), yf_num( (int) $rb_res['total'] ), mb_strtolower( (string) $rb_res['date']['label'] ) ) );
				} elseif ( ! empty( $rb_res['date']['reason_text'] ) ) {
					echo esc_html( (string) $rb_res['date']['reason_text'] );
				}
				?>
			</p>
			<ul class="rb-results__list" data-rb-list>
				<?php foreach ( (array) ( $rb_res['products'] ?? array() ) as $p ) : ?>
					<li class="rb-item">
						<a href="<?php echo esc_url( $p['url'] ); ?>">
							<?php if ( ! empty( $p['image']['url'] ) ) : ?>
								<img src="<?php echo esc_url( $p['image']['url'] ); ?>" alt="<?php echo esc_attr( (string) $p['image']['alt'] ); ?>" width="<?php echo (int) $p['image']['width']; ?>" height="<?php echo (int) $p['image']['height']; ?>" loading="lazy">
							<?php endif; ?>
							<span class="rb-item__n"><?php echo esc_html( $p['name'] ); ?></span>
						</a>
						<span class="rb-item__p"><?php echo wp_kses_post( $p['price_html'] ); ?></span>
						<?php if ( ! empty( $p['earliest']['slot']['label'] ) ) : ?>
							<span class="rb-item__w"><?php echo esc_html( $p['earliest']['slot']['label'] ); ?></span>
						<?php endif; ?>
					</li>
				<?php endforeach; ?>
			</ul>
			<?php if ( ! empty( $rb_res['next_open'] ) ) : ?>
				<p class="rb-results__next" data-rb-next>
					<?php
					/* translators: %s: day ("Tomorrow", "Friday 12 December") */
					echo esc_html( sprintf( __( 'The next day we can deliver: %s.', 'yalla-flora' ), (string) $rb_res['next_open']['label'] ) );
					?>
				</p>
			<?php endif; ?>
		</section>
		<?php
		$rb_cfg = yf_send_js_config();
		$rb_cfg['i18n'] = array(
			/* translators: 1: day ("Tomorrow", "Friday 12 December"), 2: number of bouquets */
			'count' => __( 'Can arrive %1$s: %2$s', 'yalla-flora' ),
			/* translators: %s: day */
			'next'  => __( 'The next day we can deliver: %s.', 'yalla-flora' ),
			'error' => __( 'We couldn’t check right now. Please try again.', 'yalla-flora' ),
		);
		wp_localize_script( 'yf-rb', 'yfRbSend', $rb_cfg );
		?>
	<?php endif; ?>
</main>
<?php
get_footer();
