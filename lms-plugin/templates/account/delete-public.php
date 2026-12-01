<?php
/**
 * Public "Delete your account" page ([yalla_delete_account]): works without
 * signing in. The student proves the account is theirs with a code.
 *
 * @var int    $days     Waiting period.
 * @var bool   $signedin Whether someone is signed in.
 * @var string $country  Default country setting, e.g. "+20 Egypt".
 * @var bool   $phone    Codes on WhatsApp are available.
 * @var bool   $email    Codes by email are available.
 *
 * @package YallaLMS
 */

use YallaLMS\Auth\Phone;
use YallaLMS\Courses\Dashboard;

defined( 'ABSPATH' ) || exit;

$yl_def = Phone::default_iso( $country );
?>
<div class="yl-del" data-yl-delete>
<style>
.yl-del{max-width:520px;display:grid;gap:14px}
.yl-del form{display:grid;gap:12px}
.yl-del label{display:grid;gap:6px;font-weight:600}
.yl-del input,.yl-del select{width:100%;min-height:44px;padding:0 12px;border:1px solid currentColor;border-radius:10px;background:transparent;color:inherit;font:inherit;border-color:rgba(127,127,127,.4)}
.yl-del .row{display:flex;gap:8px;direction:ltr}.yl-del .row select{width:112px;flex:0 0 112px}.yl-del .row input{flex:1;min-width:0}
.yl-del button{min-height:44px;padding:0 18px;border-radius:10px;border:0;font:inherit;font-weight:700;cursor:pointer;background:#b91c1c;color:#fff;justify-self:start}
.yl-del button.alt{background:transparent;color:inherit;border:1px solid rgba(127,127,127,.4)}
.yl-del .msg{padding:10px 12px;border-radius:10px;background:rgba(127,127,127,.12)}
.yl-del .seg{display:flex;gap:8px}.yl-del .seg label{display:flex;gap:6px;align-items:center;font-weight:500}.yl-del .seg input{width:auto;min-height:0}
.yl-del [hidden]{display:none!important}
</style>
	<p>
	<?php
	echo esc_html(
		$days
			/* translators: %d: days */
			? sprintf( _n( 'Ask for your account to be deleted. We send a code to your phone or email to check it’s you. The account is deleted after %d day; sign in before then to cancel.', 'Ask for your account to be deleted. We send a code to your phone or email to check it’s you. The account is deleted after %d days; sign in before then to cancel.', $days, 'yalla-lms' ), $days )
			: __( 'Ask for your account to be deleted. We send a code to your phone or email to check it’s you, then delete the account and your data.', 'yalla-lms' )
	);
	?>
	</p>
	<?php if ( $signedin ) : ?>
	<p><a href="<?php echo esc_url( Dashboard::url( 'settings' ) . '#delete' ); ?>"><?php esc_html_e( 'You’re signed in: delete your account from your account settings.', 'yalla-lms' ); ?></a></p>
	<?php endif; ?>
	<div class="msg" role="alert" hidden></div>
	<form data-del-start novalidate>
		<?php if ( $phone && $email ) : ?>
		<div class="seg" role="radiogroup" aria-label="<?php esc_attr_e( 'Send the code to', 'yalla-lms' ); ?>">
			<label><input type="radio" name="channel" value="phone" checked> <?php esc_html_e( 'Phone (WhatsApp)', 'yalla-lms' ); ?></label>
			<label><input type="radio" name="channel" value="email"> <?php esc_html_e( 'Email', 'yalla-lms' ); ?></label>
		</div>
		<?php else : ?>
		<input type="hidden" name="channel" value="<?php echo $phone ? 'phone' : 'email'; ?>">
		<?php endif; ?>
		<?php if ( $phone ) : ?>
		<label data-for="phone"><?php esc_html_e( 'Mobile number', 'yalla-lms' ); ?>
			<span class="row"><select name="cc" aria-label="<?php esc_attr_e( 'Country code', 'yalla-lms' ); ?>">
			<?php
			foreach ( Phone::country_options() as $yl_iso => $yl_c ) {
				echo '<option value="' . esc_attr( $yl_c[0] ) . '"' . selected( $yl_iso, $yl_def, false ) . '>' . esc_html( $yl_c[0] . ' ' . $yl_c[1] ) . '</option>';
			}
			?>
			</select><input name="phone" type="tel" inputmode="tel" autocomplete="tel-national" dir="ltr"></span>
		</label>
		<?php endif; ?>
		<?php if ( $email ) : ?>
		<label data-for="email"<?php echo $phone ? ' hidden' : ''; ?>><?php esc_html_e( 'Email address', 'yalla-lms' ); ?><input name="email" type="email" autocomplete="email" dir="ltr"></label>
		<?php endif; ?>
		<button type="submit" class="alt"><?php esc_html_e( 'Send code', 'yalla-lms' ); ?></button>
	</form>
	<form data-del-code hidden novalidate>
		<label><?php esc_html_e( 'Code', 'yalla-lms' ); ?><input name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="8" dir="ltr"></label>
		<button type="submit"><?php esc_html_e( 'Delete my account', 'yalla-lms' ); ?></button>
	</form>
</div>
