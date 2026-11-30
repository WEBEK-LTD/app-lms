<?php
/**
 * Placeholder for screens that arrive in a later phase.
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Admin\Yalla_Admin;

defined( 'ABSPATH' ) || exit;
?>
<div class="yl-tile yl-card" style="max-width:620px;margin:60px auto;text-align:center;padding:44px">
<span style="display:inline-grid;place-items:center;width:52px;height:52px;border-radius:14px;background:var(--brand-soft);color:var(--brand)"><?php UI::e_icon( 'clock', 24 ); ?></span>
<h1 class="yl-h1" style="font-size:30px;margin-top:18px"><?php esc_html_e( 'Coming in the next update', 'yalla-lms' ); ?></h1>
<p class="yl-mut" style="margin:10px auto 22px;max-width:44ch"><?php esc_html_e( 'This screen is part of the next Yalla LMS release. Your settings, login and content protection already work.', 'yalla-lms' ); ?></p>
<a class="yl-btn pri" href="<?php echo esc_url( Yalla_Admin::url() ); ?>"><?php esc_html_e( 'Back to the dashboard', 'yalla-lms' ); ?></a>
</div>
