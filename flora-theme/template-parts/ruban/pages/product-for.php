<?php
/**
 * Ruban, product page: "This gift for Nadia", a paper card that answers in
 * one line from the visitor's answers ("Arrives today, 13–16 h in
 * Guéliz"), or asks the sentence's questions when there are none. Its
 * buttons open the sentence; the script asks ruban/for again after each
 * change (event rb:intent).
 *
 * @package YallaFlora
 *
 * @var array $args product (WC_Product).
 */

defined( 'ABSPATH' ) || exit;

$rb_p = $args['product'];
$rb_f = yf_rb_pg_for( $rb_p );
if ( 'none' === $rb_f['state'] ) {
	return;
}
$rb_j   = yf_rb_pg_for_json( $rb_f );
$rb_ask = 'ask' === $rb_f['state'];
$rb_q   = array(
	__( 'their name', 'yalla-flora' ),
	__( 'which area', 'yalla-flora' ),
	__( 'which day', 'yalla-flora' ),
);
?>
<section class="rb-for rb-paper is-<?php echo esc_attr( $rb_f['state'] ); ?>" data-rb-for="<?php echo (int) $rb_p->get_id(); ?>" aria-labelledby="rb-for-t">
	<span class="rb-punch" aria-hidden="true"></span>
	<div class="rb-for__ask" data-rb-for-ask<?php echo $rb_ask ? '' : ' hidden'; ?>>
		<p class="rb-for__k"><?php esc_html_e( 'Sending it?', 'yalla-flora' ); ?></p>
		<h2 class="rb-for__t" id="rb-for-t"><?php echo yf_rb_two_tone( __( 'Who is it {for}, where and when?', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h2>
		<p class="rb-for__q">
			<?php foreach ( $rb_q as $rb_w ) : ?>
				<button type="button" class="rb-for__blank" data-rb-chip aria-haspopup="dialog"><?php echo esc_html( $rb_w ); ?></button>
			<?php endforeach; ?>
		</p>
		<p class="rb-for__m"><?php esc_html_e( 'Three answers and we tell you when it can arrive. They fill in the checkout too.', 'yalla-flora' ); ?></p>
	</div>
	<div class="rb-for__ans" data-rb-for-ans aria-live="polite"<?php echo $rb_ask ? ' hidden' : ''; ?>>
		<p class="rb-for__k" data-rb-for-title><?php echo esc_html( $rb_j['title'] ); ?></p>
		<p class="rb-for__l"><?php yf_e_icon( 'bolt', 20 ); ?><span data-rb-for-line><?php echo esc_html( $rb_j['line'] ); ?></span></p>
		<p class="rb-for__m" data-rb-for-fee<?php echo '' === $rb_j['fee'] ? ' hidden' : ''; ?>><?php echo esc_html( $rb_j['fee'] ); ?></p>
		<button type="button" class="rb-for__edit" data-rb-chip aria-haspopup="dialog"><?php yf_e_icon( 'edit', 18 ); ?><span><?php esc_html_e( 'Change the answers', 'yalla-flora' ); ?></span></button>
	</div>
</section>
