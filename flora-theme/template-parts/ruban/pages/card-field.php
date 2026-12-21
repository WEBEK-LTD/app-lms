<?php
/**
 * Ruban, product page: the card's message on paper, inside the basket
 * form. It starts from the visitor's moment (Delivery's first suggested
 * line) and goes to the checkout's card with the product.
 *
 * @package YallaFlora
 *
 * @var array $args product (WC_Product).
 */

defined( 'ABSPATH' ) || exit;

$rb_max  = function_exists( 'yf_delivery_card_max' ) ? (int) yf_delivery_card_max() : 250;
$rb_text = yf_rb_pg_card_saved(); // Only what the visitor wrote.
$rb_sugg = yf_rb_pg_card_suggestion();
$rb_name = (string) yf_rb_state()['intent']['name'];
?>
<div class="rb-cardf rb-paper" data-rb-cardf>
	<span class="rb-punch" aria-hidden="true"></span>
	<label class="rb-cardf__k" for="rb-card-msg">
		<?php
		echo esc_html(
			'' !== $rb_name
				/* translators: %s: first name */
				? sprintf( __( 'The card for %s', 'yalla-flora' ), $rb_name )
				: __( 'The card', 'yalla-flora' )
		);
		?>
		<span class="rb-cardf__opt"><?php esc_html_e( '(optional, written by hand)', 'yalla-flora' ); ?></span>
	</label>
	<textarea class="rb-cardf__in" id="rb-card-msg" name="yf_rb_card" dir="auto" rows="3" maxlength="<?php echo (int) $rb_max; ?>" placeholder="<?php esc_attr_e( 'A few words to go with the flowers…', 'yalla-flora' ); ?>" aria-describedby="rb-card-n" data-rb-card-in><?php echo esc_textarea( $rb_text ); ?></textarea>
	<?php if ( '' !== $rb_sugg ) : ?>
		<p class="rb-cardf__use"<?php echo '' !== $rb_text ? ' hidden' : ''; ?> data-rb-card-use-wrap><button type="button" class="rb-cardf__chip" data-rb-card-use="<?php echo esc_attr( $rb_sugg ); ?>"><?php yf_e_icon( 'edit_note', 18 ); ?><span><?php esc_html_e( 'Use this line:', 'yalla-flora' ); ?> <q dir="auto"><?php echo esc_html( $rb_sugg ); ?></q></span></button></p>
	<?php endif; ?>
	<p class="rb-cardf__ft"><span id="rb-card-n" data-rb-card-n><bdi><?php echo esc_html( sprintf( /* translators: 1: characters typed, 2: the most allowed ("68 / 250") */ __( '%1$s / %2$s', 'yalla-flora' ), mb_strlen( $rb_text ), $rb_max ) ); ?></bdi></span><span><?php esc_html_e( 'You can change it at the checkout.', 'yalla-flora' ); ?></span></p>
	<?php wp_nonce_field( 'yf_rb_card', 'yf_rb_card_nonce', false ); ?>
</div>
