<?php
/**
 * Popups › Leads: the people who left an email or a WhatsApp number, with
 * the consent they agreed to; search, filter by popup, export as CSV, delete.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Is the leads table there?
 *
 * @return bool
 */
function yf_mk_leads_ready() {
	return (bool) get_option( 'yf_db_version_marketing' );
}

/**
 * Number of leads.
 *
 * @return int
 */
function yf_mk_leads_count() {
	global $wpdb;
	if ( ! yf_mk_leads_ready() ) {
		return 0;
	}
	$table = yf_leads_table();
	return (int) $wpdb->get_var( "SELECT COUNT(*) FROM {$table}" ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- table name only.
}

/**
 * The current filters of the leads screen.
 *
 * @return array{q:string,popup:string,page:int}
 */
function yf_mk_leads_filters() {
	// phpcs:disable WordPress.Security.NonceVerification.Recommended -- read-only filters.
	return array(
		'q'     => isset( $_GET['q'] ) ? sanitize_text_field( wp_unslash( $_GET['q'] ) ) : '',
		'popup' => isset( $_GET['popup'] ) ? sanitize_key( wp_unslash( $_GET['popup'] ) ) : '',
		'page'  => isset( $_GET['paged'] ) ? max( 1, absint( $_GET['paged'] ) ) : 1,
	);
	// phpcs:enable
}

/**
 * WHERE clause and values for the filters.
 *
 * @param array $f Filters.
 * @return array{0:string,1:array}
 */
function yf_mk_leads_where( array $f ) {
	global $wpdb;
	$where = array( '1=1' );
	$vals  = array();
	if ( '' !== $f['popup'] ) {
		$where[] = 'popup_id = %s';
		$vals[]  = $f['popup'];
	}
	if ( '' !== $f['q'] ) {
		$like    = '%' . $wpdb->esc_like( $f['q'] ) . '%';
		$where[] = '( email LIKE %s OR phone LIKE %s OR coupon LIKE %s )';
		array_push( $vals, $like, $like, $like );
	}
	return array( implode( ' AND ', $where ), $vals );
}

/**
 * Leads matching the filters.
 *
 * @param array $f     Filters.
 * @param int   $limit Rows.
 * @param int   $off   Offset.
 * @return array{rows:array,total:int}
 */
function yf_mk_leads_query( array $f, $limit = 50, $off = 0 ) {
	global $wpdb;
	if ( ! yf_mk_leads_ready() ) {
		return array(
			'rows'  => array(),
			'total' => 0,
		);
	}
	$table          = yf_leads_table();
	list( $w, $v )  = yf_mk_leads_where( $f );
	$count_sql      = "SELECT COUNT(*) FROM {$table} WHERE {$w}";
	$rows_sql       = "SELECT * FROM {$table} WHERE {$w} ORDER BY id DESC LIMIT %d OFFSET %d";
	$total          = (int) ( $v ? $wpdb->get_var( $wpdb->prepare( $count_sql, $v ) ) : $wpdb->get_var( $count_sql ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL.NotPrepared -- built from placeholders above.
	$rows           = $wpdb->get_results( $wpdb->prepare( $rows_sql, array_merge( $v, array( (int) $limit, (int) $off ) ) ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL.NotPrepared
	return array(
		'rows'  => (array) $rows,
		'total' => $total,
	);
}

/**
 * The leads screen.
 */
function yf_mk_leads_screen() {
	$f      = yf_mk_leads_filters();
	$per    = 50;
	$res    = yf_mk_leads_query( $f, $per, ( $f['page'] - 1 ) * $per );
	$popups = array();
	foreach ( yf_marketing_items( 'popups' ) as $id => $p ) {
		$popups[ $id ] = yf_mk_item_title( 'popups', yf_popup_normalize( $p ) );
	}
	$export = wp_nonce_url(
		add_query_arg(
			array(
				'action' => 'yf_mk_leads_export',
				'q'      => $f['q'],
				'popup'  => $f['popup'],
			),
			admin_url( 'admin-post.php' )
		),
		'yf_mk_leads_export'
	);
	$pages  = max( 1, (int) ceil( $res['total'] / $per ) );
	$langs  = yf_all_langs();
	?>
	<div class="yl-tile yf-mk-leads">
		<form class="yf-toolbar yf-mk-leads__bar" method="get" action="<?php echo esc_url( admin_url( 'admin.php' ) ); ?>">
			<input type="hidden" name="page" value="<?php echo esc_attr( YF_ADMIN_PAGE ); ?>">
			<input type="hidden" name="view" value="popups">
			<input type="hidden" name="sub" value="leads">
			<label class="yf-mk-find"><?php yf_ui_e_icon( 'search', 15 ); ?><input type="search" class="yl-field" name="q" value="<?php echo esc_attr( $f['q'] ); ?>" placeholder="<?php esc_attr_e( 'Email, number or code', 'yalla-flora' ); ?>" aria-label="<?php esc_attr_e( 'Search leads', 'yalla-flora' ); ?>"></label>
			<select class="yl-field" name="popup" aria-label="<?php esc_attr_e( 'Popup', 'yalla-flora' ); ?>">
				<option value=""><?php esc_html_e( 'Every popup', 'yalla-flora' ); ?></option>
				<?php foreach ( $popups as $id => $name ) : ?>
					<option value="<?php echo esc_attr( $id ); ?>"<?php selected( $f['popup'], $id ); ?>><?php echo esc_html( $name ); ?></option>
				<?php endforeach; ?>
			</select>
			<button class="yl-btn" type="submit"><?php esc_html_e( 'Filter', 'yalla-flora' ); ?></button>
			<span class="yl-grow"></span>
			<a class="yl-btn" href="<?php echo esc_url( $export ); ?>"><?php yf_ui_e_icon( 'download', 16 ); ?><?php esc_html_e( 'Export CSV', 'yalla-flora' ); ?></a>
		</form>
		<?php if ( ! $res['rows'] ) : ?>
			<div class="yl-empty"><b><?php esc_html_e( 'No leads yet', 'yalla-flora' ); ?></b><?php esc_html_e( 'People who leave their email or WhatsApp number in a coupon or newsletter popup appear here.', 'yalla-flora' ); ?></div>
		<?php else : ?>
			<div class="yl-tbl-wrap">
				<table class="yl-tbl">
					<thead>
						<tr>
							<th><?php esc_html_e( 'Date', 'yalla-flora' ); ?></th>
							<th><?php esc_html_e( 'Email', 'yalla-flora' ); ?></th>
							<th><?php esc_html_e( 'WhatsApp', 'yalla-flora' ); ?></th>
							<th><?php esc_html_e( 'Popup', 'yalla-flora' ); ?></th>
							<th><?php esc_html_e( 'Language', 'yalla-flora' ); ?></th>
							<th><?php esc_html_e( 'Code', 'yalla-flora' ); ?></th>
							<th><?php esc_html_e( 'Consent', 'yalla-flora' ); ?></th>
							<th class="r"><span class="screen-reader-text"><?php esc_html_e( 'Actions', 'yalla-flora' ); ?></span></th>
						</tr>
					</thead>
					<tbody>
						<?php foreach ( $res['rows'] as $r ) : ?>
							<tr>
								<td class="num"><?php echo esc_html( yf_marketing_date( strtotime( $r->created . ' UTC' ) ) ); ?></td>
								<td><?php echo $r->email ? '<a href="' . esc_url( 'mailto:' . $r->email ) . '">' . esc_html( $r->email ) . '</a>' : '—'; ?></td>
								<td class="num"><?php echo $r->phone ? '<a href="' . esc_url( 'https://wa.me/' . ltrim( $r->phone, '+' ) ) . '" target="_blank" rel="noopener">' . esc_html( $r->phone ) . '</a>' : '—'; ?></td>
								<td><?php echo esc_html( $popups[ $r->popup_id ] ?? $r->popup_id ); ?></td>
								<td><?php echo esc_html( $langs[ $r->lang ]['native'] ?? $r->lang ); ?></td>
								<td><?php echo $r->coupon ? '<code>' . esc_html( $r->coupon ) . '</code>' : '—'; ?></td>
								<td><?php echo $r->consent ? '<span class="yl-tag ok" title="' . esc_attr( (string) $r->consent_text ) . '">' . esc_html__( 'Yes', 'yalla-flora' ) . '</span>' : '<span class="yl-tag">' . esc_html__( 'No', 'yalla-flora' ) . '</span>'; ?></td>
								<td class="r">
									<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" class="yf-mk-act">
										<input type="hidden" name="action" value="yf_mk_lead_delete">
										<input type="hidden" name="lead" value="<?php echo esc_attr( $r->id ); ?>">
										<?php wp_nonce_field( 'yf_mk_lead_delete_' . (int) $r->id, 'yf_mk_nonce' ); ?>
										<button class="yl-btn ghost yl-icon-btn danger" type="submit" data-yl-confirm="<?php esc_attr_e( 'Delete this lead? This cannot be undone.', 'yalla-flora' ); ?>" aria-label="<?php esc_attr_e( 'Delete', 'yalla-flora' ); ?>"><?php yf_ui_e_icon( 'trash-2', 15 ); ?></button>
									</form>
								</td>
							</tr>
						<?php endforeach; ?>
					</tbody>
				</table>
			</div>
			<?php if ( $pages > 1 ) : ?>
				<nav class="yf-mk-pager" aria-label="<?php esc_attr_e( 'Pages', 'yalla-flora' ); ?>">
					<?php for ( $i = 1; $i <= $pages; $i++ ) : ?>
						<a class="yl-btn <?php echo $i === $f['page'] ? 'pri' : 'ghost'; ?>" href="<?php echo esc_url( yf_admin_url( 'popups', array( 'sub' => 'leads', 'paged' => $i, 'q' => $f['q'], 'popup' => $f['popup'] ) ) ); ?>"<?php echo $i === $f['page'] ? ' aria-current="page"' : ''; ?>><?php echo esc_html( yf_num( $i ) ); ?></a>
					<?php endfor; ?>
				</nav>
			<?php endif; ?>
		<?php endif; ?>
	</div>
	<?php
	yf_mk_settings_tile( 'popups' );
}

/**
 * A CSV cell that spreadsheets will not run as a formula.
 *
 * @param string $v Value.
 * @return string
 */
function yf_mk_csv_cell( $v ) {
	$v = (string) $v;
	return ( '' !== $v && in_array( $v[0], array( '=', '+', '-', '@', "\t", "\r" ), true ) ) ? "'" . $v : $v;
}

/**
 * Downloads the leads as CSV.
 */
function yf_mk_leads_export() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You are not allowed to export leads.', 'yalla-flora' ), '', array( 'response' => 403 ) );
	}
	check_admin_referer( 'yf_mk_leads_export' );
	$f   = yf_mk_leads_filters();
	$res = yf_mk_leads_query( $f, 50000, 0 );
	nocache_headers();
	header( 'Content-Type: text/csv; charset=utf-8' );
	header( 'Content-Disposition: attachment; filename="leads-' . gmdate( 'Y-m-d' ) . '.csv"' );
	$out = fopen( 'php://output', 'w' ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fopen
	fwrite( $out, "\xEF\xBB\xBF" ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fwrite -- UTF-8 BOM for spreadsheets.
	fputcsv( $out, array( 'date_utc', 'email', 'whatsapp', 'popup', 'language', 'coupon', 'consent', 'consent_text', 'source' ) );
	foreach ( $res['rows'] as $r ) {
		fputcsv( $out, array_map( 'yf_mk_csv_cell', array( $r->created, $r->email, $r->phone, $r->popup_id, $r->lang, $r->coupon, $r->consent ? 'yes' : 'no', $r->consent_text, $r->source ) ) );
	}
	fclose( $out ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fclose
	exit;
}
add_action( 'admin_post_yf_mk_leads_export', 'yf_mk_leads_export' );

/**
 * Deletes one lead.
 */
function yf_mk_lead_delete() {
	global $wpdb;
	$id = isset( $_POST['lead'] ) ? absint( $_POST['lead'] ) : 0; // phpcs:ignore WordPress.Security.NonceVerification.Missing -- verified below.
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You are not allowed to delete leads.', 'yalla-flora' ), '', array( 'response' => 403 ) );
	}
	check_admin_referer( 'yf_mk_lead_delete_' . $id, 'yf_mk_nonce' );
	if ( $id && yf_mk_leads_ready() ) {
		$wpdb->delete( yf_leads_table(), array( 'id' => $id ), array( '%d' ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		yf_admin_flash( 'ok', __( 'Lead deleted.', 'yalla-flora' ) );
	}
	wp_safe_redirect( yf_admin_url( 'popups', array( 'sub' => 'leads' ) ) );
	exit;
}
add_action( 'admin_post_yf_mk_lead_delete', 'yf_mk_lead_delete' );
