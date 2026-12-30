<?php
/**
 * Marketing in Flora Admin: one screen per collection (Flash sales, Gifts &
 * add-ons, Offers, Popups) with a list of cards (status, duplicate, delete)
 * and an edit screen (form on the start side, status and actions on the end
 * side; popups get a live preview).
 *
 * Writes go to admin-post.php: yf_mk_save, yf_mk_item (duplicate, delete,
 * switch on/off), yf_mk_settings; each checks a nonce and manage_options.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers the four screens.
 */
function yf_mk_register_views() {
	foreach ( yf_mk_types() as $type => $t ) {
		yf_admin_view(
			$t['view'],
			array(
				'title'  => $t['title'],
				'icon'   => $t['icon'],
				'group'  => 'marketing',
				'order'  => $t['order'],
				'intro'  => $t['intro'],
				'render' => function () use ( $type ) {
					yf_mk_screen( $type );
				},
			)
		);
	}
}
add_action( 'yf_admin_views', 'yf_mk_register_views' );

foreach ( array( 'flash', 'gifts', 'offers', 'popups' ) as $yf_mk_t ) {
	add_action(
		'yf_admin_head_actions_' . $yf_mk_t,
		function () use ( $yf_mk_t ) {
			yf_mk_head_actions( $yf_mk_t );
		}
	);
}
unset( $yf_mk_t );

/**
 * Styles and script of the marketing screens.
 *
 * @param string $view View.
 */
function yf_mk_admin_assets( $view ) {
	if ( ! in_array( $view, array( 'flash', 'gifts', 'offers', 'popups' ), true ) ) {
		return;
	}
	wp_enqueue_style( 'yf-admin-marketing', yf_asset( 'css/admin-marketing.css' ), array( 'yf-admin-flora' ), YF_VERSION );
	wp_enqueue_script( 'yf-admin-marketing', yf_asset( 'js/admin-marketing.js' ), array( 'yf-admin' ), YF_VERSION, true );
	wp_localize_script(
		'yf-admin-marketing',
		'yfMk',
		array(
			'search' => esc_url_raw( rest_url( 'yalla-flora/v1/marketing/search' ) ),
			'nonce'  => wp_create_nonce( 'wp_rest' ),
			'i18n'   => array(
				'none'      => __( 'Nothing found', 'yalla-flora' ),
				'searching' => __( 'Searching…', 'yalla-flora' ),
				'remove'    => __( 'Remove', 'yalla-flora' ),
				'full'      => __( 'That’s the most it takes. Remove one to add another.', 'yalla-flora' ),
				'copied'    => __( 'Copied', 'yalla-flora' ),
				'unsaved'   => __( 'You have unsaved changes.', 'yalla-flora' ),
			),
		)
	);
}
add_action( 'yf_admin_assets', 'yf_mk_admin_assets' );

/**
 * The query args of the current marketing screen.
 *
 * @return array{edit:string,kind:string,sub:string}
 */
function yf_mk_args() {
	// phpcs:disable WordPress.Security.NonceVerification.Recommended -- reading which screen to draw.
	return array(
		'edit' => isset( $_GET['edit'] ) ? sanitize_key( wp_unslash( $_GET['edit'] ) ) : '',
		'kind' => isset( $_GET['kind'] ) ? sanitize_key( wp_unslash( $_GET['kind'] ) ) : '',
		'sub'  => isset( $_GET['sub'] ) ? sanitize_key( wp_unslash( $_GET['sub'] ) ) : '',
	);
	// phpcs:enable
}

/**
 * Buttons beside the heading.
 *
 * @param string $type Collection.
 */
function yf_mk_head_actions( $type ) {
	$t = yf_mk_types()[ $type ];
	$a = yf_mk_args();
	echo '<div class="yl-inline">';
	if ( '' !== $a['edit'] || '' !== $a['sub'] ) {
		echo '<a class="yl-btn ghost" href="' . esc_url( yf_admin_url( $t['view'] ) ) . '">' . yf_ui_icon( 'arrow-left', 16, 'yl-flip' ) . esc_html( $t['back'] ) . '</a>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	}
	if ( '' === $a['edit'] ) {
		if ( $t['kinds'] ) {
			echo '<button class="yl-btn brand" type="button" data-yf-open="yf-mk-new">' . yf_ui_icon( 'plus', 16 ) . esc_html( $t['new'] ) . '</button>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		} else {
			echo '<a class="yl-btn brand" href="' . esc_url( yf_admin_url( $t['view'], array( 'edit' => 'new' ) ) ) . '">' . yf_ui_icon( 'plus', 16 ) . esc_html( $t['new'] ) . '</a>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		}
	}
	echo '</div>';
}

/**
 * Draws a marketing screen: list, edit, or (popups) leads.
 *
 * @param string $type Collection.
 */
function yf_mk_screen( $type ) {
	$a = yf_mk_args();
	if ( ! yf_wc() && 'popups' !== $type ) {
		echo '<div class="yl-tile yl-card"><div class="yl-empty">' . yf_ui_icon( 'shopping-bag', 28 ) . '<b>' . esc_html__( 'WooCommerce is needed here', 'yalla-flora' ) . '</b>' . esc_html__( 'Flash sales, gifts and offers work on WooCommerce products and baskets.', 'yalla-flora' ) . '</div></div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		return;
	}
	if ( 'popups' === $type && 'leads' === $a['sub'] ) {
		yf_mk_subnav( 'leads' );
		yf_mk_leads_screen();
		return;
	}
	if ( '' !== $a['edit'] ) {
		yf_mk_edit_screen( $type, $a['edit'], $a['kind'] );
		return;
	}
	yf_mk_list_screen( $type );
}

/**
 * Popups › Popups | Leads.
 *
 * @param string $on Current sub-screen.
 */
function yf_mk_subnav( $on ) {
	$n = function_exists( 'yf_mk_leads_count' ) ? yf_mk_leads_count() : 0;
	?>
	<nav class="yf-mk-subnav" aria-label="<?php esc_attr_e( 'Popups', 'yalla-flora' ); ?>">
		<a href="<?php echo esc_url( yf_admin_url( 'popups' ) ); ?>" class="<?php echo 'leads' !== $on ? 'on' : ''; ?>"<?php echo 'leads' !== $on ? ' aria-current="page"' : ''; ?>><?php yf_ui_e_icon( 'megaphone', 16 ); ?><?php esc_html_e( 'Popups', 'yalla-flora' ); ?></a>
		<a href="<?php echo esc_url( yf_admin_url( 'popups', array( 'sub' => 'leads' ) ) ); ?>" class="<?php echo 'leads' === $on ? 'on' : ''; ?>"<?php echo 'leads' === $on ? ' aria-current="page"' : ''; ?>><?php yf_ui_e_icon( 'users', 16 ); ?><?php esc_html_e( 'Leads', 'yalla-flora' ); ?> <span class="yf-mk-count"><?php echo esc_html( yf_num( $n ) ); ?></span></a>
	</nav>
	<?php
}

/**
 * An item with every key of its kind.
 *
 * @param string $type Collection.
 * @param array  $item Item.
 * @return array
 */
function yf_mk_normalize( $type, array $item ) {
	switch ( $type ) {
		case 'flash':
			return yf_flash_normalize( $item );
		case 'gifts':
			return yf_gift_normalize( $item );
		case 'offers':
			return yf_offer_normalize( $item );
		case 'popups':
			return yf_popup_normalize( $item );
	}
	return $item;
}

/**
 * Status pill HTML.
 *
 * @param string $status Status.
 * @return string Safe HTML.
 */
function yf_mk_pill( $status ) {
	$labels = yf_marketing_status_labels();
	$cls    = array(
		'live'      => 'ok',
		'scheduled' => 'w',
		'ended'     => '',
		'off'       => '',
	);
	return '<span class="yf-pill ' . esc_attr( $cls[ $status ] ?? '' ) . ' yf-mk-st yf-mk-st--' . esc_attr( $status ) . '"><i aria-hidden="true"></i>' . esc_html( $labels[ $status ] ?? $status ) . '</span>';
}

/**
 * "Ends in 2 days", "Starts in 5 hours", "Ended 3 days ago", "No end date".
 *
 * @param string $status Status.
 * @param array  $item   Item.
 * @return string
 */
function yf_mk_when( $status, array $item ) {
	$start = yf_marketing_ts( $item['start'] ?? '' );
	$end   = yf_marketing_ts( $item['end'] ?? '' );
	$now   = time();
	switch ( $status ) {
		case 'live':
			/* translators: 1: time left, 2: date */
			return $end ? sprintf( __( 'Ends in %1$s · %2$s', 'yalla-flora' ), human_time_diff( $now, $end ), yf_marketing_date( $end ) ) : __( 'Running, no end date', 'yalla-flora' );
		case 'scheduled':
			/* translators: 1: time until start, 2: date */
			return sprintf( __( 'Starts in %1$s · %2$s', 'yalla-flora' ), human_time_diff( $now, $start ), yf_marketing_date( $start ) );
		case 'ended':
			if ( $end && $end <= $now ) {
				/* translators: %s: time since */
				return sprintf( __( 'Ended %s ago', 'yalla-flora' ), human_time_diff( $end, $now ) );
			}
			return __( 'Sold out', 'yalla-flora' );
		default:
			if ( $start || $end ) {
				return trim( ( $start ? yf_marketing_date( $start ) : __( 'Now', 'yalla-flora' ) ) . ( is_rtl() ? ' ← ' : ' → ' ) . ( $end ? yf_marketing_date( $end ) : __( 'no end', 'yalla-flora' ) ) );
			}
			return __( 'No dates set', 'yalla-flora' );
	}
}

/**
 * A small form button posting an item action.
 *
 * @param string $type    Collection.
 * @param string $id      Item.
 * @param string $do      duplicate | delete | toggle.
 * @param string $inner   Button HTML (safe).
 * @param string $classes Button classes.
 * @param string $attrs   Extra attributes (safe).
 * @param string $form_id Form id (to point a button elsewhere at it).
 * @return string Safe HTML.
 */
function yf_mk_action_form( $type, $id, $do, $inner, $classes = 'yl-btn ghost', $attrs = '', $form_id = '' ) {
	$out  = '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '" class="yf-mk-act"' . ( $form_id ? ' id="' . esc_attr( $form_id ) . '"' : '' ) . '>';
	$out .= '<input type="hidden" name="action" value="yf_mk_item"><input type="hidden" name="type" value="' . esc_attr( $type ) . '"><input type="hidden" name="id" value="' . esc_attr( $id ) . '"><input type="hidden" name="do" value="' . esc_attr( $do ) . '">';
	$out .= wp_nonce_field( 'yf_mk_item_' . $type . '_' . $id, 'yf_mk_nonce', true, false );
	if ( '' !== $inner ) {
		$out .= '<button type="submit" class="' . esc_attr( $classes ) . '"' . $attrs . '>' . $inner . '</button>';
	}
	return $out . '</form>';
}

/**
 * The list of a collection.
 *
 * @param string $type Collection.
 */
function yf_mk_list_screen( $type ) {
	$t      = yf_mk_types()[ $type ];
	$items  = yf_marketing_items( $type );
	$counts = array_fill_keys( array( 'live', 'scheduled', 'ended', 'off' ), 0 );
	$rows   = array();
	foreach ( $items as $id => $item ) {
		$item   = yf_mk_normalize( $type, $item );
		$status = yf_marketing_status( $item );
		++$counts[ $status ];
		$rows[ $id ] = array( $item, $status );
	}
	$labels = yf_marketing_status_labels();
	if ( 'popups' === $type ) {
		yf_mk_subnav( 'popups' );
		yf_popup_starters_tile();
	}
	?>
	<div class="yl-kpi yf-mk-kpi">
		<?php
		$notes = array(
			'live'      => __( 'Running now', 'yalla-flora' ),
			'scheduled' => __( 'Waiting for their start', 'yalla-flora' ),
			'ended'     => __( 'Past their end', 'yalla-flora' ),
			'off'       => __( 'Switch them on when you like', 'yalla-flora' ),
		);
		foreach ( $counts as $k => $n ) :
			?>
			<div class="yl-tile yf-mk-kpi--<?php echo esc_attr( $k ); ?>"><div class="k"><span><?php echo esc_html( $labels[ $k ] ); ?></span><?php echo yf_mk_pill( $k ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></div><b><?php echo esc_html( yf_num( $n ) ); ?></b><small><?php echo esc_html( $notes[ $k ] ); ?></small></div>
		<?php endforeach; ?>
	</div>

	<?php if ( $rows ) : ?>
		<div class="yf-toolbar yf-mk-toolbar" data-mk-filter>
			<div class="yl-chips" role="group" aria-label="<?php esc_attr_e( 'Filter by status', 'yalla-flora' ); ?>">
				<label><input type="radio" name="yf-mk-st" value="" checked><span><?php esc_html_e( 'All', 'yalla-flora' ); ?> · <?php echo esc_html( yf_num( count( $rows ) ) ); ?></span></label>
				<?php foreach ( $counts as $k => $n ) : ?>
					<?php if ( $n ) : ?>
						<label><input type="radio" name="yf-mk-st" value="<?php echo esc_attr( $k ); ?>"><span><?php echo esc_html( $labels[ $k ] ); ?> · <?php echo esc_html( yf_num( $n ) ); ?></span></label>
					<?php endif; ?>
				<?php endforeach; ?>
			</div>
			<span class="yl-grow"></span>
			<label class="yf-mk-find"><?php yf_ui_e_icon( 'search', 15 ); ?><input type="search" class="yl-field" placeholder="<?php esc_attr_e( 'Find by name', 'yalla-flora' ); ?>" aria-label="<?php esc_attr_e( 'Find by name', 'yalla-flora' ); ?>" data-mk-find></label>
		</div>
		<div class="yf-mk-cards">
			<?php
			foreach ( $rows as $id => $row ) :
				list( $item, $status ) = $row;
				$title                 = yf_mk_item_title( $type, $item );
				$sum                   = yf_mk_card_summary( $type, $item );
				$edit                  = yf_admin_url( $t['view'], array( 'edit' => $id ) );
				?>
				<article class="yl-tile yf-mk-card yf-mk-card--<?php echo esc_attr( $status ); ?>" data-status="<?php echo esc_attr( $status ); ?>" data-q="<?php echo esc_attr( strtolower( $title . ' ' . $sum['kind'] . ' ' . $id ) ); ?>">
					<div class="yf-mk-card__top">
						<?php echo yf_mk_pill( $status ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
						<?php if ( '' !== $sum['kind'] ) : ?>
							<span class="yl-tag"><?php echo esc_html( $sum['kind'] ); ?></span>
						<?php endif; ?>
						<span class="yl-grow"></span>
						<?php if ( '' !== $sum['seal'] ) : ?>
							<span class="yf-mk-card__seal" aria-hidden="true"><?php echo esc_html( $sum['seal'] ); ?></span>
						<?php endif; ?>
					</div>
					<h3 class="yf-mk-card__h"><a href="<?php echo esc_url( $edit ); ?>"><?php echo esc_html( $title ); ?></a></h3>
					<?php foreach ( $sum['lines'] as $line ) : ?>
						<p class="yf-mk-card__l"><?php echo esc_html( $line ); ?></p>
					<?php endforeach; ?>
					<?php if ( $sum['meter'] ) : ?>
						<?php $pct = $sum['meter'][1] ? min( 100, round( 100 * $sum['meter'][0] / $sum['meter'][1] ) ) : 0; ?>
						<span class="yf-mk-card__meter" role="img" aria-label="<?php echo esc_attr( yf_percent( $pct ) ); ?>"><span style="inline-size:<?php echo esc_attr( (string) $pct ); ?>%"></span></span>
					<?php endif; ?>
					<?php if ( ! empty( $sum['stats'] ) ) : ?>
						<dl class="yf-mk-card__stats">
							<div><dt><?php esc_html_e( 'Views', 'yalla-flora' ); ?></dt><dd><?php echo esc_html( yf_num( $sum['stats']['views'] ) ); ?></dd></div>
							<div><dt><?php esc_html_e( 'Clicks', 'yalla-flora' ); ?></dt><dd><?php echo esc_html( yf_num( $sum['stats']['clicks'] ) ); ?></dd></div>
							<div><dt><?php esc_html_e( 'Conversions', 'yalla-flora' ); ?></dt><dd><?php echo esc_html( yf_num( $sum['stats']['conversions'] ) ); ?></dd></div>
							<div><dt><?php esc_html_e( 'Rate', 'yalla-flora' ); ?></dt><dd><?php echo esc_html( $sum['stats']['views'] ? yf_percent( 100 * $sum['stats']['conversions'] / $sum['stats']['views'], 1 ) : '—' ); ?></dd></div>
						</dl>
					<?php endif; ?>
					<p class="yf-mk-card__when"><?php yf_ui_e_icon( 'calendar-days', 15 ); ?><span><?php echo esc_html( yf_mk_when( $status, $item ) ); ?></span></p>
					<footer class="yf-mk-card__foot">
						<a class="yl-btn" href="<?php echo esc_url( $edit ); ?>"><?php yf_ui_e_icon( 'pencil', 15 ); ?><?php esc_html_e( 'Edit', 'yalla-flora' ); ?></a>
						<?php
						echo yf_mk_action_form( $type, $id, 'toggle', yf_ui_icon( empty( $item['enabled'] ) ? 'play' : 'pause', 15 ) . esc_html( empty( $item['enabled'] ) ? __( 'Switch on', 'yalla-flora' ) : __( 'Switch off', 'yalla-flora' ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
						?>
						<span class="yl-grow"></span>
						<?php
						/* translators: %s: item name */
						echo yf_mk_action_form( $type, $id, 'duplicate', yf_ui_icon( 'copy', 16 ), 'yl-btn ghost yl-icon-btn', ' aria-label="' . esc_attr( sprintf( __( 'Duplicate “%s”', 'yalla-flora' ), $title ) ) . '" title="' . esc_attr__( 'Duplicate', 'yalla-flora' ) . '"' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
						/* translators: %s: item name */
						echo yf_mk_action_form( $type, $id, 'delete', yf_ui_icon( 'trash-2', 16 ), 'yl-btn ghost yl-icon-btn danger', ' aria-label="' . esc_attr( sprintf( __( 'Delete “%s”', 'yalla-flora' ), $title ) ) . '" title="' . esc_attr__( 'Delete', 'yalla-flora' ) . '" data-yl-confirm="' . esc_attr( sprintf( __( 'Delete “%s”? This cannot be undone.', 'yalla-flora' ), $title ) ) . '"' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
						?>
					</footer>
				</article>
			<?php endforeach; ?>
		</div>
		<div class="yl-tile yl-empty" data-mk-nomatch hidden><b><?php esc_html_e( 'Nothing matches', 'yalla-flora' ); ?></b><?php esc_html_e( 'Try another status or name.', 'yalla-flora' ); ?></div>
	<?php else : ?>
		<div class="yl-tile yf-mk-empty">
			<svg class="yf-mk-empty__art" viewBox="0 0 120 120" aria-hidden="true" focusable="false"><path d="M60 112V58M60 58c0-14 10-24 24-26-2 14-10 24-24 26zM60 74c0-10-8-18-20-20 1 11 8 19 20 20zM60 58c-6-3-10-9-10-17 0-9 5-15 10-19 5 4 10 10 10 19 0 8-4 14-10 17z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
			<b><?php echo esc_html( $t['title'] ); ?></b>
			<p><?php echo esc_html( $t['empty'] ); ?></p>
			<?php if ( $t['kinds'] ) : ?>
				<button class="yl-btn brand" type="button" data-yf-open="yf-mk-new"><?php yf_ui_e_icon( 'plus', 16 ); ?><?php echo esc_html( $t['new'] ); ?></button>
			<?php else : ?>
				<a class="yl-btn brand" href="<?php echo esc_url( yf_admin_url( $t['view'], array( 'edit' => 'new' ) ) ); ?>"><?php yf_ui_e_icon( 'plus', 16 ); ?><?php echo esc_html( $t['new'] ); ?></a>
			<?php endif; ?>
		</div>
	<?php endif; ?>

	<?php
	yf_mk_settings_tile( $type );
	if ( $t['kinds'] ) {
		yf_mk_kind_modal( $type );
	}
}

/**
 * "What would you like to make?" — the kinds of a collection.
 *
 * @param string $type Collection.
 */
function yf_mk_kind_modal( $type ) {
	$t = yf_mk_types()[ $type ];
	?>
	<div class="yf-modal" id="yf-mk-new" hidden role="dialog" aria-modal="true" aria-labelledby="yf-mk-new-h">
		<div class="yl-tile yf-mk-kinds">
			<div class="yf-mk-kinds__hd">
				<h2 class="yl-h2" id="yf-mk-new-h"><?php echo esc_html( $t['new'] ); ?></h2>
				<button class="yl-btn ghost yl-icon-btn" type="button" data-yf-close aria-label="<?php esc_attr_e( 'Close', 'yalla-flora' ); ?>"><?php yf_ui_e_icon( 'x', 16 ); ?></button>
			</div>
			<div class="yf-mk-kinds__grid">
				<?php foreach ( $t['kinds'] as $k => $kd ) : ?>
					<a class="yf-mk-kind" href="<?php echo esc_url( yf_admin_url( $t['view'], array( 'edit' => 'new', 'kind' => $k ) ) ); ?>">
						<span class="yf-mk-kind__ic"><?php yf_ui_e_icon( $kd[2], 18 ); ?></span>
						<b><?php echo esc_html( $kd[0] ); ?></b>
						<span><?php echo esc_html( $kd[1] ); ?></span>
					</a>
				<?php endforeach; ?>
			</div>
		</div>
	</div>
	<?php
}

/**
 * Settings shared by a collection (theme settings, saved by yf_mk_settings_save()).
 *
 * @param string $type Collection.
 * @return array Field definitions (inc/admin/fields.php format).
 */
function yf_mk_settings_fields( $type ) {
	switch ( $type ) {
		case 'offers':
			return array(
				array( 'key' => 'marketing.max_discount', 'type' => 'number', 'min' => 0, 'max' => 100, 'unit' => '%', 'label' => __( 'Max discount', 'yalla-flora' ), 'desc' => __( 'Offers and coupons together never take more than this share of the basket. 0 for no cap.', 'yalla-flora' ) ),
				array( 'key' => 'marketing.combine', 'type' => 'toggle', 'label' => __( 'Combine offers', 'yalla-flora' ), 'desc' => __( 'Off: only the largest offer applies to a basket.', 'yalla-flora' ) ),
			);
		case 'gifts':
			return array(
				array( 'key' => 'marketing.progress_cart', 'type' => 'toggle', 'label' => __( 'Progress in the basket', 'yalla-flora' ), 'desc' => __( '“Add 120 MAD more to receive a free candle”, above the totals.', 'yalla-flora' ) ),
				array( 'key' => 'marketing.progress_mini', 'type' => 'toggle', 'label' => __( 'Progress in the mini basket', 'yalla-flora' ) ),
				array( 'key' => 'marketing.addons_yallapp', 'type' => 'toggle', 'label' => __( 'Add-ons from the Yallapp app', 'yalla-flora' ), 'desc' => __( 'Products ticked “Sell only as an add-on in the app” are offered on the website too.', 'yalla-flora' ) ),
			);
		case 'popups':
			return array(
				array( 'key' => 'marketing.leads_retention', 'type' => 'number', 'min' => 0, 'max' => 3650, 'unit' => __( 'days', 'yalla-flora' ), 'label' => __( 'Keep leads for', 'yalla-flora' ), 'desc' => __( '0 keeps them until you delete them.', 'yalla-flora' ) ),
			);
	}
	return array();
}

/**
 * The collection's settings, folded under the list.
 *
 * @param string $type Collection.
 */
function yf_mk_settings_tile( $type ) {
	$fields = yf_mk_settings_fields( $type );
	if ( ! $fields ) {
		return;
	}
	?>
	<details class="yl-tile yf-mk-settings">
		<summary><?php yf_ui_e_icon( 'sliders-horizontal', 17 ); ?><b><?php esc_html_e( 'Settings', 'yalla-flora' ); ?></b><span class="yl-mut"><?php esc_html_e( 'Rules that apply to all of them', 'yalla-flora' ); ?></span></summary>
		<form class="yl-form yf-form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
			<input type="hidden" name="action" value="yf_mk_settings">
			<input type="hidden" name="type" value="<?php echo esc_attr( $type ); ?>">
			<?php wp_nonce_field( 'yf_mk_settings_' . $type, 'yf_mk_nonce' ); ?>
			<?php
			foreach ( $fields as $f ) {
				yf_field( $f );
			}
			?>
			<div class="yf-mk-settings__save"><button class="yl-btn pri" type="submit"><?php esc_html_e( 'Save settings', 'yalla-flora' ); ?></button></div>
		</form>
	</details>
	<?php
}

/**
 * The edit screen of one item.
 *
 * @param string $type Collection.
 * @param string $id   Item id, or "new".
 * @param string $kind Kind of a new item.
 */
function yf_mk_edit_screen( $type, $id, $kind ) {
	$t      = yf_mk_types()[ $type ];
	$is_new = 'new' === $id;
	$stored = $is_new ? null : yf_marketing_item( $type, $id );
	if ( ! $is_new && ! $stored ) {
		echo '<div class="yl-tile yl-card"><div class="yl-empty"><b>' . esc_html__( 'This one no longer exists', 'yalla-flora' ) . '</b><a class="yl-btn" href="' . esc_url( yf_admin_url( $t['view'] ) ) . '">' . esc_html( $t['back'] ) . '</a></div></div>';
		return;
	}
	if ( $is_new && $t['kinds'] && ! isset( $t['kinds'][ $kind ] ) ) {
		$kind = (string) array_key_first( $t['kinds'] );
	}
	$item     = $is_new ? yf_mk_new_item( $type, $kind ) : yf_mk_normalize( $type, $stored );
	$kind     = 'popups' === $type ? $item['type'] : ( $item['kind'] ?? '' );
	$status   = $is_new ? 'off' : yf_marketing_status( $item );
	$problems = $is_new ? array() : yf_mk_problems( $type, $item );
	$kinds    = $t['kinds'];
	$title    = $is_new ? $t['new'] : yf_mk_item_title( $type, $item );
	?>
	<form id="yf-mk-form" class="yf-mk-edit" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" data-mk-form>
		<input type="hidden" name="action" value="yf_mk_save">
		<input type="hidden" name="type" value="<?php echo esc_attr( $type ); ?>">
		<input type="hidden" name="id" value="<?php echo esc_attr( $is_new ? '' : $id ); ?>">
		<input type="hidden" name="kind" value="<?php echo esc_attr( $kind ); ?>">
		<?php wp_nonce_field( 'yf_mk_save_' . $type, 'yf_mk_nonce' ); ?>
		<div class="yf-mk-edit__grid">
			<div class="yf-mk-edit__main">
				<div class="yf-mk-edit__title">
					<?php if ( isset( $kinds[ $kind ] ) ) : ?>
						<span class="yf-mk-kind__ic"><?php yf_ui_e_icon( $kinds[ $kind ][2], 18 ); ?></span>
					<?php endif; ?>
					<div>
						<h2 class="yl-h2"><?php echo esc_html( $title ); ?></h2>
						<?php if ( isset( $kinds[ $kind ] ) ) : ?>
							<p class="yl-mut"><?php echo esc_html( $kinds[ $kind ][0] . ' — ' . $kinds[ $kind ][1] ); ?></p>
						<?php endif; ?>
					</div>
				</div>
				<?php if ( $problems ) : ?>
					<div class="yl-alert w" role="status"><?php yf_ui_e_icon( 'triangle-alert', 17 ); ?><div><b><?php esc_html_e( 'Kept off until this is fixed:', 'yalla-flora' ); ?></b><ul class="yf-mk-problems"><?php foreach ( $problems as $p ) : ?><li><?php echo esc_html( $p ); ?></li><?php endforeach; ?></ul></div></div>
				<?php endif; ?>
				<?php foreach ( yf_mk_schema( $type, $kind ) as $sec ) : ?>
					<?php
					$show = '';
					if ( ! empty( $sec['show'] ) ) {
						$show = ' data-mk-show="' . esc_attr( $sec['show'][0] ) . '" data-mk-in="' . esc_attr( implode( '|', (array) $sec['show'][1] ) ) . '"';
					}
					?>
					<section class="yl-tile yl-form yf-mk-sec"<?php echo $show; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above. ?>>
						<div class="yl-sec"><h3 class="yl-h2"><?php echo esc_html( $sec['title'] ); ?></h3><?php echo ! empty( $sec['desc'] ) ? '<div class="sd">' . esc_html( $sec['desc'] ) . '</div>' : ''; ?></div>
						<?php
						foreach ( (array) $sec['fields'] as $f ) {
							yf_mk_field( $f, $item );
						}
						?>
					</section>
				<?php endforeach; ?>
			</div>
			<aside class="yf-mk-edit__side">
				<div class="yl-tile yl-card yf-mk-side">
					<div class="yf-mk-side__st"><?php echo yf_mk_pill( $status ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><span class="yl-mut"><?php echo esc_html( $is_new ? __( 'Not saved yet', 'yalla-flora' ) : yf_mk_when( $status, $item ) ); ?></span></div>
					<label class="yf-mk-side__on">
						<span><b><?php esc_html_e( 'Switched on', 'yalla-flora' ); ?></b><small><?php esc_html_e( 'It goes live within its dates.', 'yalla-flora' ); ?></small></span>
						<input type="hidden" name="item[enabled]" value="0"><input class="yl-tg" type="checkbox" role="switch" name="item[enabled]" value="1"<?php checked( ! empty( $item['enabled'] ) ); ?>>
					</label>
					<dl class="yf-mk-side__dl">
						<?php if ( ! $is_new ) : ?>
							<div><dt><?php esc_html_e( 'ID', 'yalla-flora' ); ?></dt><dd><code><?php echo esc_html( $id ); ?></code></dd></div>
						<?php endif; ?>
						<?php if ( 'flash' === $type && ! $is_new ) : ?>
							<div><dt><?php esc_html_e( 'Shortcode', 'yalla-flora' ); ?></dt><dd><code class="yf-mk-copy" dir="ltr" data-mk-copy tabindex="0" role="button" title="<?php esc_attr_e( 'Copy', 'yalla-flora' ); ?>">[yf_flash_sale id="<?php echo esc_html( $id ); ?>"]</code></dd></div>
							<div><dt><?php esc_html_e( 'Sold at this price', 'yalla-flora' ); ?></dt><dd><?php echo esc_html( yf_num( yf_flash_sold( $id ) ) . ( $item['limit'] ? ' / ' . yf_num( $item['limit'] ) : '' ) ); ?></dd></div>
						<?php endif; ?>
						<?php if ( 'popups' === $type && ! $is_new ) : ?>
							<div><dt><?php esc_html_e( 'Open with', 'yalla-flora' ); ?></dt><dd><code class="yf-mk-copy" dir="ltr" data-mk-copy tabindex="0" role="button" title="<?php esc_attr_e( 'Copy', 'yalla-flora' ); ?>">data-yf-popup="<?php echo esc_html( $id ); ?>"</code></dd></div>
						<?php endif; ?>
						<?php if ( 'offers' === $type && ! $is_new ) : ?>
							<div><dt><?php esc_html_e( 'Banner shortcode', 'yalla-flora' ); ?></dt><dd><code class="yf-mk-copy" dir="ltr" data-mk-copy tabindex="0" role="button" title="<?php esc_attr_e( 'Copy', 'yalla-flora' ); ?>">[yf_offer_banner id="<?php echo esc_html( $id ); ?>"]</code></dd></div>
						<?php endif; ?>
						<?php if ( ! empty( $item['updated'] ) ) : ?>
							<div><dt><?php esc_html_e( 'Last saved', 'yalla-flora' ); ?></dt><dd><?php echo esc_html( yf_marketing_date( (int) $item['updated'] ) ); ?></dd></div>
						<?php endif; ?>
					</dl>
					<button class="yl-btn pri wide" type="submit"><?php yf_ui_e_icon( 'check', 16 ); ?><?php echo $is_new ? esc_html__( 'Create', 'yalla-flora' ) : esc_html__( 'Save changes', 'yalla-flora' ); ?></button>
					<?php if ( ! $is_new ) : ?>
						<div class="yf-mk-side__acts">
							<button class="yl-btn ghost" type="submit" form="yf-mk-dup"><?php yf_ui_e_icon( 'copy', 15 ); ?><?php esc_html_e( 'Duplicate', 'yalla-flora' ); ?></button>
							<?php /* translators: %s: item name */ ?>
							<button class="yl-btn ghost danger" type="submit" form="yf-mk-del" data-yl-confirm="<?php echo esc_attr( sprintf( __( 'Delete “%s”? This cannot be undone.', 'yalla-flora' ), $title ) ); ?>"><?php yf_ui_e_icon( 'trash-2', 15 ); ?><?php esc_html_e( 'Delete', 'yalla-flora' ); ?></button>
						</div>
					<?php endif; ?>
				</div>
				<?php
				if ( 'popups' === $type ) {
					yf_mk_preview_tile( $is_new ? 'new' : $id, $item );
				}
				?>
			</aside>
		</div>
	</form>
	<?php
	if ( ! $is_new ) {
		echo yf_mk_action_form( $type, $id, 'duplicate', '', '', '', 'yf-mk-dup' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		echo yf_mk_action_form( $type, $id, 'delete', '', '', '', 'yf-mk-del' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	}
}

/**
 * Popups: the live preview (the home page in a frame, with the unsaved popup).
 *
 * @param string $id   Popup id or "new".
 * @param array  $item Popup.
 */
function yf_mk_preview_tile( $id, array $item ) {
	$url   = add_query_arg(
		array(
			'yf_popup_preview' => $id,
			'_wpnonce'         => wp_create_nonce( 'yf_popup_preview' ),
		),
		home_url( '/' )
	);
	$stats = yf_popups_stats()[ $id ] ?? array();
	?>
	<div class="yl-tile yf-mk-preview" data-mk-preview>
		<div class="yf-mk-preview__hd">
			<b><?php esc_html_e( 'Preview', 'yalla-flora' ); ?></b>
			<span class="yl-grow"></span>
			<div class="yl-seg yf-mk-preview__dev" role="radiogroup" aria-label="<?php esc_attr_e( 'Device', 'yalla-flora' ); ?>">
				<label><input type="radio" name="yf-mk-dev" value="desktop" checked><span><?php esc_html_e( 'Computer', 'yalla-flora' ); ?></span></label>
				<label><input type="radio" name="yf-mk-dev" value="mobile"><span><?php esc_html_e( 'Phone', 'yalla-flora' ); ?></span></label>
			</div>
			<button class="yl-btn ghost yl-icon-btn" type="submit" formaction="<?php echo esc_url( $url ); ?>" formtarget="yf-mk-preview" formmethod="post" formnovalidate data-mk-preview-go aria-label="<?php esc_attr_e( 'Refresh the preview', 'yalla-flora' ); ?>" title="<?php esc_attr_e( 'Refresh the preview', 'yalla-flora' ); ?>"><?php yf_ui_e_icon( 'refresh-cw', 16 ); ?></button>
		</div>
		<div class="yf-mk-preview__frame" data-device="desktop">
			<iframe name="yf-mk-preview" title="<?php esc_attr_e( 'Popup preview on the home page', 'yalla-flora' ); ?>" src="about:blank" loading="lazy"></iframe>
		</div>
		<p class="yf-mk-preview__note"><?php esc_html_e( 'Your unsaved changes, on the home page. Opens at once here; visitors see it on its trigger. Previews are not counted.', 'yalla-flora' ); ?></p>
		<?php if ( 'new' !== $id ) : ?>
			<dl class="yf-mk-card__stats">
				<div><dt><?php esc_html_e( 'Views', 'yalla-flora' ); ?></dt><dd><?php echo esc_html( yf_num( (int) ( $stats['views'] ?? 0 ) ) ); ?></dd></div>
				<div><dt><?php esc_html_e( 'Clicks', 'yalla-flora' ); ?></dt><dd><?php echo esc_html( yf_num( (int) ( $stats['clicks'] ?? 0 ) ) ); ?></dd></div>
				<div><dt><?php esc_html_e( 'Conversions', 'yalla-flora' ); ?></dt><dd><?php echo esc_html( yf_num( (int) ( $stats['conversions'] ?? 0 ) ) ); ?></dd></div>
			</dl>
		<?php endif; ?>
	</div>
	<?php
}

/* ----------------------------------------------------------------- writes */

/**
 * Checks a write: type, capability, nonce. Dies when wrong.
 *
 * @param string $action Nonce action prefix.
 * @return string The type.
 */
function yf_mk_check_write( $action ) {
	$type = isset( $_POST['type'] ) ? sanitize_key( wp_unslash( $_POST['type'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Missing -- verified below.
	if ( ! isset( yf_marketing_stores()[ $type ] ) || ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You are not allowed to change this.', 'yalla-flora' ), '', array( 'response' => 403 ) );
	}
	check_admin_referer( $action . $type, 'yf_mk_nonce' );
	return $type;
}

/**
 * Saves an item.
 */
function yf_mk_save() {
	$type  = yf_mk_check_write( 'yf_mk_save_' );
	$t     = yf_mk_types()[ $type ];
	$items = yf_marketing_items( $type );
	$id    = isset( $_POST['id'] ) ? sanitize_key( wp_unslash( $_POST['id'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Missing -- checked in yf_mk_check_write().
	$kind  = isset( $_POST['kind'] ) ? sanitize_key( wp_unslash( $_POST['kind'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Missing
	$in    = isset( $_POST['item'] ) && is_array( $_POST['item'] ) ? wp_unslash( $_POST['item'] ) : array(); // phpcs:ignore WordPress.Security.NonceVerification.Missing,WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- cleaned field by field.
	$is_new = '' === $id || ! isset( $items[ $id ] );
	if ( $is_new ) {
		$id  = yf_marketing_new_id( $t['prefix'] );
		$old = array( 'created' => time() );
		if ( $t['kinds'] && 'popups' !== $type ) {
			$old['kind'] = isset( $t['kinds'][ $kind ] ) ? $kind : (string) array_key_first( $t['kinds'] );
		}
	} else {
		$old = $items[ $id ];
	}
	$item       = yf_mk_clean_item( $type, $in, $old );
	$item['id'] = $id;
	if ( 'flash' === $type ) {
		if ( ! empty( $item['reset_sold'] ) ) {
			$sold = yf_flash_sold_all();
			unset( $sold[ $id ] );
			update_option( YF_FLASH_SOLD, $sold, false );
		}
		$item['reset_sold'] = false;
	}
	$problems = yf_mk_problems( $type, $item );
	if ( $problems && ! empty( $item['enabled'] ) ) {
		$item['enabled'] = false;
	}
	if ( $is_new ) {
		$items = array( $id => $item ) + $items; // Newest first.
	} else {
		$items[ $id ] = $item;
	}
	yf_marketing_save_items( $type, $items );
	if ( $problems ) {
		yf_admin_flash( 'b', __( 'Saved, and kept off: ', 'yalla-flora' ) . implode( ' ', $problems ) );
	} else {
		/* translators: %s: item name */
		yf_admin_flash( 'ok', sprintf( __( '“%s” saved.', 'yalla-flora' ), yf_mk_item_title( $type, $item ) ) );
	}
	wp_safe_redirect( yf_admin_url( $t['view'], array( 'edit' => $id ) ) );
	exit;
}
add_action( 'admin_post_yf_mk_save', 'yf_mk_save' );

/**
 * Duplicates, deletes or switches an item on/off.
 */
function yf_mk_item_action() {
	$type = isset( $_POST['type'] ) ? sanitize_key( wp_unslash( $_POST['type'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Missing -- verified below.
	$id   = isset( $_POST['id'] ) ? sanitize_key( wp_unslash( $_POST['id'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Missing
	$do   = isset( $_POST['do'] ) ? sanitize_key( wp_unslash( $_POST['do'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Missing
	if ( ! isset( yf_marketing_stores()[ $type ] ) || ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You are not allowed to change this.', 'yalla-flora' ), '', array( 'response' => 403 ) );
	}
	check_admin_referer( 'yf_mk_item_' . $type . '_' . $id, 'yf_mk_nonce' );
	$t     = yf_mk_types()[ $type ];
	$items = yf_marketing_items( $type );
	$back  = yf_admin_url( $t['view'] );
	if ( ! isset( $items[ $id ] ) ) {
		yf_admin_flash( 'b', __( 'This one no longer exists.', 'yalla-flora' ) );
		wp_safe_redirect( $back );
		exit;
	}
	$title = yf_mk_item_title( $type, yf_mk_normalize( $type, $items[ $id ] ) );
	switch ( $do ) {
		case 'duplicate':
			$copy            = $items[ $id ];
			$new             = yf_marketing_new_id( $t['prefix'] );
			$copy['id']      = $new;
			$copy['enabled'] = false;
			$copy['created'] = time();
			$copy['updated'] = time();
			if ( isset( $copy['title'] ) && '' !== trim( (string) $copy['title'] ) ) {
				/* translators: %s: name */
				$copy['title'] = sprintf( __( '%s (copy)', 'yalla-flora' ), $copy['title'] );
			} elseif ( isset( $copy['name'] ) && is_array( $copy['name'] ) ) {
				foreach ( $copy['name'] as $l => $v ) {
					if ( '' !== trim( (string) $v ) ) {
						/* translators: %s: name */
						$copy['name'][ $l ] = sprintf( __( '%s (copy)', 'yalla-flora' ), $v );
					}
				}
			}
			$out = array();
			foreach ( $items as $k => $v ) {
				$out[ $k ] = $v;
				if ( $k === $id ) {
					$out[ $new ] = $copy;
				}
			}
			yf_marketing_save_items( $type, $out );
			/* translators: %s: item name */
			yf_admin_flash( 'ok', sprintf( __( 'Copied “%s”. The copy is switched off.', 'yalla-flora' ), $title ) );
			$back = yf_admin_url( $t['view'], array( 'edit' => $new ) );
			break;
		case 'delete':
			unset( $items[ $id ] );
			yf_marketing_save_items( $type, $items );
			if ( 'popups' === $type ) {
				$stats = yf_popups_stats();
				unset( $stats[ $id ] );
				yf_set_data( 'popup_stats', $stats );
			}
			if ( 'flash' === $type ) {
				$sold = yf_flash_sold_all();
				unset( $sold[ $id ] );
				update_option( YF_FLASH_SOLD, $sold, false );
			}
			/* translators: %s: item name */
			yf_admin_flash( 'ok', sprintf( __( 'Deleted “%s”.', 'yalla-flora' ), $title ) );
			break;
		case 'toggle':
			$on = empty( $items[ $id ]['enabled'] );
			if ( $on && yf_mk_problems( $type, yf_mk_normalize( $type, $items[ $id ] ) ) ) {
				/* translators: %s: item name */
				yf_admin_flash( 'b', sprintf( __( '“%s” needs a few details before it can go on. Open it to see what.', 'yalla-flora' ), $title ) );
				break;
			}
			$items[ $id ]['enabled'] = $on;
			yf_marketing_save_items( $type, $items );
			/* translators: %s: item name */
			yf_admin_flash( 'ok', sprintf( $on ? __( '“%s” is switched on.', 'yalla-flora' ) : __( '“%s” is switched off.', 'yalla-flora' ), $title ) );
			break;
	}
	wp_safe_redirect( $back );
	exit;
}
add_action( 'admin_post_yf_mk_item', 'yf_mk_item_action' );

/**
 * Saves a collection's settings.
 */
function yf_mk_settings_save() {
	$type = yf_mk_check_write( 'yf_mk_settings_' );
	$in   = isset( $_POST['s'] ) && is_array( $_POST['s'] ) ? wp_unslash( $_POST['s'] ) : array(); // phpcs:ignore WordPress.Security.NonceVerification.Missing,WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- checked above; sanitised per field.
	$out  = array();
	foreach ( yf_mk_settings_fields( $type ) as $f ) {
		$out = array_merge( $out, yf_field_values( $f, $in ) );
	}
	yf_set_opts( $out );
	yf_admin_flash( 'ok', __( 'Settings saved.', 'yalla-flora' ) );
	wp_safe_redirect( yf_admin_url( yf_mk_types()[ $type ]['view'] ) );
	exit;
}
add_action( 'admin_post_yf_mk_settings', 'yf_mk_settings_save' );
