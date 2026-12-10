<?php
/**
 * Translation fields in WordPress's editors: one box per extra language on
 * posts, pages and products; fields on product categories, tags, blog
 * categories and attribute terms; a label per language on menu items.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Post types with translation boxes.
 *
 * @return string[]
 */
function yf_i18n_post_types() {
	return (array) apply_filters( 'yf_i18n_post_types', array( 'post', 'page', 'product' ) );
}

/**
 * Taxonomies with translation fields.
 *
 * @return string[]
 */
function yf_i18n_taxonomies() {
	$tax = array( 'product_cat', 'product_tag', 'category', 'post_tag' );
	if ( function_exists( 'wc_get_attribute_taxonomy_names' ) ) {
		$tax = array_merge( $tax, wc_get_attribute_taxonomy_names() );
	}
	return (array) apply_filters( 'yf_i18n_taxonomies', $tax );
}

/**
 * Languages that take translations (all but the main one).
 *
 * @return array<string,array>
 */
function yf_i18n_extra_langs() {
	$out = yf_langs();
	unset( $out[ yf_default_lang() ] );
	return $out;
}

/**
 * A translated slug made unique among translations and original slugs, so
 * an address in one language never points at two things.
 *
 * @param string $slug    Wanted slug (sanitised).
 * @param string $lang    Language.
 * @param string $kind    post|term.
 * @param int    $self_id The object being saved.
 * @return string
 */
function yf_i18n_unique_slug( $slug, $lang, $kind, $self_id ) {
	global $wpdb;
	if ( '' === $slug ) {
		return '';
	}
	$mk   = '_yf_tr_' . $lang . '_slug';
	$base = $slug;
	$i    = 1;
	// phpcs:disable WordPress.DB.DirectDatabaseQuery
	while ( $i < 50 ) {
		$taken_post = (int) $wpdb->get_var( $wpdb->prepare( "SELECT post_id FROM {$wpdb->postmeta} WHERE meta_key = %s AND meta_value = %s AND post_id <> %d LIMIT 1", $mk, $slug, 'post' === $kind ? $self_id : 0 ) );
		$taken_term = (int) $wpdb->get_var( $wpdb->prepare( "SELECT term_id FROM {$wpdb->termmeta} WHERE meta_key = %s AND meta_value = %s AND term_id <> %d LIMIT 1", $mk, $slug, 'term' === $kind ? $self_id : 0 ) );
		$orig_post  = (int) $wpdb->get_var( $wpdb->prepare( "SELECT ID FROM {$wpdb->posts} WHERE post_name = %s AND ID <> %d AND post_status IN ('publish','private','draft','pending','future') AND post_type NOT IN ('revision','nav_menu_item') LIMIT 1", $slug, 'post' === $kind ? $self_id : 0 ) );
		$orig_term  = (int) $wpdb->get_var( $wpdb->prepare( "SELECT term_id FROM {$wpdb->terms} WHERE slug = %s AND term_id <> %d LIMIT 1", $slug, 'term' === $kind ? $self_id : 0 ) );
		if ( ! $taken_post && ! $taken_term && ! $orig_post && ! $orig_term ) {
			break;
		}
		++$i;
		$slug = $base . '-' . $i;
	}
	// phpcs:enable WordPress.DB.DirectDatabaseQuery
	return $slug;
}

/* ------------------------------------------------------------ posts */

/**
 * One box per extra language.
 *
 * @param string $post_type Post type.
 */
function yf_i18n_add_boxes( $post_type ) {
	if ( ! in_array( $post_type, yf_i18n_post_types(), true ) ) {
		return;
	}
	foreach ( yf_i18n_extra_langs() as $code => $l ) {
		add_meta_box(
			'yf-tr-' . $code,
			/* translators: %s: language name, e.g. Français */
			sprintf( __( 'Translation — %s', 'yalla-flora' ), $l['native'] ),
			'yf_i18n_box',
			$post_type,
			'normal',
			'default',
			array( 'lang' => $code )
		);
	}
}
add_action( 'add_meta_boxes', 'yf_i18n_add_boxes', 20 );

/**
 * Draws a language box.
 *
 * @param WP_Post $post Post.
 * @param array   $box  Box (args.lang).
 */
function yf_i18n_box( $post, $box ) {
	$code = $box['args']['lang'];
	$l    = yf_all_langs()[ $code ];
	$get  = function ( $f ) use ( $post, $code ) {
		return (string) get_post_meta( $post->ID, '_yf_tr_' . $code . '_' . $f, true );
	};
	$name = function ( $f ) use ( $code ) {
		return 'yf_tr[' . $code . '][' . $f . ']';
	};
	$is_product = 'product' === $post->post_type;
	static $nonce = false;
	if ( ! $nonce ) {
		wp_nonce_field( 'yf_i18n_save_' . $post->ID, 'yf_i18n_nonce', false );
		$nonce = true;
	}
	?>
	<div class="yf-tr-box" data-yf-tr-box lang="<?php echo esc_attr( str_replace( '_', '-', $l['locale'] ) ); ?>">
		<p class="description"><?php esc_html_e( 'Leave a field empty to show the main language’s text.', 'yalla-flora' ); ?></p>
		<p>
			<label for="yf-tr-<?php echo esc_attr( $code ); ?>-title"><strong><?php esc_html_e( 'Title', 'yalla-flora' ); ?></strong></label>
			<input type="text" class="widefat" id="yf-tr-<?php echo esc_attr( $code ); ?>-title" name="<?php echo esc_attr( $name( 'title' ) ); ?>" value="<?php echo esc_attr( $get( 'title' ) ); ?>" dir="<?php echo esc_attr( $l['dir'] ); ?>" placeholder="<?php echo esc_attr( $post->post_title ); ?>" data-yf-tr-title>
		</p>
		<p>
			<label for="yf-tr-<?php echo esc_attr( $code ); ?>-slug"><strong><?php esc_html_e( 'Address (slug)', 'yalla-flora' ); ?></strong></label>
			<input type="text" class="widefat code" id="yf-tr-<?php echo esc_attr( $code ); ?>-slug" name="<?php echo esc_attr( $name( 'slug' ) ); ?>" value="<?php echo esc_attr( urldecode( $get( 'slug' ) ) ); ?>" placeholder="<?php echo esc_attr( urldecode( $post->post_name ) ); ?>" data-yf-tr-slug>
			<span class="description">
				<?php
				/* translators: %s: example address */
				printf( esc_html__( 'The page lives at %s.', 'yalla-flora' ), '<code>/' . esc_html( $code ) . '/…/' . esc_html( urldecode( '' !== $get( 'slug' ) ? $get( 'slug' ) : $post->post_name ) ) . '/</code>' );
				?>
			</span>
		</p>
		<p>
			<label for="yf-tr-<?php echo esc_attr( $code ); ?>-excerpt"><strong><?php echo $is_product ? esc_html__( 'Short description', 'yalla-flora' ) : esc_html__( 'Excerpt', 'yalla-flora' ); ?></strong></label>
			<textarea class="widefat" rows="3" id="yf-tr-<?php echo esc_attr( $code ); ?>-excerpt" name="<?php echo esc_attr( $name( 'excerpt' ) ); ?>" dir="<?php echo esc_attr( $l['dir'] ); ?>"><?php echo esc_textarea( $get( 'excerpt' ) ); ?></textarea>
		</p>
		<div>
			<p><strong><?php echo $is_product ? esc_html__( 'Description', 'yalla-flora' ) : esc_html__( 'Content', 'yalla-flora' ); ?></strong></p>
			<?php
			wp_editor(
				$get( 'content' ),
				'yf_tr_' . $code . '_content',
				array(
					'textarea_name' => $name( 'content' ),
					'textarea_rows' => 10,
					'media_buttons' => true,
				)
			);
			?>
		</div>
		<?php if ( 'page' === $post->post_type ) : ?>
			<p>
				<label for="yf-tr-<?php echo esc_attr( $code ); ?>-page"><strong><?php esc_html_e( 'Builder page for this language', 'yalla-flora' ); ?></strong></label><br>
				<?php
				wp_dropdown_pages(
					array(
						'name'              => esc_attr( $name( 'page' ) ),
						'id'                => 'yf-tr-' . $code . '-page',
						'selected'          => (int) $get( 'page' ),
						'exclude'           => $post->ID,
						'show_option_none'  => esc_html__( '— Same page, translated above —', 'yalla-flora' ),
						'option_none_value' => '0',
						'post_status'       => array( 'publish', 'private', 'draft' ),
					)
				);
				?>
				<br><span class="description"><?php esc_html_e( 'For pages built with Elementor or the Yalla Editor: design the page in this language as its own page and choose it here. Visitors keep this page’s address.', 'yalla-flora' ); ?></span>
			</p>
		<?php endif; ?>
	</div>
	<?php
}

/**
 * Saves the boxes.
 *
 * @param int     $post_id Post.
 * @param WP_Post $post    Post.
 */
function yf_i18n_save_post( $post_id, $post ) {
	if ( ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) || wp_is_post_revision( $post_id ) || ! in_array( $post->post_type, yf_i18n_post_types(), true ) ) {
		return;
	}
	if ( ! isset( $_POST['yf_i18n_nonce'], $_POST['yf_tr'] ) || ! wp_verify_nonce( sanitize_key( wp_unslash( $_POST['yf_i18n_nonce'] ) ), 'yf_i18n_save_' . $post_id ) || ! current_user_can( 'edit_post', $post_id ) ) {
		return;
	}
	$in = wp_unslash( $_POST['yf_tr'] ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- sanitised per field below.
	if ( ! is_array( $in ) ) {
		return;
	}
	foreach ( yf_i18n_extra_langs() as $code => $l ) {
		if ( ! isset( $in[ $code ] ) || ! is_array( $in[ $code ] ) ) {
			continue;
		}
		$v    = $in[ $code ];
		$vals = array(
			'title'   => isset( $v['title'] ) ? sanitize_text_field( (string) $v['title'] ) : '',
			'excerpt' => isset( $v['excerpt'] ) ? wp_kses_post( (string) $v['excerpt'] ) : '',
			'content' => isset( $v['content'] ) ? ( current_user_can( 'unfiltered_html' ) ? (string) $v['content'] : wp_kses_post( (string) $v['content'] ) ) : '',
		);
		$slug = isset( $v['slug'] ) ? sanitize_title( (string) $v['slug'] ) : '';
		if ( '' === $slug && '' !== $vals['title'] && 'publish' === $post->post_status ) {
			$slug = sanitize_title( $vals['title'] );
		}
		if ( $slug === $post->post_name ) {
			$slug = '';
		}
		$vals['slug'] = yf_i18n_unique_slug( $slug, $code, 'post', $post_id );
		if ( 'page' === $post->post_type ) {
			$page         = isset( $v['page'] ) ? absint( $v['page'] ) : 0;
			$vals['page'] = $page && $page !== $post_id && 'page' === get_post_type( $page ) ? (string) $page : '';
		}
		foreach ( $vals as $f => $val ) {
			$key = '_yf_tr_' . $code . '_' . $f;
			if ( '' === trim( (string) $val ) ) {
				delete_post_meta( $post_id, $key );
			} else {
				update_post_meta( $post_id, $key, wp_slash( $val ) );
			}
		}
	}
	yf_i18n_flush_slugs();
}
add_action( 'save_post', 'yf_i18n_save_post', 20, 2 );

/* ------------------------------------------------------------ terms */

/**
 * Hooks the term screens.
 */
function yf_i18n_term_hooks() {
	foreach ( yf_i18n_taxonomies() as $tax ) {
		add_action( $tax . '_add_form_fields', 'yf_i18n_term_add_fields' );
		add_action( $tax . '_edit_form_fields', 'yf_i18n_term_edit_fields' );
	}
	add_action( 'created_term', 'yf_i18n_save_term', 10, 3 );
	add_action( 'edited_term', 'yf_i18n_save_term', 10, 3 );
}
add_action( 'admin_init', 'yf_i18n_term_hooks' );

/**
 * Fields on "Add new" (below the main form).
 *
 * @param string $taxonomy Taxonomy.
 */
function yf_i18n_term_add_fields( $taxonomy ) {
	wp_nonce_field( 'yf_i18n_term', 'yf_i18n_term_nonce', false );
	foreach ( yf_i18n_extra_langs() as $code => $l ) {
		?>
		<div class="form-field yf-tr-term">
			<label for="yf-trt-<?php echo esc_attr( $code ); ?>-name">
				<?php
				/* translators: %s: language name */
				printf( esc_html__( 'Name — %s', 'yalla-flora' ), esc_html( $l['native'] ) );
				?>
			</label>
			<input type="text" id="yf-trt-<?php echo esc_attr( $code ); ?>-name" name="yf_trt[<?php echo esc_attr( $code ); ?>][name]" dir="<?php echo esc_attr( $l['dir'] ); ?>">
		</div>
		<div class="form-field yf-tr-term">
			<label for="yf-trt-<?php echo esc_attr( $code ); ?>-slug">
				<?php
				/* translators: %s: language name */
				printf( esc_html__( 'Slug — %s', 'yalla-flora' ), esc_html( $l['native'] ) );
				?>
			</label>
			<input type="text" id="yf-trt-<?php echo esc_attr( $code ); ?>-slug" name="yf_trt[<?php echo esc_attr( $code ); ?>][slug]">
		</div>
		<div class="form-field yf-tr-term">
			<label for="yf-trt-<?php echo esc_attr( $code ); ?>-description">
				<?php
				/* translators: %s: language name */
				printf( esc_html__( 'Description — %s', 'yalla-flora' ), esc_html( $l['native'] ) );
				?>
			</label>
			<textarea id="yf-trt-<?php echo esc_attr( $code ); ?>-description" name="yf_trt[<?php echo esc_attr( $code ); ?>][description]" rows="3" dir="<?php echo esc_attr( $l['dir'] ); ?>"></textarea>
		</div>
		<?php
	}
}

/**
 * Fields on the term's edit screen.
 *
 * @param WP_Term $term Term.
 */
function yf_i18n_term_edit_fields( $term ) {
	wp_nonce_field( 'yf_i18n_term', 'yf_i18n_term_nonce', false );
	foreach ( yf_i18n_extra_langs() as $code => $l ) {
		$get = function ( $f ) use ( $term, $code ) {
			return (string) get_term_meta( $term->term_id, '_yf_tr_' . $code . '_' . $f, true );
		};
		?>
		<tr class="form-field yf-tr-term">
			<th scope="row" colspan="2"><h3 style="margin:1em 0 0">
				<?php
				/* translators: %s: language name */
				printf( esc_html__( 'Translation — %s', 'yalla-flora' ), esc_html( $l['native'] ) );
				?>
			</h3></th>
		</tr>
		<tr class="form-field yf-tr-term">
			<th scope="row"><label for="yf-trt-<?php echo esc_attr( $code ); ?>-name"><?php esc_html_e( 'Name', 'yalla-flora' ); ?></label></th>
			<td><input type="text" id="yf-trt-<?php echo esc_attr( $code ); ?>-name" name="yf_trt[<?php echo esc_attr( $code ); ?>][name]" value="<?php echo esc_attr( $get( 'name' ) ); ?>" dir="<?php echo esc_attr( $l['dir'] ); ?>" placeholder="<?php echo esc_attr( $term->name ); ?>"></td>
		</tr>
		<tr class="form-field yf-tr-term">
			<th scope="row"><label for="yf-trt-<?php echo esc_attr( $code ); ?>-slug"><?php esc_html_e( 'Slug', 'yalla-flora' ); ?></label></th>
			<td><input type="text" id="yf-trt-<?php echo esc_attr( $code ); ?>-slug" name="yf_trt[<?php echo esc_attr( $code ); ?>][slug]" value="<?php echo esc_attr( urldecode( $get( 'slug' ) ) ); ?>" placeholder="<?php echo esc_attr( urldecode( $term->slug ) ); ?>"></td>
		</tr>
		<tr class="form-field yf-tr-term">
			<th scope="row"><label for="yf-trt-<?php echo esc_attr( $code ); ?>-description"><?php esc_html_e( 'Description', 'yalla-flora' ); ?></label></th>
			<td><textarea id="yf-trt-<?php echo esc_attr( $code ); ?>-description" name="yf_trt[<?php echo esc_attr( $code ); ?>][description]" rows="4" dir="<?php echo esc_attr( $l['dir'] ); ?>"><?php echo esc_textarea( $get( 'description' ) ); ?></textarea></td>
		</tr>
		<?php
	}
}

/**
 * Saves term translations.
 *
 * @param int    $term_id  Term.
 * @param int    $tt_id    Term taxonomy id.
 * @param string $taxonomy Taxonomy.
 */
function yf_i18n_save_term( $term_id, $tt_id, $taxonomy ) {
	if ( ! in_array( $taxonomy, yf_i18n_taxonomies(), true ) || ! isset( $_POST['yf_i18n_term_nonce'], $_POST['yf_trt'] ) ) {
		return;
	}
	if ( ! wp_verify_nonce( sanitize_key( wp_unslash( $_POST['yf_i18n_term_nonce'] ) ), 'yf_i18n_term' ) || ! current_user_can( 'edit_term', $term_id ) ) {
		return;
	}
	$in = wp_unslash( $_POST['yf_trt'] ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- sanitised below.
	if ( ! is_array( $in ) ) {
		return;
	}
	yf_i18n_raw( true );
	$term = get_term( $term_id, $taxonomy );
	yf_i18n_raw( false );
	foreach ( yf_i18n_extra_langs() as $code => $l ) {
		if ( empty( $in[ $code ] ) || ! is_array( $in[ $code ] ) ) {
			continue;
		}
		$v    = $in[ $code ];
		$name = isset( $v['name'] ) ? sanitize_text_field( (string) $v['name'] ) : '';
		$slug = isset( $v['slug'] ) ? sanitize_title( (string) $v['slug'] ) : '';
		if ( '' === $slug && '' !== $name ) {
			$slug = sanitize_title( $name );
		}
		if ( $term instanceof WP_Term && $slug === $term->slug ) {
			$slug = '';
		}
		$vals = array(
			'name'        => $name,
			'slug'        => yf_i18n_unique_slug( $slug, $code, 'term', $term_id ),
			'description' => isset( $v['description'] ) ? wp_kses_post( (string) $v['description'] ) : '',
		);
		foreach ( $vals as $f => $val ) {
			$key = '_yf_tr_' . $code . '_' . $f;
			if ( '' === trim( $val ) ) {
				delete_term_meta( $term_id, $key );
			} else {
				update_term_meta( $term_id, $key, wp_slash( $val ) );
			}
		}
	}
	yf_i18n_flush_slugs();
}

/* ------------------------------------------------------------ menus */

/**
 * A label per language on each menu item (Appearance › Menus).
 *
 * @param int    $item_id Item.
 * @param object $item    Item.
 */
function yf_i18n_menu_item_fields( $item_id, $item ) {
	static $nonce = false;
	if ( ! $nonce ) {
		wp_nonce_field( 'yf_i18n_menu', 'yf_i18n_menu_nonce', false );
		$nonce = true;
	}
	foreach ( yf_i18n_extra_langs() as $code => $l ) {
		$val = (string) get_post_meta( $item_id, '_yf_tr_' . $code . '_title', true );
		?>
		<p class="description description-wide yf-tr-menu">
			<label for="yf-trm-<?php echo esc_attr( $code . '-' . $item_id ); ?>">
				<?php
				/* translators: %s: language name */
				printf( esc_html__( 'Navigation label — %s', 'yalla-flora' ), esc_html( $l['native'] ) );
				?>
				<br>
				<input type="text" class="widefat" id="yf-trm-<?php echo esc_attr( $code . '-' . $item_id ); ?>" name="yf_trm[<?php echo (int) $item_id; ?>][<?php echo esc_attr( $code ); ?>]" value="<?php echo esc_attr( $val ); ?>" dir="<?php echo esc_attr( $l['dir'] ); ?>">
			</label>
		</p>
		<?php
	}
}
add_action( 'wp_nav_menu_item_custom_fields', 'yf_i18n_menu_item_fields', 10, 2 );

/**
 * Saves menu item labels.
 *
 * @param int $menu_id Menu.
 * @param int $item_id Item.
 */
function yf_i18n_save_menu_item( $menu_id, $item_id ) {
	if ( ! isset( $_POST['yf_i18n_menu_nonce'], $_POST['yf_trm'] ) || ! wp_verify_nonce( sanitize_key( wp_unslash( $_POST['yf_i18n_menu_nonce'] ) ), 'yf_i18n_menu' ) || ! current_user_can( 'edit_theme_options' ) ) {
		return;
	}
	$all = wp_unslash( $_POST['yf_trm'] ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- sanitised below.
	if ( ! is_array( $all ) || ! isset( $all[ $item_id ] ) || ! is_array( $all[ $item_id ] ) ) {
		return;
	}
	foreach ( yf_i18n_extra_langs() as $code => $l ) {
		$val = isset( $all[ $item_id ][ $code ] ) ? sanitize_text_field( (string) $all[ $item_id ][ $code ] ) : '';
		$key = '_yf_tr_' . $code . '_title';
		if ( '' === $val ) {
			delete_post_meta( $item_id, $key );
		} else {
			update_post_meta( $item_id, $key, wp_slash( $val ) );
		}
	}
}
add_action( 'wp_update_nav_menu_item', 'yf_i18n_save_menu_item', 10, 2 );

/* ------------------------------------------------------------ assets */

/**
 * The small editor helper (slug from title, string suggestions).
 *
 * @param string $hook Screen.
 */
function yf_i18n_editor_assets( $hook ) {
	if ( ! in_array( $hook, array( 'post.php', 'post-new.php', 'edit-tags.php', 'term.php' ), true ) ) {
		return;
	}
	wp_enqueue_script( 'yf-i18n-admin', yf_asset( 'js/i18n-admin.js' ), array(), YF_VERSION, true );
}
add_action( 'admin_enqueue_scripts', 'yf_i18n_editor_assets' );
