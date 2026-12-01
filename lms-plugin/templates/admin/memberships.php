<?php
/**
 * Yalla Admin › Memberships: members (filter by plan, status and name) and
 * the plans themselves (what they include, period, price; each one is sold as
 * a WooCommerce product).
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Admin\Yalla_Admin;
use YallaLMS\Core\Installer;
use YallaLMS\Courses\Post_Types;
use YallaLMS\Payments\Memberships;
use YallaLMS\Payments\Currency;
use YallaLMS\Payments\WooCommerce;

defined( 'ABSPATH' ) || exit;

// phpcs:disable WordPress.Security.NonceVerification.Recommended -- read-only filters.
$tab     = isset( $_GET['tab'] ) && 'plans' === $_GET['tab'] ? 'plans' : 'members';
$edit    = isset( $_GET['plan'] ) ? sanitize_key( $_GET['plan'] ) : '';
$f_plan  = isset( $_GET['p'] ) ? absint( $_GET['p'] ) : 0;
$f_state = isset( $_GET['st'] ) ? sanitize_key( $_GET['st'] ) : '';
$f_s     = isset( $_GET['s'] ) ? sanitize_text_field( wp_unslash( $_GET['s'] ) ) : '';
// phpcs:enable
$all   = Memberships::plans( true );
$names = array(
	'active'    => __( 'Active', 'yalla-lms' ),
	'on_hold'   => __( 'On hold', 'yalla-lms' ),
	'expired'   => __( 'Ended', 'yalla-lms' ),
	'cancelled' => __( 'Cancelled', 'yalla-lms' ),
);
$tone  = array(
	'active'    => 'ok',
	'on_hold'   => 'w',
	'expired'   => '',
	'cancelled' => 'b',
);
?>
<div class="yl-hd">
<div><div class="yl-mut" style="font-size:14px"><?php esc_html_e( 'Store', 'yalla-lms' ); ?></div><h1 class="yl-h1"><?php esc_html_e( 'Memberships', 'yalla-lms' ); ?></h1></div>
<div style="display:flex;gap:8px;flex-wrap:wrap">
	<a class="yl-btn" href="<?php echo esc_url( Yalla_Admin::url( 'settings', array( 'tab' => 'monetization' ) ) ); ?>"><?php UI::e_icon( 'settings', 15 ); ?><?php esc_html_e( 'Renewal settings', 'yalla-lms' ); ?></a>
	<a class="yl-btn pri" href="
	<?php
	echo esc_url(
		Yalla_Admin::url(
			'memberships',
			array(
				'tab'  => 'plans',
				'plan' => 'new',
			)
		)
	);
	?>
	"><?php UI::e_icon( 'plus', 16 ); ?><?php esc_html_e( 'New plan', 'yalla-lms' ); ?></a>
</div>
</div>
<?php if ( ! WooCommerce::active() ) : ?>
<div class="yl-alert w"><?php UI::e_icon( 'info', 17 ); ?><div><?php esc_html_e( 'Plans are sold through WooCommerce. Activate it to put them on sale.', 'yalla-lms' ); ?></div></div>
<?php elseif ( Memberships::wcs() ) : ?>
<div class="yl-alert"><?php UI::e_icon( 'repeat', 17 ); ?><div><?php esc_html_e( 'WooCommerce Subscriptions is active: plans with a period are sold as subscription products, and their renewals and cancellations follow it.', 'yalla-lms' ); ?></div></div>
<?php endif; ?>

<div class="yl-tabsbar">
<nav class="yl-ptabs" aria-label="<?php esc_attr_e( 'Memberships', 'yalla-lms' ); ?>">
	<a class="<?php echo 'members' === $tab ? 'on' : ''; ?>" href="<?php echo esc_url( Yalla_Admin::url( 'memberships' ) ); ?>"><?php esc_html_e( 'Members', 'yalla-lms' ); ?></a>
	<a class="<?php echo 'plans' === $tab ? 'on' : ''; ?>" href="<?php echo esc_url( Yalla_Admin::url( 'memberships', array( 'tab' => 'plans' ) ) ); ?>"><?php esc_html_e( 'Plans', 'yalla-lms' ); ?> <span><?php echo esc_html( (string) count( $all ) ); ?></span></a>
</nav>
<?php if ( 'members' === $tab ) : ?>
<form class="yl-inline" method="get" action="<?php echo esc_url( admin_url( 'admin.php' ) ); ?>">
	<input type="hidden" name="page" value="yalla"><input type="hidden" name="view" value="memberships">
	<select class="yl-field" name="p" aria-label="<?php esc_attr_e( 'Plan', 'yalla-lms' ); ?>"><option value="0"><?php esc_html_e( 'All plans', 'yalla-lms' ); ?></option>
	<?php foreach ( $all as $p ) : ?>
		<option value="<?php echo esc_attr( (string) $p['id'] ); ?>" <?php selected( $f_plan, $p['id'] ); ?>><?php echo esc_html( $p['title'] ); ?></option>
	<?php endforeach; ?>
	</select>
	<select class="yl-field" name="st" aria-label="<?php esc_attr_e( 'Status', 'yalla-lms' ); ?>"><option value=""><?php esc_html_e( 'Any status', 'yalla-lms' ); ?></option>
	<?php foreach ( $names as $k => $label ) : ?>
		<option value="<?php echo esc_attr( $k ); ?>" <?php selected( $f_state, $k ); ?>><?php echo esc_html( $label ); ?></option>
	<?php endforeach; ?>
	</select>
	<input class="yl-field" type="search" name="s" value="<?php echo esc_attr( $f_s ); ?>" placeholder="<?php esc_attr_e( 'Name or email', 'yalla-lms' ); ?>" aria-label="<?php esc_attr_e( 'Search members', 'yalla-lms' ); ?>">
	<button class="yl-btn" type="submit"><?php UI::e_icon( 'filter', 15 ); ?><?php esc_html_e( 'Filter', 'yalla-lms' ); ?></button>
</form>
<?php endif; ?>
</div>

<?php
if ( 'plans' === $tab && '' !== $edit ) :
	$plan = 'new' === $edit ? null : Memberships::plan( absint( $edit ) );
	$p    = $plan ? $plan : array_merge(
		Memberships::defaults(),
		array(
			'id'          => 0,
			'title'       => '',
			'description' => '',
			'status'      => 'publish',
		)
	);
	$cats = get_terms(
		array(
			'taxonomy'   => Post_Types::CATEGORY,
			'hide_empty' => false,
		)
	);
	$crs  = get_posts(
		array(
			'post_type'      => Post_Types::COURSE,
			'post_status'    => array( 'publish', 'draft', 'pending', 'private' ),
			'posts_per_page' => 300, // phpcs:ignore WordPress.WP.PostsPerPage.posts_per_page_posts_per_page -- every course, to pick from.
			'orderby'        => 'title',
			'order'          => 'ASC',
		)
	);
	?>
<form class="yl-tile yl-card" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
	<input type="hidden" name="action" value="yalla_plan_save"><input type="hidden" name="id" value="<?php echo esc_attr( (string) $p['id'] ); ?>"><?php wp_nonce_field( 'yalla_plan_save' ); ?>
	<div class="yl-h2"><?php echo $plan ? esc_html__( 'Edit plan', 'yalla-lms' ) : esc_html__( 'New plan', 'yalla-lms' ); ?><a href="<?php echo esc_url( Yalla_Admin::url( 'memberships', array( 'tab' => 'plans' ) ) ); ?>"><?php esc_html_e( 'Cancel', 'yalla-lms' ); ?></a></div>
	<div class="yl-lrow">
	<div class="yl-lf"><label class="yl-lab2" for="yl-plan-title"><?php esc_html_e( 'Name', 'yalla-lms' ); ?></label><input class="yl-field" id="yl-plan-title" name="plan[title]" required value="<?php echo esc_attr( $p['title'] ); ?>"></div>
	<div class="yl-lf"><label class="yl-lab2" for="yl-plan-status"><?php esc_html_e( 'Status', 'yalla-lms' ); ?></label><select class="yl-field" id="yl-plan-status" name="plan[status]"><option value="publish" <?php selected( $p['status'], 'publish' ); ?>><?php esc_html_e( 'On sale (with a price)', 'yalla-lms' ); ?></option><option value="draft" <?php selected( $p['status'], 'draft' ); ?>><?php esc_html_e( 'Draft', 'yalla-lms' ); ?></option></select></div>
	</div>
	<div class="yl-lf" style="margin-top:12px"><label class="yl-lab2" for="yl-plan-desc"><?php esc_html_e( 'Description', 'yalla-lms' ); ?></label><textarea class="yl-field" id="yl-plan-desc" name="plan[description]" rows="3"><?php echo esc_textarea( $p['description'] ); ?></textarea></div>
	<div class="yl-lf" style="margin-top:12px"><span class="yl-lab2"><?php esc_html_e( 'Includes', 'yalla-lms' ); ?></span>
	<div class="yl-seg" role="radiogroup" aria-label="<?php esc_attr_e( 'Includes', 'yalla-lms' ); ?>">
	<?php
	foreach ( array(
		'all'        => __( 'All courses', 'yalla-lms' ),
		'categories' => __( 'Chosen categories', 'yalla-lms' ),
		'courses'    => __( 'Chosen courses', 'yalla-lms' ),
	) as $k => $label ) :
		?>
		<label><input type="radio" name="plan[scope]" value="<?php echo esc_attr( $k ); ?>" <?php checked( $p['scope'], $k ); ?>><span><?php echo esc_html( $label ); ?></span></label>
	<?php endforeach; ?>
	</div></div>
	<div class="yl-lrow" style="margin-top:12px">
	<div class="yl-lf"><label class="yl-lab2" for="yl-plan-cats"><?php esc_html_e( 'Categories', 'yalla-lms' ); ?> <span class="yl-mut" style="font-weight:500"><?php esc_html_e( 'for “Chosen categories”', 'yalla-lms' ); ?></span></label>
	<select class="yl-field" id="yl-plan-cats" name="plan[categories][]" multiple size="6" style="height:auto">
	<?php foreach ( is_wp_error( $cats ) ? array() : $cats as $t ) : ?>
		<option value="<?php echo esc_attr( (string) $t->term_id ); ?>" <?php selected( in_array( (int) $t->term_id, array_map( 'intval', (array) $p['categories'] ), true ) ); ?>><?php echo esc_html( $t->name ); ?></option>
	<?php endforeach; ?>
	</select></div>
	<div class="yl-lf"><label class="yl-lab2" for="yl-plan-courses"><?php esc_html_e( 'Courses', 'yalla-lms' ); ?> <span class="yl-mut" style="font-weight:500"><?php esc_html_e( 'for “Chosen courses”', 'yalla-lms' ); ?></span></label>
	<select class="yl-field" id="yl-plan-courses" name="plan[courses][]" multiple size="6" style="height:auto">
	<?php foreach ( $crs as $c ) : ?>
		<option value="<?php echo esc_attr( (string) $c->ID ); ?>" <?php selected( in_array( (int) $c->ID, array_map( 'intval', (array) $p['courses'] ), true ) ); ?>><?php echo esc_html( get_the_title( $c ) ); ?></option>
	<?php endforeach; ?>
	</select></div>
	</div>
	<div class="yl-lrow" style="margin-top:12px">
	<div class="yl-lf"><label class="yl-lab2" for="yl-plan-count"><?php esc_html_e( 'Period', 'yalla-lms' ); ?></label>
	<div style="display:flex;gap:8px"><input class="yl-field" style="width:90px" id="yl-plan-count" type="number" min="1" max="3650" name="plan[count]" value="<?php echo esc_attr( (string) $p['count'] ); ?>">
	<select class="yl-field" name="plan[unit]" aria-label="<?php esc_attr_e( 'Unit', 'yalla-lms' ); ?>">
	<?php
	foreach ( array(
		'days'     => __( 'Days', 'yalla-lms' ),
		'months'   => __( 'Months', 'yalla-lms' ),
		'year'     => __( 'Years', 'yalla-lms' ),
		'lifetime' => __( 'Lifetime', 'yalla-lms' ),
	) as $k => $label ) :
		?>
		<option value="<?php echo esc_attr( $k ); ?>" <?php selected( $p['unit'], $k ); ?>><?php echo esc_html( $label ); ?></option>
	<?php endforeach; ?>
	</select></div></div>
	<div class="yl-lf"><label class="yl-lab2" for="yl-plan-price"><?php esc_html_e( 'Price', 'yalla-lms' ); ?> <span class="yl-mut" style="font-weight:500"><?php echo esc_html( Currency::code() ); ?></span></label><input class="yl-field" id="yl-plan-price" type="number" min="0" step="0.01" name="plan[price]" value="<?php echo esc_attr( (string) $p['price'] ); ?>" placeholder="<?php esc_attr_e( 'Not set', 'yalla-lms' ); ?>"></div>
	<div class="yl-lf"><label class="yl-lab2" for="yl-plan-sale"><?php esc_html_e( 'Sale price', 'yalla-lms' ); ?> <span class="yl-mut" style="font-weight:500"><?php esc_html_e( 'optional', 'yalla-lms' ); ?></span></label><input class="yl-field" id="yl-plan-sale" type="number" min="0" step="0.01" name="plan[sale_price]" value="<?php echo esc_attr( (string) $p['sale_price'] ); ?>"></div>
	</div>
	<p class="yl-mut" style="font-size:13px;margin:12px 0 0"><?php esc_html_e( 'The price is charged for each period. A plan without a price is not on sale. Saving creates or updates its WooCommerce product.', 'yalla-lms' ); ?></p>
	<div class="yl-lsave"><button class="yl-btn pri" type="submit"><?php esc_html_e( 'Save plan', 'yalla-lms' ); ?></button></div>
</form>
	<?php
elseif ( 'plans' === $tab ) :
	?>
<div class="yl-tile yl-card">
	<?php if ( ! $all ) : ?>
	<div class="yl-empty yl-empty-lg"><span class="yl-empty-ic"><?php UI::e_icon( 'repeat', 24 ); ?></span><b><?php esc_html_e( 'No plans yet', 'yalla-lms' ); ?></b><?php esc_html_e( 'A plan gives access to all courses, some categories or chosen courses, for a period you set, at a price you set.', 'yalla-lms' ); ?></div>
	<?php else : ?>
	<div class="yl-tbl-wrap"><table class="yl-tbl">
	<thead><tr><th><?php esc_html_e( 'Plan', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Includes', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Period', 'yalla-lms' ); ?></th><th class="r"><?php esc_html_e( 'Price', 'yalla-lms' ); ?></th><th class="r"><?php esc_html_e( 'Active members', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Status', 'yalla-lms' ); ?></th><th></th></tr></thead><tbody>
		<?php
		global $wpdb;
		foreach ( $all as $p ) :
			$n     = (int) $wpdb->get_var( $wpdb->prepare( 'SELECT COUNT(*) FROM ' . Installer::table( 'memberships' ) . " WHERE plan_id = %d AND status = 'active'", $p['id'] ) ); // phpcs:ignore WordPress.DB
			$price = Memberships::price( $p );
			$sale  = Memberships::product_on_sale( $p );
			?>
	<tr>
	<td><a href="
			<?php
			echo esc_url(
				Yalla_Admin::url(
					'memberships',
					array(
						'tab'  => 'plans',
						'plan' => $p['id'],
					)
				)
			);
			?>
					"><b><?php echo esc_html( $p['title'] ); ?></b></a>
			<?php if ( $p['product_id'] ) : ?>
		<div class="yl-mut" style="font-size:13px"><a href="<?php echo esc_url( get_edit_post_link( (int) $p['product_id'] ) ); ?>"><?php /* translators: %d: product id */ echo esc_html( sprintf( __( 'WooCommerce product #%d', 'yalla-lms' ), (int) $p['product_id'] ) ); ?></a></div>
		<?php endif; ?>
	</td>
	<td class="yl-wrap"><?php echo esc_html( Memberships::scope_label( $p ) ); ?></td>
	<td><?php echo esc_html( Memberships::period_label( $p ) ); ?></td>
	<td class="num r"><?php echo null === $price ? '<span class="yl-mut">' . esc_html__( 'Not set', 'yalla-lms' ) . '</span>' : '<bdi>' . esc_html( Currency::format( $price ) ) . '</bdi>'; ?></td>
	<td class="num r"><?php echo esc_html( (string) $n ); ?></td>
	<td><span class="yl-tag <?php echo $sale ? 'ok' : ''; ?>"><?php echo $sale ? esc_html__( 'On sale', 'yalla-lms' ) : esc_html__( 'Not on sale', 'yalla-lms' ); ?></span></td>
	<td class="yl-actions"><div class="yl-row-acts">
		<a class="yl-btn ghost" href="
			<?php
			echo esc_url(
				Yalla_Admin::url(
					'memberships',
					array(
						'tab'  => 'plans',
						'plan' => $p['id'],
					)
				)
			);
			?>
										"><?php esc_html_e( 'Edit', 'yalla-lms' ); ?></a>
		<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>"><input type="hidden" name="action" value="yalla_plan_trash"><input type="hidden" name="id" value="<?php echo esc_attr( (string) $p['id'] ); ?>"><?php wp_nonce_field( 'yalla_plan_trash' ); ?><button class="yl-btn ghost" type="submit" data-yl-confirm="<?php esc_attr_e( 'Move this plan to the trash? It stops being sold; current members keep access until their membership ends.', 'yalla-lms' ); ?>"><?php esc_html_e( 'Trash', 'yalla-lms' ); ?></button></form>
	</div></td>
	</tr>
		<?php endforeach; ?>
	</tbody></table></div>
	<?php endif; ?>
</div>
	<?php
else :
	global $wpdb;
	$where = array( '1=1' );
	if ( $f_plan ) {
		$where[] = $wpdb->prepare( 'm.plan_id = %d', $f_plan );
	}
	if ( isset( $names[ $f_state ] ) ) {
		$where[] = $wpdb->prepare( 'm.status = %s', $f_state );
	}
	if ( '' !== $f_s ) {
		$like    = '%' . $wpdb->esc_like( $f_s ) . '%';
		$where[] = $wpdb->prepare( '(u.display_name LIKE %s OR u.user_email LIKE %s)', $like, $like );
	}
	$rows = (array) $wpdb->get_results( 'SELECT m.* FROM ' . Installer::table( 'memberships' ) . " m LEFT JOIN {$wpdb->users} u ON u.ID = m.user_id WHERE " . implode( ' AND ', $where ) . ' ORDER BY m.updated_at DESC LIMIT ' . (int) ( Yalla_Admin::per_page() * 5 ), ARRAY_A ); // phpcs:ignore WordPress.DB
	?>
<div class="yl-tile yl-card">
	<?php if ( ! $rows ) : ?>
	<div class="yl-empty yl-empty-lg"><span class="yl-empty-ic"><?php UI::e_icon( 'users', 24 ); ?></span><b><?php esc_html_e( 'No members here', 'yalla-lms' ); ?></b><?php esc_html_e( 'Students appear once they pay for a plan.', 'yalla-lms' ); ?></div>
	<?php else : ?>
	<div class="yl-tbl-wrap"><table class="yl-tbl">
	<thead><tr><th><?php esc_html_e( 'Student', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Plan', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Started', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Ends', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Status', 'yalla-lms' ); ?></th><th></th></tr></thead><tbody>
		<?php
		foreach ( $rows as $m ) :
			$u      = get_userdata( (int) $m['user_id'] );
			$p      = Memberships::plan( (int) $m['plan_id'] );
			$status = Memberships::is_active( $m ) ? 'active' : ( 'active' === $m['status'] ? 'expired' : $m['status'] );
			?>
	<tr>
	<td><a href="<?php echo esc_url( Yalla_Admin::url( 'students', array( 'user' => (int) $m['user_id'] ) ) ); ?>"><b><?php echo esc_html( $u ? $u->display_name : '#' . $m['user_id'] ); ?></b></a><div class="yl-mut" style="font-size:13px"><?php echo esc_html( $u ? $u->user_email : '' ); ?></div></td>
	<td><?php echo esc_html( $p ? $p['title'] : '#' . $m['plan_id'] ); ?>
			<?php
			if ( (int) $m['subscription_id'] ) :
				?>
		<div class="yl-mut" style="font-size:13px"><?php /* translators: %d: subscription id */ echo esc_html( sprintf( __( 'Subscription #%d', 'yalla-lms' ), (int) $m['subscription_id'] ) ); ?></div><?php endif; ?></td>
	<td><bdi><?php echo esc_html( wp_date( 'j M Y', strtotime( $m['started_at'] . ' UTC' ) ) ); ?></bdi></td>
	<td><bdi><?php echo $m['expires_at'] ? esc_html( wp_date( 'j M Y', strtotime( $m['expires_at'] . ' UTC' ) ) ) : esc_html__( 'Lifetime', 'yalla-lms' ); ?></bdi>
			<?php if ( (int) $m['renewal_order_id'] ) : ?>
		<div class="yl-mut" style="font-size:13px"><?php /* translators: %d: order number */ echo esc_html( sprintf( __( 'Renewal order #%d', 'yalla-lms' ), (int) $m['renewal_order_id'] ) ); ?></div>
		<?php endif; ?>
	</td>
	<td><span class="yl-tag <?php echo esc_attr( $tone[ $status ] ); ?>"><?php echo esc_html( $names[ $status ] ); ?></span></td>
	<td class="yl-actions">
			<?php if ( 'active' === $status ) : ?>
		<div class="yl-row-acts">
				<?php if ( $m['expires_at'] && ! (int) $m['subscription_id'] && WooCommerce::active() ) : ?>
			<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>"><input type="hidden" name="action" value="yalla_membership_admin"><input type="hidden" name="do" value="remind"><input type="hidden" name="id" value="<?php echo esc_attr( (string) $m['id'] ); ?>"><?php wp_nonce_field( 'yalla_membership_admin' ); ?><button class="yl-btn ghost" type="submit"><?php esc_html_e( 'Send renewal', 'yalla-lms' ); ?></button></form>
			<?php endif; ?>
			<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>"><input type="hidden" name="action" value="yalla_membership_admin"><input type="hidden" name="do" value="end"><input type="hidden" name="id" value="<?php echo esc_attr( (string) $m['id'] ); ?>"><?php wp_nonce_field( 'yalla_membership_admin' ); ?><button class="yl-btn ghost" type="submit" data-yl-confirm="<?php esc_attr_e( 'End this membership now? Courses joined with it close; bought courses stay.', 'yalla-lms' ); ?>"><?php esc_html_e( 'End now', 'yalla-lms' ); ?></button></form>
		</div>
		<?php endif; ?>
	</td>
	</tr>
		<?php endforeach; ?>
	</tbody></table></div>
	<?php endif; ?>
</div>

	<?php if ( $all ) : ?>
<form class="yl-tile yl-card" style="margin-top:16px" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
	<input type="hidden" name="action" value="yalla_membership_admin"><input type="hidden" name="do" value="grant"><?php wp_nonce_field( 'yalla_membership_admin' ); ?>
	<div class="yl-h2"><?php esc_html_e( 'Give a membership', 'yalla-lms' ); ?></div>
	<p class="yl-mut" style="margin:-6px 0 12px;font-size:14px"><?php esc_html_e( 'Without payment, for one period of the plan, for example for a scholarship. Paying students get theirs automatically.', 'yalla-lms' ); ?></p>
	<div class="yl-lrow">
	<div class="yl-lf"><label class="yl-lab2" for="yl-grant-email"><?php esc_html_e( 'Student email or username', 'yalla-lms' ); ?></label><input class="yl-field" id="yl-grant-email" name="email" required autocomplete="off"></div>
	<div class="yl-lf"><label class="yl-lab2" for="yl-grant-plan"><?php esc_html_e( 'Plan', 'yalla-lms' ); ?></label><select class="yl-field" id="yl-grant-plan" name="plan">
		<?php foreach ( $all as $p ) : ?>
		<option value="<?php echo esc_attr( (string) $p['id'] ); ?>"><?php echo esc_html( $p['title'] . ' · ' . Memberships::period_label( $p ) ); ?></option>
		<?php endforeach; ?>
	</select></div>
	</div>
	<div class="yl-lsave"><button class="yl-btn" type="submit"><?php esc_html_e( 'Give membership', 'yalla-lms' ); ?></button></div>
</form>
	<?php endif; ?>
	<?php
endif;
