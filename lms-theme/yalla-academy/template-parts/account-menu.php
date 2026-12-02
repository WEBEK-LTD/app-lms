<?php
/**
 * Header account menu (signed in): avatar button + dropdown. Links come from Yalla LMS (yalla_ac_account_menu_items()).
 * Uses the same menu-button script as the language switcher ([data-yac-lsw]).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_ac_user  = wp_get_current_user();
$yalla_ac_items = yalla_ac_account_menu_items();
$yalla_ac_first = trim( (string) $yalla_ac_user->first_name );
$yalla_ac_first = '' !== $yalla_ac_first ? $yalla_ac_first : $yalla_ac_user->display_name;
$yalla_ac_full  = trim( $yalla_ac_user->first_name . ' ' . $yalla_ac_user->last_name );
$yalla_ac_full  = '' !== $yalla_ac_full ? $yalla_ac_full : $yalla_ac_user->display_name;
?>
<div class="yac-lsw yac-accm" data-yac-lsw>
	<button type="button" class="yac-lsw__btn yac-accm__btn" aria-haspopup="true" aria-expanded="false" aria-controls="yac-accm-menu" aria-label="<?php echo esc_attr( sprintf( /* translators: %s: name */ __( 'Account menu for %s', 'yalla' ), $yalla_ac_full ) ); ?>">
		<?php echo yalla_ac_account_avatar( $yalla_ac_user, 'yac-accm__ava' ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
		<span class="yac-accm__name" aria-hidden="true"><?php echo esc_html( $yalla_ac_first ); ?></span>
		<svg class="yac-lsw__chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6"/></svg>
	</button>
	<div class="yac-lsw__panel yac-accm__panel" id="yac-accm-menu" hidden>
		<div class="yac-accm__who">
			<?php echo yalla_ac_account_avatar( $yalla_ac_user, 'yac-accm__ava' ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
			<div><b><?php echo esc_html( $yalla_ac_full ); ?></b><span dir="ltr"><?php echo esc_html( $yalla_ac_user->user_email ); ?></span></div>
		</div>
		<ul class="yac-accm__list" role="menu" aria-label="<?php esc_attr_e( 'Account', 'yalla' ); ?>">
			<?php foreach ( $yalla_ac_items as $yalla_ac_it ) : ?>
				<?php if ( ! empty( $yalla_ac_it['out'] ) ) : ?>
					<li role="none"><hr class="yac-accm__sep"></li>
				<?php endif; ?>
				<li role="none"><a class="yac-accm__item<?php echo ! empty( $yalla_ac_it['out'] ) ? ' yac-accm__item--out' : ''; ?>" role="menuitem" href="<?php echo esc_url( $yalla_ac_it['url'] ); ?>"><span class="ic"><?php echo yalla_ac_icon( $yalla_ac_it['icon'], 17 ); // phpcs:ignore WordPress.Security.EscapeOutput ?></span><?php echo esc_html( $yalla_ac_it['label'] ); ?></a></li>
			<?php endforeach; ?>
		</ul>
	</div>
</div>
