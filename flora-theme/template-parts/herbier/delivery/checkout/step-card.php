<?php
/**
 * Herbier: the checkout's card step. The message is written beside a real
 * card, folded open: on the left page the recipient's name, the delivery
 * day and the bouquet's catalogue number; on the right page the words as
 * they are typed, and the sender's name (or "a secret admirer"). The
 * field names and data attributes are the delivery module's, so its
 * script and its saving work unchanged.
 *
 * @package YallaFlora
 *
 * @var array $args checkout (WC_Checkout), no, title, gift.
 */

defined( 'ABSPATH' ) || exit;

$max  = yf_delivery_card_max();
$sugg = yf_delivery_suggestions();
$req  = yf_on( 'delivery.card_required' );
$nos  = array();
if ( function_exists( 'WC' ) && WC()->cart ) {
	foreach ( WC()->cart->get_cart() as $hb_item ) {
		if ( ! empty( $hb_item['product_id'] ) ) {
			$nos[] = yf_hb_no( yf_hb_catalogue_no( (int) $hb_item['product_id'] ) );
		}
	}
}
yf_delivery_step_open( 'card', (int) $args['no'], $args['title'], __( 'Written by hand in ink on our card, slipped in with the flowers.', 'yalla-flora' ) );
?>
<div class="yf-cardw hb-cardw" data-yf-cardw data-hb-cardw>
	<div class="yf-cardw__write hb-cardw__write">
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
			<textarea class="yf-textarea input-text yf-cardw__input" id="yf_gift_message" name="yf_gift_message" rows="6" maxlength="<?php echo (int) $max; ?>" aria-describedby="yf-card-count" data-yf-msg dir="auto"<?php echo $req ? ' required' : ''; ?>></textarea>
			<span class="yf-cardw__count hb-mono" id="yf-card-count" data-yf-count><?php echo esc_html( sprintf( '0 / %d', $max ) ); ?></span>
		</p>
		<?php if ( yf_on( 'delivery.anonymous' ) ) : ?>
			<label class="yf-check yf-cardw__anon">
				<input type="checkbox" name="yf_gift_anonymous" value="1" data-yf-anon>
				<span><?php esc_html_e( 'Send anonymously', 'yalla-flora' ); ?> <small><?php esc_html_e( 'The card won’t carry your name. We still keep it, in case the recipient asks us.', 'yalla-flora' ); ?></small></span>
			</label>
		<?php endif; ?>
	</div>
	<figure class="hb-card" aria-hidden="true">
		<div class="hb-card__sheet" data-hb-card>
			<div class="hb-card__page hb-card__page--l">
				<p class="hb-card__mark"><?php echo esc_html( yf_hb_shop_name() ); ?></p>
				<dl class="hb-card__meta">
					<div><dt><?php esc_html_e( 'For', 'yalla-flora' ); ?></dt><dd data-hb-card-to>—</dd></div>
					<div><dt><?php esc_html_e( 'Day', 'yalla-flora' ); ?></dt><dd class="hb-mono" data-hb-card-day>—</dd></div>
					<?php if ( $nos ) : ?>
						<div><dt><?php esc_html_e( 'No.', 'yalla-flora' ); ?></dt><dd class="hb-mono"><?php echo esc_html( implode( ' · ', array_unique( $nos ) ) ); ?></dd></div>
					<?php endif; ?>
				</dl>
				<span class="hb-card__ticks" aria-hidden="true"></span>
			</div>
			<div class="hb-card__page hb-card__page--r">
				<p class="hb-card__text yf-cardw__text is-empty" data-yf-preview dir="auto"><?php esc_html_e( 'Your words will appear here, written by hand on the card.', 'yalla-flora' ); ?></p>
				<p class="hb-card__sign yf-cardw__sign" data-yf-sign dir="auto"></p>
			</div>
		</div>
		<figcaption class="hb-card__cap"><span class="hb-mono">Fig.</span> <?php esc_html_e( 'The card, opened. Our florist copies your words by hand, in ink.', 'yalla-flora' ); ?></figcaption>
	</figure>
</div>
<?php
yf_delivery_step_close();
