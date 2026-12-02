<?php
/**
 * Yalla Admin › Email Campaigns: the list, the template gallery, the editor
 * (the plugin's own block editor or HTML code, with a live preview) and a
 * campaign's report. Actions are handled in includes/marketing/class-campaigns.php.
 *
 * @var \YallaLMS\Core\Settings $settings
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Marketing\Campaigns;
use YallaLMS\Marketing\Audience;
use YallaLMS\Marketing\Queue;
use YallaLMS\Marketing\Templates;

defined( 'ABSPATH' ) || exit;

// phpcs:disable WordPress.Security.NonceVerification.Recommended -- screen navigation only.
$ylc_do = isset( $_GET['do'] ) ? sanitize_key( wp_unslash( $_GET['do'] ) ) : 'list';
$ylc_id = isset( $_GET['id'] ) ? absint( $_GET['id'] ) : 0;
// phpcs:enable
$ylc_c = $ylc_id ? Campaigns::get( $ylc_id ) : null;
if ( in_array( $ylc_do, array( 'edit', 'report' ), true ) && ! $ylc_c ) {
	$ylc_do = 'list';
}
if ( 'edit' === $ylc_do && in_array( $ylc_c['status'], array( 'sending', 'paused', 'sent', 'cancelled' ), true ) ) {
	$ylc_do = 'report';
}
Queue::ensure();

$ylc_status = array(
	'draft'     => array( '', __( 'Draft', 'yalla-lms' ) ),
	'scheduled' => array( 'w', __( 'Scheduled', 'yalla-lms' ) ),
	'sending'   => array( 'w', __( 'Sending', 'yalla-lms' ) ),
	'paused'    => array( 'w', __( 'Paused', 'yalla-lms' ) ),
	'sent'      => array( 'ok', __( 'Sent', 'yalla-lms' ) ),
	'cancelled' => array( 'b', __( 'Stopped', 'yalla-lms' ) ),
);
$ylc_when   = function ( $ts ) {
	return $ts ? wp_date( get_option( 'date_format' ) . ' ' . get_option( 'time_format' ), (int) $ts ) : '—';
};
$ylc_action = function ( $action, $label, $id, $css = 'yl-btn', $icon = '', $confirm = '', array $more = array() ) {
	echo '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '" class="ylc-act"><input type="hidden" name="action" value="' . esc_attr( 'yalla_lms_campaign_' . $action ) . '"><input type="hidden" name="id" value="' . (int) $id . '">';
	wp_nonce_field( 'yalla_lms_campaign_' . $action );
	foreach ( $more as $k => $v ) {
		echo '<input type="hidden" name="' . esc_attr( $k ) . '" value="' . esc_attr( (string) $v ) . '">';
	}
	echo '<button class="' . esc_attr( $css ) . '" type="submit"' . ( '' !== $confirm ? ' data-yl-confirm="' . esc_attr( $confirm ) . '"' : '' ) . '>' . ( '' !== $icon ? UI::icon( $icon, 15 ) : '' ) . esc_html( $label ) . '</button></form>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static icon.
};
$ylc_pv_url = function ( array $args ) {
	return add_query_arg( array_merge( array( 'action' => 'yalla_lms_campaign_preview' ), $args, array( '_wpnonce' => wp_create_nonce( 'yalla_lms_campaign_preview' ) ) ), admin_url( 'admin-ajax.php' ) );
};
?>
<div class="yl-hd">
	<div><div class="yl-mut" style="font-size:14px"><?php esc_html_e( 'Email Campaigns', 'yalla-lms' ); ?></div>
	<h1 class="yl-h1">
	<?php
	if ( 'new' === $ylc_do ) {
		esc_html_e( 'Start from a template', 'yalla-lms' );
	} elseif ( $ylc_c ) {
		echo esc_html( $ylc_c['name'] );
	} else {
		esc_html_e( 'Promotional emails', 'yalla-lms' );
	}
	?>
	</h1></div>
	<div class="ylc-hd-act">
	<?php if ( 'list' !== $ylc_do ) : ?>
		<a class="yl-btn ghost" href="<?php echo esc_url( Campaigns::url() ); ?>"><?php UI::e_icon( 'arrow-left', 15, 'ylc-flip' ); ?><?php esc_html_e( 'All campaigns', 'yalla-lms' ); ?></a>
	<?php endif; ?>
	<?php if ( 'new' !== $ylc_do ) : ?>
		<a class="yl-btn pri" href="<?php echo esc_url( Campaigns::url( array( 'do' => 'new' ) ) ); ?>"><?php UI::e_icon( 'plus', 16 ); ?><?php esc_html_e( 'New campaign', 'yalla-lms' ); ?></a>
	<?php endif; ?>
	</div>
</div>

<?php
/* ======================================================================== NEW */
if ( 'new' === $ylc_do ) :
	?>
<p class="yl-mut ylc-lead"><?php esc_html_e( 'Pick a design. It takes your logo and brand colour, and every word, picture and button can be changed after.', 'yalla-lms' ); ?></p>
<div class="ylc-gallery">
	<?php foreach ( Templates::catalog() as $ylc_k => $ylc_t ) : ?>
	<article class="yl-tile ylc-tpl">
		<div class="ylc-thumb"><iframe title="<?php echo esc_attr( $ylc_t['name'] ); ?>" src="<?php echo esc_url( $ylc_pv_url( array( 'template' => $ylc_k ) ) ); ?>" loading="lazy" tabindex="-1" sandbox=""></iframe></div>
		<div class="ylc-tpl-t">
			<b><?php echo esc_html( $ylc_t['name'] ); ?></b>
			<span class="yl-mut"><?php echo esc_html( $ylc_t['desc'] ); ?></span>
		</div>
		<div class="ylc-tpl-a">
			<?php $ylc_action( 'new', __( 'Use this design', 'yalla-lms' ), 0, 'yl-btn pri', '', '', array( 'starter' => $ylc_k ) ); ?>
			<?php $ylc_action( 'new', __( 'As HTML code', 'yalla-lms' ), 0, 'yl-btn ghost', 'text-cursor-input', '', array( 'starter' => 'html:' . $ylc_k ) ); ?>
		</div>
	</article>
	<?php endforeach; ?>
	<article class="yl-tile ylc-tpl ylc-blank">
		<div class="ylc-thumb ylc-thumb-empty"><?php UI::e_icon( 'plus', 34 ); ?></div>
		<div class="ylc-tpl-t">
			<b><?php esc_html_e( 'Blank', 'yalla-lms' ); ?></b>
			<span class="yl-mut"><?php esc_html_e( 'Start with your logo and build it block by block, or paste your own HTML.', 'yalla-lms' ); ?></span>
		</div>
		<div class="ylc-tpl-a">
			<?php $ylc_action( 'new', __( 'Blank email', 'yalla-lms' ), 0, 'yl-btn pri', '', '', array( 'starter' => 'blank' ) ); ?>
			<?php $ylc_action( 'new', __( 'Paste HTML', 'yalla-lms' ), 0, 'yl-btn ghost', 'text-cursor-input', '', array( 'starter' => 'html' ) ); ?>
		</div>
	</article>
</div>
	<?php
	/* ======================================================================= LIST */
elseif ( 'list' === $ylc_do ) :
	$ylc_all   = get_posts(
		array(
			'post_type'      => Campaigns::TYPE,
			'post_status'    => 'any',
			'posts_per_page' => 100,
			'orderby'        => 'modified',
			'order'          => 'DESC',
			'fields'         => 'ids',
		)
	);
	$ylc_stats = Queue::stats( $ylc_all );
	if ( ! $ylc_all ) :
		?>
<section class="yl-tile yl-empty ylc-empty">
	<div class="yl-empty-ic"><?php UI::e_icon( 'mail', 30 ); ?></div>
	<h2 class="yl-h2"><?php esc_html_e( 'No campaigns yet', 'yalla-lms' ); ?></h2>
	<p class="yl-mut"><?php esc_html_e( 'Write news, offers and invitations to your students. Only people who agreed to receive them get them, and every email has an unsubscribe link.', 'yalla-lms' ); ?></p>
	<a class="yl-btn pri" href="<?php echo esc_url( Campaigns::url( array( 'do' => 'new' ) ) ); ?>"><?php UI::e_icon( 'plus', 16 ); ?><?php esc_html_e( 'Start from a template', 'yalla-lms' ); ?></a>
</section>
	<?php else : ?>
<section class="yl-tile ylc-list">
	<div class="yl-tbl-wrap"><table class="yl-tbl ylc-tbl">
		<thead><tr><th><?php esc_html_e( 'Campaign', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Status', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Sent', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Opened', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Clicked', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Unsubscribed', 'yalla-lms' ); ?></th><th></th></tr></thead>
		<tbody>
		<?php
		foreach ( $ylc_all as $ylc_pid ) :
			$ylc_r    = Campaigns::get( $ylc_pid );
			$ylc_s    = $ylc_stats[ $ylc_pid ] ?? Queue::empty_stats();
			$ylc_st   = $ylc_status[ $ylc_r['status'] ];
			$ylc_open = in_array( $ylc_r['status'], array( 'draft', 'scheduled' ), true ) ? 'edit' : 'report';
			?>
			<tr>
				<td class="ylc-name"><a href="
				<?php
				echo esc_url(
					Campaigns::url(
						array(
							'do' => $ylc_open,
							'id' => $ylc_pid,
						)
					)
				);
				?>
												"><b><?php echo esc_html( $ylc_r['name'] ); ?></b></a><span class="yl-mut"><?php echo esc_html( '' !== $ylc_r['subject'] ? $ylc_r['subject'] : '—' ); ?></span><span class="yl-faint"><?php echo esc_html( Audience::describe( $ylc_r['audience'] ) ); ?></span></td>
				<td><span class="yl-tag <?php echo esc_attr( $ylc_st[0] ); ?>"><?php echo esc_html( $ylc_st[1] ); ?></span>
				<?php if ( 'scheduled' === $ylc_r['status'] ) : ?>
					<div class="yl-faint ylc-small"><?php echo esc_html( $ylc_when( $ylc_r['scheduled'] ) ); ?></div>
				<?php elseif ( $ylc_r['started'] ) : ?>
					<div class="yl-faint ylc-small"><?php echo esc_html( $ylc_when( $ylc_r['started'] ) ); ?></div>
				<?php endif; ?>
				</td>
				<td class="ylc-num"><?php echo esc_html( number_format_i18n( $ylc_s['sent'] ) ); ?><?php echo $ylc_s['total'] ? '<span class="yl-faint"> / ' . esc_html( number_format_i18n( $ylc_s['total'] ) ) . '</span>' : ''; ?><?php echo $ylc_s['failed'] ? '<div class="ylc-bad ylc-small">' . esc_html( sprintf( /* translators: %s: number */ __( '%s failed', 'yalla-lms' ), number_format_i18n( $ylc_s['failed'] ) ) ) . '</div>' : ''; ?></td>
				<td class="ylc-num"><?php echo esc_html( $ylc_s['sent'] ? Queue::rate( $ylc_s['opened'], $ylc_s['sent'] ) . '%' : '—' ); ?></td>
				<td class="ylc-num"><?php echo esc_html( $ylc_s['sent'] ? Queue::rate( $ylc_s['clicked'], $ylc_s['sent'] ) . '%' : '—' ); ?></td>
				<td class="ylc-num"><?php echo esc_html( number_format_i18n( $ylc_s['unsub'] ) ); ?></td>
				<td class="ylc-end"><div class="ylc-row">
					<?php if ( 'sending' === $ylc_r['status'] ) : ?>
						<?php $ylc_action( 'pause', __( 'Pause', 'yalla-lms' ), $ylc_pid, 'yl-btn ghost', 'pause' ); ?>
					<?php elseif ( 'paused' === $ylc_r['status'] ) : ?>
						<?php $ylc_action( 'resume', __( 'Resume', 'yalla-lms' ), $ylc_pid, 'yl-btn ghost', 'play' ); ?>
					<?php endif; ?>
					<a class="yl-btn ghost" href="
					<?php
					echo esc_url(
						Campaigns::url(
							array(
								'do' => $ylc_open,
								'id' => $ylc_pid,
							)
						)
					);
					?>
													"><?php echo 'edit' === $ylc_open ? esc_html__( 'Edit', 'yalla-lms' ) : esc_html__( 'Report', 'yalla-lms' ); ?></a>
					<?php $ylc_action( 'duplicate', __( 'Duplicate', 'yalla-lms' ), $ylc_pid, 'yl-btn ghost', 'copy' ); ?>
					<?php if ( 'sending' !== $ylc_r['status'] ) : ?>
						<?php $ylc_action( 'delete', __( 'Delete', 'yalla-lms' ), $ylc_pid, 'yl-btn ghost ylc-icon-only', 'trash-2', __( 'Delete this campaign and its numbers?', 'yalla-lms' ) ); ?>
					<?php endif; ?>
				</div></td>
			</tr>
		<?php endforeach; ?>
		</tbody>
	</table></div>
</section>
	<?php endif; ?>
<form class="yl-tile yl-form ylc-speed" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
	<input type="hidden" name="action" value="yalla_lms_campaign_settings">
	<?php wp_nonce_field( 'yalla_lms_campaign_settings' ); ?>
	<div class="yl-f"><div class="lb"><b><?php esc_html_e( 'Sending speed', 'yalla-lms' ); ?></b><span><?php esc_html_e( 'Emails sent each minute. Lower it if your email provider limits how many you can send.', 'yalla-lms' ); ?></span></div>
	<div class="ylc-row"><input class="yl-field ylc-narrow" type="number" name="batch" min="5" max="500" step="5" value="<?php echo esc_attr( (string) Campaigns::batch_size() ); ?>" aria-label="<?php esc_attr_e( 'Sending speed', 'yalla-lms' ); ?>"><button class="yl-btn" type="submit"><?php esc_html_e( 'Save', 'yalla-lms' ); ?></button></div></div>
</form>
	<?php
	/* ===================================================================== REPORT */
elseif ( 'report' === $ylc_do ) :
	$ylc_s  = Queue::stats( array( $ylc_c['id'] ) )[ $ylc_c['id'] ];
	$ylc_st = $ylc_status[ $ylc_c['status'] ];
	$ylc_dn = $ylc_s['total'] ? (int) round( 100 * ( $ylc_s['total'] - $ylc_s['queued'] ) / $ylc_s['total'] ) : 0;
	?>
<div class="ylc-report-hd yl-tile">
	<div><span class="yl-tag <?php echo esc_attr( $ylc_st[0] ); ?>"><?php echo esc_html( $ylc_st[1] ); ?></span> <span class="yl-mut"><?php echo esc_html( $ylc_c['subject'] ); ?></span>
		<div class="yl-faint ylc-small"><?php echo esc_html( Audience::describe( $ylc_c['audience'] ) ); ?> · <?php echo esc_html( $ylc_when( $ylc_c['started'] ) ); ?></div>
	</div>
	<div class="ylc-row">
	<?php if ( 'sending' === $ylc_c['status'] ) : ?>
		<?php $ylc_action( 'pause', __( 'Pause', 'yalla-lms' ), $ylc_c['id'], 'yl-btn', 'pause' ); ?>
	<?php elseif ( 'paused' === $ylc_c['status'] ) : ?>
		<?php $ylc_action( 'resume', __( 'Resume', 'yalla-lms' ), $ylc_c['id'], 'yl-btn pri', 'play' ); ?>
	<?php endif; ?>
	<?php if ( in_array( $ylc_c['status'], array( 'sending', 'paused' ), true ) ) : ?>
		<?php $ylc_action( 'cancel', __( 'Stop sending', 'yalla-lms' ), $ylc_c['id'], 'yl-btn ghost', 'x', __( 'Stop this campaign? The emails not sent yet will not be sent.', 'yalla-lms' ) ); ?>
		<a class="yl-btn ghost" href="
		<?php
		echo esc_url(
			Campaigns::url(
				array(
					'do' => 'report',
					'id' => $ylc_c['id'],
				)
			)
		);
		?>
										"><?php UI::e_icon( 'refresh-cw', 15 ); ?><?php esc_html_e( 'Refresh', 'yalla-lms' ); ?></a>
	<?php endif; ?>
	<?php $ylc_action( 'duplicate', __( 'Duplicate', 'yalla-lms' ), $ylc_c['id'], 'yl-btn ghost', 'copy' ); ?>
	</div>
</div>
	<?php if ( in_array( $ylc_c['status'], array( 'sending', 'paused' ), true ) ) : ?>
<div class="yl-tile ylc-progress"><div class="ylc-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="<?php echo (int) $ylc_dn; ?>"><span style="width:<?php echo (int) $ylc_dn; ?>%"></span></div>
	<span class="yl-mut ylc-small">
		<?php
		/* translators: 1: emails done, 2: all emails */
		echo esc_html( sprintf( __( '%1$s of %2$s done. The rest go out at your sending speed, a batch every minute.', 'yalla-lms' ), number_format_i18n( $ylc_s['total'] - $ylc_s['queued'] ), number_format_i18n( $ylc_s['total'] ) ) );
		?>
	</span></div>
	<?php endif; ?>
<div class="yl-kpi">
	<div class="yl-tile"><div class="k"><?php esc_html_e( 'Recipients', 'yalla-lms' ); ?></div><b><?php echo esc_html( number_format_i18n( $ylc_s['total'] ) ); ?></b></div>
	<div class="yl-tile"><div class="k"><?php esc_html_e( 'Sent', 'yalla-lms' ); ?></div><b><?php echo esc_html( number_format_i18n( $ylc_s['sent'] ) ); ?></b><small><?php echo esc_html( sprintf( /* translators: %s: number */ __( '%s failed', 'yalla-lms' ), number_format_i18n( $ylc_s['failed'] ) ) ); ?> · <?php echo esc_html( sprintf( /* translators: %s: number */ __( '%s skipped', 'yalla-lms' ), number_format_i18n( $ylc_s['skipped'] ) ) ); ?></small></div>
	<div class="yl-tile"><div class="k"><?php esc_html_e( 'Opened', 'yalla-lms' ); ?></div><b><?php echo esc_html( Queue::rate( $ylc_s['opened'], $ylc_s['sent'] ) ); ?>%</b><small><?php echo esc_html( number_format_i18n( $ylc_s['opened'] ) ); ?></small></div>
	<div class="yl-tile"><div class="k"><?php esc_html_e( 'Clicked', 'yalla-lms' ); ?></div><b><?php echo esc_html( Queue::rate( $ylc_s['clicked'], $ylc_s['sent'] ) ); ?>%</b><small><?php echo esc_html( number_format_i18n( $ylc_s['clicked'] ) ); ?></small></div>
	<div class="yl-tile"><div class="k"><?php esc_html_e( 'Unsubscribed', 'yalla-lms' ); ?></div><b><?php echo esc_html( number_format_i18n( $ylc_s['unsub'] ) ); ?></b><small><?php echo esc_html( Queue::rate( $ylc_s['unsub'], $ylc_s['sent'] ) ); ?>%</small></div>
</div>
	<?php if ( ! $ylc_c['track'] ) : ?>
<div class="yl-alert w"><?php UI::e_icon( 'info', 17 ); ?><span><?php esc_html_e( 'Opens and clicks were not counted for this campaign.', 'yalla-lms' ); ?></span></div>
	<?php else : ?>
<div class="yl-faint ylc-small ylc-note"><?php esc_html_e( 'Opens are counted when the email’s images load, so some email apps undercount them. Clicks are exact.', 'yalla-lms' ); ?></div>
	<?php endif; ?>
<div class="ylc-split">
	<section class="yl-tile">
		<h2 class="yl-h2"><?php esc_html_e( 'Top links', 'yalla-lms' ); ?></h2>
		<?php
		$ylc_links = $ylc_c['links'];
		arsort( $ylc_links );
		if ( ! $ylc_links ) :
			?>
		<p class="yl-mut"><?php esc_html_e( 'No clicks yet.', 'yalla-lms' ); ?></p>
		<?php else : ?>
		<div class="yl-tbl-wrap"><table class="yl-tbl"><thead><tr><th><?php esc_html_e( 'Link', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Clicks', 'yalla-lms' ); ?></th></tr></thead><tbody>
			<?php foreach ( array_slice( $ylc_links, 0, 15, true ) as $ylc_l => $ylc_n ) : ?>
			<tr><td class="ylc-url"><code><?php echo esc_html( $ylc_l ); ?></code></td><td class="ylc-num"><?php echo esc_html( number_format_i18n( $ylc_n ) ); ?></td></tr>
			<?php endforeach; ?>
		</tbody></table></div>
		<?php endif; ?>
		<?php $ylc_fail = Queue::failures( $ylc_c['id'] ); ?>
		<?php if ( $ylc_fail ) : ?>
		<h2 class="yl-h2 ylc-gap-top"><?php esc_html_e( 'Not delivered', 'yalla-lms' ); ?></h2>
		<div class="yl-tbl-wrap"><table class="yl-tbl"><thead><tr><th><?php esc_html_e( 'Email', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Reason', 'yalla-lms' ); ?></th></tr></thead><tbody>
			<?php foreach ( $ylc_fail as $ylc_f ) : ?>
			<tr><td><?php echo esc_html( $ylc_f['email'] ); ?></td><td class="yl-mut"><?php echo esc_html( $ylc_f['error'] ); ?></td></tr>
			<?php endforeach; ?>
		</tbody></table></div>
		<?php endif; ?>
	</section>
	<section class="yl-tile ylc-pv ylc-pv-static">
		<div class="ylc-pv-hd"><b><?php esc_html_e( 'The email', 'yalla-lms' ); ?></b></div>
		<div class="ylc-pv-frame"><iframe title="<?php esc_attr_e( 'Email preview', 'yalla-lms' ); ?>" src="<?php echo esc_url( $ylc_pv_url( array( 'id' => $ylc_c['id'] ) ) ); ?>" sandbox=""></iframe></div>
	</section>
</div>
	<?php
	/* ======================================================================= EDIT */
else :
	$ylc_aud     = $ylc_c['audience'];
	$ylc_courses = get_posts(
		array(
			'post_type'      => 'yl_course',
			'post_status'    => 'publish',
			'posts_per_page' => 100,
			'orderby'        => 'title',
			'order'          => 'ASC',
		)
	);
	$ylc_langs   = array_unique( array_merge( array( 'en_US' ), get_available_languages() ) );
	$ylc_tz_now  = wp_date( 'Y-m-d\TH:i', time() + HOUR_IN_SECONDS );
	$ylc_label   = function ( $label, $desc = '' ) {
		echo '<div class="lb"><b>' . esc_html( $label ) . '</b>' . ( '' !== $desc ? '<span>' . esc_html( $desc ) . '</span>' : '' ) . '</div>';
	};
	?>
	<?php if ( 'scheduled' === $ylc_c['status'] ) : ?>
<div class="yl-alert w"><?php UI::e_icon( 'clock', 17 ); ?><span>
		<?php
		/* translators: %s: date and time */
		echo esc_html( sprintf( __( 'Scheduled for %s. Changes you save are sent then.', 'yalla-lms' ), $ylc_when( $ylc_c['scheduled'] ) ) );
		?>
</span></div>
	<?php endif; ?>
<form id="ylc-form" class="ylc-edit" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" data-ylc-edit>
	<input type="hidden" name="action" value="yalla_lms_campaign_save">
	<input type="hidden" name="id" value="<?php echo (int) $ylc_c['id']; ?>">
	<?php wp_nonce_field( 'yalla_lms_campaign_save' ); ?>
	<button class="ylc-default" type="submit" name="do" value="save" tabindex="-1" aria-hidden="true"><?php esc_html_e( 'Save', 'yalla-lms' ); ?></button>
	<div class="ylc-main">
		<section class="yl-tile yl-form">
			<h2 class="yl-h2"><?php esc_html_e( 'Email', 'yalla-lms' ); ?></h2>
			<div class="yl-f"><?php $ylc_label( __( 'Campaign name', 'yalla-lms' ), __( 'Only you see this.', 'yalla-lms' ) ); ?><input class="yl-field" name="name" value="<?php echo esc_attr( $ylc_c['name'] ); ?>" dir="auto"></div>
			<div class="yl-f"><?php $ylc_label( __( 'Subject', 'yalla-lms' ) ); ?><input class="yl-field" name="subject" value="<?php echo esc_attr( $ylc_c['subject'] ); ?>" maxlength="200" dir="auto" data-ylc-pv></div>
			<div class="yl-f"><?php $ylc_label( __( 'Preview text', 'yalla-lms' ), __( 'The short line email apps show after the subject.', 'yalla-lms' ) ); ?><input class="yl-field" name="preheader" value="<?php echo esc_attr( $ylc_c['preheader'] ); ?>" maxlength="200" dir="auto" data-ylc-pv></div>
			<details class="ylc-more">
				<summary><?php esc_html_e( 'Sender and tracking', 'yalla-lms' ); ?></summary>
				<div class="yl-f"><?php $ylc_label( __( 'Sender name', 'yalla-lms' ), __( 'Leave empty to use the name in Settings › Email.', 'yalla-lms' ) ); ?><input class="yl-field" name="from_name" value="<?php echo esc_attr( $ylc_c['from_name'] ); ?>" maxlength="80" dir="auto"></div>
				<div class="yl-f"><?php $ylc_label( __( 'Replies go to', 'yalla-lms' ) ); ?><input class="yl-field" type="email" name="reply_to" value="<?php echo esc_attr( $ylc_c['reply_to'] ); ?>" dir="ltr"></div>
				<div class="yl-f"><?php $ylc_label( __( 'Count opens and clicks', 'yalla-lms' ), __( 'Adds a tiny image and passes links through your site to count them.', 'yalla-lms' ) ); ?><input class="yl-tg" type="checkbox" role="switch" name="track" value="1" <?php checked( $ylc_c['track'] ); ?> aria-label="<?php esc_attr_e( 'Count opens and clicks', 'yalla-lms' ); ?>"></div>
			</details>
		</section>

		<section class="yl-tile yl-form ylc-design">
			<div class="ylc-design-hd">
				<h2 class="yl-h2"><?php esc_html_e( 'Design', 'yalla-lms' ); ?></h2>
				<div class="yl-seg" role="radiogroup" aria-label="<?php esc_attr_e( 'How to write it', 'yalla-lms' ); ?>">
					<label><input type="radio" name="mode" value="builder" <?php checked( $ylc_c['mode'], 'builder' ); ?> data-ylc-mode><span><?php esc_html_e( 'Editor', 'yalla-lms' ); ?></span></label>
					<label><input type="radio" name="mode" value="html" <?php checked( $ylc_c['mode'], 'html' ); ?> data-ylc-mode><span><?php esc_html_e( 'HTML code', 'yalla-lms' ); ?></span></label>
				</div>
			</div>
			<details class="ylc-tpls">
				<summary><?php UI::e_icon( 'layers', 16 ); ?><?php esc_html_e( 'Start from a template', 'yalla-lms' ); ?></summary>
				<p class="yl-mut ylc-small"><?php esc_html_e( 'Replaces the design below (and the subject when it is empty). Save first if you want to keep what you have: duplicate the campaign.', 'yalla-lms' ); ?></p>
				<div class="ylc-tpl-pick">
					<?php foreach ( Templates::catalog() as $ylc_k => $ylc_t ) : ?>
					<button class="ylc-tpl-btn" type="submit" name="template" value="<?php echo esc_attr( $ylc_k ); ?>" data-ylc-template data-yl-confirm="<?php esc_attr_e( 'Replace the current design with this template?', 'yalla-lms' ); ?>"><span class="ylc-mini"><iframe title="<?php echo esc_attr( $ylc_t['name'] ); ?>" src="<?php echo esc_url( $ylc_pv_url( array( 'template' => $ylc_k ) ) ); ?>" loading="lazy" tabindex="-1" sandbox=""></iframe></span><b><?php echo esc_html( $ylc_t['name'] ); ?></b></button>
					<?php endforeach; ?>
				</div>
			</details>
			<div class="ylc-builder" data-ylc-panel="builder"<?php echo 'builder' === $ylc_c['mode'] ? '' : ' hidden'; ?>>
				<textarea name="blocks" hidden data-ylc-blocks><?php echo esc_textarea( (string) wp_json_encode( $ylc_c['blocks'] ) ); ?></textarea>
				<div class="ylc-blocks" data-ylc-list></div>
				<div class="ylc-add">
					<label class="screen-reader-text" for="ylc-add-type"><?php esc_html_e( 'Block to add', 'yalla-lms' ); ?></label>
					<select class="yl-field" id="ylc-add-type" data-ylc-add-type></select>
					<button class="yl-btn" type="button" data-ylc-add><?php UI::e_icon( 'plus', 16 ); ?><?php esc_html_e( 'Add block', 'yalla-lms' ); ?></button>
				</div>
				<div class="ylc-style">
					<label><span><?php esc_html_e( 'Brand colour', 'yalla-lms' ); ?></span><input type="color" name="style[brand]" value="<?php echo esc_attr( $ylc_c['style']['brand'] ); ?>" data-ylc-pv></label>
					<label><span><?php esc_html_e( 'Background', 'yalla-lms' ); ?></span><input type="color" name="style[bg]" value="<?php echo esc_attr( $ylc_c['style']['bg'] ); ?>" data-ylc-pv></label>
					<label><span><?php esc_html_e( 'Direction', 'yalla-lms' ); ?></span><select class="yl-field" name="style[dir]" data-ylc-pv>
						<option value="auto" <?php selected( $ylc_c['style']['dir'], 'auto' ); ?>><?php esc_html_e( 'Site language', 'yalla-lms' ); ?></option>
						<option value="ltr" <?php selected( $ylc_c['style']['dir'], 'ltr' ); ?>><?php esc_html_e( 'Left to right', 'yalla-lms' ); ?></option>
						<option value="rtl" <?php selected( $ylc_c['style']['dir'], 'rtl' ); ?>><?php esc_html_e( 'Right to left', 'yalla-lms' ); ?></option>
					</select></label>
				</div>
			</div>
			<div class="ylc-html" data-ylc-panel="html"<?php echo 'html' === $ylc_c['mode'] ? '' : ' hidden'; ?>>
				<p class="yl-mut ylc-small"><?php esc_html_e( 'Paste a full HTML email. Scripts and forms are removed. The unsubscribe link is added at the bottom unless you place {unsubscribe_url} yourself.', 'yalla-lms' ); ?></p>
				<textarea class="yl-field mono ylc-code" name="html" rows="22" dir="ltr" spellcheck="false" data-ylc-html data-ylc-pv><?php echo esc_textarea( $ylc_c['html'] ); ?></textarea>
			</div>
			<div class="ylc-tags">
				<span class="yl-mut ylc-small"><?php esc_html_e( 'Personal fields:', 'yalla-lms' ); ?></span>
				<?php foreach ( array( '{first_name}', '{last_name}', '{display_name}', '{email}', '{site_name}', '{site_url}', '{unsubscribe_url}', '{date}' ) as $ylc_tag ) : ?>
				<code><?php echo esc_html( $ylc_tag ); ?></code>
				<?php endforeach; ?>
			</div>
		</section>

		<section class="yl-tile yl-form ylc-aud" data-ylc-aud>
			<div class="ylc-design-hd"><h2 class="yl-h2"><?php esc_html_e( 'Who gets it', 'yalla-lms' ); ?></h2><span class="ylc-count" data-ylc-count aria-live="polite"></span></div>
			<div class="yl-f"><?php $ylc_label( __( 'Send to', 'yalla-lms' ) ); ?>
				<select class="yl-field" name="aud[base]">
				<?php foreach ( Audience::base_labels() as $ylc_k => $ylc_l ) : ?>
					<option value="<?php echo esc_attr( $ylc_k ); ?>" <?php selected( $ylc_aud['base'], $ylc_k ); ?>><?php echo esc_html( $ylc_l ); ?></option>
				<?php endforeach; ?>
				</select></div>
			<div class="yl-f"><?php $ylc_label( __( 'Courses', 'yalla-lms' ), __( 'Leave empty for any course.', 'yalla-lms' ) ); ?>
				<div class="ylc-courses">
					<select class="yl-field" name="aud[match]">
						<option value="any" <?php selected( $ylc_aud['match'], 'any' ); ?>><?php esc_html_e( 'Enrolled in any of these', 'yalla-lms' ); ?></option>
						<option value="all" <?php selected( $ylc_aud['match'], 'all' ); ?>><?php esc_html_e( 'Enrolled in all of these', 'yalla-lms' ); ?></option>
						<option value="none" <?php selected( $ylc_aud['match'], 'none' ); ?>><?php esc_html_e( 'Not enrolled in these', 'yalla-lms' ); ?></option>
						<option value="completed" <?php selected( $ylc_aud['match'], 'completed' ); ?>><?php esc_html_e( 'Finished one of these', 'yalla-lms' ); ?></option>
					</select>
					<select class="yl-field ylc-multi" name="aud[courses][]" multiple size="5" aria-label="<?php esc_attr_e( 'Courses', 'yalla-lms' ); ?>">
					<?php foreach ( $ylc_courses as $ylc_p ) : ?>
						<option value="<?php echo (int) $ylc_p->ID; ?>" <?php selected( in_array( (int) $ylc_p->ID, $ylc_aud['courses'], true ) ); ?>><?php echo esc_html( get_the_title( $ylc_p ) ); ?></option>
					<?php endforeach; ?>
					</select>
				</div></div>
			<div class="yl-f"><?php $ylc_label( __( 'Purchases', 'yalla-lms' ) ); ?>
				<select class="yl-field" name="aud[bought]">
					<option value="any" <?php selected( $ylc_aud['bought'], 'any' ); ?>><?php esc_html_e( 'Anyone', 'yalla-lms' ); ?></option>
					<option value="yes" <?php selected( $ylc_aud['bought'], 'yes' ); ?>><?php esc_html_e( 'Bought before', 'yalla-lms' ); ?></option>
					<option value="no" <?php selected( $ylc_aud['bought'], 'no' ); ?>><?php esc_html_e( 'Never bought', 'yalla-lms' ); ?></option>
				</select></div>
			<div class="yl-f"><?php $ylc_label( __( 'Joined in the last', 'yalla-lms' ), __( 'Days. 0 for any time.', 'yalla-lms' ) ); ?><input class="yl-field ylc-narrow" type="number" min="0" max="3650" name="aud[joined]" value="<?php echo (int) $ylc_aud['joined']; ?>"></div>
			<div class="yl-f"><?php $ylc_label( __( 'No learning for', 'yalla-lms' ), __( 'Days without opening a lesson. 0 for anyone.', 'yalla-lms' ) ); ?><input class="yl-field ylc-narrow" type="number" min="0" max="3650" name="aud[inactive]" value="<?php echo (int) $ylc_aud['inactive']; ?>"></div>
			<div class="yl-f"><?php $ylc_label( __( 'Language', 'yalla-lms' ) ); ?>
				<select class="yl-field" name="aud[locale]">
					<option value=""><?php esc_html_e( 'Any language', 'yalla-lms' ); ?></option>
					<?php foreach ( $ylc_langs as $ylc_l ) : ?>
					<option value="<?php echo esc_attr( $ylc_l ); ?>" <?php selected( $ylc_aud['locale'], $ylc_l ); ?>><?php echo esc_html( $ylc_l ); ?></option>
					<?php endforeach; ?>
				</select></div>
			<p class="yl-faint ylc-small"><?php esc_html_e( 'People who turned off news and offers, or unsubscribed, are always left out.', 'yalla-lms' ); ?></p>
		</section>

		<section class="yl-tile ylc-send">
			<div class="ylc-send-row">
				<button class="yl-btn" type="submit" name="do" value="save"><?php UI::e_icon( 'check', 16 ); ?><?php esc_html_e( 'Save', 'yalla-lms' ); ?></button>
				<span class="ylc-grow"></span>
				<?php
				if ( current_user_can( 'manage_options' ) ) :
					?>
					<input class="yl-field ylc-test" type="email" name="test_to" placeholder="<?php echo esc_attr( wp_get_current_user()->user_email ); ?>" aria-label="<?php esc_attr_e( 'Send a test to', 'yalla-lms' ); ?>" dir="ltr">
					<?php
else :
	?>
					<input class="yl-field ylc-test" type="email" value="<?php echo esc_attr( wp_get_current_user()->user_email ); ?>" readonly aria-label="<?php esc_attr_e( 'Tests go to your own email', 'yalla-lms' ); ?>" dir="ltr"><?php endif; ?>
				<button class="yl-btn ghost" type="submit" name="do" value="test"><?php UI::e_icon( 'mail', 16 ); ?><?php esc_html_e( 'Send a test', 'yalla-lms' ); ?></button>
			</div>
			<div class="ylc-send-row">
				<?php if ( 'scheduled' === $ylc_c['status'] ) : ?>
				<button class="yl-btn ghost" type="submit" name="do" value="unschedule"><?php UI::e_icon( 'x', 16 ); ?><?php esc_html_e( 'Cancel the schedule', 'yalla-lms' ); ?></button>
				<?php else : ?>
				<input class="yl-field ylc-when" type="datetime-local" name="when" min="<?php echo esc_attr( $ylc_tz_now ); ?>" aria-label="<?php esc_attr_e( 'Send on', 'yalla-lms' ); ?>">
				<button class="yl-btn ghost" type="submit" name="do" value="schedule"><?php UI::e_icon( 'calendar-days', 16 ); ?><?php esc_html_e( 'Schedule', 'yalla-lms' ); ?></button>
				<?php endif; ?>
				<span class="ylc-grow"></span>
				<button class="yl-btn pri" type="submit" name="do" value="send" data-ylc-send><?php UI::e_icon( 'arrow-right', 16, 'ylc-flip' ); ?><?php esc_html_e( 'Send now', 'yalla-lms' ); ?></button>
			</div>
			<p class="yl-faint ylc-small"><?php echo esc_html( sprintf( /* translators: %s: time zone */ __( 'Times are in the site’s time zone (%s).', 'yalla-lms' ), wp_timezone_string() ) ); ?></p>
		</section>
	</div>

	<aside class="yl-tile ylc-pv">
		<div class="ylc-pv-hd">
			<b><?php esc_html_e( 'Preview', 'yalla-lms' ); ?></b>
			<div class="yl-seg ylc-size" role="radiogroup" aria-label="<?php esc_attr_e( 'Preview width', 'yalla-lms' ); ?>">
				<label><input type="radio" name="ylc_size" value="desktop" checked data-ylc-size><span><?php UI::e_icon( 'laptop', 15 ); ?><?php esc_html_e( 'Desktop', 'yalla-lms' ); ?></span></label>
				<label><input type="radio" name="ylc_size" value="mobile" data-ylc-size><span><?php UI::e_icon( 'smartphone', 15 ); ?><?php esc_html_e( 'Phone', 'yalla-lms' ); ?></span></label>
			</div>
		</div>
		<div class="ylc-pv-frame" data-ylc-frame><iframe name="ylc-pv" title="<?php esc_attr_e( 'Email preview', 'yalla-lms' ); ?>" src="<?php echo esc_url( $ylc_pv_url( array( 'id' => $ylc_c['id'] ) ) ); ?>" sandbox=""></iframe></div>
		<p class="yl-faint ylc-small"><?php esc_html_e( 'Shown with your own name in the personal fields.', 'yalla-lms' ); ?></p>
	</aside>
</form>
<form id="ylc-pv-form" method="post" action="<?php echo esc_url( admin_url( 'admin-ajax.php' ) ); ?>" target="ylc-pv" hidden>
	<input type="hidden" name="action" value="yalla_lms_campaign_preview">
	<input type="hidden" name="_wpnonce" value="<?php echo esc_attr( wp_create_nonce( 'yalla_lms_campaign_preview' ) ); ?>">
	<input type="hidden" name="id" value="<?php echo (int) $ylc_c['id']; ?>">
	<input type="hidden" name="mode" value="">
	<input type="hidden" name="subject" value="">
	<input type="hidden" name="preheader" value="">
	<input type="hidden" name="blocks" value="">
	<input type="hidden" name="html" value="">
	<input type="hidden" name="style[brand]" value="">
	<input type="hidden" name="style[bg]" value="">
	<input type="hidden" name="style[dir]" value="">
</form>
<?php endif; ?>
