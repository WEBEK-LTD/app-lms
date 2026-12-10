<?php
/**
 * Flora Admin › Emails › Log: filters, details, resend, purge.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Log tab.
 */
function yf_mail_screen_log() {
	global $wpdb;
	$table = yf_mail_log_table();
	if ( get_option( 'yf_db_version_mail' ) !== YF_MAIL_DB_VERSION ) {
		echo '<div class="yl-tile yl-empty yl-empty-lg"><b>' . esc_html__( 'The log is being set up', 'yalla-flora' ) . '</b>' . esc_html__( 'Reload this page in a moment.', 'yalla-flora' ) . '</div>';
		return;
	}
	// phpcs:disable WordPress.Security.NonceVerification.Recommended -- read-only filters.
	$status = isset( $_GET['st'] ) ? sanitize_key( wp_unslash( $_GET['st'] ) ) : '';
	$tpl    = isset( $_GET['tp'] ) ? sanitize_text_field( wp_unslash( $_GET['tp'] ) ) : '';
	$q      = isset( $_GET['q'] ) ? sanitize_text_field( wp_unslash( $_GET['q'] ) ) : '';
	$page   = isset( $_GET['pg'] ) ? max( 1, absint( $_GET['pg'] ) ) : 1;
	// phpcs:enable
	$per   = 30;
	$where = array( '1=1' );
	$args  = array();
	if ( in_array( $status, array( 'sent', 'failed' ), true ) ) {
		$where[] = 'status = %s';
		$args[]  = $status;
	}
	if ( '' !== $tpl ) {
		$where[] = 'template = %s';
		$args[]  = $tpl;
	}
	if ( '' !== $q ) {
		$like    = '%' . $wpdb->esc_like( $q ) . '%';
		$where[] = '(to_email LIKE %s OR subject LIKE %s)';
		$args[]  = $like;
		$args[]  = $like;
	}
	$sql_where = implode( ' AND ', $where );
	// phpcs:disable WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.PreparedSQL.NotPrepared
	$total = (int) ( $args ? $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM {$table} WHERE {$sql_where}", $args ) ) : $wpdb->get_var( "SELECT COUNT(*) FROM {$table}" ) );
	$rows  = $wpdb->get_results( $wpdb->prepare( "SELECT * FROM {$table} WHERE {$sql_where} ORDER BY id DESC LIMIT %d OFFSET %d", array_merge( $args, array( $per, ( $page - 1 ) * $per ) ) ) );
	$tpls  = $wpdb->get_col( "SELECT DISTINCT template FROM {$table} ORDER BY template" );
	$since = gmdate( 'Y-m-d H:i:s', time() - 7 * DAY_IN_SECONDS );
	$sent7 = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM {$table} WHERE status = 'sent' AND sent_at > %s", $since ) );
	$fail7 = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM {$table} WHERE status = 'failed' AND sent_at > %s", $since ) );
	// phpcs:enable
	$pages = max( 1, (int) ceil( $total / $per ) );
	$base  = array(
		'tab' => 'log',
		'st'  => $status,
		'tp'  => $tpl,
		'q'   => $q,
	);
	?>
	<div class="yl-kpi">
		<div class="yl-tile"><div class="k"><?php esc_html_e( 'Sent, last 7 days', 'yalla-flora' ); ?></div><b><?php echo esc_html( yf_num( $sent7 ) ); ?></b></div>
		<div class="yl-tile"><div class="k"><?php esc_html_e( 'Failed, last 7 days', 'yalla-flora' ); ?></div><b<?php echo $fail7 ? ' style="color:var(--bad)"' : ''; ?>><?php echo esc_html( yf_num( $fail7 ) ); ?></b><?php echo $fail7 ? '<small>' . esc_html__( 'Open a failed row to read the error, then check Sending.', 'yalla-flora' ) . '</small>' : ''; ?></div>
		<div class="yl-tile"><div class="k"><?php esc_html_e( 'Kept for', 'yalla-flora' ); ?></div><b><?php echo esc_html( yf_num( (int) yf_opt( 'mail.log_days', 90 ) ) ); ?></b><small><?php esc_html_e( 'days (Automations)', 'yalla-flora' ); ?></small></div>
	</div>
	<div class="yl-tile yl-card">
		<form class="yf-toolbar" method="get" action="<?php echo esc_url( admin_url( 'admin.php' ) ); ?>">
			<input type="hidden" name="page" value="<?php echo esc_attr( YF_ADMIN_PAGE ); ?>">
			<input type="hidden" name="view" value="mail">
			<input type="hidden" name="tab" value="log">
			<select class="yl-field" name="st" aria-label="<?php esc_attr_e( 'Status', 'yalla-flora' ); ?>">
				<option value=""><?php esc_html_e( 'Any status', 'yalla-flora' ); ?></option>
				<option value="sent" <?php selected( 'sent', $status ); ?>><?php esc_html_e( 'Sent', 'yalla-flora' ); ?></option>
				<option value="failed" <?php selected( 'failed', $status ); ?>><?php esc_html_e( 'Failed', 'yalla-flora' ); ?></option>
			</select>
			<select class="yl-field" name="tp" aria-label="<?php esc_attr_e( 'Email', 'yalla-flora' ); ?>">
				<option value=""><?php esc_html_e( 'Every email', 'yalla-flora' ); ?></option>
				<?php foreach ( (array) $tpls as $tp ) : ?>
					<option value="<?php echo esc_attr( $tp ); ?>" <?php selected( $tp, $tpl ); ?>><?php echo esc_html( yf_mail_log_label( $tp ) ); ?></option>
				<?php endforeach; ?>
			</select>
			<input class="yl-field" type="search" name="q" value="<?php echo esc_attr( $q ); ?>" placeholder="<?php esc_attr_e( 'Address or subject', 'yalla-flora' ); ?>" aria-label="<?php esc_attr_e( 'Search', 'yalla-flora' ); ?>">
			<button class="yl-btn" type="submit"><?php yf_ui_e_icon( 'filter', 16 ); ?><?php esc_html_e( 'Filter', 'yalla-flora' ); ?></button>
			<span class="yl-grow"></span>
			<button class="yl-btn ghost danger" type="submit" form="yfm-purge" data-yl-confirm="<?php esc_attr_e( 'Delete every row of the log?', 'yalla-flora' ); ?>"><?php yf_ui_e_icon( 'trash-2', 16 ); ?><?php esc_html_e( 'Clear log', 'yalla-flora' ); ?></button>
		</form>
		<form id="yfm-purge" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" hidden>
			<input type="hidden" name="action" value="yf_mail_log_clear">
			<?php wp_nonce_field( 'yf_mail_log_clear' ); ?>
		</form>

		<?php if ( ! $rows ) : ?>
			<div class="yl-empty yl-empty-lg"><div class="yl-empty-ic"><?php yf_ui_e_icon( 'mail', 24 ); ?></div><b><?php esc_html_e( 'No emails yet', 'yalla-flora' ); ?></b><?php esc_html_e( 'Every email the shop sends will be listed here.', 'yalla-flora' ); ?></div>
		<?php else : ?>
			<div class="yl-tbl-wrap">
				<table class="yl-tbl yfm-log">
					<thead><tr>
						<th><?php esc_html_e( 'When', 'yalla-flora' ); ?></th>
						<th><?php esc_html_e( 'To', 'yalla-flora' ); ?></th>
						<th><?php esc_html_e( 'Email', 'yalla-flora' ); ?></th>
						<th><?php esc_html_e( 'Subject', 'yalla-flora' ); ?></th>
						<th><?php esc_html_e( 'Status', 'yalla-flora' ); ?></th>
						<th class="r"></th>
					</tr></thead>
					<tbody>
					<?php foreach ( $rows as $r ) : ?>
						<?php
						$ts         = strtotime( $r->sent_at . ' UTC' );
						$can_resend = yf_mail_log_can_resend( $r );
						?>
						<tr>
							<td class="num" title="<?php echo esc_attr( wp_date( 'Y-m-d H:i:s', $ts ) ); ?>"><?php echo esc_html( wp_date( 'j M, H:i', $ts ) ); ?></td>
							<td class="yl-wrap"><?php echo esc_html( $r->to_email ); ?></td>
							<td><?php echo esc_html( yf_mail_log_label( $r->template ) ); ?><?php echo '' !== $r->lang ? ' <span class="yl-tag">' . esc_html( strtoupper( $r->lang ) ) . '</span>' : ''; ?></td>
							<td class="yl-wrap"><?php echo esc_html( $r->subject ); ?></td>
							<td>
								<?php if ( 'sent' === $r->status ) : ?>
									<span class="yf-pill ok"><?php esc_html_e( 'Sent', 'yalla-flora' ); ?></span>
								<?php else : ?>
									<details class="yfm-err"><summary><span class="yf-pill b"><?php esc_html_e( 'Failed', 'yalla-flora' ); ?></span></summary><p><?php echo esc_html( '' !== (string) $r->error ? $r->error : __( 'No error was given.', 'yalla-flora' ) ); ?></p></details>
								<?php endif; ?>
							</td>
							<td class="r">
								<?php if ( $can_resend ) : ?>
									<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" class="yfm-inline">
										<input type="hidden" name="action" value="yf_mail_resend">
										<input type="hidden" name="id" value="<?php echo (int) $r->id; ?>">
										<?php wp_nonce_field( 'yf_mail_resend_' . (int) $r->id ); ?>
										<button class="yl-btn ghost" type="submit" data-yl-confirm="<?php esc_attr_e( 'Send this email again?', 'yalla-flora' ); ?>"><?php yf_ui_e_icon( 'refresh-cw', 15 ); ?><?php esc_html_e( 'Resend', 'yalla-flora' ); ?></button>
									</form>
								<?php endif; ?>
							</td>
						</tr>
					<?php endforeach; ?>
					</tbody>
				</table>
			</div>
			<?php if ( $pages > 1 ) : ?>
				<nav class="yl-pager" aria-label="<?php esc_attr_e( 'Pages', 'yalla-flora' ); ?>">
					<?php if ( $page > 1 ) : ?>
						<a class="yl-btn ghost" href="<?php echo esc_url( yf_admin_url( 'mail', array_merge( $base, array( 'pg' => $page - 1 ) ) ) ); ?>"><?php yf_ui_e_icon( 'arrow-left', 15, 'yl-flip' ); ?><?php esc_html_e( 'Newer', 'yalla-flora' ); ?></a>
					<?php endif; ?>
					<span class="yl-mut">
						<?php
						/* translators: 1: page, 2: pages */
						echo esc_html( sprintf( __( 'Page %1$s of %2$s', 'yalla-flora' ), yf_num( $page ), yf_num( $pages ) ) );
						?>
					</span>
					<?php if ( $page < $pages ) : ?>
						<a class="yl-btn ghost" href="<?php echo esc_url( yf_admin_url( 'mail', array_merge( $base, array( 'pg' => $page + 1 ) ) ) ); ?>"><?php esc_html_e( 'Older', 'yalla-flora' ); ?><?php yf_ui_e_icon( 'arrow-right', 15, 'yl-flip' ); ?></a>
					<?php endif; ?>
				</nav>
			<?php endif; ?>
		<?php endif; ?>
	</div>
	<?php
}

/**
 * Can a log row be sent again?
 *
 * @param object $r Row.
 * @return bool
 */
function yf_mail_log_can_resend( $r ) {
	if ( 0 === strpos( (string) $r->template, 'wc:' ) ) {
		return (int) $r->object_id > 0;
	}
	$all = yf_mail_templates();
	return isset( $all[ $r->template ] ) && ! empty( $all[ $r->template ]['resend'] ) && ! empty( $r->data );
}

/**
 * Resends a logged email.
 */
function yf_mail_resend() {
	$id = isset( $_POST['id'] ) ? absint( wp_unslash( $_POST['id'] ) ) : 0;
	check_admin_referer( 'yf_mail_resend_' . $id );
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You are not allowed to do this.', 'yalla-flora' ) );
	}
	global $wpdb;
	$table = yf_mail_log_table();
	$r     = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM {$table} WHERE id = %d", $id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL.InterpolatedNotPrepared
	$ok    = false;
	if ( $r && yf_mail_log_can_resend( $r ) ) {
		if ( 0 === strpos( $r->template, 'wc:' ) && function_exists( 'WC' ) ) {
			$wc_id = substr( $r->template, 3 );
			$order = wc_get_order( (int) $r->object_id );
			foreach ( WC()->mailer()->get_emails() as $email ) {
				if ( $email->id === $wc_id && $order && is_callable( array( $email, 'trigger' ) ) ) {
					$email->trigger( $order->get_id(), $order );
					$ok = true;
					break;
				}
			}
		} else {
			$data = json_decode( (string) $r->data, true );
			$vars = is_array( $data ) && isset( $data['vars'] ) && is_array( $data['vars'] ) ? $data['vars'] : array();
			$ok   = yf_mail( array_map( 'trim', explode( ',', $r->to_email ) ), $r->template, $vars, $r->lang );
		}
	}
	yf_admin_flash( $ok ? 'ok' : 'b', $ok ? __( 'Email sent again. The new attempt is at the top of the log.', 'yalla-flora' ) : __( 'This email could not be sent again.', 'yalla-flora' ) );
	wp_safe_redirect( yf_admin_url( 'mail', array( 'tab' => 'log' ) ) );
	exit;
}
add_action( 'admin_post_yf_mail_resend', 'yf_mail_resend' );

/**
 * Clears the log.
 */
function yf_mail_log_clear() {
	check_admin_referer( 'yf_mail_log_clear' );
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You are not allowed to do this.', 'yalla-flora' ) );
	}
	global $wpdb;
	$wpdb->query( 'TRUNCATE TABLE ' . yf_mail_log_table() ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL.NotPrepared
	yf_admin_flash( 'ok', __( 'Log cleared.', 'yalla-flora' ) );
	wp_safe_redirect( yf_admin_url( 'mail', array( 'tab' => 'log' ) ) );
	exit;
}
add_action( 'admin_post_yf_mail_log_clear', 'yf_mail_log_clear' );
