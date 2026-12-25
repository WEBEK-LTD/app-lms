<?php
/**
 * Flora Admin › SEO screens drawn by the module: Redirects, 404 log and
 * Audit & tools, with their admin-post.php handlers.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Stops unless the user may manage SEO and the nonce matches.
 *
 * @param string $action Nonce action.
 */
function yf_seo_admin_guard( $action ) {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You are not allowed to change these settings.', 'yalla-flora' ), '', array( 'response' => 403 ) );
	}
	check_admin_referer( $action );
}

/**
 * Back to a tab with a message.
 *
 * @param string $tab  Tab.
 * @param string $kind ok | b.
 * @param string $msg  Message.
 * @param array  $args Extra query args.
 */
function yf_seo_admin_back( $tab, $kind, $msg, array $args = array() ) {
	if ( '' !== $msg ) {
		yf_admin_flash( $kind, $msg );
	}
	wp_safe_redirect( yf_admin_url( 'seo', array_merge( array( 'tab' => $tab ), $args ) ) );
	exit;
}

/**
 * Hidden fields that keep the view and tab in GET forms.
 *
 * @param string $tab Tab.
 */
function yf_seo_admin_get_fields( $tab ) {
	echo '<input type="hidden" name="page" value="' . esc_attr( YF_ADMIN_PAGE ) . '"><input type="hidden" name="view" value="seo"><input type="hidden" name="tab" value="' . esc_attr( $tab ) . '">';
}

/**
 * Pagination links.
 *
 * @param string $tab   Tab.
 * @param int    $page  Current page.
 * @param int    $pages Pages.
 * @param array  $keep  Query args to keep.
 */
function yf_seo_admin_pager( $tab, $page, $pages, array $keep = array() ) {
	if ( $pages < 2 ) {
		return;
	}
	echo '<nav class="yl-pager" aria-label="' . esc_attr__( 'Pages', 'yalla-flora' ) . '">';
	if ( $page > 1 ) {
		echo '<a class="yl-btn ghost" href="' . esc_url( yf_admin_url( 'seo', array_merge( $keep, array( 'tab' => $tab, 'pg' => $page - 1 ) ) ) ) . '">' . yf_ui_icon( 'arrow-left', 15, 'yl-flip' ) . esc_html__( 'Previous', 'yalla-flora' ) . '</a>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static icon.
	}
	/* translators: 1: page, 2: pages */
	echo '<span class="yl-mut">' . esc_html( sprintf( __( 'Page %1$d of %2$d', 'yalla-flora' ), $page, $pages ) ) . '</span>';
	if ( $page < $pages ) {
		echo '<a class="yl-btn ghost" href="' . esc_url( yf_admin_url( 'seo', array_merge( $keep, array( 'tab' => $tab, 'pg' => $page + 1 ) ) ) ) . '">' . esc_html__( 'Next', 'yalla-flora' ) . yf_ui_icon( 'arrow-right', 15, 'yl-flip' ) . '</a>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	}
	echo '</nav>';
}

/**
 * The notice drawn on module screens while another SEO plugin runs.
 */
function yf_seo_admin_other_notice() {
	$other = yf_seo_other_plugin();
	if ( '' === $other ) {
		return;
	}
	echo '<div class="yl-alert w" role="status">' . yf_ui_icon( 'triangle-alert', 17 ) . '<span>' . esc_html( sprintf( /* translators: %s: plugin name */ __( '%s is active, so the theme’s SEO prints nothing in the page head and serves no sitemaps. Redirects and the 404 log below keep working.', 'yalla-flora' ), $other ) ) . '</span></div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static icon.
}

/**
 * The add / edit redirect dialog.
 */
function yf_seo_redirect_modal() {
	?>
	<div class="yf-modal" id="yf-seo-redirect-modal" role="dialog" aria-modal="true" aria-labelledby="yf-seo-redirect-h" hidden>
		<div class="yl-tile">
			<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" class="yl-form yf-seo-form" data-yf-seo-form>
				<input type="hidden" name="action" value="yf_seo_redirect_save">
				<input type="hidden" name="id" value="">
				<input type="hidden" name="back" value="">
				<?php wp_nonce_field( 'yf_seo_redirect' ); ?>
				<div class="yl-sec"><h2 class="yl-h2" id="yf-seo-redirect-h"><?php esc_html_e( 'Redirect', 'yalla-flora' ); ?></h2><div class="sd"><?php esc_html_e( 'Send visitors and search engines from an old address to a new one.', 'yalla-flora' ); ?></div></div>
				<div class="yl-f wide">
					<div class="lb"><b><?php esc_html_e( 'Old address', 'yalla-flora' ); ?></b><span><?php esc_html_e( 'A path like /old-bouquet/ or a full address on this site.', 'yalla-flora' ); ?></span></div>
					<input class="yl-field mono" name="source" required dir="ltr" placeholder="/fr/bouquet-ancien/" aria-label="<?php esc_attr_e( 'Old address', 'yalla-flora' ); ?>">
				</div>
				<div class="yl-f">
					<div class="lb"><b><?php esc_html_e( 'Regular expression', 'yalla-flora' ); ?></b><span><?php esc_html_e( 'For many addresses at once: ^/old-shop/(.*)$ → /shop/$1', 'yalla-flora' ); ?></span></div>
					<input class="yl-tg" type="checkbox" role="switch" name="regex" value="1" aria-label="<?php esc_attr_e( 'Regular expression', 'yalla-flora' ); ?>">
				</div>
				<div class="yl-f wide">
					<div class="lb"><b><?php esc_html_e( 'New address', 'yalla-flora' ); ?></b><span><?php esc_html_e( 'A path on this site or a full address. Empty for 410.', 'yalla-flora' ); ?></span></div>
					<input class="yl-field mono" name="target" dir="ltr" placeholder="/fr/roses/" aria-label="<?php esc_attr_e( 'New address', 'yalla-flora' ); ?>">
				</div>
				<div class="yl-f">
					<div class="lb"><b><?php echo esc_html_x( 'Type', 'kind of redirect', 'yalla-flora' ); ?></b></div>
					<select class="yl-field" name="code" aria-label="<?php echo esc_attr_x( 'Type', 'kind of redirect', 'yalla-flora' ); ?>">
						<?php foreach ( yf_seo_redirect_codes() as $c => $l ) : ?>
							<option value="<?php echo (int) $c; ?>"><?php echo esc_html( $l ); ?></option>
						<?php endforeach; ?>
					</select>
				</div>
				<div class="yl-savebar"><button class="yl-btn ghost" type="button" data-yf-close><?php esc_html_e( 'Cancel', 'yalla-flora' ); ?></button><button class="yl-btn pri" type="submit"><?php esc_html_e( 'Save redirect', 'yalla-flora' ); ?></button></div>
			</form>
		</div>
	</div>
	<?php
}

/* ------------------------------------------------------------- redirects */

/**
 * Redirects screen.
 */
function yf_seo_screen_redirects() {
	global $wpdb;
	yf_seo_admin_other_notice();
	$t     = yf_seo_table( 'redirects' );
	$q     = isset( $_GET['q'] ) ? sanitize_text_field( wp_unslash( $_GET['q'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
	$pg    = isset( $_GET['pg'] ) ? max( 1, absint( $_GET['pg'] ) ) : 1; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
	$per   = 50;
	$where = '';
	if ( '' !== $q ) {
		$like  = '%' . $wpdb->esc_like( $q ) . '%';
		$where = $wpdb->prepare( ' WHERE source LIKE %s OR target LIKE %s', $like, $like );
	}
	$total  = (int) $wpdb->get_var( "SELECT COUNT(*) FROM {$t}{$where}" ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.DirectDatabaseQuery
	$rows   = $wpdb->get_results( "SELECT * FROM {$t}{$where} ORDER BY id DESC LIMIT {$per} OFFSET " . ( ( $pg - 1 ) * $per ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.DirectDatabaseQuery
	$chains = yf_seo_redirect_chains();
	$hits   = (int) $wpdb->get_var( "SELECT SUM(hits) FROM {$t}" ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.DirectDatabaseQuery
	$codes  = yf_seo_redirect_codes();
	?>
	<div class="yl-tile yl-card yf-seo-screen">
		<div class="yf-toolbar">
			<form method="get" class="yl-inline yf-seo-search" role="search">
				<?php yf_seo_admin_get_fields( 'redirects' ); ?>
				<input class="yl-field" type="search" name="q" value="<?php echo esc_attr( $q ); ?>" placeholder="<?php esc_attr_e( 'Find an address…', 'yalla-flora' ); ?>" aria-label="<?php esc_attr_e( 'Find an address', 'yalla-flora' ); ?>">
			</form>
			<span class="yl-grow"></span>
			<button class="yl-btn pri" type="button" data-yf-open="yf-seo-redirect-modal" data-yf-seo-fill="{}"><?php yf_ui_e_icon( 'plus', 16 ); ?><?php esc_html_e( 'Add redirect', 'yalla-flora' ); ?></button>
			<button class="yl-btn" type="button" data-yf-open="yf-seo-import-modal"><?php yf_ui_e_icon( 'upload', 16 ); ?><?php esc_html_e( 'Import CSV', 'yalla-flora' ); ?></button>
			<a class="yl-btn" href="<?php echo esc_url( wp_nonce_url( admin_url( 'admin-post.php?action=yf_seo_redirects_export' ), 'yf_seo_export' ) ); ?>"><?php yf_ui_e_icon( 'download', 16 ); ?><?php esc_html_e( 'Export CSV', 'yalla-flora' ); ?></a>
		</div>

		<div class="yl-kpi yf-seo-kpi">
			<div class="yl-tile"><div class="k"><?php esc_html_e( 'Redirects', 'yalla-flora' ); ?></div><b><?php echo esc_html( number_format_i18n( $total ) ); ?></b></div>
			<div class="yl-tile"><div class="k"><?php esc_html_e( 'Visitors sent on', 'yalla-flora' ); ?></div><b><?php echo esc_html( number_format_i18n( $hits ) ); ?></b></div>
			<div class="yl-tile"><div class="k"><?php esc_html_e( 'Chains', 'yalla-flora' ); ?></div><b><?php echo esc_html( number_format_i18n( $chains ) ); ?></b><small><?php esc_html_e( 'A → B → C wastes a hop.', 'yalla-flora' ); ?></small></div>
		</div>

		<?php if ( $chains ) : ?>
			<div class="yl-alert w">
				<?php yf_ui_e_icon( 'triangle-alert', 17 ); ?>
				<span style="flex:1"><?php echo esc_html( sprintf( /* translators: %d: count */ _n( '%d redirect leads to another redirect.', '%d redirects lead to another redirect.', $chains, 'yalla-flora' ), $chains ) ); ?></span>
				<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>"><input type="hidden" name="action" value="yf_seo_redirect_chains"><?php wp_nonce_field( 'yf_seo_chains' ); ?><button class="yl-btn" type="submit"><?php esc_html_e( 'Shorten them', 'yalla-flora' ); ?></button></form>
			</div>
		<?php endif; ?>

		<?php if ( ! $rows ) : ?>
			<div class="yl-empty yl-empty-lg">
				<div class="yl-empty-ic"><?php yf_ui_e_icon( 'repeat', 24 ); ?></div>
				<b><?php echo '' !== $q ? esc_html__( 'No redirect matches', 'yalla-flora' ) : esc_html__( 'No redirects yet', 'yalla-flora' ); ?></b>
				<?php esc_html_e( 'When a product or page changes its address, the theme adds one here by itself.', 'yalla-flora' ); ?>
			</div>
		<?php else : ?>
			<div class="yl-tbl-wrap">
				<table class="yl-tbl yf-seo-tbl">
					<thead><tr>
						<th><?php esc_html_e( 'Old address', 'yalla-flora' ); ?></th>
						<th><?php esc_html_e( 'New address', 'yalla-flora' ); ?></th>
						<th><?php echo esc_html_x( 'Type', 'kind of redirect', 'yalla-flora' ); ?></th>
						<th class="r"><?php esc_html_e( 'Hits', 'yalla-flora' ); ?></th>
						<th><?php esc_html_e( 'Last hit', 'yalla-flora' ); ?></th>
						<th></th>
					</tr></thead>
					<tbody>
					<?php foreach ( $rows as $r ) : ?>
						<?php
						$fill = wp_json_encode(
							array(
								'id'     => (int) $r->id,
								'source' => (string) $r->source,
								'target' => (string) $r->target,
								'code'   => (string) $r->code,
								'regex'  => (int) $r->is_regex,
							)
						);
						?>
						<tr>
							<td class="yl-wrap"><code class="yf-seo-path"><?php echo esc_html( $r->source ); ?></code>
								<?php if ( (int) $r->is_regex ) : ?><span class="yf-pill"><?php esc_html_e( 'Regex', 'yalla-flora' ); ?></span><?php endif; ?>
								<?php if ( (int) $r->is_auto ) : ?><span class="yf-pill ok" title="<?php esc_attr_e( 'Added when the address changed. Fires only while nothing lives at the old address.', 'yalla-flora' ); ?>"><?php esc_html_e( 'Automatic', 'yalla-flora' ); ?></span><?php endif; ?>
							</td>
							<td class="yl-wrap"><?php echo '' !== (string) $r->target ? '<code class="yf-seo-path">' . esc_html( $r->target ) . '</code>' : '<span class="yl-mut">—</span>'; ?></td>
							<td><span class="yl-tag<?php echo 410 === (int) $r->code ? ' b' : ( 301 === (int) $r->code ? ' brand' : '' ); ?>" title="<?php echo esc_attr( $codes[ (int) $r->code ] ?? '' ); ?>"><?php echo (int) $r->code; ?></span></td>
							<td class="r num"><?php echo esc_html( number_format_i18n( (int) $r->hits ) ); ?></td>
							<td class="yl-mut"><?php echo $r->last_hit ? esc_html( sprintf( /* translators: %s: time */ __( '%s ago', 'yalla-flora' ), human_time_diff( strtotime( $r->last_hit . ' UTC' ) ) ) ) : '—'; ?></td>
							<td class="r">
								<div class="yl-row-acts">
									<button class="yl-btn ghost" type="button" data-yf-open="yf-seo-redirect-modal" data-yf-seo-fill="<?php echo esc_attr( (string) $fill ); ?>"><?php yf_ui_e_icon( 'pencil', 15 ); ?><span class="screen-reader-text"><?php esc_html_e( 'Edit', 'yalla-flora' ); ?></span></button>
									<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
										<input type="hidden" name="action" value="yf_seo_redirect_delete"><input type="hidden" name="id" value="<?php echo (int) $r->id; ?>"><?php wp_nonce_field( 'yf_seo_redirect_del' ); ?>
										<button class="yl-btn ghost danger" type="submit" data-yl-confirm="<?php esc_attr_e( 'Delete this redirect?', 'yalla-flora' ); ?>"><?php yf_ui_e_icon( 'x', 15 ); ?><span class="screen-reader-text"><?php esc_html_e( 'Delete', 'yalla-flora' ); ?></span></button>
									</form>
								</div>
							</td>
						</tr>
					<?php endforeach; ?>
					</tbody>
				</table>
			</div>
			<?php yf_seo_admin_pager( 'redirects', $pg, (int) ceil( $total / $per ), '' !== $q ? array( 'q' => $q ) : array() ); ?>
		<?php endif; ?>
	</div>

	<?php yf_seo_redirect_modal(); ?>

	<div class="yf-modal" id="yf-seo-import-modal" role="dialog" aria-modal="true" aria-labelledby="yf-seo-import-h" hidden>
		<div class="yl-tile">
			<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" enctype="multipart/form-data" class="yl-form">
				<input type="hidden" name="action" value="yf_seo_redirects_import">
				<?php wp_nonce_field( 'yf_seo_import' ); ?>
				<div class="yl-sec"><h2 class="yl-h2" id="yf-seo-import-h"><?php esc_html_e( 'Import redirects', 'yalla-flora' ); ?></h2><div class="sd"><?php esc_html_e( 'A CSV file with the columns: old address, new address, type (301, 302, 307 or 410), regex (1 or 0). A first line with column names is skipped. Exports from Yoast, Rank Math and Redirection work when their first two columns are the addresses.', 'yalla-flora' ); ?></div></div>
				<div class="yl-f wide">
					<div class="lb"><b><?php esc_html_e( 'CSV file', 'yalla-flora' ); ?></b></div>
					<input type="file" name="csv" accept=".csv,text/csv" required aria-label="<?php esc_attr_e( 'CSV file', 'yalla-flora' ); ?>">
				</div>
				<div class="yl-savebar"><button class="yl-btn ghost" type="button" data-yf-close><?php esc_html_e( 'Cancel', 'yalla-flora' ); ?></button><button class="yl-btn pri" type="submit"><?php esc_html_e( 'Import', 'yalla-flora' ); ?></button></div>
			</form>
		</div>
	</div>
	<?php
}

/**
 * Saves a redirect.
 */
function yf_seo_handle_redirect_save() {
	yf_seo_admin_guard( 'yf_seo_redirect' );
	$id  = isset( $_POST['id'] ) ? absint( $_POST['id'] ) : 0;
	$src = isset( $_POST['source'] ) ? trim( sanitize_text_field( wp_unslash( $_POST['source'] ) ) ) : '';
	$to  = isset( $_POST['target'] ) ? trim( sanitize_text_field( wp_unslash( $_POST['target'] ) ) ) : '';
	$re  = ! empty( $_POST['regex'] );
	if ( $re && isset( $_POST['source'] ) ) {
		$src = trim( wp_unslash( $_POST['source'] ) ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- a pattern: validated with preg_match, stored with $wpdb->insert, printed escaped.
		$src = substr( wp_check_invalid_utf8( $src ), 0, 400 );
	}
	$res = yf_seo_redirect_add(
		$src,
		$to,
		isset( $_POST['code'] ) ? absint( $_POST['code'] ) : 301,
		array(
			'regex' => $re,
			'id'    => $id,
		)
	);
	$back = isset( $_POST['back'] ) && 'notfound' === sanitize_key( wp_unslash( $_POST['back'] ) ) ? 'notfound' : 'redirects';
	if ( is_wp_error( $res ) ) {
		yf_seo_admin_back( $back, 'b', $res->get_error_message() );
	}
	yf_seo_admin_back( $back, 'ok', __( 'Redirect saved.', 'yalla-flora' ) );
}
add_action( 'admin_post_yf_seo_redirect_save', 'yf_seo_handle_redirect_save' );

/**
 * Deletes a redirect.
 */
function yf_seo_handle_redirect_delete() {
	yf_seo_admin_guard( 'yf_seo_redirect_del' );
	yf_seo_redirect_delete( array( isset( $_POST['id'] ) ? absint( $_POST['id'] ) : 0 ) );
	yf_seo_admin_back( 'redirects', 'ok', __( 'Redirect deleted.', 'yalla-flora' ) );
}
add_action( 'admin_post_yf_seo_redirect_delete', 'yf_seo_handle_redirect_delete' );

/**
 * Shortens redirect chains.
 */
function yf_seo_handle_chains() {
	yf_seo_admin_guard( 'yf_seo_chains' );
	$n = yf_seo_redirect_fix_chains();
	yf_seo_redirect_rebuild_map();
	/* translators: %d: count */
	yf_seo_admin_back( 'redirects', 'ok', sprintf( _n( '%d redirect now goes straight to its end.', '%d redirects now go straight to their end.', $n, 'yalla-flora' ), $n ) );
}
add_action( 'admin_post_yf_seo_redirect_chains', 'yf_seo_handle_chains' );

/**
 * Imports redirects from a CSV file.
 */
function yf_seo_handle_import() {
	yf_seo_admin_guard( 'yf_seo_import' );
	$file = isset( $_FILES['csv']['tmp_name'] ) ? (string) $_FILES['csv']['tmp_name'] : ''; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- a temporary path checked with is_uploaded_file().
	if ( '' === $file || ! is_uploaded_file( $file ) || (int) ( $_FILES['csv']['size'] ?? 0 ) > 2 * MB_IN_BYTES ) {
		yf_seo_admin_back( 'redirects', 'b', __( 'Choose a CSV file under 2 MB.', 'yalla-flora' ) );
	}
	$fh = fopen( $file, 'r' ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fopen -- reading the upload.
	if ( ! $fh ) {
		yf_seo_admin_back( 'redirects', 'b', __( 'The file could not be read.', 'yalla-flora' ) );
	}
	$first = fgets( $fh );
	$delim = ( false !== $first && substr_count( $first, ';' ) > substr_count( $first, ',' ) ) ? ';' : ',';
	rewind( $fh );
	$ok   = 0;
	$fail = 0;
	$line = 0;
	while ( ( $row = fgetcsv( $fh, 4000, $delim ) ) !== false && $line < 5000 ) { // phpcs:ignore WordPress.CodeAnalysis.AssignmentInCondition.FoundInWhileCondition
		++$line;
		if ( ! is_array( $row ) || count( $row ) < 1 || '' === trim( (string) $row[0] ) ) {
			continue;
		}
		$src = trim( preg_replace( '/^\xEF\xBB\xBF/', '', (string) $row[0] ) );
		if ( 1 === $line && ! preg_match( '#^(/|https?://|\^)#i', $src ) ) {
			continue; // Column names.
		}
		$to   = isset( $row[1] ) ? trim( (string) $row[1] ) : '';
		$code = isset( $row[2] ) && (int) $row[2] ? (int) $row[2] : ( '' === $to ? 410 : 301 );
		$re   = isset( $row[3] ) && in_array( strtolower( trim( (string) $row[3] ) ), array( '1', 'yes', 'true', 'regex' ), true );
		$res  = yf_seo_redirect_add( $re ? substr( wp_check_invalid_utf8( $src ), 0, 400 ) : sanitize_text_field( $src ), sanitize_text_field( $to ), $code, array( 'regex' => $re ) );
		if ( is_wp_error( $res ) ) {
			++$fail;
		} else {
			++$ok;
		}
	}
	fclose( $fh ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fclose
	/* translators: 1: imported, 2: skipped */
	yf_seo_admin_back( 'redirects', $fail && ! $ok ? 'b' : 'ok', sprintf( __( '%1$d redirects imported, %2$d lines skipped.', 'yalla-flora' ), $ok, $fail ) );
}
add_action( 'admin_post_yf_seo_redirects_import', 'yf_seo_handle_import' );

/**
 * Exports the redirects as CSV.
 */
function yf_seo_handle_export() {
	yf_seo_admin_guard( 'yf_seo_export' );
	global $wpdb;
	$t    = yf_seo_table( 'redirects' );
	$rows = $wpdb->get_results( "SELECT source, target, code, is_regex, hits FROM {$t} ORDER BY id ASC", ARRAY_N ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.DirectDatabaseQuery
	nocache_headers();
	header( 'Content-Type: text/csv; charset=UTF-8' );
	header( 'Content-Disposition: attachment; filename="redirects-' . gmdate( 'Y-m-d' ) . '.csv"' );
	$out  = fopen( 'php://output', 'w' ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fopen
	$safe = function ( $v ) {
		$v = (string) $v;
		return preg_match( '/^[=+\-@\t\r]/', $v ) ? "'" . $v : $v; // No formulas in spreadsheets.
	};
	fputcsv( $out, array( 'source', 'target', 'code', 'regex', 'hits' ) );
	foreach ( (array) $rows as $r ) {
		fputcsv( $out, array_map( $safe, $r ) );
	}
	fclose( $out ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fclose
	exit;
}
add_action( 'admin_post_yf_seo_redirects_export', 'yf_seo_handle_export' );

/* --------------------------------------------------------------- 404 log */

/**
 * Likely new homes for missing addresses: path => [ title, path ].
 *
 * @param string[] $paths Normalised paths.
 * @return array<string,array{0:string,1:string}>
 */
function yf_seo_404_suggestions( array $paths ) {
	global $wpdb;
	$slugs = array();
	foreach ( $paths as $p ) {
		$seg = basename( (string) $p );
		if ( '' !== $seg && strlen( $seg ) > 2 ) {
			$slugs[ $p ] = sanitize_title( $seg );
		}
	}
	if ( ! $slugs ) {
		return array();
	}
	$types = array_values( array_filter( array( 'product', 'page', 'post' ), 'post_type_exists' ) );
	$in_s  = implode( ',', array_fill( 0, count( $slugs ), '%s' ) );
	$in_t  = implode( ',', array_fill( 0, count( $types ), '%s' ) );
	$found = array();
	$rows  = $wpdb->get_results( $wpdb->prepare( "SELECT ID, post_name FROM {$wpdb->posts} WHERE post_status = 'publish' AND post_type IN ({$in_t}) AND post_name IN ({$in_s})", array_merge( $types, array_values( $slugs ) ) ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.DirectDatabaseQuery
	foreach ( (array) $rows as $r ) {
		$found[ $r->post_name ] = (int) $r->ID;
	}
	$meta = $wpdb->get_results( $wpdb->prepare( "SELECT post_id, meta_value FROM {$wpdb->postmeta} WHERE meta_key LIKE %s AND meta_value IN ({$in_s})", array_merge( array( $wpdb->esc_like( '_yf_tr_' ) . '%' . $wpdb->esc_like( '_slug' ) ), array_values( $slugs ) ) ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.DirectDatabaseQuery
	foreach ( (array) $meta as $m ) {
		if ( ! isset( $found[ $m->meta_value ] ) && 'publish' === get_post_status( (int) $m->post_id ) ) {
			$found[ $m->meta_value ] = (int) $m->post_id;
		}
	}
	// Close matches: a slug that starts with the missing one ("red-roses" → "red-roses-bouquet").
	foreach ( $slugs as $p => $slug ) {
		if ( isset( $found[ $slug ] ) || strlen( $slug ) < 5 ) {
			continue;
		}
		$id = (int) $wpdb->get_var( $wpdb->prepare( "SELECT ID FROM {$wpdb->posts} WHERE post_status = 'publish' AND post_type IN ({$in_t}) AND post_name LIKE %s ORDER BY post_type = 'product' DESC, ID DESC LIMIT 1", array_merge( $types, array( $wpdb->esc_like( $slug ) . '%' ) ) ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.DirectDatabaseQuery
		if ( $id ) {
			$found[ $slug ] = $id;
		}
	}
	$out = array();
	foreach ( $slugs as $p => $slug ) {
		if ( isset( $found[ $slug ] ) ) {
			$lang = yf_default_lang();
			if ( yf_seo_multilang() && preg_match( '#^/([a-z]{2})/#', $p, $m ) && in_array( $m[1], yf_seo_langs(), true ) ) {
				$lang = $m[1];
			}
			$url       = yf_seo_post_url( $found[ $slug ], $lang );
			$out[ $p ] = array( get_the_title( $found[ $slug ] ), (string) wp_parse_url( $url, PHP_URL_PATH ) );
		}
	}
	return $out;
}

/**
 * A short label for a user agent.
 *
 * @param string $ua User agent.
 * @return string
 */
function yf_seo_agent_label( $ua ) {
	$bots = array(
		'Googlebot'  => 'Google',
		'bingbot'    => 'Bing',
		'YandexBot'  => 'Yandex',
		'Applebot'   => 'Apple',
		'DuckDuckBot' => 'DuckDuckGo',
		'facebookexternalhit' => 'Facebook',
		'WhatsApp'   => 'WhatsApp',
		'AhrefsBot'  => 'Ahrefs',
		'SemrushBot' => 'Semrush',
		'GPTBot'     => 'GPTBot',
	);
	foreach ( $bots as $needle => $label ) {
		if ( false !== stripos( (string) $ua, $needle ) ) {
			return $label;
		}
	}
	if ( preg_match( '/bot|crawl|spider|slurp/i', (string) $ua ) ) {
		return __( 'Other robot', 'yalla-flora' );
	}
	return '' !== (string) $ua ? __( 'Visitor', 'yalla-flora' ) : '—';
}

/**
 * 404 log screen.
 */
function yf_seo_screen_404() {
	global $wpdb;
	yf_seo_admin_other_notice();
	$t     = yf_seo_table( '404' );
	$q     = isset( $_GET['q'] ) ? sanitize_text_field( wp_unslash( $_GET['q'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
	$sort  = isset( $_GET['sort'] ) && 'recent' === $_GET['sort'] ? 'recent' : 'hits'; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
	$pg    = isset( $_GET['pg'] ) ? max( 1, absint( $_GET['pg'] ) ) : 1; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
	$per   = 50;
	$where = '';
	if ( '' !== $q ) {
		$where = $wpdb->prepare( ' WHERE path LIKE %s', '%' . $wpdb->esc_like( mb_strtolower( $q ) ) . '%' );
	}
	$order = 'recent' === $sort ? 'last_seen DESC' : 'hits DESC, last_seen DESC';
	$total = (int) $wpdb->get_var( "SELECT COUNT(*) FROM {$t}{$where}" ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.DirectDatabaseQuery
	$rows  = $wpdb->get_results( "SELECT * FROM {$t}{$where} ORDER BY {$order} LIMIT {$per} OFFSET " . ( ( $pg - 1 ) * $per ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.DirectDatabaseQuery
	$hits  = (int) $wpdb->get_var( "SELECT SUM(hits) FROM {$t}" ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.DirectDatabaseQuery
	$week  = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM {$t} WHERE last_seen > %s", gmdate( 'Y-m-d H:i:s', time() - WEEK_IN_SECONDS ) ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.DirectDatabaseQuery
	$sugg  = $rows ? yf_seo_404_suggestions( wp_list_pluck( $rows, 'path' ) ) : array();
	$keep  = array_filter(
		array(
			'q'    => $q,
			'sort' => 'recent' === $sort ? 'recent' : '',
		)
	);
	?>
	<div class="yl-tile yl-card yf-seo-screen">
		<?php if ( ! yf_opt( 'seo.log_404', true ) ) : ?>
			<div class="yl-alert w"><?php yf_ui_e_icon( 'info', 17 ); ?><span><?php esc_html_e( 'The log is off (General › Automation).', 'yalla-flora' ); ?></span></div>
		<?php endif; ?>
		<div class="yf-toolbar">
			<form method="get" class="yl-inline yf-seo-search" role="search">
				<?php yf_seo_admin_get_fields( 'notfound' ); ?>
				<input class="yl-field" type="search" name="q" value="<?php echo esc_attr( $q ); ?>" placeholder="<?php esc_attr_e( 'Find an address…', 'yalla-flora' ); ?>" aria-label="<?php esc_attr_e( 'Find an address', 'yalla-flora' ); ?>">
				<select class="yl-field" name="sort" aria-label="<?php esc_attr_e( 'Order', 'yalla-flora' ); ?>" onchange="this.form.submit()">
					<option value="hits"<?php selected( $sort, 'hits' ); ?>><?php esc_html_e( 'Most hits first', 'yalla-flora' ); ?></option>
					<option value="recent"<?php selected( $sort, 'recent' ); ?>><?php esc_html_e( 'Most recent first', 'yalla-flora' ); ?></option>
				</select>
			</form>
			<span class="yl-grow"></span>
			<?php if ( $total ) : ?>
				<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
					<input type="hidden" name="action" value="yf_seo_404_clear"><?php wp_nonce_field( 'yf_seo_404_clear' ); ?>
					<button class="yl-btn" type="submit" data-yl-confirm="<?php esc_attr_e( 'Empty the whole 404 log?', 'yalla-flora' ); ?>"><?php yf_ui_e_icon( 'rotate-ccw', 16 ); ?><?php esc_html_e( 'Empty the log', 'yalla-flora' ); ?></button>
				</form>
			<?php endif; ?>
		</div>

		<div class="yl-kpi yf-seo-kpi">
			<div class="yl-tile"><div class="k"><?php esc_html_e( 'Missing addresses', 'yalla-flora' ); ?></div><b><?php echo esc_html( number_format_i18n( $total ) ); ?></b></div>
			<div class="yl-tile"><div class="k"><?php esc_html_e( 'Hits', 'yalla-flora' ); ?></div><b><?php echo esc_html( number_format_i18n( $hits ) ); ?></b></div>
			<div class="yl-tile"><div class="k"><?php esc_html_e( 'Seen this week', 'yalla-flora' ); ?></div><b><?php echo esc_html( number_format_i18n( $week ) ); ?></b></div>
		</div>

		<?php if ( ! $rows ) : ?>
			<div class="yl-empty yl-empty-lg">
				<div class="yl-empty-ic"><?php yf_ui_e_icon( 'circle-check', 24 ); ?></div>
				<b><?php esc_html_e( 'No missing pages logged', 'yalla-flora' ); ?></b>
				<?php esc_html_e( 'Addresses that answer “not found” appear here, most requested first, to redirect them.', 'yalla-flora' ); ?>
			</div>
		<?php else : ?>
			<div class="yl-tbl-wrap">
				<table class="yl-tbl yf-seo-tbl">
					<thead><tr>
						<th><?php esc_html_e( 'Address', 'yalla-flora' ); ?></th>
						<th class="r"><?php esc_html_e( 'Hits', 'yalla-flora' ); ?></th>
						<th><?php esc_html_e( 'Last seen', 'yalla-flora' ); ?></th>
						<th><?php esc_html_e( 'From', 'yalla-flora' ); ?></th>
						<th><?php esc_html_e( 'Suggested', 'yalla-flora' ); ?></th>
						<th></th>
					</tr></thead>
					<tbody>
					<?php foreach ( $rows as $r ) : ?>
						<?php
						$sg   = $sugg[ $r->path ] ?? null;
						$fill = wp_json_encode(
							array(
								'source' => (string) $r->path,
								'target' => $sg ? $sg[1] : '',
								'code'   => '301',
								'back'   => 'notfound',
							)
						);
						$ref  = (string) $r->referrer;
						$refh = '' !== $ref ? (string) wp_parse_url( $ref, PHP_URL_HOST ) : '';
						?>
						<tr>
							<td class="yl-wrap"><a href="<?php echo esc_url( home_url( $r->path ) ); ?>" target="_blank" rel="noopener"><code class="yf-seo-path"><?php echo esc_html( $r->path ); ?></code></a></td>
							<td class="r num"><b><?php echo esc_html( number_format_i18n( (int) $r->hits ) ); ?></b></td>
							<td class="yl-mut"><?php echo esc_html( sprintf( /* translators: %s: time */ __( '%s ago', 'yalla-flora' ), human_time_diff( strtotime( $r->last_seen . ' UTC' ) ) ) ); ?></td>
							<td class="yl-wrap">
								<span class="yf-pill"><?php echo esc_html( yf_seo_agent_label( $r->agent ) ); ?></span>
								<?php if ( '' !== $refh ) : ?>
									<a class="yl-mut" href="<?php echo esc_url( $ref ); ?>" target="_blank" rel="noopener noreferrer" title="<?php echo esc_attr( $ref ); ?>"><?php echo esc_html( $refh ); ?></a>
								<?php endif; ?>
							</td>
							<td class="yl-wrap"><?php echo $sg ? '<span title="' . esc_attr( $sg[0] ) . '"><code class="yf-seo-path">' . esc_html( $sg[1] ) . '</code></span>' : '<span class="yl-mut">—</span>'; ?></td>
							<td class="r">
								<div class="yl-row-acts">
									<button class="yl-btn" type="button" data-yf-open="yf-seo-redirect-modal" data-yf-seo-fill="<?php echo esc_attr( (string) $fill ); ?>"><?php yf_ui_e_icon( 'repeat', 15 ); ?><?php esc_html_e( 'Redirect', 'yalla-flora' ); ?></button>
									<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
										<input type="hidden" name="action" value="yf_seo_404_delete"><input type="hidden" name="id" value="<?php echo (int) $r->id; ?>"><?php wp_nonce_field( 'yf_seo_404_del' ); ?>
										<button class="yl-btn ghost" type="submit" aria-label="<?php esc_attr_e( 'Remove from the log', 'yalla-flora' ); ?>"><?php yf_ui_e_icon( 'x', 15 ); ?></button>
									</form>
								</div>
							</td>
						</tr>
					<?php endforeach; ?>
					</tbody>
				</table>
			</div>
			<?php yf_seo_admin_pager( 'notfound', $pg, (int) ceil( $total / $per ), $keep ); ?>
		<?php endif; ?>
	</div>
	<?php
	yf_seo_redirect_modal();
}

/**
 * Removes one 404 row.
 */
function yf_seo_handle_404_delete() {
	yf_seo_admin_guard( 'yf_seo_404_del' );
	global $wpdb;
	$wpdb->delete( yf_seo_table( '404' ), array( 'id' => isset( $_POST['id'] ) ? absint( $_POST['id'] ) : 0 ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	yf_seo_admin_back( 'notfound', 'ok', __( 'Removed from the log.', 'yalla-flora' ) );
}
add_action( 'admin_post_yf_seo_404_delete', 'yf_seo_handle_404_delete' );

/**
 * Empties the 404 log.
 */
function yf_seo_handle_404_clear() {
	yf_seo_admin_guard( 'yf_seo_404_clear' );
	global $wpdb;
	$wpdb->query( 'TRUNCATE TABLE ' . yf_seo_table( '404' ) ); // phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared,WordPress.DB.DirectDatabaseQuery
	yf_seo_admin_back( 'notfound', 'ok', __( 'The 404 log is empty.', 'yalla-flora' ) );
}
add_action( 'admin_post_yf_seo_404_clear', 'yf_seo_handle_404_clear' );

/* ------------------------------------------------------------- tools */

/**
 * Where an issue is fixed, and the item's name.
 *
 * @param array $it Issue.
 * @return array{0:string,1:string,2:string} Name, edit address, type label.
 */
function yf_seo_issue_target( array $it ) {
	$lang = '' !== $it['lang'] ? $it['lang'] : yf_default_lang();
	if ( 'p' === $it['k'] ) {
		$p = get_post( $it['id'] );
		if ( ! $p ) {
			return array( '', '', '' );
		}
		$o    = get_post_type_object( $p->post_type );
		$link = (string) get_edit_post_link( $p->ID, 'raw' );
		$link = '' !== $link ? add_query_arg( 'yf_seo_lang', $lang, $link ) . '#yf-seo' : '';
		return array( '' !== trim( $p->post_title ) ? $p->post_title : __( '(no title)', 'yalla-flora' ), $link, $o ? $o->labels->singular_name : $p->post_type );
	}
	$term = get_term( $it['id'] );
	if ( ! $term instanceof WP_Term ) {
		return array( '', '', '' );
	}
	$tx   = get_taxonomy( $term->taxonomy );
	$link = (string) get_edit_term_link( $term->term_id, $term->taxonomy );
	return array( $term->name, '' !== $link ? add_query_arg( 'yf_seo_lang', $lang, $link ) : '', $tx ? $tx->labels->singular_name : $term->taxonomy );
}

/**
 * Audit & tools screen.
 */
function yf_seo_screen_tools() {
	yf_seo_admin_other_notice();
	$audit  = get_option( 'yf_seo_audit' );
	$checks = yf_seo_audit_checks();
	$site   = yf_seo_site_checks();
	$langs  = yf_seo_langs();
	$sev    = isset( $_GET['sev'] ) ? sanitize_key( wp_unslash( $_GET['sev'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
	$lng    = isset( $_GET['lng'] ) ? sanitize_key( wp_unslash( $_GET['lng'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
	$chk    = isset( $_GET['chk'] ) ? sanitize_key( wp_unslash( $_GET['chk'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
	$pg     = isset( $_GET['pg'] ) ? max( 1, absint( $_GET['pg'] ) ) : 1; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
	$siteok = count( array_filter( $site, fn( $c ) => $c[0] ) );
	$action = admin_url( 'admin-post.php' );
	?>
	<div class="yl-tile yl-card yf-seo-screen">
		<div class="yl-sec yf-seo-audit-hd">
			<div>
				<h2 class="yl-h2"><?php esc_html_e( 'Audit', 'yalla-flora' ); ?></h2>
				<div class="sd">
					<?php
					if ( is_array( $audit ) ) {
						/* translators: 1: time ago, 2: items */
						echo esc_html( sprintf( __( 'Last run %1$s ago on %2$s products, pages, posts and categories, in every language.', 'yalla-flora' ), human_time_diff( (int) $audit['time'] ), number_format_i18n( (int) $audit['items'] ) ) );
					} else {
						esc_html_e( 'Checks every product, page, post and category in every language for what costs rankings or clicks.', 'yalla-flora' );
					}
					?>
				</div>
			</div>
			<form method="post" action="<?php echo esc_url( $action ); ?>">
				<input type="hidden" name="action" value="yf_seo_tools"><input type="hidden" name="do" value="audit"><?php wp_nonce_field( 'yf_seo_tools' ); ?>
				<button class="yl-btn pri" type="submit"><?php yf_ui_e_icon( 'scan-search', 16 ); ?><?php echo is_array( $audit ) ? esc_html__( 'Run again', 'yalla-flora' ) : esc_html__( 'Run the audit', 'yalla-flora' ); ?></button>
			</form>
		</div>

		<?php
		if ( is_array( $audit ) ) :
			$units  = max( 1, (int) $audit['units'] );
			$score  = (int) round( 100 * ( $units - min( $units, (int) $audit['bad'] ) ) / $units );
			$counts = array_fill_keys( array_keys( $checks ), 0 );
			$by_sev = array(
				'b' => 0,
				'w' => 0,
				'i' => 0,
			);
			foreach ( $audit['issues'] as $it ) {
				if ( isset( $counts[ $it['check'] ] ) ) {
					++$counts[ $it['check'] ];
					++$by_sev[ $it['sev'] ];
				}
			}
			$cls = $score >= 85 ? 'ok' : ( $score >= 60 ? 'w' : 'b' );
			?>
			<div class="yl-kpi yf-seo-kpi">
				<div class="yl-tile"><div class="k"><?php esc_html_e( 'Pages in good shape', 'yalla-flora' ); ?></div><b class="yf-seo-score <?php echo esc_attr( $cls ); ?>"><?php echo esc_html( $score ); ?>%</b><div class="yl-meter <?php echo esc_attr( $cls ); ?>" aria-hidden="true"><i style="width:<?php echo (int) $score; ?>%"></i></div></div>
				<div class="yl-tile"><div class="k"><?php esc_html_e( 'To fix', 'yalla-flora' ); ?></div><b><?php echo esc_html( number_format_i18n( $by_sev['b'] ) ); ?></b><small><?php esc_html_e( 'Errors that cost rich results', 'yalla-flora' ); ?></small></div>
				<div class="yl-tile"><div class="k"><?php esc_html_e( 'To improve', 'yalla-flora' ); ?></div><b><?php echo esc_html( number_format_i18n( $by_sev['w'] ) ); ?></b><small><?php esc_html_e( 'Warnings', 'yalla-flora' ); ?></small></div>
				<div class="yl-tile"><div class="k"><?php esc_html_e( 'Site checks', 'yalla-flora' ); ?></div><b><?php echo esc_html( $siteok . ' / ' . count( $site ) ); ?></b></div>
			</div>

			<div class="yf-seo-checkchips" role="list">
				<?php foreach ( $counts as $ck => $n ) : ?>
					<?php
					if ( ! $n ) {
						continue;
					}
					$url = yf_admin_url( 'seo', array_filter( array( 'tab' => 'tools', 'chk' => $chk === $ck ? '' : $ck, 'lng' => $lng ) ) );
					?>
					<a role="listitem" class="yf-seo-chip<?php echo $chk === $ck ? ' on' : ''; ?> s-<?php echo esc_attr( $checks[ $ck ][0] ); ?>" href="<?php echo esc_url( $url ); ?>" title="<?php echo esc_attr( $checks[ $ck ][2] ); ?>"><i aria-hidden="true"></i><?php echo esc_html( $checks[ $ck ][1] ); ?> <b><?php echo esc_html( number_format_i18n( $n ) ); ?></b></a>
				<?php endforeach; ?>
			</div>

			<?php
			$list = array_values(
				array_filter(
					$audit['issues'],
					function ( $it ) use ( $sev, $lng, $chk ) {
						if ( '' !== $chk ) {
							if ( $it['check'] !== $chk ) {
								return false;
							}
						} elseif ( 'all' !== $sev && ( '' === $sev ? 'i' === $it['sev'] : $it['sev'] !== $sev ) ) {
							return false;
						}
						return '' === $lng || $it['lang'] === $lng || '' === $it['lang'];
					}
				)
			);
			usort(
				$list,
				function ( $a, $b ) {
					$o = array(
						'b' => 0,
						'w' => 1,
						'i' => 2,
					);
					return $o[ $a['sev'] ] <=> $o[ $b['sev'] ];
				}
			);
			$per   = 40;
			$total = count( $list );
			$list  = array_slice( $list, ( $pg - 1 ) * $per, $per );
			?>
			<form method="get" class="yf-toolbar yf-seo-filters">
				<?php yf_seo_admin_get_fields( 'tools' ); ?>
				<?php if ( '' !== $chk ) : ?><input type="hidden" name="chk" value="<?php echo esc_attr( $chk ); ?>"><?php endif; ?>
				<select class="yl-field" name="sev" aria-label="<?php esc_attr_e( 'Show', 'yalla-flora' ); ?>" onchange="this.form.submit()">
					<option value=""<?php selected( $sev, '' ); ?>><?php esc_html_e( 'Errors and warnings', 'yalla-flora' ); ?></option>
					<option value="b"<?php selected( $sev, 'b' ); ?>><?php esc_html_e( 'Errors only', 'yalla-flora' ); ?></option>
					<option value="w"<?php selected( $sev, 'w' ); ?>><?php esc_html_e( 'Warnings only', 'yalla-flora' ); ?></option>
					<option value="i"<?php selected( $sev, 'i' ); ?>><?php esc_html_e( 'Suggestions', 'yalla-flora' ); ?></option>
					<option value="all"<?php selected( $sev, 'all' ); ?>><?php esc_html_e( 'Everything', 'yalla-flora' ); ?></option>
				</select>
				<?php if ( count( $langs ) > 1 ) : ?>
					<select class="yl-field" name="lng" aria-label="<?php esc_attr_e( 'Language', 'yalla-flora' ); ?>" onchange="this.form.submit()">
						<option value=""><?php esc_html_e( 'Every language', 'yalla-flora' ); ?></option>
						<?php foreach ( $langs as $l ) : ?>
							<option value="<?php echo esc_attr( $l ); ?>"<?php selected( $lng, $l ); ?>><?php echo esc_html( yf_seo_lang_info( $l )['name'] ); ?></option>
						<?php endforeach; ?>
					</select>
				<?php endif; ?>
				<noscript><button class="yl-btn" type="submit"><?php esc_html_e( 'Filter', 'yalla-flora' ); ?></button></noscript>
				<span class="yl-grow"></span>
				<span class="yl-mut"><?php echo esc_html( sprintf( /* translators: %d: issues */ _n( '%d issue', '%d issues', $total, 'yalla-flora' ), $total ) ); ?></span>
			</form>

			<?php if ( ! $list ) : ?>
				<div class="yl-empty yl-empty-lg"><div class="yl-empty-ic"><?php yf_ui_e_icon( 'circle-check', 24 ); ?></div><b><?php esc_html_e( 'Nothing to fix here', 'yalla-flora' ); ?></b><?php esc_html_e( 'Every page passes these checks.', 'yalla-flora' ); ?></div>
			<?php else : ?>
				<div class="yl-tbl-wrap">
					<table class="yl-tbl yf-seo-tbl yf-seo-issues">
						<thead><tr><th><?php esc_html_e( 'Page', 'yalla-flora' ); ?></th><th><?php esc_html_e( 'Issue', 'yalla-flora' ); ?></th><th></th></tr></thead>
						<tbody>
						<?php foreach ( $list as $it ) : ?>
							<?php
							list( $name, $edit, $tlabel ) = yf_seo_issue_target( $it );
							if ( '' === $name ) {
								continue;
							}
							$c    = $checks[ $it['check'] ];
							$note = '';
							if ( '' !== $it['note'] ) {
								if ( in_array( $it['check'], array( 'title_long', 'title_short', 'desc_short', 'desc_long' ), true ) ) {
									/* translators: %s: number */
									$note = sprintf( __( '%s characters', 'yalla-flora' ), $it['note'] );
								} elseif ( 'thin' === $it['check'] ) {
									/* translators: %s: number */
									$note = sprintf( __( '%s words', 'yalla-flora' ), $it['note'] );
								} elseif ( 'alt_missing' === $it['check'] ) {
									/* translators: %s: number */
									$note = sprintf( __( '%s images', 'yalla-flora' ), $it['note'] );
								} elseif ( in_array( $it['check'], array( 'title_dup', 'desc_dup' ), true ) ) {
									/* translators: %s: other pages */
									$note = sprintf( __( 'Also on: %s', 'yalla-flora' ), $it['note'] );
								} else {
									/* translators: %s: keyphrase */
									$note = sprintf( __( 'Keyphrase: %s', 'yalla-flora' ), $it['note'] );
								}
							}
							?>
							<tr>
								<td class="yl-wrap">
									<b><?php echo esc_html( $name ); ?></b>
									<div class="yf-seo-meta"><span><?php echo esc_html( $tlabel ); ?></span><?php echo '' !== $it['lang'] && count( $langs ) > 1 ? '<span class="yl-tag">' . esc_html( strtoupper( $it['lang'] ) ) . '</span>' : ''; ?></div>
								</td>
								<td class="yl-wrap">
									<span class="yf-pill <?php echo esc_attr( 'i' === $c[0] ? '' : $c[0] ); ?>"><?php echo esc_html( $c[1] ); ?></span>
									<?php if ( '' !== $note ) : ?><span class="yl-mut yf-seo-note2"><?php echo esc_html( $note ); ?></span><?php endif; ?>
									<div class="yl-mut yf-seo-advice"><?php echo esc_html( $c[2] ); ?></div>
								</td>
								<td class="r"><?php if ( '' !== $edit ) : ?><a class="yl-btn" href="<?php echo esc_url( $edit ); ?>"><?php esc_html_e( 'Fix', 'yalla-flora' ); ?><?php yf_ui_e_icon( 'arrow-right', 15, 'yl-flip' ); ?></a><?php endif; ?></td>
							</tr>
						<?php endforeach; ?>
						</tbody>
					</table>
				</div>
				<?php yf_seo_admin_pager( 'tools', $pg, (int) ceil( $total / $per ), array_filter( array( 'sev' => $sev, 'lng' => $lng, 'chk' => $chk ) ) ); ?>
			<?php endif; ?>
		<?php endif; ?>
	</div>

	<div class="yl-tile yl-card">
		<h2 class="yl-h2"><?php esc_html_e( 'Site checks', 'yalla-flora' ); ?></h2>
		<ul class="yf-checklist">
			<?php foreach ( $site as $c ) : ?>
				<li class="<?php echo $c[0] ? 'ok' : ''; ?>"><?php yf_ui_e_icon( $c[0] ? 'circle-check' : 'circle-dot', 17 ); ?><?php if ( $c[0] ) : ?><span><?php echo esc_html( $c[1] ); ?></span><?php else : ?><a href="<?php echo esc_url( $c[2] ); ?>"><?php echo esc_html( $c[1] ); ?></a><?php endif; ?></li>
			<?php endforeach; ?>
		</ul>
	</div>

	<div class="yl-grid2 yf-even">
		<div class="yl-tile yl-card">
			<h2 class="yl-h2"><?php esc_html_e( 'Fill descriptions', 'yalla-flora' ); ?></h2>
			<p class="yl-mut"><?php esc_html_e( 'Writes an SEO description from the short description (or excerpt) wherever a page has none of its own, in the languages you pick. Existing descriptions are never changed.', 'yalla-flora' ); ?></p>
			<form method="post" action="<?php echo esc_url( $action ); ?>" class="yf-seo-tool">
				<input type="hidden" name="action" value="yf_seo_tools"><input type="hidden" name="do" value="fill_desc"><?php wp_nonce_field( 'yf_seo_tools' ); ?>
				<div class="yl-chips">
					<?php foreach ( array( 'product' => __( 'Products', 'yalla-flora' ), 'page' => __( 'Pages', 'yalla-flora' ), 'post' => __( 'Journal posts', 'yalla-flora' ) ) as $k => $l ) : ?>
						<?php if ( post_type_exists( $k ) ) : ?>
							<label><input type="checkbox" name="types[]" value="<?php echo esc_attr( $k ); ?>" checked><span><?php echo esc_html( $l ); ?></span></label>
						<?php endif; ?>
					<?php endforeach; ?>
				</div>
				<?php if ( count( $langs ) > 1 ) : ?>
					<div class="yl-chips">
						<?php foreach ( $langs as $l ) : ?>
							<label><input type="checkbox" name="langs[]" value="<?php echo esc_attr( $l ); ?>" checked><span><?php echo esc_html( yf_seo_lang_info( $l )['name'] ); ?></span></label>
						<?php endforeach; ?>
					</div>
				<?php else : ?>
					<input type="hidden" name="langs[]" value="<?php echo esc_attr( $langs[0] ); ?>">
				<?php endif; ?>
				<button class="yl-btn" type="submit" data-yl-confirm="<?php esc_attr_e( 'Write descriptions for every page that has none?', 'yalla-flora' ); ?>"><?php esc_html_e( 'Fill descriptions', 'yalla-flora' ); ?></button>
			</form>
		</div>
		<div class="yl-tile yl-card">
			<h2 class="yl-h2"><?php esc_html_e( 'Fill alt text', 'yalla-flora' ); ?></h2>
			<p class="yl-mut"><?php esc_html_e( 'Gives every product, page and post image without alt text the name of what it shows. You can refine them later in the media library.', 'yalla-flora' ); ?></p>
			<form method="post" action="<?php echo esc_url( $action ); ?>" class="yf-seo-tool">
				<input type="hidden" name="action" value="yf_seo_tools"><input type="hidden" name="do" value="fill_alt"><?php wp_nonce_field( 'yf_seo_tools' ); ?>
				<button class="yl-btn" type="submit"><?php esc_html_e( 'Fill alt text', 'yalla-flora' ); ?></button>
			</form>
		</div>
		<div class="yl-tile yl-card">
			<h2 class="yl-h2"><?php esc_html_e( 'IndexNow', 'yalla-flora' ); ?></h2>
			<?php if ( yf_opt( 'seo.indexnow', true ) && yf_seo_on() ) : ?>
				<p class="yl-mut"><?php esc_html_e( 'Changes are sent by themselves. Send every address once after launching or moving the site.', 'yalla-flora' ); ?></p>
				<dl class="yl-dl"><dt><?php esc_html_e( 'Key file', 'yalla-flora' ); ?></dt><dd><a href="<?php echo esc_url( home_url( '/' . yf_seo_indexnow_key() . '.txt' ) ); ?>" target="_blank" rel="noopener"><code><?php echo esc_html( substr( yf_seo_indexnow_key(), 0, 8 ) ); ?>….txt</code></a></dd></dl>
				<div class="yl-inline" style="margin-top:12px">
					<form method="post" action="<?php echo esc_url( $action ); ?>"><input type="hidden" name="action" value="yf_seo_tools"><input type="hidden" name="do" value="indexnow_all"><?php wp_nonce_field( 'yf_seo_tools' ); ?><button class="yl-btn" type="submit"><?php esc_html_e( 'Send every address', 'yalla-flora' ); ?></button></form>
					<form method="post" action="<?php echo esc_url( $action ); ?>"><input type="hidden" name="action" value="yf_seo_tools"><input type="hidden" name="do" value="indexnow_key"><?php wp_nonce_field( 'yf_seo_tools' ); ?><button class="yl-btn ghost" type="submit" data-yl-confirm="<?php esc_attr_e( 'Make a new key? The old key file stops answering.', 'yalla-flora' ); ?>"><?php esc_html_e( 'New key', 'yalla-flora' ); ?></button></form>
				</div>
				<?php $log = get_option( 'yf_seo_indexnow_log', array() ); ?>
				<?php if ( is_array( $log ) && $log ) : ?>
					<ul class="yf-seo-log">
						<?php foreach ( array_slice( $log, 0, 8 ) as $row ) : ?>
							<li><span class="yl-tag <?php echo in_array( (string) $row['code'], array( '200', '202' ), true ) ? 'ok' : 'w'; ?>"><?php echo esc_html( $row['code'] ); ?></span><span class="yf-seo-log__u"><?php echo esc_html( $row['url'] ); ?></span><span class="yl-mut"><?php echo esc_html( human_time_diff( (int) $row['time'] ) ); ?></span></li>
						<?php endforeach; ?>
					</ul>
				<?php endif; ?>
			<?php else : ?>
				<p class="yl-mut"><?php esc_html_e( 'IndexNow is off (Sitemaps tab).', 'yalla-flora' ); ?></p>
			<?php endif; ?>
		</div>
		<div class="yl-tile yl-card">
			<h2 class="yl-h2"><?php esc_html_e( 'Cache', 'yalla-flora' ); ?></h2>
			<p class="yl-mut"><?php esc_html_e( 'Structured data and sitemaps are kept ready and rebuilt when something changes. Clear them if a change does not show.', 'yalla-flora' ); ?></p>
			<form method="post" action="<?php echo esc_url( $action ); ?>"><input type="hidden" name="action" value="yf_seo_tools"><input type="hidden" name="do" value="cache"><?php wp_nonce_field( 'yf_seo_tools' ); ?><button class="yl-btn" type="submit"><?php esc_html_e( 'Clear the SEO cache', 'yalla-flora' ); ?></button></form>
		</div>
	</div>
	<?php
}

/**
 * Runs a tool.
 */
function yf_seo_handle_tools() {
	yf_seo_admin_guard( 'yf_seo_tools' );
	$do = isset( $_POST['do'] ) ? sanitize_key( wp_unslash( $_POST['do'] ) ) : '';
	switch ( $do ) {
		case 'audit':
			if ( function_exists( 'set_time_limit' ) ) {
				@set_time_limit( 120 ); // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged
			}
			$r = yf_seo_audit_run();
			/* translators: %d: issues */
			yf_seo_admin_back( 'tools', 'ok', sprintf( __( 'Audit done: %d findings.', 'yalla-flora' ), count( $r['issues'] ) ) );
			break;
		case 'fill_desc':
			$types = isset( $_POST['types'] ) ? array_map( 'sanitize_key', (array) wp_unslash( $_POST['types'] ) ) : array();
			$langs = isset( $_POST['langs'] ) ? array_map( 'sanitize_key', (array) wp_unslash( $_POST['langs'] ) ) : array();
			$n     = yf_seo_fill_descriptions( $types, $langs );
			/* translators: %d: count */
			yf_seo_admin_back( 'tools', 'ok', sprintf( _n( '%d description written.', '%d descriptions written.', $n, 'yalla-flora' ), $n ) );
			break;
		case 'fill_alt':
			$n = yf_seo_fill_alts();
			/* translators: %d: count */
			yf_seo_admin_back( 'tools', 'ok', sprintf( _n( '%d image now has alt text.', '%d images now have alt text.', $n, 'yalla-flora' ), $n ) );
			break;
		case 'indexnow_all':
			$urls = array();
			foreach ( yf_seo_sitemap_types() as $type => $t ) {
				foreach ( yf_seo_langs() as $lang ) {
					if ( 'post' === $t['kind'] ) {
						$q = new WP_Query(
							array_merge(
								yf_seo_sitemap_post_args( $type, $lang ),
								array(
									'posts_per_page' => 2000,
									'fields'         => 'ids',
								)
							)
						);
						foreach ( $q->posts as $id ) {
							$urls[] = yf_seo_post_url( (int) $id, $lang );
						}
					} else {
						$terms = get_terms( array_merge( yf_seo_sitemap_term_args( $type, $lang ), array( 'number' => 1000 ) ) );
						foreach ( is_array( $terms ) ? $terms : array() as $term ) {
							$urls[] = yf_seo_term_url( $term, $lang );
						}
					}
				}
			}
			foreach ( yf_seo_langs() as $lang ) {
				$urls[] = yf_seo_lang_url( home_url( '/' ), $lang );
			}
			$code = yf_seo_indexnow_submit( array_slice( array_values( array_unique( $urls ) ), 0, 10000 ) );
			$good = in_array( $code, array( '200', '202' ), true );
			/* translators: 1: addresses, 2: answer */
			yf_seo_admin_back( 'tools', $good ? 'ok' : 'b', sprintf( __( '%1$d addresses sent. Answer: %2$s', 'yalla-flora' ), count( array_unique( $urls ) ), '' !== $code ? $code : __( 'nothing sent (is the site public?)', 'yalla-flora' ) ) );
			break;
		case 'indexnow_key':
			yf_seo_indexnow_new_key();
			yf_seo_admin_back( 'tools', 'ok', __( 'New IndexNow key made.', 'yalla-flora' ) );
			break;
		case 'cache':
			yf_seo_bump();
			yf_seo_redirect_rebuild_map();
			yf_seo_admin_back( 'tools', 'ok', __( 'SEO cache cleared.', 'yalla-flora' ) );
			break;
	}
	yf_seo_admin_back( 'tools', 'b', '' );
}
add_action( 'admin_post_yf_seo_tools', 'yf_seo_handle_tools' );
