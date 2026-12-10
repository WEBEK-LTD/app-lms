<?php
/**
 * Checkout step: the card (message with a live preview on a card tag,
 * suggestions by occasion, "send anonymously").
 *
 * @package YallaFlora
 *
 * @var array $args checkout (WC_Checkout), no, title, gift.
 */

defined( 'ABSPATH' ) || exit;

$max  = yf_delivery_card_max();
$sugg = yf_delivery_suggestions();
$req  = yf_on( 'delivery.card_required' );
yf_delivery_step_open( 'card', (int) $args['no'], $args['title'], __( 'Written by hand on a kraft card, tied to the bouquet with ribbon.', 'yalla-flora' ) );
?>
<div class="yf-cardw" data-yf-cardw>
	<div class="yf-cardw__write">
		<?php if ( $sugg ) : ?>
			<p class="yf-label" id="yf-occ-l"><?php esc_html_e( 'Need a first line?', 'yalla-flora' ); ?></p>
			<div class="yf-cardw__occ" role="group" aria-labelledby="yf-occ-l">
				<?php foreach ( $sugg as $i => $g ) : ?>
					<button type="button" class="yf-chip" aria-pressed="false" aria-controls="yf-sugg-<?php echo (int) $i; ?>" data-yf-occ="<?php echo (int) $i; ?>" data-name="<?php echo esc_attr( $g['name'] ); ?>"><?php echo esc_html( $g['name'] ); ?></button>
				<?php endforeach; ?>
			</div>
			<div class="yf-cardw__sugg">
				<?php foreach ( $sugg as $i => $g ) : ?>
					<ul class="yf-cardw__msgs" id="yf-sugg-<?php echo (int) $i; ?>" data-yf-sugg="<?php echo (int) $i; ?>" hidden>
						<?php foreach ( $g['messages'] as $m ) : ?>
							<li><button type="button" class="yf-cardw__msg" data-yf-use><?php echo esc_html( $m ); ?></button></li>
						<?php endforeach; ?>
					</ul>
				<?php endforeach; ?>
			</div>
			<input type="hidden" name="yf_occasion" value="" data-yf-occ-input>
		<?php endif; ?>
		<p class="form-row form-row-wide yf-field<?php echo $req ? ' validate-required' : ''; ?>">
			<label class="yf-label" for="yf_gift_message"><?php esc_html_e( 'Your message', 'yalla-flora' ); ?>
				<?php if ( $req ) : ?>
					&nbsp;<abbr class="required" title="<?php esc_attr_e( 'required', 'yalla-flora' ); ?>">*</abbr>
				<?php else : ?>
					<span class="optional"><?php esc_html_e( '(optional)', 'yalla-flora' ); ?></span>
				<?php endif; ?>
			</label>
			<textarea class="yf-textarea input-text yf-cardw__input" id="yf_gift_message" name="yf_gift_message" rows="5" maxlength="<?php echo (int) $max; ?>" aria-describedby="yf-card-count" data-yf-msg<?php echo $req ? ' required' : ''; ?>></textarea>
			<span class="yf-cardw__count" id="yf-card-count" data-yf-count><?php echo esc_html( sprintf( '0 / %d', $max ) ); ?></span>
		</p>
		<?php if ( yf_on( 'delivery.anonymous' ) ) : ?>
			<label class="yf-check yf-cardw__anon">
				<input type="checkbox" name="yf_gift_anonymous" value="1" data-yf-anon>
				<span><?php esc_html_e( 'Send anonymously', 'yalla-flora' ); ?> <small><?php esc_html_e( 'The card won’t carry your name. We still keep it, in case the recipient asks us.', 'yalla-flora' ); ?></small></span>
			</label>
		<?php endif; ?>
	</div>
	<figure class="yf-cardw__preview" aria-hidden="true">
		<div class="yf-tag yf-cardw__tag">
			<p class="yf-cardw__text is-empty" data-yf-preview><?php esc_html_e( 'Your words will appear here, handwritten on our card.', 'yalla-flora' ); ?></p>
			<p class="yf-cardw__sign" data-yf-sign></p>
		</div>
		<figcaption class="yf-cardw__cap"><?php esc_html_e( 'A preview of the card. Our florist writes it by hand.', 'yalla-flora' ); ?></figcaption>
	</figure>
</div>
<?php
yf_delivery_step_close();
