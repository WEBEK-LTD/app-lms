<?php
/**
 * Exam orders screen: every order of a single exam (PayPal, Stripe, Razorpay,
 * WooCommerce, by hand), with filters, totals, CSV, and the few changes an
 * admin needs: mark paid (money received outside), refunded or cancelled
 * (access ends; the money itself is returned at the gateway), and giving
 * access by hand.
 *
 * @package YallaExams
 */

namespace YallaExams\Payments;

use YallaExams\Core\Admin;
use YallaExams\Core\UI;
use YallaExams\Models\Exam;
use YallaExams\Models\Order;

defined( 'ABSPATH' ) || exit;

final class Orders_Screen {

	const VIEW = 'exams-orders';

	public function register() {
		add_filter( 'yalla_exams_admin_views', array( $this, 'view' ) );
		add_action( 'admin_post_yalla_exams_order', array( $this, 'act' ) );
		add_action( 'admin_post_yalla_exams_order_grant', array( $this, 'grant' ) );
		add_action( 'admin_post_yalla_exams_orders_csv', array( $this, 'csv' ) );
	}

	public function view( $views ) {
		$views[ self::VIEW ] = array(
			'label'    => __( 'Exam orders', 'yalla-exams' ),
			'icon'     => 'receipt',
			'cap'      => 'manage_yalla_exams',
			'render'   => array( __CLASS__, 'render' ),
			'licensed' => false,
		);
		return $views;
	}

	public static function statuses() {
		return array(
			'pending'   => array( __( 'Waiting for payment', 'yalla-exams' ), 'w' ),
			'paid'      => array( __( 'Paid', 'yalla-exams' ), 'ok' ),
			'used'      => array( __( 'Used', 'yalla-exams' ), '' ),
			'refunded'  => array( __( 'Refunded', 'yalla-exams' ), 'b' ),
			'failed'    => array( __( 'Failed', 'yalla-exams' ), 'b' ),
			'cancelled' => array( __( 'Cancelled', 'yalla-exams' ), '' ),
		);
	}

	public static function providers() {
		return array(
			'stripe'      => 'Stripe',
			'paypal'      => 'PayPal',
			'razorpay'    => 'Razorpay',
			'woocommerce' => 'WooCommerce',
			'manual'      => __( 'By hand', 'yalla-exams' ),
		);
	}

	/** The filters of the current request. */
	private static function filters() {
		// phpcs:disable WordPress.Security.NonceVerification -- reading list filters.
		$st = isset( $_GET['status'] ) ? sanitize_key( wp_unslash( $_GET['status'] ) ) : '';
		$pr = isset( $_GET['provider'] ) ? sanitize_key( wp_unslash( $_GET['provider'] ) ) : '';
		$f  = array(
			'status'   => isset( self::statuses()[ $st ] ) ? $st : '',
			'provider' => isset( self::providers()[ $pr ] ) ? $pr : '',
			'exam'     => isset( $_GET['exam'] ) ? absint( $_GET['exam'] ) : 0,
			's'        => isset( $_GET['s'] ) ? mb_substr( sanitize_text_field( wp_unslash( $_GET['s'] ) ), 0, 100 ) : '',
			'p'        => isset( $_GET['p'] ) ? max( 1, absint( $_GET['p'] ) ) : 1,
		);
		// phpcs:enable
		return $f;
	}

	/**
	 * Orders matching filters.
	 *
	 * @param array $f      Filters.
	 * @param int   $limit  Rows (0 = all).
	 * @param int   $offset Offset.
	 * @return array{rows:array,total:int}
	 */
	public static function query( array $f, $limit = 20, $offset = 0 ) {
		global $wpdb;
		$t     = Order::table();
		$where = array( '1=1' );
		$args  = array();
		foreach ( array( 'status', 'provider' ) as $k ) {
			if ( '' !== $f[ $k ] ) {
				$where[] = "{$k} = %s";
				$args[]  = $f[ $k ];
			}
		}
		if ( $f['exam'] ) {
			$where[] = 'exam_id = %d';
			$args[]  = (int) $f['exam'];
		}
		if ( '' !== $f['s'] ) {
			$like    = '%' . $wpdb->esc_like( $f['s'] ) . '%';
			$where[] = '(email LIKE %s OR name LIKE %s OR external_id LIKE %s OR id = %d)';
			array_push( $args, $like, $like, $like, (int) $f['s'] );
		}
		$w     = implode( ' AND ', $where );
		$sql_c = "SELECT COUNT(*) FROM {$t} WHERE {$w}";
		$sql   = "SELECT * FROM {$t} WHERE {$w} ORDER BY id DESC" . ( $limit ? $wpdb->prepare( ' LIMIT %d OFFSET %d', $limit, $offset ) : '' );
		// phpcs:disable WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.NotPrepared, WordPress.DB.PreparedSQLPlaceholders -- table from the model, conditions built from placeholders above.
		$total = (int) $wpdb->get_var( $args ? $wpdb->prepare( $sql_c, $args ) : $sql_c );
		$rows  = $wpdb->get_results( $args ? $wpdb->prepare( $sql, $args ) : $sql, ARRAY_A );
		// phpcs:enable
		$out = array();
		foreach ( (array) $rows as $r ) {
			$out[] = Order::get( (int) $r['id'] );
		}
		return array(
			'rows'  => array_filter( $out ),
			'total' => $total,
		);
	}

	/** Counts per status, and paid money per currency (last 30 days and all time). */
	public static function totals() {
		global $wpdb;
		$t = Order::table();
		// phpcs:disable WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.NotPrepared -- table from the model.
		$counts = $wpdb->get_results( 'SELECT status, COUNT(*) n FROM ' . $t . ' GROUP BY status', ARRAY_A );
		$money  = $wpdb->get_results(
			$wpdb->prepare( 'SELECT currency, SUM(amount) total, SUM(CASE WHEN updated_at >= %s THEN amount ELSE 0 END) recent, COUNT(*) n FROM ' . $t . " WHERE status IN ('paid','used') GROUP BY currency ORDER BY total DESC", gmdate( 'Y-m-d H:i:s', time() - 30 * DAY_IN_SECONDS ) ),
			ARRAY_A
		);
		// phpcs:enable
		$c = array();
		foreach ( (array) $counts as $r ) {
			$c[ $r['status'] ] = (int) $r['n'];
		}
		return array(
			'counts' => $c,
			'money'  => (array) $money,
		);
	}

	/** Exams that have orders, for the filter. */
	private static function exams_with_orders() {
		global $wpdb;
		$ids = $wpdb->get_col( 'SELECT DISTINCT exam_id FROM ' . Order::table() . ' ORDER BY exam_id DESC LIMIT 300' ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.NotPrepared -- table from the model.
		$out = array();
		foreach ( (array) $ids as $id ) {
			$out[ (int) $id ] = get_the_title( (int) $id );
		}
		return $out;
	}

	public static function render() {
		\YallaExams\Integrations\Screen::assets();
		$f       = self::filters();
		$per     = Admin::per_page();
		$res     = self::query( $f, $per, ( $f['p'] - 1 ) * $per );
		$tot     = self::totals();
		$st      = self::statuses();
		$keep    = array_filter(
			array(
				'provider' => $f['provider'],
				'exam'     => $f['exam'],
				's'        => $f['s'],
			)
		);
		$ro      = ! yalla_exams()->gate()->can_write();
		$all     = array_sum( $tot['counts'] );
		$top     = $tot['money'] ? $tot['money'][0] : null;
		$csv     = wp_nonce_url( add_query_arg( array_merge( array( 'action' => 'yalla_exams_orders_csv' ), $keep, array_filter( array( 'status' => $f['status'] ) ) ), admin_url( 'admin-post.php' ) ), 'yalla_exams_orders_csv' );
		$waiting = (int) ( $tot['counts']['pending'] ?? 0 );
		?>
<div class="yl-hd"><div><div class="yl-mut" style="font-size:14px"><?php esc_html_e( 'Payments', 'yalla-exams' ); ?></div><h1 class="yl-h1"><?php esc_html_e( 'Exam orders', 'yalla-exams' ); ?></h1></div>
<div class="yw-acts">
		<?php if ( Admin::can_open( 'exams-integrations' ) ) : ?>
	<a class="yl-btn" href="<?php echo esc_url( Admin::url( 'exams-integrations', array( 'tab' => 'payments' ) ) ); ?>"><?php UI::e_icon( 'settings', 15 ); ?><?php esc_html_e( 'Payment settings', 'yalla-exams' ); ?></a>
		<?php endif; ?>
	<a class="yl-btn" href="<?php echo esc_url( $csv ); ?>"><?php UI::e_icon( 'download', 15 ); ?><?php esc_html_e( 'CSV', 'yalla-exams' ); ?></a>
		<?php if ( ! $ro ) : ?>
	<button class="yl-btn pri" type="button" data-yw-open="grant"><?php UI::e_icon( 'plus', 15 ); ?><?php esc_html_e( 'Give access', 'yalla-exams' ); ?></button>
		<?php endif; ?>
</div></div>

<div class="yl-kpi">
	<div class="yl-tile"><div class="k"><?php esc_html_e( 'Paid, last 30 days', 'yalla-exams' ); ?><?php UI::e_icon( 'credit-card', 16 ); ?></div><b dir="ltr"><?php echo esc_html( $top ? Money::format( (float) $top['recent'], $top['currency'] ) : Money::format( 0, Money::site_currency() ) ); ?></b><small>
		<?php
		/* translators: %s: amount */
		echo esc_html( $top ? sprintf( __( '%s in all', 'yalla-exams' ), Money::format( (float) $top['total'], $top['currency'] ) ) : __( 'No payments yet', 'yalla-exams' ) );
		?>
	</small></div>
	<div class="yl-tile"><div class="k"><?php esc_html_e( 'Paid orders', 'yalla-exams' ); ?><?php UI::e_icon( 'circle-check', 16 ); ?></div><b><?php echo esc_html( number_format_i18n( (int) ( $tot['counts']['paid'] ?? 0 ) + (int) ( $tot['counts']['used'] ?? 0 ) ) ); ?></b><small><?php echo esc_html( sprintf( /* translators: %s: number */ __( '%s used up', 'yalla-exams' ), number_format_i18n( (int) ( $tot['counts']['used'] ?? 0 ) ) ) ); ?></small></div>
	<div class="yl-tile"><div class="k"><?php esc_html_e( 'Waiting for payment', 'yalla-exams' ); ?><?php UI::e_icon( 'clock', 16 ); ?></div><b><?php echo esc_html( number_format_i18n( $waiting ) ); ?></b><small><?php esc_html_e( 'Started but not paid', 'yalla-exams' ); ?></small></div>
	<div class="yl-tile"><div class="k"><?php esc_html_e( 'Refunded', 'yalla-exams' ); ?><?php UI::e_icon( 'rotate-ccw', 16 ); ?></div><b><?php echo esc_html( number_format_i18n( (int) ( $tot['counts']['refunded'] ?? 0 ) ) ); ?></b><small><?php esc_html_e( 'Access ended', 'yalla-exams' ); ?></small></div>
</div>

		<?php if ( ! $ro ) : ?>
<form class="yl-tile yl-card yw-grant" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" data-yw-panel="grant" hidden>
	<input type="hidden" name="action" value="yalla_exams_order_grant">
			<?php wp_nonce_field( 'yalla_exams_order_grant' ); ?>
	<h2 class="yl-h2"><?php esc_html_e( 'Give access to an exam', 'yalla-exams' ); ?></h2>
	<p class="yl-mut"><?php esc_html_e( 'For someone who paid another way. It shows here as an order made by hand.', 'yalla-exams' ); ?></p>
	<div class="yw-row">
		<label><span><?php esc_html_e( 'Email of the account', 'yalla-exams' ); ?></span><input class="yl-field" type="email" name="email" required dir="ltr" autocomplete="off"></label>
		<label><span><?php esc_html_e( 'Exam ID', 'yalla-exams' ); ?></span><input class="yl-field" type="number" name="exam" min="1" required value="<?php echo $f['exam'] ? (int) $f['exam'] : ''; ?>"></label>
		<label><span><?php esc_html_e( 'Access', 'yalla-exams' ); ?></span><select class="yl-field" name="terms">
			<?php foreach ( Fields::terms() as $k => $l ) : ?>
			<option value="<?php echo esc_attr( $k ); ?>"><?php echo esc_html( $l ); ?></option>
			<?php endforeach; ?>
		</select></label>
		<label><span><?php esc_html_e( 'Attempts or months', 'yalla-exams' ); ?></span><input class="yl-field" type="number" name="n" min="1" value="1"></label>
	</div>
	<div class="yw-foot"><button class="yl-btn ghost" type="button" data-yw-open="grant"><?php esc_html_e( 'Cancel', 'yalla-exams' ); ?></button><button class="yl-btn pri" type="submit"><?php UI::e_icon( 'check', 15 ); ?><?php esc_html_e( 'Give access', 'yalla-exams' ); ?></button></div>
</form>
		<?php endif; ?>

<div class="yl-tabsbar">
<nav class="yl-ptabs" aria-label="<?php esc_attr_e( 'Order status', 'yalla-exams' ); ?>">
	<a class="<?php echo '' === $f['status'] ? 'on' : ''; ?>" href="<?php echo esc_url( Admin::url( self::VIEW, $keep ) ); ?>"<?php echo '' === $f['status'] ? ' aria-current="page"' : ''; ?>><?php esc_html_e( 'All', 'yalla-exams' ); ?><span><?php echo esc_html( number_format_i18n( $all ) ); ?></span></a>
		<?php
		foreach ( $st as $k => $s ) :
			if ( empty( $tot['counts'][ $k ] ) && $f['status'] !== $k ) {
				continue;
			}
			?>
	<a class="<?php echo $f['status'] === $k ? 'on' : ''; ?>" href="<?php echo esc_url( Admin::url( self::VIEW, $keep + array( 'status' => $k ) ) ); ?>"<?php echo $f['status'] === $k ? ' aria-current="page"' : ''; ?>><?php echo esc_html( $s[0] ); ?><span><?php echo esc_html( number_format_i18n( (int) ( $tot['counts'][ $k ] ?? 0 ) ) ); ?></span></a>
		<?php endforeach; ?>
</nav>
<form class="yw-filter" method="get" action="<?php echo esc_url( admin_url( 'admin.php' ) ); ?>" role="search">
		<?php echo UI::query_fields( Admin::url( self::VIEW ), array() ); // phpcs:ignore WordPress.Security.EscapeOutput -- hidden inputs, escaped. ?>
		<?php if ( '' !== $f['status'] ) : ?>
	<input type="hidden" name="status" value="<?php echo esc_attr( $f['status'] ); ?>">
		<?php endif; ?>
	<select class="yl-field" name="provider" aria-label="<?php esc_attr_e( 'Paid with', 'yalla-exams' ); ?>">
		<option value=""><?php esc_html_e( 'Any way to pay', 'yalla-exams' ); ?></option>
		<?php foreach ( self::providers() as $k => $l ) : ?>
		<option value="<?php echo esc_attr( $k ); ?>" <?php selected( $f['provider'], $k ); ?>><?php echo esc_html( $l ); ?></option>
		<?php endforeach; ?>
	</select>
	<select class="yl-field" name="exam" aria-label="<?php esc_attr_e( 'Exam', 'yalla-exams' ); ?>">
		<option value="0"><?php esc_html_e( 'Every exam', 'yalla-exams' ); ?></option>
		<?php foreach ( self::exams_with_orders() as $id => $title ) : ?>
		<option value="<?php echo (int) $id; ?>" <?php selected( $f['exam'], $id ); ?>><?php echo esc_html( '' !== $title ? $title : '#' . $id ); ?></option>
		<?php endforeach; ?>
	</select>
	<input class="yl-field" type="search" name="s" value="<?php echo esc_attr( $f['s'] ); ?>" placeholder="<?php esc_attr_e( 'Email, name or payment ID', 'yalla-exams' ); ?>" aria-label="<?php esc_attr_e( 'Search orders', 'yalla-exams' ); ?>">
	<button class="yl-btn" type="submit"><?php UI::e_icon( 'search', 15 ); ?><span class="yl-hide-sm"><?php esc_html_e( 'Filter', 'yalla-exams' ); ?></span></button>
</form>
</div>

		<?php if ( ! $res['rows'] ) : ?>
<div class="yl-tile yl-card yl-empty yl-empty-lg"><span class="yl-empty-ic"><?php UI::e_icon( 'receipt', 26 ); ?></span><b><?php esc_html_e( 'No orders here', 'yalla-exams' ); ?></b><?php esc_html_e( 'When someone buys a single exam, the order shows up here.', 'yalla-exams' ); ?></div>
			<?php
			return;
		endif;
		?>
<div class="yl-tile">
<div class="yl-tbl-wrap"><table class="yl-tbl yw-orders">
<thead><tr><th><?php esc_html_e( 'Order', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Buyer', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Exam and access', 'yalla-exams' ); ?></th><th class="num"><?php esc_html_e( 'Amount', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Status', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Date', 'yalla-exams' ); ?></th><th aria-label="<?php esc_attr_e( 'Actions', 'yalla-exams' ); ?>"></th></tr></thead>
<tbody>
		<?php foreach ( $res['rows'] as $o ) : ?>
			<?php
			$sx    = $st[ $o['status'] ] ?? array( $o['status'], '' );
			$exam  = get_the_title( (int) $o['exam_id'] );
			$terms = array(
				'terms'    => $o['terms'],
				'attempts' => (int) ( $o['meta']['attempts'] ?? 1 ),
				'period'   => (int) ( $o['meta']['period'] ?? 1 ),
				'unit'     => (string) ( $o['meta']['unit'] ?? 'month' ),
			);
			$left  = '';
			if ( in_array( $o['terms'], array( 'count', 'onetime' ), true ) && null !== $o['remaining'] && 'paid' === $o['status'] ) {
				/* translators: %d: attempts left */
				$left = sprintf( _n( '%d left', '%d left', (int) $o['remaining'], 'yalla-exams' ), (int) $o['remaining'] );
			} elseif ( 'period' === $o['terms'] && $o['period_end'] ) {
				/* translators: %s: date */
				$left = sprintf( __( 'until %s', 'yalla-exams' ), wp_date( get_option( 'date_format' ), strtotime( $o['period_end'] . ' UTC' ) ) );
			}
			$err = 'amount' === ( $o['meta']['error'] ?? '' ) ? sprintf( /* translators: %s: amount */ __( 'Paid %s, which doesn’t match', 'yalla-exams' ), (string) ( $o['meta']['reported'] ?? '' ) ) : '';
			?>
<tr>
<td><b dir="ltr">#<?php echo (int) $o['id']; ?></b><span class="yw-sub"><?php echo esc_html( self::providers()[ $o['provider'] ] ?? $o['provider'] ); ?><?php echo '' !== (string) $o['external_id'] ? ' · <code dir="ltr">' . esc_html( mb_strimwidth( (string) $o['external_id'], 0, 22, '…' ) ) . '</code>' : ''; ?></span></td>
<td><?php echo $o['user_id'] ? '<a href="' . esc_url( get_edit_user_link( (int) $o['user_id'] ) ) . '">' . esc_html( '' !== $o['name'] ? $o['name'] : $o['email'] ) . '</a>' : esc_html( '' !== $o['name'] ? $o['name'] : '—' ); ?><span class="yw-sub" dir="ltr"><?php echo esc_html( $o['email'] ); ?></span></td>
<td><a href="<?php echo esc_url( Admin::url( self::VIEW, array( 'exam' => (int) $o['exam_id'] ) ) ); ?>"><?php echo esc_html( '' !== $exam ? $exam : '#' . (int) $o['exam_id'] ); ?></a><span class="yw-sub"><?php echo esc_html( Paywall::terms_line( $terms ) . ( '' !== $left ? ' · ' . $left : '' ) ); ?></span></td>
<td class="num" dir="ltr"><?php echo esc_html( Money::format( (float) $o['amount'], $o['currency'] ) ); ?></td>
<td><span class="yl-tag <?php echo esc_attr( $sx[1] ); ?>"><?php echo esc_html( $sx[0] ); ?></span><?php echo '' !== $err ? '<span class="yw-sub yw-bad">' . esc_html( $err ) . '</span>' : ''; ?></td>
<td class="yw-when"><?php echo esc_html( wp_date( get_option( 'date_format' ), strtotime( $o['created_at'] . ' UTC' ) ) ); ?><small><?php echo esc_html( wp_date( get_option( 'time_format' ), strtotime( $o['created_at'] . ' UTC' ) ) ); ?></small></td>
<td class="yw-act-cell">
			<?php if ( ! $ro ) : ?>
<div class="yw-row-acts"><?php echo self::action_buttons( $o ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside. ?></div>
			<?php endif; ?>
</td>
</tr>
		<?php endforeach; ?>
</tbody></table></div>
</div>
		<?php
		$pages = (int) ceil( $res['total'] / $per );
		if ( $pages > 1 ) :
			$base = $keep + array_filter( array( 'status' => $f['status'] ) );
			?>
<div class="yl-pager">
			<?php if ( $f['p'] > 1 ) : ?>
	<a class="yl-btn" href="<?php echo esc_url( Admin::url( self::VIEW, $base + array( 'p' => $f['p'] - 1 ) ) ); ?>"><?php esc_html_e( 'Previous', 'yalla-exams' ); ?></a>
	<?php endif; ?>
	<span class="yl-mut"><?php echo esc_html( sprintf( /* translators: 1: page 2: pages */ __( 'Page %1$s of %2$s', 'yalla-exams' ), number_format_i18n( $f['p'] ), number_format_i18n( $pages ) ) ); ?></span>
			<?php if ( $f['p'] < $pages ) : ?>
	<a class="yl-btn" href="<?php echo esc_url( Admin::url( self::VIEW, $base + array( 'p' => $f['p'] + 1 ) ) ); ?>"><?php esc_html_e( 'Next', 'yalla-exams' ); ?></a>
	<?php endif; ?>
</div>
			<?php
		endif;
	}

	/** The row's buttons (small forms, one action each). */
	private static function action_buttons( array $o ) {
		$acts = array();
		if ( in_array( $o['status'], array( 'pending', 'failed', 'cancelled' ), true ) ) {
			$acts['paid'] = array( 'circle-check', __( 'Mark paid', 'yalla-exams' ), __( 'Mark this order paid? The buyer gets access now.', 'yalla-exams' ) );
		}
		if ( in_array( $o['status'], array( 'paid', 'used' ), true ) ) {
			$acts['refunded'] = array( 'rotate-ccw', __( 'Mark refunded', 'yalla-exams' ), __( 'Mark this order refunded? Access ends now. Return the money at the payment provider yourself.', 'yalla-exams' ) );
		}
		if ( 'pending' === $o['status'] ) {
			$acts['cancelled'] = array( 'x', __( 'Cancel', 'yalla-exams' ), __( 'Cancel this order?', 'yalla-exams' ) );
		}
		$out = '';
		foreach ( $acts as $k => $a ) {
			$out .= '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '" data-yw-confirm="' . esc_attr( $a[2] ) . '"><input type="hidden" name="action" value="yalla_exams_order"><input type="hidden" name="order" value="' . (int) $o['id'] . '"><input type="hidden" name="to" value="' . esc_attr( $k ) . '">' . wp_nonce_field( 'yalla_exams_order', '_wpnonce', true, false ) . '<button class="yl-btn yl-icon-btn" type="submit" title="' . esc_attr( $a[1] ) . '" aria-label="' . esc_attr( $a[1] . ' #' . (int) $o['id'] ) . '">' . UI::icon( $a[0], 15 ) . '</button></form>';
		}
		return $out;
	}

	/** May the current user change orders? */
	private static function guard() {
		if ( ! current_user_can( 'manage_yalla_exams' ) ) {
			wp_die( esc_html__( 'You can’t do that.', 'yalla-exams' ), 403 );
		}
		if ( ! yalla_exams()->gate()->can_write() ) {
			Admin::flash( array( 'b', __( 'Your Yallapp plan for Yalla Exams isn’t active, so orders can’t be changed.', 'yalla-exams' ) ) );
			self::back();
		}
	}

	private static function back() {
		$to = wp_get_referer();
		wp_safe_redirect( $to ? $to : Admin::url( self::VIEW ) );
		exit;
	}

	/** admin-post: mark paid / refunded / cancelled. */
	public function act() {
		check_admin_referer( 'yalla_exams_order' );
		self::guard();
		$id = isset( $_POST['order'] ) ? absint( $_POST['order'] ) : 0;
		$to = isset( $_POST['to'] ) ? sanitize_key( wp_unslash( $_POST['to'] ) ) : '';
		$o  = Order::get( $id );
		if ( ! $o ) {
			self::back();
		}
		if ( 'paid' === $to ) {
			// Money taken outside the gateway: the order's own amount.
			$meta = array( 'by_hand' => get_current_user_id() );
			$ok   = Orders::paid( $id, (string) $o['external_id'], (float) $o['amount'], (string) $o['currency'], $meta );
			Admin::flash( is_wp_error( $ok ) ? array( 'b', $ok->get_error_message() ) : array( 'ok', __( 'Order marked paid.', 'yalla-exams' ) ) );
		} elseif ( in_array( $to, array( 'refunded', 'cancelled' ), true ) ) {
			Orders::close( $id, $to );
			Admin::flash( array( 'ok', 'refunded' === $to ? __( 'Order marked refunded.', 'yalla-exams' ) : __( 'Order cancelled.', 'yalla-exams' ) ) );
		}
		self::back();
	}

	/** admin-post: access given by hand. */
	public function grant() {
		check_admin_referer( 'yalla_exams_order_grant' );
		self::guard();
		$email = isset( $_POST['email'] ) ? sanitize_email( wp_unslash( $_POST['email'] ) ) : '';
		$exam  = isset( $_POST['exam'] ) ? absint( $_POST['exam'] ) : 0;
		$terms = isset( $_POST['terms'] ) ? sanitize_key( wp_unslash( $_POST['terms'] ) ) : 'lifetime';
		$n     = isset( $_POST['n'] ) ? max( 1, min( 1000, absint( $_POST['n'] ) ) ) : 1;
		$u     = $email ? get_user_by( 'email', $email ) : null;
		if ( ! $u || Exam::TYPE !== get_post_type( $exam ) ) {
			Admin::flash( array( 'b', ! $u ? __( 'No account uses that email.', 'yalla-exams' ) : __( 'No exam has that ID.', 'yalla-exams' ) ) );
			self::back();
		}
		$terms = isset( Fields::terms()[ $terms ] ) ? $terms : 'lifetime';
		$id    = Order::create(
			array(
				'exam_id'  => $exam,
				'user_id'  => (int) $u->ID,
				'email'    => (string) $u->user_email,
				'name'     => (string) $u->display_name,
				'provider' => 'manual',
				'amount'   => 0,
				'currency' => Money::site_currency(),
				'terms'    => $terms,
				'status'   => 'pending',
				'meta'     => array(
					'by_hand'  => get_current_user_id(),
					'period'   => $n,
					'unit'     => 'month',
					'attempts' => $n,
				),
			)
		);
		Orders::paid( $id, 'manual-' . $id, 0, Money::site_currency() );
		Admin::flash( array( 'ok', sprintf( /* translators: 1: person 2: exam */ __( '%1$s can now take %2$s.', 'yalla-exams' ), $u->display_name, get_the_title( $exam ) ) ) );
		wp_safe_redirect( Admin::url( self::VIEW ) );
		exit;
	}

	/** admin-post: the orders in the filters, as CSV. */
	public function csv() {
		if ( ! current_user_can( 'manage_yalla_exams' ) ) {
			wp_die( esc_html__( 'You can’t do that.', 'yalla-exams' ), 403 );
		}
		check_admin_referer( 'yalla_exams_orders_csv' );
		$res = self::query( self::filters(), 0 );
		nocache_headers();
		header( 'Content-Type: text/csv; charset=utf-8' );
		header( 'Content-Disposition: attachment; filename="exam-orders-' . gmdate( 'Y-m-d' ) . '.csv"' );
		$out = fopen( 'php://output', 'w' ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fopen -- streaming the download.
		fwrite( $out, "\xEF\xBB\xBF" ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fwrite
		fputcsv( $out, array( 'id', 'exam_id', 'exam', 'user_id', 'name', 'email', 'provider', 'amount', 'currency', 'terms', 'remaining', 'period_end', 'status', 'payment_id', 'created_at', 'updated_at' ) );
		foreach ( $res['rows'] as $o ) {
			fputcsv(
				$out,
				array_map(
					array( __CLASS__, 'cell' ),
					array( $o['id'], $o['exam_id'], get_the_title( (int) $o['exam_id'] ), $o['user_id'], $o['name'], $o['email'], $o['provider'], Money::plain( $o['amount'], $o['currency'] ), $o['currency'], $o['terms'], $o['remaining'], $o['period_end'], $o['status'], $o['external_id'], $o['created_at'], $o['updated_at'] )
				)
			);
		}
		fclose( $out ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fclose
		exit;
	}

	/** A CSV cell that a spreadsheet won't run as a formula. */
	public static function cell( $v ) {
		$v = (string) $v;
		return '' !== $v && in_array( $v[0], array( '=', '+', '-', '@', "\t", "\r" ), true ) && ! is_numeric( $v ) ? "'" . $v : $v;
	}
}
