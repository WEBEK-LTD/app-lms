<?php
/**
 * Ruban: Moments and "The card writes itself" (docs/RUBAN.md §6.8, §6.9).
 *
 * The list of moments (each the phrase it lets you say, with its real
 * count) puts a moment into the sentence; the paper card types the shop's
 * first suggested line for it, in each language, and "Use this card"
 * carries it into checkout. The page ribbon loops above the section and
 * runs down between its two columns (anchors main:10–17).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$rb_st    = isset( $args['state'] ) && is_array( $args['state'] ) ? $args['state'] : yf_rb_state();
$rb_moms  = yf_rb_moments_view();
$rb_lines = yf_rb_moment_lines();
if ( ! $rb_moms && ! $rb_lines ) {
	return;
}
$rb_live = yf_wc() && ! empty( $rb_st['on'] );
$rb_occ  = (string) ( $rb_st['intent']['occasion'] ?? '' );
$rb_sel  = '' !== $rb_occ ? $rb_occ : (string) ( $rb_moms[0]['slug'] ?? '' );
$rb_lang = yf_lang();
$rb_line = (string) ( $rb_lines[ $rb_sel ][ $rb_lang ] ?? '' );
$rb_name = (string) ( $rb_st['intent']['name'] ?? '' );
$rb_from = yf_rb_sender_name();
$rb_max  = function_exists( 'yf_delivery_card_max' ) ? yf_delivery_card_max() : 250;
$rb_card = (string) ( $rb_st['intent']['card'] ?? '' );
$rb_show = '' !== $rb_card ? $rb_card : $rb_line;

wp_localize_script( 'yf-rb-moments', 'yfRbMoments', array_merge( yf_rb_moments_js(), array( 'moments' => $rb_moms, 'card' => $rb_card ) ) );
?>
<section class="rb-sec rb-moments" id="moments" aria-labelledby="rb-mom-t" data-rb-moments>
	<div class="rb-mom__in">
		<span class="rb-anchor rb-mom-a rb-mom-a--10" data-rb-anchor="main:10" aria-hidden="true"></span>
		<span class="rb-anchor rb-mom-a rb-mom-a--11" data-rb-anchor="main:11" aria-hidden="true"></span>
		<span class="rb-anchor rb-mom-a rb-mom-a--12" data-rb-anchor="main:12" aria-hidden="true"></span>
		<span class="rb-anchor rb-mom-a rb-mom-a--13" data-rb-anchor="main:13" aria-hidden="true"></span>
		<span class="rb-anchor rb-mom-a rb-mom-a--14" data-rb-anchor="main:14" aria-hidden="true"></span>
		<span class="rb-anchor rb-mom-a rb-mom-a--16" data-rb-anchor="main:16" aria-hidden="true"></span>
		<span class="rb-anchor rb-mom-a rb-mom-a--17" data-rb-anchor="main:17" aria-hidden="true"></span>

		<div class="rb-mom__list">
			<h2 class="rb-kick" id="rb-mom-t"><i aria-hidden="true"></i><?php esc_html_e( 'Or start from what you want to say', 'yalla-flora' ); ?></h2>
			<ul class="rb-mlist" data-rb-mlist>
				<?php foreach ( $rb_moms as $rb_i => $rb_m ) : ?>
					<li class="rb-mi<?php echo '' !== $rb_m['slug'] && $rb_m['slug'] === $rb_occ ? ' is-on' : ''; ?>" style="--i:<?php echo (int) $rb_i; ?>">
						<?php if ( $rb_live && '' !== $rb_m['slug'] ) : ?>
							<button type="button" class="rb-mi__b" data-rb-moment="<?php echo esc_attr( $rb_m['slug'] ); ?>" aria-pressed="<?php echo $rb_m['slug'] === $rb_occ ? 'true' : 'false'; ?>">
						<?php else : ?>
							<span class="rb-mi__b">
						<?php endif; ?>
							<span class="rb-mi__w"><?php echo esc_html( $rb_m['say'] ); ?></span>
							<?php if ( '' !== $rb_m['name'] ) : ?>
								<span class="rb-mi__c"><?php echo esc_html( $rb_m['name'] ); ?><?php if ( $rb_m['count'] ) : ?>&nbsp;·&nbsp;<b><?php echo esc_html( yf_num( (int) $rb_m['count'] ) ); ?></b><?php endif; ?></span>
							<?php endif; ?>
							<?php if ( $rb_live && '' !== $rb_m['slug'] ) : ?>
								<span class="rb-mi__go" aria-hidden="true"><?php yf_e_icon( yf_rtl() ? 'arrow_back' : 'arrow_forward', 20 ); ?></span>
							<?php endif; ?>
						<?php echo $rb_live && '' !== $rb_m['slug'] ? '</button>' : '</span>'; ?>
					</li>
				<?php endforeach; ?>
			</ul>
			<?php if ( $rb_live ) : ?>
				<div class="rb-follow" data-rb-follow aria-hidden="true">
					<div class="rb-follow__leaf"><img alt="" data-rb-follow-img decoding="async"></div>
					<p class="rb-follow__t"><b data-rb-follow-n></b><small data-rb-follow-p></small></p>
				</div>
			<?php endif; ?>
		</div>

		<?php if ( $rb_lines || $rb_live ) : ?>
			<div class="rb-mom__card">
				<p class="rb-kick"><i aria-hidden="true"></i><?php esc_html_e( 'The card writes itself', 'yalla-flora' ); ?></p>
				<h3 class="rb-mom__h"><?php echo yf_rb_two_tone( __( 'Pick a moment, {we’ll start the card.}', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h3>
				<p class="rb-mom__lead">
					<?php
					/* translators: %s: the most characters a card can hold ("250") */
					echo esc_html( sprintf( __( 'A first line in each of our languages, ready to keep or rewrite. It goes into checkout with the order, up to %s characters.', 'yalla-flora' ), yf_num( $rb_max ) ) );
					?>
				</p>
				<div class="rb-note" data-rb-note>
					<span class="rb-note__hole" aria-hidden="true"></span>
					<?php if ( count( yf_langs() ) > 1 ) : ?>
						<div class="rb-note__tabs" role="tablist" aria-label="<?php esc_attr_e( 'Card language', 'yalla-flora' ); ?>">
							<?php foreach ( yf_langs() as $rb_code => $rb_l ) : ?>
								<button type="button" role="tab" class="rb-note__tab<?php echo 'ar' === $rb_code ? ' is-ar' : ''; ?>" data-rb-note-lang="<?php echo esc_attr( $rb_code ); ?>" aria-selected="<?php echo $rb_code === $rb_lang ? 'true' : 'false'; ?>" title="<?php echo esc_attr( (string) ( $rb_l['name'] ?? $rb_code ) ); ?>" lang="<?php echo esc_attr( $rb_code ); ?>"><?php echo esc_html( 'ar' === $rb_code ? 'ع' : strtoupper( $rb_code ) ); ?></button>
							<?php endforeach; ?>
						</div>
					<?php endif; ?>
					<p class="rb-note__to" data-rb-note-to><?php echo esc_html( '' !== $rb_name ? sprintf( /* translators: %s: first name */ __( 'A card for %s', 'yalla-flora' ), $rb_name ) : __( 'A card', 'yalla-flora' ) ); ?></p>
					<p class="rb-note__q" data-rb-note-q lang="<?php echo esc_attr( $rb_lang ); ?>"><?php echo esc_html( $rb_show ); ?></p>
					<label class="screen-reader-text" for="rb-note-own"><?php esc_html_e( 'Your message', 'yalla-flora' ); ?></label>
					<textarea class="rb-note__own" id="rb-note-own" rows="3" maxlength="<?php echo (int) $rb_max; ?>" data-rb-note-own hidden></textarea>
					<?php if ( '' !== $rb_from ) : ?>
						<p class="rb-note__sg">— <?php echo esc_html( $rb_from ); ?></p>
					<?php endif; ?>
					<div class="rb-note__ft">
						<span class="rb-note__n" data-rb-note-n aria-live="polite"><bdi><?php echo esc_html( sprintf( /* translators: 1: characters written, 2: the most allowed ("68 / 250") */ __( '%1$s / %2$s', 'yalla-flora' ), yf_num( mb_strlen( $rb_show ) ), yf_num( $rb_max ) ) ); ?></bdi></span>
						<?php if ( $rb_live ) : ?>
							<span class="rb-note__bt">
								<button type="button" class="rb-note__b" data-rb-note-write><?php esc_html_e( 'Write my own', 'yalla-flora' ); ?></button>
								<button type="button" class="rb-note__b rb-note__b--use<?php echo '' !== $rb_card ? ' is-used' : ''; ?>" data-rb-note-use><?php yf_e_icon( 'check', 17 ); ?><span data-rb-note-use-t><?php echo esc_html( '' !== $rb_card ? __( 'Card added', 'yalla-flora' ) : __( 'Use this card', 'yalla-flora' ) ); ?></span></button>
							</span>
						<?php endif; ?>
					</div>
				</div>
				<?php if ( 'ar' !== $rb_lang && isset( yf_langs()['ar'] ) ) : ?>
					<p class="rb-note__ar" lang="ar" dir="rtl" data-rb-note-ar<?php echo empty( $rb_lines[ $rb_sel ]['ar'] ) ? ' hidden' : ''; ?>><?php echo esc_html( (string) ( $rb_lines[ $rb_sel ]['ar'] ?? '' ) ); ?></p>
				<?php endif; ?>
			</div>
		<?php endif; ?>
	</div>
</section>
