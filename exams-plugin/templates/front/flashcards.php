<?php
/**
 * Flashcards. Without the script every card shows both sides in a list; the
 * script turns the list into a deck.
 *
 * @var array  $a        Attributes.
 * @var string $title    Deck title.
 * @var array  $cards    id, front (HTML, already filtered), img, alt, back, explain, type, known (null|bool).
 * @var array  $o        Options (intro, shuffle, full…).
 * @var bool   $advanced Track known cards.
 * @var string $style    CSS variables (built from sanitised numbers and colours).
 * @var string $key      Deck key (browser storage for guests).
 * @package YallaExams
 */

use YallaExams\Core\UI;
use YallaExams\Frontend\View;

defined( 'ABSPATH' ) || exit;

$yx_n = count( $cards );
?>
<div class="yxf-fc<?php echo $advanced ? ' is-adv' : ''; ?>" data-yx-fc data-key="<?php echo esc_attr( $key ); ?>"<?php echo $o['shuffle'] ? ' data-shuffle' : ''; ?><?php echo is_user_logged_in() ? ' data-signed' : ''; ?><?php echo '' !== $style ? ' style="' . esc_attr( $style ) . '"' : ''; ?>>
	<?php echo View::head( $title, sprintf( /* translators: %d: number of cards */ _n( '%d card', '%d cards', $yx_n, 'yalla-exams' ), $yx_n ), 'layers' ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside. ?>

	<?php if ( '' !== trim( wp_strip_all_tags( (string) $o['intro'] ) ) ) : ?>
	<section class="yxf-fc-intro" data-yx-fc-intro>
		<div class="yxf-prose"><?php echo wp_kses_post( wpautop( (string) $o['intro'] ) ); ?></div>
		<button type="button" class="yxf-btn yxf-btn-pri" data-yx-fc-start hidden><?php esc_html_e( 'Start', 'yalla-exams' ); ?></button>
	</section>
	<?php endif; ?>

	<div class="yxf-fc-play" data-yx-fc-play>
		<div class="yxf-fc-bar" hidden data-yx-fc-bar>
			<p class="yxf-fc-pos" aria-live="polite" data-yx-fc-pos></p>
			<?php if ( $advanced ) : ?>
			<p class="yxf-fc-tally"><span class="yxf-dot is-ok" aria-hidden="true"></span><span data-yx-fc-known>0</span> <?php esc_html_e( 'known', 'yalla-exams' ); ?><span class="yxf-dot is-warn" aria-hidden="true"></span><span data-yx-fc-learn>0</span> <?php esc_html_e( 'learning', 'yalla-exams' ); ?></p>
			<?php endif; ?>
			<div class="yxf-fc-tools">
				<button type="button" class="yxf-ibtn" data-yx-fc-shuffle aria-label="<?php esc_attr_e( 'Shuffle the cards', 'yalla-exams' ); ?>" title="<?php esc_attr_e( 'Shuffle', 'yalla-exams' ); ?>"><?php UI::e_icon( 'shuffle', 18 ); ?></button>
				<?php if ( $o['full'] ) : ?>
				<button type="button" class="yxf-ibtn" data-yx-fc-full aria-label="<?php esc_attr_e( 'Full screen', 'yalla-exams' ); ?>" title="<?php esc_attr_e( 'Full screen', 'yalla-exams' ); ?>"><?php UI::e_icon( 'maximize', 18 ); ?></button>
				<?php endif; ?>
			</div>
		</div>
		<div class="yxf-fc-meter" hidden data-yx-fc-meter><span></span></div>

		<ol class="yxf-fc-deck" data-yx-fc-deck>
			<?php foreach ( $cards as $i => $c ) : ?>
			<li class="yxf-fc-card" data-id="<?php echo (int) $c['id']; ?>"<?php echo null === $c['known'] ? '' : ' data-known="' . ( $c['known'] ? '1' : '0' ) . '"'; ?>>
				<div class="yxf-fc-inner">
					<div class="yxf-fc-face yxf-fc-front">
						<span class="yxf-fc-k"><?php echo esc_html( $c['type'] ); ?></span>
						<?php if ( $c['img'] ) : ?>
						<img class="yxf-fc-img" src="<?php echo esc_url( $c['img'] ); ?>" alt="<?php echo esc_attr( $c['alt'] ); ?>" loading="lazy" decoding="async">
						<?php endif; ?>
						<div class="yxf-fc-q"><?php echo $c['front']; // phpcs:ignore WordPress.Security.EscapeOutput -- filtered by wp_kses_post in Flashcards::front(). ?></div>
						<span class="yxf-fc-hint" aria-hidden="true"><?php UI::e_icon( 'rotate-ccw', 15 ); ?><?php esc_html_e( 'Tap to flip', 'yalla-exams' ); ?></span>
					</div>
					<div class="yxf-fc-face yxf-fc-back">
						<span class="yxf-fc-k"><?php esc_html_e( 'Answer', 'yalla-exams' ); ?></span>
						<p class="yxf-fc-a"><?php echo esc_html( $c['back'] ); ?></p>
						<?php if ( '' !== trim( $c['explain'] ) ) : ?>
						<p class="yxf-fc-x"><?php echo esc_html( $c['explain'] ); ?></p>
						<?php endif; ?>
					</div>
				</div>
			</li>
			<?php endforeach; ?>
		</ol>

		<div class="yxf-fc-nav" hidden data-yx-fc-nav>
			<button type="button" class="yxf-ibtn yxf-ibtn-lg" data-yx-fc-prev aria-label="<?php esc_attr_e( 'Previous card', 'yalla-exams' ); ?>"><?php UI::e_icon( is_rtl() ? 'arrow-right' : 'arrow-left', 20 ); ?></button>
			<button type="button" class="yxf-btn" data-yx-fc-flip aria-pressed="false"><?php UI::e_icon( 'rotate-ccw', 17 ); ?><span><?php esc_html_e( 'Flip', 'yalla-exams' ); ?></span></button>
			<?php if ( $advanced ) : ?>
			<button type="button" class="yxf-btn yxf-btn-warn" data-yx-fc-mark="0"><?php esc_html_e( 'Still learning', 'yalla-exams' ); ?></button>
			<button type="button" class="yxf-btn yxf-btn-ok" data-yx-fc-mark="1"><?php UI::e_icon( 'check', 17 ); ?><span><?php esc_html_e( 'I know it', 'yalla-exams' ); ?></span></button>
			<?php endif; ?>
			<button type="button" class="yxf-ibtn yxf-ibtn-lg" data-yx-fc-next aria-label="<?php esc_attr_e( 'Next card', 'yalla-exams' ); ?>"><?php UI::e_icon( is_rtl() ? 'arrow-left' : 'arrow-right', 20 ); ?></button>
		</div>
		<p class="yxf-fc-keys" hidden data-yx-fc-keys><?php esc_html_e( 'Keys: Space flips, arrows move.', 'yalla-exams' ); ?></p>
	</div>

	<section class="yxf-fc-done" hidden data-yx-fc-done tabindex="-1">
		<span class="yxf-fc-done-ic" aria-hidden="true"><?php UI::e_icon( 'circle-check', 28 ); ?></span>
		<h3 class="yxf-h3"><?php esc_html_e( 'Deck finished', 'yalla-exams' ); ?></h3>
		<p data-yx-fc-sum></p>
		<div class="yxf-row">
			<?php if ( $advanced ) : ?>
			<button type="button" class="yxf-btn yxf-btn-pri" data-yx-fc-again="learn"><?php esc_html_e( 'Practise the ones to learn', 'yalla-exams' ); ?></button>
			<?php endif; ?>
			<button type="button" class="yxf-btn" data-yx-fc-again="all"><?php esc_html_e( 'Start over', 'yalla-exams' ); ?></button>
			<?php if ( $advanced ) : ?>
			<button type="button" class="yxf-btn yxf-btn-ghost" data-yx-fc-reset><?php esc_html_e( 'Clear my progress', 'yalla-exams' ); ?></button>
			<?php endif; ?>
		</div>
	</section>
</div>
