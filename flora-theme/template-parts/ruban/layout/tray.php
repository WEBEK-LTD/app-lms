<?php
/**
 * Ruban: the options tray of the sentence (docs/RUBAN.md §6.3). One tray,
 * filled by the script for the answer that opens it: under the answer on
 * desktop, a bottom sheet on phones.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;
?>
<div class="rb-tray" id="rb-tray" role="dialog" aria-modal="false" aria-labelledby="rb-tray-t" data-rb-tray hidden>
	<span class="rb-tray__caret" aria-hidden="true" data-rb-caret></span>
	<span class="rb-tray__grab" aria-hidden="true"></span>
	<div class="rb-tray__hd">
		<p class="rb-tray__t" id="rb-tray-t" data-rb-tray-t></p>
		<button type="button" class="rb-tray__x" data-rb-tray-x aria-label="<?php esc_attr_e( 'Close', 'yalla-flora' ); ?>"><?php yf_e_icon( 'close', 18 ); ?></button>
	</div>
	<p class="rb-tray__z" data-rb-tray-z hidden></p>
	<div class="rb-tray__b" data-rb-tray-b></div>
	<div class="rb-tray__ft">
		<button type="button" class="rb-btn rb-btn--ink rb-btn--wide" data-rb-tray-done><?php yf_e_icon( 'redeem', 20 ); ?><span data-rb-done-t></span></button>
	</div>
</div>
<div class="rb-scrim" data-rb-scrim hidden></div>
<template id="rb-tpl">
	<article class="rb-card" data-rb-card="">
		<div class="rb-card__leaf">
			<a class="rb-card__img" href="#" tabindex="-1" aria-hidden="true"></a>
			<span class="rb-card__when"><?php yf_e_icon( 'bolt', 16 ); ?><bdi></bdi></span>
			<button type="button" class="rb-card__plus" data-rb-add=""><?php yf_e_icon( 'add', 22 ); ?></button>
			<button type="button" class="rb-card__qa" data-rb-add="" data-rb-card-msg tabindex="-1"><?php yf_e_icon( 'redeem', 18 ); ?><span><?php esc_html_e( 'Add with a card', 'yalla-flora' ); ?></span></button>
		</div>
		<h3 class="rb-card__n"><a href="#"></a></h3>
		<p class="rb-card__pr"><b></b> <s></s></p>
	</article>
	<span data-rb-i="check_circle"><?php yf_e_icon( 'check_circle', 22 ); ?></span>
	<span data-rb-i="wb_sunny"><?php yf_e_icon( 'wb_sunny', 22 ); ?></span>
	<span data-rb-i="sun"><?php yf_e_icon( 'sun', 22 ); ?></span>
	<span data-rb-i="nights_stay"><?php yf_e_icon( 'nights_stay', 22 ); ?></span>
	<span data-rb-i="event"><?php yf_e_icon( 'event', 22 ); ?></span>
	<span data-rb-i="favorite"><?php yf_e_icon( 'favorite', 22 ); ?></span>
	<span data-rb-i="calendar_month"><?php yf_e_icon( 'calendar_month', 22 ); ?></span>
	<span data-rb-i="location_on"><?php yf_e_icon( 'location_on', 22 ); ?></span>
	<span data-rb-i="redeem"><?php yf_e_icon( 'redeem', 22 ); ?></span>
	<span data-rb-i="chevron_left"><?php yf_e_icon( yf_rtl() ? 'chevron_right' : 'chevron_left', 20 ); ?></span>
	<span data-rb-i="chevron_right"><?php yf_e_icon( yf_rtl() ? 'chevron_left' : 'chevron_right', 20 ); ?></span>
	<span data-rb-i="search"><?php yf_e_icon( 'search', 20 ); ?></span>
	<span data-rb-i="arrow"><?php yf_e_icon( yf_rtl() ? 'arrow_back' : 'arrow_forward', 20 ); ?></span>
</template>
