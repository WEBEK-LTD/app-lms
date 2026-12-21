<?php
/**
 * Ruban, basket: the paper gift card. It shows the card the visitor is
 * writing (or the line suggested for their moment) and can be written
 * here; it is kept for the checkout's card.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$rb_max  = function_exists( 'yf_delivery_card_max' ) ? (int) yf_delivery_card_max() : 250;
$rb_text = yf_rb_pg_card_saved(); // Only what the visitor wrote.
$rb_sugg = yf_rb_pg_card_suggestion();
$rb_name = (string) yf_rb_state()['intent']['name'];
?>
<div class="rb-gift rb-paper" data-rb-gift>
	<span class="rb-punch" aria-hidden="true"></span>
	<label class="rb-gift__k" for="rb-gift-msg">
		<?php
		echo esc_html(
			'' !== $rb_name
				/* translators: %s: first name */
				? sprintf( __( 'A card for %s', 'yalla-flora' ), $rb_name )
				: __( 'The card', 'yalla-flora' )
		);
		?>
	</label>
	<textarea class="rb-gift__in" id="rb-gift-msg" dir="auto" rows="3" maxlength="<?php echo (int) $rb_max; ?>" placeholder="<?php esc_attr_e( 'Write a few words, we write them by hand…', 'yalla-flora' ); ?>" aria-describedby="rb-gift-n" data-rb-card-in data-rb-card-save><?php echo esc_textarea( $rb_text ); ?></textarea>
	<?php if ( '' !== $rb_sugg ) : ?>
		<p class="rb-cardf__use"<?php echo '' !== $rb_text ? ' hidden' : ''; ?> data-rb-card-use-wrap><button type="button" class="rb-cardf__chip" data-rb-card-use="<?php echo esc_attr( $rb_sugg ); ?>"><?php yf_e_icon( 'edit_note', 18 ); ?><span><?php esc_html_e( 'Use this line:', 'yalla-flora' ); ?> <q dir="auto"><?php echo esc_html( $rb_sugg ); ?></q></span></button></p>
	<?php endif; ?>
	<p class="rb-cardf__ft"><span id="rb-gift-n" data-rb-card-n><bdi><?php echo esc_html( sprintf( /* translators: 1: characters typed, 2: the most allowed ("68 / 250") */ __( '%1$s / %2$s', 'yalla-flora' ), mb_strlen( $rb_text ), $rb_max ) ); ?></bdi></span><span data-rb-card-state aria-live="polite"></span></p>
</div>
