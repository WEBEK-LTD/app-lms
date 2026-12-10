<?php
/**
 * Flora Admin › Languages: settings, the translation overview and string
 * overrides.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers the view.
 */
function yf_i18n_admin_view() {
	$names = array();
	foreach ( yf_all_langs() as $code => $l ) {
		/* translators: 1: language name in English, 2: native name */
		$names[ $code ] = sprintf( __( '%1$s (%2$s)', 'yalla-flora' ), $l['name'], $l['native'] );
	}
	$fields = array(
		array(
			'key'     => 'i18n.languages',
			'type'    => 'multi',
			'label'   => __( 'Languages on the site', 'yalla-flora' ),
			'desc'    => __( 'The main language is always on.', 'yalla-flora' ),
			'options' => $names,
		),
		array(
			'key'     => 'i18n.default',
			'type'    => 'select',
			'label'   => __( 'Main language', 'yalla-flora' ),
			'desc'    => __( 'Its pages have no prefix in the address; the others live under /fr/, /ar/…', 'yalla-flora' ),
			'options' => $names,
		),
	);
	if ( '' === (string) get_option( 'permalink_structure' ) ) {
		$fields[] = array(
			'type'  => 'note',
			'label' => __( 'Plain permalinks.', 'yalla-flora' ),
			'desc'  => __( 'Addresses use ?lang=fr instead of /fr/. Choose “Post name” in Settings › Permalinks for clean addresses per language.', 'yalla-flora' ),
		);
	}
	yf_admin_view(
		'languages',
		array(
			'title' => __( 'Languages', 'yalla-flora' ),
			'icon'  => 'globe',
			'group' => 'site',
			'order' => 38,
			'intro' => __( 'The shop in English, French and Arabic. Translations live on each product, page and category, so stock and prices stay one.', 'yalla-flora' ),
			'tabs'  => array(
				'settings'     => array(
					'title'    => __( 'Settings', 'yalla-flora' ),
					'icon'     => 'settings',
					'sections' => array(
						array(
							'title'  => __( 'Languages', 'yalla-flora' ),
							'fields' => $fields,
						),
						array(
							'title'  => __( 'Visitors', 'yalla-flora' ),
							'fields' => array(
								array(
									'key'   => 'i18n.browser_redirect',
									'type'  => 'toggle',
									'label' => __( 'Open in the browser’s language on the first visit', 'yalla-flora' ),
									'desc'  => __( 'Only once, only on the main language’s pages, never for search engines and never on the cart or checkout. The choice is remembered.', 'yalla-flora' ),
								),
								array(
									'key'     => 'i18n.switcher_style',
									'type'    => 'seg',
									'label'   => __( 'Language switcher', 'yalla-flora' ),
									'options' => array(
										'dropdown' => __( 'Dropdown', 'yalla-flora' ),
										'inline'   => __( 'Side by side', 'yalla-flora' ),
										'minimal'  => __( 'Minimal (EN · FR · ع)', 'yalla-flora' ),
									),
								),
								array(
									'key'     => 'i18n.switcher_label',
									'type'    => 'seg',
									'label'   => __( 'Dropdown button shows', 'yalla-flora' ),
									'options' => array(
										'code'   => __( 'Short code', 'yalla-flora' ),
										'native' => __( 'Language name', 'yalla-flora' ),
									),
								),
							),
						),
					),
				),
				'translations' => array(
					'title'  => __( 'Translations', 'yalla-flora' ),
					'icon'   => 'list-checks',
					'render' => 'yf_i18n_admin_translations',
				),
				'strings'      => array(
					'title'  => __( 'Strings', 'yalla-flora' ),
					'icon'   => 'type',
					'render' => 'yf_i18n_admin_strings',
				),
			),
		)
	);
}
add_action( 'yf_admin_views', 'yf_i18n_admin_view' );

/**
 * After settings are saved: address maps start fresh.
 *
 * @param string $view View.
 */
function yf_i18n_admin_saved( $view ) {
	if ( 'languages' === $view ) {
		yf_i18n_flush_slugs();
	}
}
add_action( 'yf_admin_saved', 'yf_i18n_admin_saved' );

/**
 * Admin assets for the Languages view.
 *
 * @param string $view View.
 */
function yf_i18n_admin_assets( $view ) {
	if ( 'languages' !== $view ) {
		return;
	}
	wp_enqueue_script( 'yf-i18n-admin', yf_asset( 'js/i18n-admin.js' ), array( 'yf-admin' ), YF_VERSION, true );
	wp_add_inline_style( 'yf-admin-flora', '.yf-tr-dots{display:flex;gap:14px;align-items:center}.yf-tr-dots span{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:600;color:var(--mut)}.yf-tr-dot{width:9px;height:9px;border-radius:50%;background:var(--line);flex:none}.yf-tr-dot.ok{background:var(--ok)}.yf-tr-dot.w{background:var(--warn)}.yf-tr-kpis{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:14px}.yf-tr-kpis .yl-tile{padding:14px 18px;min-width:160px}.yf-tr-kpis b{display:block;font-size:22px}.yf-str-tbl td{vertical-align:top}.yf-str-tbl .yl-field{min-width:160px}' );
}
add_action( 'yf_admin_assets', 'yf_i18n_admin_assets' );

/* ------------------------------------------------------ translations tab */

/**
 * What the overview can list.
 *
 * @return array<string,array{label:string,kind:string}>
 */
function yf_i18n_admin_types() {
	$t = array();
	if ( post_type_exists( 'product' ) ) {
		$t['product'] = array(
			'label' => __( 'Products', 'yalla-flora' ),
			'kind'  => 'post',
		);
	}
	$t['page'] = array(
		'label' => __( 'Pages', 'yalla-flora' ),
		'kind'  => 'post',
	);
	$t['post'] = array(
		'label' => __( 'Blog posts', 'yalla-flora' ),
		'kind'  => 'post',
	);
	if ( taxonomy_exists( 'product_cat' ) ) {
		$t['product_cat'] = array(
			'label' => __( 'Product categories', 'yalla-flora' ),
			'kind'  => 'term',
		);
		$t['product_tag'] = array(
			'label' => __( 'Product tags', 'yalla-flora' ),
			'kind'  => 'term',
		);
	}
	$t['category'] = array(
		'label' => __( 'Blog categories', 'yalla-flora' ),
		'kind'  => 'term',
	);
	return $t;
}

/**
 * How complete a post's translation is: 2 full, 1 partial, 0 missing.
 *
 * @param WP_Post $p    Post.
 * @param string  $lang Language.
 * @return int
 */
function yf_i18n_post_state( $p, $lang ) {
	$m = function ( $f ) use ( $p, $lang ) {
		return '' !== trim( (string) get_post_meta( $p->ID, '_yf_tr_' . $lang . '_' . $f, true ) );
	};
	if ( 'page' === $p->post_type && (int) get_post_meta( $p->ID, '_yf_tr_' . $lang . '_page', true ) ) {
		return $m( 'title' ) ? 2 : 1;
	}
	$need = array( 'title' );
	if ( '' !== trim( $p->post_content ) ) {
		$need[] = 'content';
	}
	if ( '' !== trim( $p->post_excerpt ) ) {
		$need[] = 'excerpt';
	}
	$have = count( array_filter( array_map( $m, $need ) ) );
	if ( $have === count( $need ) ) {
		return 2;
	}
	return ( $have || $m( 'title' ) || $m( 'content' ) || $m( 'excerpt' ) ) ? 1 : 0;
}

/**
 * How complete a term's translation is.
 *
 * @param WP_Term $t    Term.
 * @param string  $lang Language.
 * @return int
 */
function yf_i18n_term_state( $t, $lang ) {
	$name = '' !== trim( (string) get_term_meta( $t->term_id, '_yf_tr_' . $lang . '_name', true ) );
	$desc = '' !== trim( (string) get_term_meta( $t->term_id, '_yf_tr_' . $lang . '_description', true ) );
	if ( $name && ( $desc || '' === trim( $t->description ) ) ) {
		return 2;
	}
	return ( $name || $desc ) ? 1 : 0;
}

/**
 * Draws the overview.
 */
function yf_i18n_admin_translations() {
	$types = yf_i18n_admin_types();
	$langs = yf_i18n_extra_langs();
	// phpcs:disable WordPress.Security.NonceVerification.Recommended -- read-only filters of a list.
	$type  = isset( $_GET['type'] ) ? sanitize_key( wp_unslash( $_GET['type'] ) ) : (string) array_key_first( $types );
	$type  = isset( $types[ $type ] ) ? $type : (string) array_key_first( $types );
	$s     = isset( $_GET['s'] ) ? sanitize_text_field( wp_unslash( $_GET['s'] ) ) : '';
	$only  = isset( $_GET['only'] ) ? sanitize_key( wp_unslash( $_GET['only'] ) ) : '';
	$paged = max( 1, isset( $_GET['paged'] ) ? absint( $_GET['paged'] ) : 1 );
	// phpcs:enable WordPress.Security.NonceVerification.Recommended
	$per   = 25;
	$kind  = $types[ $type ]['kind'];

	if ( ! $langs ) {
		echo '<div class="yl-tile yl-card"><div class="yl-empty"><b>' . esc_html__( 'Only one language is on.', 'yalla-flora' ) . '</b><p>' . esc_html__( 'Switch on French or Arabic in Settings to translate the shop.', 'yalla-flora' ) . '</p></div></div>';
		return;
	}

	$rows  = array();
	$total = 0;
	if ( 'post' === $kind ) {
		$q     = new WP_Query(
			array(
				'post_type'              => $type,
				'post_status'            => array( 'publish', 'private', 'draft', 'pending', 'future' ),
				's'                      => $s,
				'posts_per_page'         => $per,
				'paged'                  => $paged,
				'orderby'                => 'title',
				'order'                  => 'ASC',
				'no_found_rows'          => false,
				'update_post_term_cache' => false,
			)
		);
		$total = (int) $q->found_posts;
		foreach ( $q->posts as $p ) {
			$st = array();
			foreach ( $langs as $code => $l ) {
				$st[ $code ] = yf_i18n_post_state( $p, $code );
			}
			$rows[] = array(
				'title' => '' !== $p->post_title ? $p->post_title : __( '(no title)', 'yalla-flora' ),
				'meta'  => 'publish' === $p->post_status ? '' : get_post_status_object( $p->post_status )->label,
				'edit'  => get_edit_post_link( $p->ID, 'raw' ),
				'view'  => get_permalink( $p ),
				'state' => $st,
			);
		}
	} else {
		$args  = array(
			'taxonomy'   => $type,
			'hide_empty' => false,
			'search'     => $s,
			'orderby'    => 'name',
		);
		$total = (int) wp_count_terms( $args );
		$terms = get_terms(
			array_merge(
				$args,
				array(
					'number' => $per,
					'offset' => ( $paged - 1 ) * $per,
				)
			)
		);
		foreach ( is_array( $terms ) ? $terms : array() as $t ) {
			$st = array();
			foreach ( $langs as $code => $l ) {
				$st[ $code ] = yf_i18n_term_state( $t, $code );
			}
			$rows[] = array(
				'title' => $t->name,
				'meta'  => '',
				'edit'  => get_edit_term_link( $t->term_id, $type ),
				'view'  => get_term_link( $t ),
				'state' => $st,
			);
		}
	}
	if ( in_array( $only, array( 'missing', 'partial' ), true ) ) {
		$rows = array_filter(
			$rows,
			function ( $r ) use ( $only ) {
				return 'missing' === $only ? in_array( 0, $r['state'], true ) : min( $r['state'] ) < 2;
			}
		);
	}
	$label = array(
		0 => __( 'Not translated', 'yalla-flora' ),
		1 => __( 'Partly translated', 'yalla-flora' ),
		2 => __( 'Translated', 'yalla-flora' ),
	);
	$base  = array(
		'tab'  => 'translations',
		'type' => $type,
	);
	?>
	<div class="yf-tr-kpis">
		<?php foreach ( $langs as $code => $l ) : ?>
			<?php $done = yf_i18n_admin_count( $type, $kind, $code ); ?>
			<div class="yl-tile">
				<span class="yl-mut"><?php echo esc_html( $l['native'] ); ?></span>
				<b><?php echo esc_html( $done[0] . ' / ' . $done[1] ); ?></b>
				<span class="yl-mut" style="font-size:12px"><?php esc_html_e( 'with a translated title', 'yalla-flora' ); ?></span>
			</div>
		<?php endforeach; ?>
	</div>
	<div class="yl-tile yl-card">
		<div class="yf-toolbar">
			<div class="yl-chips" role="list">
				<?php foreach ( $types as $tk => $t ) : ?>
					<a role="listitem" class="yl-btn<?php echo $tk === $type ? ' pri' : ' ghost'; ?>" href="<?php echo esc_url( yf_admin_url( 'languages', array( 'tab' => 'translations', 'type' => $tk ) ) ); ?>"<?php echo $tk === $type ? ' aria-current="page"' : ''; ?>><?php echo esc_html( $t['label'] ); ?></a>
				<?php endforeach; ?>
			</div>
			<span class="yl-grow"></span>
			<form method="get" action="<?php echo esc_url( admin_url( 'admin.php' ) ); ?>" class="yl-inline" role="search">
				<input type="hidden" name="page" value="<?php echo esc_attr( YF_ADMIN_PAGE ); ?>">
				<input type="hidden" name="view" value="languages">
				<input type="hidden" name="tab" value="translations">
				<input type="hidden" name="type" value="<?php echo esc_attr( $type ); ?>">
				<select class="yl-field" name="only" aria-label="<?php esc_attr_e( 'Show', 'yalla-flora' ); ?>" data-yf-autosubmit>
					<option value=""><?php esc_html_e( 'Everything', 'yalla-flora' ); ?></option>
					<option value="missing"<?php selected( $only, 'missing' ); ?>><?php esc_html_e( 'Missing a language', 'yalla-flora' ); ?></option>
					<option value="partial"<?php selected( $only, 'partial' ); ?>><?php esc_html_e( 'Not complete', 'yalla-flora' ); ?></option>
				</select>
				<input class="yl-field" type="search" name="s" value="<?php echo esc_attr( $s ); ?>" placeholder="<?php esc_attr_e( 'Search…', 'yalla-flora' ); ?>" aria-label="<?php esc_attr_e( 'Search', 'yalla-flora' ); ?>">
				<button class="yl-btn" type="submit"><?php esc_html_e( 'Filter', 'yalla-flora' ); ?></button>
			</form>
		</div>
		<?php if ( ! $rows ) : ?>
			<div class="yl-empty"><b><?php esc_html_e( 'Nothing to show here.', 'yalla-flora' ); ?></b></div>
		<?php else : ?>
			<div class="yl-tbl-wrap">
				<table class="yl-tbl">
					<thead>
						<tr>
							<th><?php esc_html_e( 'Name', 'yalla-flora' ); ?></th>
							<th><?php esc_html_e( 'Translations', 'yalla-flora' ); ?></th>
							<th class="r"><span class="screen-reader-text"><?php esc_html_e( 'Actions', 'yalla-flora' ); ?></span></th>
						</tr>
					</thead>
					<tbody>
						<?php foreach ( $rows as $r ) : ?>
							<tr>
								<td class="yl-wrap"><b><?php echo esc_html( $r['title'] ); ?></b><?php echo '' !== $r['meta'] ? ' <span class="yf-pill">' . esc_html( $r['meta'] ) . '</span>' : ''; ?></td>
								<td>
									<div class="yf-tr-dots">
										<?php foreach ( $r['state'] as $code => $st ) : ?>
											<span title="<?php echo esc_attr( $langs[ $code ]['native'] . ': ' . $label[ $st ] ); ?>"><i class="yf-tr-dot<?php echo 2 === $st ? ' ok' : ( 1 === $st ? ' w' : '' ); ?>" aria-hidden="true"></i><?php echo esc_html( strtoupper( $code ) ); ?><span class="screen-reader-text"><?php echo esc_html( ': ' . $label[ $st ] ); ?></span></span>
										<?php endforeach; ?>
									</div>
								</td>
								<td class="r">
									<?php if ( $r['edit'] ) : ?>
										<a class="yl-btn" href="<?php echo esc_url( $r['edit'] ); ?>"><?php yf_ui_e_icon( 'pencil', 15 ); ?><?php esc_html_e( 'Translate', 'yalla-flora' ); ?></a>
									<?php endif; ?>
									<?php if ( $r['view'] && ! is_wp_error( $r['view'] ) ) : ?>
										<?php foreach ( $langs as $code => $l ) : ?>
											<a class="yl-btn ghost" href="<?php echo esc_url( yf_url( $r['view'], $code ) ); ?>" target="_blank" rel="noopener" hreflang="<?php echo esc_attr( $code ); ?>"><?php echo esc_html( strtoupper( $code ) ); ?><span class="screen-reader-text"><?php esc_html_e( '(opens the page in this language)', 'yalla-flora' ); ?></span></a>
										<?php endforeach; ?>
									<?php endif; ?>
								</td>
							</tr>
						<?php endforeach; ?>
					</tbody>
				</table>
			</div>
			<?php
			$pages = (int) ceil( $total / $per );
			if ( $pages > 1 ) :
				$qa = array_filter(
					array_merge(
						$base,
						array(
							's'    => $s,
							'only' => $only,
						)
					)
				);
				?>
				<nav class="yl-pager" aria-label="<?php esc_attr_e( 'Pages', 'yalla-flora' ); ?>">
					<?php if ( $paged > 1 ) : ?>
						<a class="yl-btn ghost" href="<?php echo esc_url( yf_admin_url( 'languages', array_merge( $qa, array( 'paged' => $paged - 1 ) ) ) ); ?>"><?php yf_ui_e_icon( 'arrow-left', 15, 'yl-flip' ); ?><?php esc_html_e( 'Previous', 'yalla-flora' ); ?></a>
					<?php endif; ?>
					<span class="yl-mut">
						<?php
						/* translators: 1: page, 2: pages */
						printf( esc_html__( 'Page %1$d of %2$d', 'yalla-flora' ), (int) $paged, (int) $pages );
						?>
					</span>
					<?php if ( $paged < $pages ) : ?>
						<a class="yl-btn ghost" href="<?php echo esc_url( yf_admin_url( 'languages', array_merge( $qa, array( 'paged' => $paged + 1 ) ) ) ); ?>"><?php esc_html_e( 'Next', 'yalla-flora' ); ?><?php yf_ui_e_icon( 'arrow-right', 15, 'yl-flip' ); ?></a>
					<?php endif; ?>
				</nav>
			<?php endif; ?>
		<?php endif; ?>
	</div>
	<?php
}

/**
 * [translated, total] for the KPI tiles (title translated).
 *
 * @param string $type Post type or taxonomy.
 * @param string $kind post|term.
 * @param string $lang Language.
 * @return int[]
 */
function yf_i18n_admin_count( $type, $kind, $lang ) {
	global $wpdb;
	$key = '_yf_tr_' . $lang . '_' . ( 'post' === $kind ? 'title' : 'name' );
	// phpcs:disable WordPress.DB.DirectDatabaseQuery
	if ( 'post' === $kind ) {
		$total = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM {$wpdb->posts} WHERE post_type = %s AND post_status IN ('publish','private','draft','pending','future')", $type ) );
		$done  = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(DISTINCT p.ID) FROM {$wpdb->posts} p INNER JOIN {$wpdb->postmeta} m ON m.post_id = p.ID AND m.meta_key = %s AND m.meta_value <> '' WHERE p.post_type = %s AND p.post_status IN ('publish','private','draft','pending','future')", $key, $type ) );
	} else {
		$total = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM {$wpdb->term_taxonomy} WHERE taxonomy = %s", $type ) );
		$done  = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(DISTINCT tt.term_id) FROM {$wpdb->term_taxonomy} tt INNER JOIN {$wpdb->termmeta} m ON m.term_id = tt.term_id AND m.meta_key = %s AND m.meta_value <> '' WHERE tt.taxonomy = %s", $key, $type ) );
	}
	// phpcs:enable WordPress.DB.DirectDatabaseQuery
	return array( $done, $total );
}

/* ----------------------------------------------------------- strings tab */

/**
 * Original strings of the theme for suggestions (from languages/yalla-flora.pot when present).
 *
 * @return string[]
 */
function yf_i18n_known_strings() {
	$pot = YF_DIR . 'languages/yalla-flora.pot';
	if ( ! is_readable( $pot ) ) {
		return array();
	}
	$out = array();
	$fh  = fopen( $pot, 'r' ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fopen
	if ( ! $fh ) {
		return array();
	}
	while ( false !== ( $line = fgets( $fh ) ) && count( $out ) < 3000 ) { // phpcs:ignore WordPress.CodeAnalysis.AssignmentInCondition.FoundInWhileCondition
		if ( 0 === strpos( $line, 'msgid "' ) ) {
			$s = stripcslashes( substr( trim( $line ), 7, -1 ) );
			if ( '' !== $s ) {
				$out[] = $s;
			}
		}
	}
	fclose( $fh ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fclose
	return array_values( array_unique( $out ) );
}

/**
 * Draws the strings tab.
 */
function yf_i18n_admin_strings() {
	$rows    = (array) yf_data( 'strings', array() );
	$attrs   = (array) yf_data( 'i18n_attrs', array() );
	$langs   = yf_langs();
	$domains = yf_i18n_string_domains();
	$known   = yf_i18n_known_strings();
	$cell    = function ( $i, $row ) use ( $langs, $domains ) {
		$n   = 'yf_str[' . $i . ']';
		$out = '<tr><td><select class="yl-field" name="' . esc_attr( $n . '[domain]' ) . '" aria-label="' . esc_attr__( 'Where the text comes from', 'yalla-flora' ) . '">';
		foreach ( $domains as $dk => $dl ) {
			$out .= '<option value="' . esc_attr( $dk ) . '"' . selected( isset( $row['domain'] ) ? $row['domain'] : '', $dk, false ) . '>' . esc_html( $dl ) . '</option>';
		}
		$out .= '</select></td>';
		$out .= '<td><input class="yl-field" list="yf-i18n-known" name="' . esc_attr( $n . '[text]' ) . '" value="' . esc_attr( isset( $row['text'] ) ? $row['text'] : '' ) . '" aria-label="' . esc_attr__( 'Original text (English, exactly as in the code)', 'yalla-flora' ) . '" placeholder="' . esc_attr__( 'Add to cart', 'yalla-flora' ) . '">';
		$out .= '<input class="yl-field" name="' . esc_attr( $n . '[context]' ) . '" value="' . esc_attr( isset( $row['context'] ) ? $row['context'] : '' ) . '" aria-label="' . esc_attr__( 'Context (optional)', 'yalla-flora' ) . '" placeholder="' . esc_attr__( 'Context (optional)', 'yalla-flora' ) . '" style="margin-top:6px"></td>';
		$out .= '<td class="yf-cell-i18n">';
		foreach ( $langs as $code => $l ) {
			$v    = isset( $row['tr'][ $code ] ) ? $row['tr'][ $code ] : '';
			$out .= '<input class="yl-field" name="' . esc_attr( $n . '[tr][' . $code . ']' ) . '" value="' . esc_attr( $v ) . '" dir="' . esc_attr( $l['dir'] ) . '" placeholder="' . esc_attr( strtoupper( $code ) ) . '" aria-label="' . esc_attr( $l['native'] ) . '">';
		}
		$out .= '</td><td class="yf-rm"><button class="yl-btn ghost yl-icon-btn" type="button" data-yl-row-rm aria-label="' . esc_attr__( 'Remove row', 'yalla-flora' ) . '">' . yf_ui_icon( 'x', 16 ) . '</button></td></tr>';
		return $out;
	};
	?>
	<form class="yl-tile yl-form yf-form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
		<input type="hidden" name="action" value="yf_i18n_strings_save">
		<?php wp_nonce_field( 'yf_i18n_strings' ); ?>
		<div class="yl-sec">
			<h2 class="yl-h2"><?php esc_html_e( 'Replace a text', 'yalla-flora' ); ?></h2>
			<div class="sd"><?php esc_html_e( 'Change any text of the theme or of WooCommerce, per language. Type the original English text exactly as it appears in the code, then what each language should show. Empty boxes keep the normal translation.', 'yalla-flora' ); ?></div>
		</div>
		<div class="yl-f wide">
			<div data-yl-rows class="yf-rows">
				<div class="yf-rows__wrap">
					<table class="yf-rows__tbl yf-str-tbl">
						<thead><tr><th><?php esc_html_e( 'From', 'yalla-flora' ); ?></th><th><?php esc_html_e( 'Original text', 'yalla-flora' ); ?></th><th><?php esc_html_e( 'Shown as', 'yalla-flora' ); ?></th><th></th></tr></thead>
						<tbody>
							<?php
							$i = 0;
							foreach ( $rows as $row ) {
								if ( is_array( $row ) ) {
									echo $cell( $i, $row ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in the closure.
									++$i;
								}
							}
							?>
						</tbody>
					</table>
				</div>
				<template><?php echo $cell( '__i__', array() ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in the closure. ?></template>
				<button class="yl-btn" type="button" data-yl-row-add><?php yf_ui_e_icon( 'plus', 16 ); ?><?php esc_html_e( 'Add a text', 'yalla-flora' ); ?></button>
			</div>
			<?php if ( $known ) : ?>
				<datalist id="yf-i18n-known">
					<?php foreach ( $known as $k ) : ?>
						<option value="<?php echo esc_attr( $k ); ?>"></option>
					<?php endforeach; ?>
				</datalist>
			<?php endif; ?>
		</div>

		<?php if ( function_exists( 'wc_get_attribute_taxonomies' ) && wc_get_attribute_taxonomies() && count( $langs ) > 1 ) : ?>
			<div class="yl-sec">
				<h2 class="yl-h2"><?php esc_html_e( 'Product attribute names', 'yalla-flora' ); ?></h2>
				<div class="sd"><?php esc_html_e( 'The names of attributes such as “Size” or “Colour” in each language. Their values (Small, Red…) are translated on the attribute’s terms.', 'yalla-flora' ); ?></div>
			</div>
			<div class="yl-f wide">
				<div class="yf-rows__wrap">
					<table class="yf-rows__tbl">
						<thead><tr><th><?php esc_html_e( 'Attribute', 'yalla-flora' ); ?></th><?php foreach ( $langs as $code => $l ) : ?><?php if ( yf_default_lang() !== $code ) : ?><th><?php echo esc_html( $l['native'] ); ?></th><?php endif; ?><?php endforeach; ?></tr></thead>
						<tbody>
							<?php foreach ( wc_get_attribute_taxonomies() as $a ) : ?>
								<?php $an = wc_attribute_taxonomy_name( $a->attribute_name ); ?>
								<tr>
									<td><b><?php echo esc_html( $a->attribute_label ); ?></b> <code><?php echo esc_html( $an ); ?></code></td>
									<?php foreach ( $langs as $code => $l ) : ?>
										<?php if ( yf_default_lang() !== $code ) : ?>
											<td><input class="yl-field" name="<?php echo esc_attr( 'yf_attr[' . $an . '][' . $code . ']' ); ?>" value="<?php echo esc_attr( isset( $attrs[ $an ][ $code ] ) ? $attrs[ $an ][ $code ] : '' ); ?>" dir="<?php echo esc_attr( $l['dir'] ); ?>" aria-label="<?php echo esc_attr( $a->attribute_label . ' (' . $l['native'] . ')' ); ?>"></td>
										<?php endif; ?>
									<?php endforeach; ?>
								</tr>
							<?php endforeach; ?>
						</tbody>
					</table>
				</div>
			</div>
		<?php endif; ?>
		<div class="yl-savebar"><span class="note"><?php esc_html_e( 'Applies to visitors and to emails written in each language.', 'yalla-flora' ); ?></span><button class="yl-btn pri" type="submit"><?php esc_html_e( 'Save changes', 'yalla-flora' ); ?></button></div>
	</form>
	<?php
}

/**
 * Saves the strings tab.
 */
function yf_i18n_strings_save() {
	check_admin_referer( 'yf_i18n_strings' );
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You are not allowed to change these settings.', 'yalla-flora' ) );
	}
	$domains = array_keys( yf_i18n_string_domains() );
	$codes   = array_keys( yf_all_langs() );
	$clean   = function ( $v ) {
		return trim( wp_kses_post( (string) $v ) );
	};
	$rows = array();
	$in   = isset( $_POST['yf_str'] ) && is_array( $_POST['yf_str'] ) ? wp_unslash( $_POST['yf_str'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- sanitised below.
	foreach ( $in as $r ) {
		if ( ! is_array( $r ) || empty( $r['text'] ) ) {
			continue;
		}
		$row = array(
			'domain'  => isset( $r['domain'] ) && in_array( $r['domain'], $domains, true ) ? $r['domain'] : 'yalla-flora',
			'text'    => $clean( $r['text'] ),
			'context' => isset( $r['context'] ) ? sanitize_text_field( (string) $r['context'] ) : '',
			'tr'      => array(),
		);
		foreach ( $codes as $c ) {
			$t = isset( $r['tr'][ $c ] ) ? $clean( $r['tr'][ $c ] ) : '';
			if ( '' !== $t ) {
				$row['tr'][ $c ] = $t;
			}
		}
		if ( '' !== $row['text'] && $row['tr'] ) {
			$rows[] = $row;
		}
	}
	yf_set_data( 'strings', array_slice( $rows, 0, 500 ) );

	$attrs = array();
	$ain   = isset( $_POST['yf_attr'] ) && is_array( $_POST['yf_attr'] ) ? wp_unslash( $_POST['yf_attr'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- sanitised below.
	foreach ( $ain as $name => $tr ) {
		$name = sanitize_title( (string) $name );
		if ( '' === $name || ! is_array( $tr ) ) {
			continue;
		}
		foreach ( $codes as $c ) {
			$t = isset( $tr[ $c ] ) ? sanitize_text_field( (string) $tr[ $c ] ) : '';
			if ( '' !== $t ) {
				$attrs[ $name ][ $c ] = $t;
			}
		}
	}
	yf_set_data( 'i18n_attrs', $attrs );

	yf_admin_flash( 'ok', __( 'Texts saved.', 'yalla-flora' ) );
	wp_safe_redirect( yf_admin_url( 'languages', array( 'tab' => 'strings' ) ) );
	exit;
}
add_action( 'admin_post_yf_i18n_strings_save', 'yf_i18n_strings_save' );
