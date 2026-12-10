<?php
/**
 * The sign-in modal shell. auth.js fills it with the panel (fetched fresh
 * from yalla-flora/v1/auth/panel) the first time it opens, and opens it with
 * the layout's modal API: YF.open( 'yf-login' ).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;
?>
<div class="yf-modal yf-auth-modal" id="yf-login" role="dialog" aria-modal="true" aria-label="<?php esc_attr_e( 'Sign in', 'yalla-flora' ); ?>" hidden>
	<div class="yf-modal__panel yf-auth-modal__panel">
		<button type="button" class="yf-icon-btn yf-modal__close yf-auth-modal__close" data-yf-close aria-label="<?php esc_attr_e( 'Close', 'yalla-flora' ); ?>"><?php yf_e_icon( 'close', 22 ); ?></button>
		<div class="yf-auth-modal__slot" data-yf-auth-slot>
			<div class="yf-auth-modal__wait" aria-busy="true">
				<span class="yf-skel yf-auth-modal__skel"></span>
				<span class="yf-skel yf-auth-modal__skel yf-auth-modal__skel--short"></span>
				<span class="yf-skel yf-auth-modal__skel yf-auth-modal__skel--btn"></span>
			</div>
		</div>
	</div>
</div>
