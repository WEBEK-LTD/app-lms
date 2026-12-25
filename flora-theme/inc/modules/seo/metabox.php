<?php
/**
 * The SEO box on products, pages and posts, and the same fields on product
 * categories, product tags, categories and tags: per language, the SEO
 * title, meta description, focus keyphrase, canonical, robots and social
 * image, with a live Google preview, length meters and content checks
 * (assets/js/admin-seo.js).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Post types with the box.
 *
 * @return string[]
 */
function yf_seo_box_types() {
	/**
	 * Post types that get the SEO box.
	 *
	 * @param string[] $types Post types.
	 */
	return (array) apply_filters( 'yf_seo_box_types', array( 'product', 'page', 'post' ) );
}

/**
 * Taxonomies with the SEO fields.
 *
 * @return string[]
 */
function yf_seo_box_taxonomies() {
	return (array) apply_filters( 'yf_seo_box_taxonomies', array( 'product_cat', 'product_tag', 'category', 'post_tag' ) );
}

/**
 * Words a page should have to be more than thin, by type.
 *
 * @param string $type Subject type.
 * @return int
 */
function yf_seo_min_words( $type ) {
	$min = array(
		'product'     => 60,
		'post'        => 300,
		'page'        => 150,
		'front'       => 150,
		'shop'        => 40,
		'product_cat' => 40,
		'product_tag' => 30,
		'term'        => 30,
	);
	return (int) ( $min[ $type ] ?? 100 );
}

/**
 * The first paragraph of a text.
 *
 * @param string $html HTML.
 * @return string
 */
function yf_seo_first_paragraph( $html ) {
	$html = (string) $html;
	if ( preg_match_all( '#<p\b[^>]*>(.*?)</p>#is', $html, $m ) ) {
		foreach ( $m[1] as $p ) {
			$t = yf_seo_plain( $p );
			if ( mb_strlen( $t ) > 20 ) {
				return mb_substr( $t, 0, 600 );
			}
		}
	}
	$t     = yf_seo_plain( $html );
	$parts = preg_split( '/\n{2,}/', wp_strip_all_tags( $html ) );
	$first = yf_seo_plain( (string) ( $parts[0] ?? '' ) );
	return mb_substr( '' !== $first ? $first : $t, 0, 600 );
}

/**
 * Alt texts of the images that belong to a post.
 *
 * @param WP_Post $post Post.
 * @return array{alts:string[],total:int,missing:int[],featured:bool}
 */
function yf_seo_post_images( $post ) {
	$ids = array( (int) get_post_thumbnail_id( $post ) );
	if ( 'product' === $post->post_type ) {
		$ids = array_merge( $ids, array_map( 'absint', explode( ',', (string) get_post_meta( $post->ID, '_product_image_gallery', true ) ) ) );
	}
	if ( preg_match_all( '/wp-image-(\d+)/', (string) $post->post_content, $m ) ) {
		$ids = array_merge( $ids, array_map( 'absint', $m[1] ) );
	}
	$ids  = array_values( array_unique( array_filter( $ids ) ) );
	$out  = array(
		'alts'     => array(),
		'total'    => count( $ids ),
		'missing'  => array(),
		'featured' => (bool) get_post_thumbnail_id( $post ),
	);
	foreach ( $ids as $id ) {
		$alt = trim( (string) get_post_meta( $id, '_wp_attachment_image_alt', true ) );
		if ( '' === $alt ) {
			$out['missing'][] = $id;
		} else {
			$out['alts'][] = $alt;
		}
	}
	if ( preg_match_all( '/<img[^>]*\balt=["\']([^"\']+)["\']/i', (string) $post->post_content, $m2 ) ) {
		$out['alts'] = array_values( array_unique( array_merge( $out['alts'], $m2[1] ) ) );
	}
	return $out;
}

/**
 * Everything the box script needs about an object, per language.
 *
 * @param WP_Post|WP_Term $obj Object.
 * @return array
 */
function yf_seo_box_data( $obj ) {
	$s     = yf_seo_subject( $obj );
	$langs = array();
	$imgs  = $obj instanceof WP_Post ? yf_seo_post_images( $obj ) : array(
		'alts'     => array(),
		'total'    => 0,
		'missing'  => array(),
		'featured' => (bool) get_term_meta( $obj->term_id, 'thumbnail_id', true ),
	);
	foreach ( yf_seo_langs() as $lang ) {
		if ( $obj instanceof WP_Post ) {
			$content = yf_seo_post_text( $obj, 'content', $lang );
			$excerpt = yf_seo_post_text( $obj, 'excerpt', $lang );
			$text    = 'product' === $obj->post_type ? $excerpt . "\n\n" . $content : $content;
			$url     = yf_seo_post_url( $obj, $lang );
			$slug    = yf_seo_post_text( $obj, 'slug', $lang );
			$first   = yf_seo_first_paragraph( '' !== trim( $excerpt ) && 'product' === $obj->post_type ? $excerpt : $content );
		} else {
			$text  = yf_seo_term_text( $obj, 'description', $lang );
			$url   = yf_seo_term_url( $obj, $lang );
			$slug  = yf_seo_term_text( $obj, 'slug', $lang );
			$first = yf_seo_first_paragraph( $text );
		}
		$info           = yf_seo_lang_info( $lang );
		$langs[ $lang ] = array(
			'dir'        => $info['dir'],
			'tokens'     => yf_seo_tokens( $s, $lang ),
			'tpl'        => yf_seo_tpl( $s['type'], $lang ),
			'desc_auto'  => 'front' === $s['type'] && '' !== trim( (string) yf_opt_t( 'seo.front_desc', '', $lang ) ) ? yf_seo_render( (string) yf_opt_t( 'seo.front_desc', '', $lang ), $s, $lang ) : yf_seo_auto_desc( $s, $lang ),
			'url'        => $url,
			'slug'       => rawurldecode( (string) $slug ),
			'first'      => $first,
			'words'      => $obj instanceof WP_Post && ( yf_seo_uses_builder( $obj ) || in_array( $s['type'], array( 'front', 'shop' ), true ) ) ? -1 : yf_seo_words( $text ),
			'translated' => yf_seo_translated( $obj, $lang ),
		);
	}
	return array(
		'type'     => $s['type'],
		'minWords' => yf_seo_min_words( $s['type'] ),
		'main'     => yf_default_lang(),
		'site'     => yf_seo_site_name( yf_default_lang() ),
		'host'     => (string) wp_parse_url( home_url(), PHP_URL_HOST ),
		'alts'     => $imgs['alts'],
		'images'   => $imgs['total'],
		'noAlt'    => count( $imgs['missing'] ),
		'featured' => $imgs['featured'],
		'needsImg' => in_array( $s['type'], array( 'product', 'post' ), true ),
		'langs'    => $langs,
	);
}

/**
 * Draws the box for an object.
 *
 * @param WP_Post|WP_Term $obj Object.
 */
function yf_seo_box_render( $obj ) {
	$data  = yf_seo_box_data( $obj );
	$main  = yf_default_lang();
	$want  = isset( $_GET['yf_seo_lang'] ) ? sanitize_key( wp_unslash( $_GET['yf_seo_lang'] ) ) : $main; // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- which tab opens.
	$want  = isset( $data['langs'][ $want ] ) ? $want : $main;
	$multi = count( $data['langs'] ) > 1;
	$icon  = get_site_icon_url( 32 );
	wp_nonce_field( 'yf_seo_box', 'yf_seo_nonce' );
	?>
	<div class="yf-seo-box" data-yf-seo-box>
		<script type="application/json" data-yf-seo-data><?php echo wp_json_encode( $data, JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_UNICODE ); ?></script>
		<?php if ( yf_seo_other_plugin() ) : ?>
			<p class="yf-seo-note"><?php echo esc_html( sprintf( /* translators: %s: plugin name */ __( '%s is active, so these fields are not used on the site.', 'yalla-flora' ), yf_seo_other_plugin() ) ); ?></p>
		<?php endif; ?>
		<?php if ( $multi ) : ?>
			<div class="yf-seo-tabs" role="tablist" aria-label="<?php esc_attr_e( 'Language', 'yalla-flora' ); ?>">
				<?php foreach ( $data['langs'] as $code => $l ) : ?>
					<?php $info = yf_seo_lang_info( $code ); ?>
					<button type="button" role="tab" id="yf-seo-tab-<?php echo esc_attr( $code ); ?>" aria-controls="yf-seo-pane-<?php echo esc_attr( $code ); ?>" aria-selected="<?php echo $code === $want ? 'true' : 'false'; ?>" tabindex="<?php echo $code === $want ? '0' : '-1'; ?>" data-yf-seo-tab="<?php echo esc_attr( $code ); ?>">
						<span><?php echo esc_html( $info['native'] ); ?></span>
						<i class="yf-seo-dot" data-yf-seo-dot aria-hidden="true"></i>
						<?php if ( ! $l['translated'] ) : ?>
							<em class="yf-seo-untr"><?php esc_html_e( 'not translated', 'yalla-flora' ); ?></em>
						<?php endif; ?>
					</button>
				<?php endforeach; ?>
			</div>
		<?php endif; ?>
		<?php
		foreach ( $data['langs'] as $code => $l ) :
			$info = yf_seo_lang_info( $code );
			$v    = array();
			foreach ( yf_seo_fields() as $f ) {
				$v[ $f ] = yf_seo_obj_get( $obj, $f, $code );
			}
			$n   = function ( $f ) use ( $code ) {
				return 'yf_seo[' . $code . '][' . $f . ']';
			};
			$id  = function ( $f ) use ( $code ) {
				return 'yf-seo-' . $code . '-' . $f;
			};
			$img = $v['og_image'] ? wp_get_attachment_image_url( (int) $v['og_image'], 'medium' ) : '';
			?>
			<div class="yf-seo-pane" id="yf-seo-pane-<?php echo esc_attr( $code ); ?>" role="<?php echo $multi ? 'tabpanel' : 'group'; ?>" <?php echo $multi ? 'aria-labelledby="yf-seo-tab-' . esc_attr( $code ) . '"' : ''; ?> data-yf-seo-pane="<?php echo esc_attr( $code ); ?>"<?php echo $code === $want ? '' : ' hidden'; ?>>
				<?php if ( ! $l['translated'] ) : ?>
					<p class="yf-seo-note"><?php echo esc_html( sprintf( /* translators: %s: language name */ __( 'This has no %s title yet, so its page in that language points search engines to the main language and stays out of the sitemap. Translate the title to give it its own place in search results.', 'yalla-flora' ), $info['name'] ) ); ?></p>
				<?php endif; ?>

				<div class="yf-seo-serp" dir="<?php echo esc_attr( $l['dir'] ); ?>" aria-label="<?php esc_attr_e( 'How it may look in Google', 'yalla-flora' ); ?>">
					<div class="yf-seo-serp__site">
						<span class="yf-seo-serp__fav"><?php echo $icon ? '<img src="' . esc_url( $icon ) . '" alt="" width="18" height="18">' : ''; ?></span>
						<span class="yf-seo-serp__who"><b><?php echo esc_html( yf_seo_site_name( $code ) ); ?></b><cite data-yf-serp-url><?php echo esc_html( $l['url'] ); ?></cite></span>
					</div>
					<div class="yf-seo-serp__title" data-yf-serp-title></div>
					<div class="yf-seo-serp__desc" data-yf-serp-desc></div>
				</div>

				<div class="yf-seo-grid">
					<div class="yf-seo-field">
						<label for="<?php echo esc_attr( $id( 'focus' ) ); ?>"><?php esc_html_e( 'Focus keyphrase', 'yalla-flora' ); ?></label>
						<input type="text" class="widefat" id="<?php echo esc_attr( $id( 'focus' ) ); ?>" name="<?php echo esc_attr( $n( 'focus' ) ); ?>" value="<?php echo esc_attr( $v['focus'] ); ?>" dir="<?php echo esc_attr( $l['dir'] ); ?>" data-yf-f="focus" placeholder="<?php esc_attr_e( 'e.g. red roses delivery Marrakech', 'yalla-flora' ); ?>">
						<p class="yf-seo-help"><?php esc_html_e( 'The words a customer would type to find this page. Used only for the checks below.', 'yalla-flora' ); ?></p>
					</div>
					<div class="yf-seo-field">
						<label for="<?php echo esc_attr( $id( 'title' ) ); ?>"><?php esc_html_e( 'SEO title', 'yalla-flora' ); ?></label>
						<input type="text" class="widefat" id="<?php echo esc_attr( $id( 'title' ) ); ?>" name="<?php echo esc_attr( $n( 'title' ) ); ?>" value="<?php echo esc_attr( $v['title'] ); ?>" dir="<?php echo esc_attr( $l['dir'] ); ?>" data-yf-f="title" placeholder="<?php echo esc_attr( $l['tpl'] ); ?>">
						<div class="yf-seo-meter" data-yf-meter="title" aria-hidden="true"><i></i></div>
						<p class="yf-seo-help" data-yf-count="title" aria-live="polite"></p>
						<div class="yf-seo-tokens">
							<?php foreach ( array( '%title%', '%sitename%', '%sep%', '%category%', '%city%', '%price%' ) as $tok ) : ?>
								<button type="button" class="button-link" data-yf-token="<?php echo esc_attr( $tok ); ?>" data-yf-target="<?php echo esc_attr( $id( 'title' ) ); ?>"><?php echo esc_html( $tok ); ?></button>
							<?php endforeach; ?>
						</div>
					</div>
					<div class="yf-seo-field">
						<label for="<?php echo esc_attr( $id( 'desc' ) ); ?>"><?php esc_html_e( 'Meta description', 'yalla-flora' ); ?></label>
						<textarea class="widefat" rows="3" id="<?php echo esc_attr( $id( 'desc' ) ); ?>" name="<?php echo esc_attr( $n( 'desc' ) ); ?>" dir="<?php echo esc_attr( $l['dir'] ); ?>" data-yf-f="desc" placeholder="<?php echo esc_attr( $l['desc_auto'] ); ?>"><?php echo esc_textarea( $v['desc'] ); ?></textarea>
						<div class="yf-seo-meter" data-yf-meter="desc" aria-hidden="true"><i></i></div>
						<p class="yf-seo-help" data-yf-count="desc" aria-live="polite"></p>
					</div>
				</div>

				<div class="yf-seo-checks">
					<h4><span><?php esc_html_e( 'Checks', 'yalla-flora' ); ?></span> <b data-yf-score></b></h4>
					<ul data-yf-checks></ul>
				</div>

				<details class="yf-seo-adv">
					<summary><?php esc_html_e( 'Advanced: canonical, robots, social image', 'yalla-flora' ); ?></summary>
					<div class="yf-seo-grid yf-seo-grid--2">
						<div class="yf-seo-field">
							<label for="<?php echo esc_attr( $id( 'canonical' ) ); ?>"><?php esc_html_e( 'Canonical address', 'yalla-flora' ); ?></label>
							<input type="url" class="widefat" id="<?php echo esc_attr( $id( 'canonical' ) ); ?>" name="<?php echo esc_attr( $n( 'canonical' ) ); ?>" value="<?php echo esc_attr( $v['canonical'] ); ?>" placeholder="<?php echo esc_attr( $l['url'] ); ?>" dir="ltr">
							<p class="yf-seo-help"><?php esc_html_e( 'Leave empty. Fill it only when this page copies another one that should rank instead.', 'yalla-flora' ); ?></p>
						</div>
						<div class="yf-seo-field">
							<span class="yf-seo-label"><?php esc_html_e( 'Search engines', 'yalla-flora' ); ?></span>
							<?php
							$opts = $code === $main
								? array(
									''  => __( 'Show in search results', 'yalla-flora' ),
									'1' => __( 'Hide from search results (noindex)', 'yalla-flora' ),
								)
								: array(
									''  => sprintf( /* translators: %s: main language */ __( 'Same as %s', 'yalla-flora' ), yf_seo_lang_info( $main )['name'] ),
									'0' => __( 'Show in search results', 'yalla-flora' ),
									'1' => __( 'Hide from search results (noindex)', 'yalla-flora' ),
								);
							?>
							<select class="widefat" name="<?php echo esc_attr( $n( 'noindex' ) ); ?>" aria-label="<?php echo esc_attr_x( 'Index', 'search engines', 'yalla-flora' ); ?>" data-yf-f="noindex">
								<?php foreach ( $opts as $ov => $ol ) : ?>
									<option value="<?php echo esc_attr( $ov ); ?>"<?php selected( $v['noindex'], (string) $ov ); ?>><?php echo esc_html( $ol ); ?></option>
								<?php endforeach; ?>
							</select>
							<?php
							$fopts = $code === $main
								? array(
									''  => __( 'Follow the links on this page', 'yalla-flora' ),
									'1' => __( 'Don’t follow the links (nofollow)', 'yalla-flora' ),
								)
								: array(
									''  => sprintf( /* translators: %s: main language */ __( 'Same as %s', 'yalla-flora' ), yf_seo_lang_info( $main )['name'] ),
									'0' => __( 'Follow the links on this page', 'yalla-flora' ),
									'1' => __( 'Don’t follow the links (nofollow)', 'yalla-flora' ),
								);
							?>
							<select class="widefat" name="<?php echo esc_attr( $n( 'nofollow' ) ); ?>" aria-label="<?php esc_attr_e( 'Follow', 'yalla-flora' ); ?>">
								<?php foreach ( $fopts as $ov => $ol ) : ?>
									<option value="<?php echo esc_attr( $ov ); ?>"<?php selected( $v['nofollow'], (string) $ov ); ?>><?php echo esc_html( $ol ); ?></option>
								<?php endforeach; ?>
							</select>
						</div>
						<div class="yf-seo-field">
							<span class="yf-seo-label"><?php esc_html_e( 'Social image', 'yalla-flora' ); ?></span>
							<div class="yf-seo-img" data-yf-seo-img>
								<input type="hidden" name="<?php echo esc_attr( $n( 'og_image' ) ); ?>" value="<?php echo esc_attr( $v['og_image'] ); ?>">
								<img src="<?php echo esc_url( (string) $img ); ?>" alt=""<?php echo $img ? '' : ' hidden'; ?>>
								<button type="button" class="button" data-yf-seo-img-pick><?php esc_html_e( 'Choose image', 'yalla-flora' ); ?></button>
								<button type="button" class="button-link" data-yf-seo-img-rm<?php echo $img ? '' : ' hidden'; ?>><?php esc_html_e( 'Remove', 'yalla-flora' ); ?></button>
							</div>
							<p class="yf-seo-help"><?php esc_html_e( 'Shown when the page is shared on WhatsApp, Facebook or Pinterest. 1200 × 630 works everywhere. Empty: the main photo.', 'yalla-flora' ); ?></p>
						</div>
					</div>
				</details>
			</div>
		<?php endforeach; ?>

		<?php if ( $obj instanceof WP_Post && in_array( $obj->post_type, array( 'product', 'post' ), true ) ) : ?>
			<?php
			$tax   = 'product' === $obj->post_type ? 'product_cat' : 'category';
			$terms = get_the_terms( $obj, $tax );
			if ( $terms && ! is_wp_error( $terms ) && count( $terms ) > 1 ) :
				$cur = (int) get_post_meta( $obj->ID, '_yf_seo_primary_cat', true );
				?>
				<div class="yf-seo-field yf-seo-primary">
					<label for="yf-seo-primary"><?php esc_html_e( 'Main category', 'yalla-flora' ); ?></label>
					<select id="yf-seo-primary" name="yf_seo_primary_cat">
						<option value=""><?php esc_html_e( 'Chosen for me (the most precise one)', 'yalla-flora' ); ?></option>
						<?php foreach ( $terms as $t ) : ?>
							<option value="<?php echo (int) $t->term_id; ?>"<?php selected( $cur, (int) $t->term_id ); ?>><?php echo esc_html( $t->name ); ?></option>
						<?php endforeach; ?>
					</select>
					<p class="yf-seo-help"><?php esc_html_e( 'Used in the breadcrumbs, the %category% token and the product’s structured data.', 'yalla-flora' ); ?></p>
				</div>
			<?php endif; ?>
		<?php endif; ?>
	</div>
	<?php
}

/**
 * Adds the box.
 *
 * @param string  $type Post type.
 * @param WP_Post $post Post.
 */
function yf_seo_add_box( $type, $post = null ) {
	if ( ! $post instanceof WP_Post || ! in_array( $type, yf_seo_box_types(), true ) || in_array( (int) $post->ID, yf_seo_private_pages(), true ) ) {
		return;
	}
	add_meta_box( 'yf-seo', __( 'SEO', 'yalla-flora' ), 'yf_seo_box_render', $type, 'normal', 'high' );
}

/**
 * Reads the posted box values: lang => field => value.
 *
 * @return array|null Null when the box was not posted.
 */
function yf_seo_box_posted() {
	if ( ! isset( $_POST['yf_seo_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['yf_seo_nonce'] ) ), 'yf_seo_box' ) ) {
		return null;
	}
	$in  = isset( $_POST['yf_seo'] ) && is_array( $_POST['yf_seo'] ) ? wp_unslash( $_POST['yf_seo'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- cleaned per field.
	$out = array();
	foreach ( yf_seo_langs() as $lang ) {
		$row = isset( $in[ $lang ] ) && is_array( $in[ $lang ] ) ? $in[ $lang ] : null;
		if ( null === $row ) {
			continue;
		}
		foreach ( yf_seo_fields() as $f ) {
			$v = yf_seo_clean( $f, $row[ $f ] ?? '' );
			if ( yf_default_lang() === $lang && in_array( $f, array( 'noindex', 'nofollow' ), true ) && '1' !== $v ) {
				$v = '';
			}
			$out[ $lang ][ $f ] = $v;
		}
	}
	return $out;
}

/**
 * Saves the box of a post.
 *
 * @param int $post_id Post.
 */
function yf_seo_save_box( $post_id ) {
	if ( ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) || wp_is_post_revision( $post_id ) || ! current_user_can( 'edit_post', $post_id ) ) {
		return;
	}
	$vals = yf_seo_box_posted();
	if ( null === $vals ) {
		return;
	}
	foreach ( $vals as $lang => $fields ) {
		foreach ( $fields as $f => $v ) {
			$k = yf_seo_meta_key( $f, $lang );
			if ( '' === $v ) {
				delete_post_meta( $post_id, $k );
			} else {
				update_post_meta( $post_id, $k, $v );
			}
		}
	}
	if ( isset( $_POST['yf_seo_primary_cat'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Missing -- checked in yf_seo_box_posted().
		$cat = absint( $_POST['yf_seo_primary_cat'] ); // phpcs:ignore WordPress.Security.NonceVerification.Missing
		if ( $cat ) {
			update_post_meta( $post_id, '_yf_seo_primary_cat', $cat );
		} else {
			delete_post_meta( $post_id, '_yf_seo_primary_cat' );
		}
	}
	yf_seo_bump();
}

/**
 * Draws the fields on a term's edit screen.
 *
 * @param WP_Term $term Term.
 */
function yf_seo_term_form( $term ) {
	if ( ! $term instanceof WP_Term ) {
		return;
	}
	echo '<div class="yf-seo-termbox postbox"><h2 class="hndle">' . esc_html__( 'SEO', 'yalla-flora' ) . '</h2><div class="inside">';
	yf_seo_box_render( $term );
	echo '</div></div>';
}

/**
 * Saves a term's fields.
 *
 * @param int $term_id Term.
 */
function yf_seo_save_term( $term_id ) {
	if ( ! current_user_can( 'edit_term', $term_id ) ) {
		return;
	}
	$vals = yf_seo_box_posted();
	if ( null === $vals ) {
		return;
	}
	foreach ( $vals as $lang => $fields ) {
		foreach ( $fields as $f => $v ) {
			$k = yf_seo_meta_key( $f, $lang );
			if ( '' === $v ) {
				delete_term_meta( $term_id, $k );
			} else {
				update_term_meta( $term_id, $k, $v );
			}
		}
	}
	yf_seo_bump();
}

/**
 * Styles and script on edit screens.
 *
 * @param string $hook Screen.
 */
function yf_seo_box_assets( $hook ) {
	$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
	$post   = in_array( $hook, array( 'post.php', 'post-new.php' ), true ) && $screen && in_array( $screen->post_type, yf_seo_box_types(), true );
	$term   = 'term.php' === $hook && $screen && in_array( $screen->taxonomy, yf_seo_box_taxonomies(), true );
	if ( ! $post && ! $term ) {
		return;
	}
	wp_enqueue_media();
	yf_seo_enqueue_admin_assets();
}

/**
 * The module's admin stylesheet and script with their strings.
 */
function yf_seo_enqueue_admin_assets() {
	wp_enqueue_style( 'yf-admin-seo', yf_asset( 'css/admin-seo.css' ), array(), YF_VERSION );
	wp_enqueue_script( 'yf-admin-seo', yf_asset( 'js/admin-seo.js' ), array(), YF_VERSION, true );
	wp_localize_script(
		'yf-admin-seo',
		'yfSeo',
		array(
			'sep'  => yf_seo_sep(),
			'i18n' => array(
				/* translators: 1: characters, 2: low end, 3: high end */
				'count'      => __( '%1$d characters · best %2$d–%3$d', 'yalla-flora' ),
				'auto'       => __( 'Automatic', 'yalla-flora' ),
				'choose'     => __( 'Choose image', 'yalla-flora' ),
				'use'        => __( 'Use this image', 'yalla-flora' ),
				'good'       => __( 'Good', 'yalla-flora' ),
				'fair'       => __( 'Can be better', 'yalla-flora' ),
				'poor'       => __( 'Needs work', 'yalla-flora' ),
				'kwSet'      => __( 'Set a focus keyphrase to check how well this page answers it.', 'yalla-flora' ),
				'kwTitle'    => __( 'Keyphrase in the SEO title', 'yalla-flora' ),
				'kwTitleNo'  => __( 'Put the keyphrase in the SEO title, near the start.', 'yalla-flora' ),
				'kwDesc'     => __( 'Keyphrase in the meta description', 'yalla-flora' ),
				'kwDescNo'   => __( 'Use the keyphrase in the meta description.', 'yalla-flora' ),
				'kwFirst'    => __( 'Keyphrase in the first paragraph', 'yalla-flora' ),
				'kwFirstNo'  => __( 'Use the keyphrase in the first paragraph (or the short description).', 'yalla-flora' ),
				'kwSlug'     => __( 'Keyphrase in the address', 'yalla-flora' ),
				'kwSlugNo'   => __( 'The address (slug) does not contain the keyphrase.', 'yalla-flora' ),
				'kwAlt'      => __( 'Keyphrase in an image’s alt text', 'yalla-flora' ),
				'kwAltNo'    => __( 'No image alt text contains the keyphrase.', 'yalla-flora' ),
				'titleOk'    => __( 'SEO title length is good', 'yalla-flora' ),
				'titleShort' => __( 'SEO title is short: add the flower, occasion or city.', 'yalla-flora' ),
				'titleLong'  => __( 'SEO title is long: Google will cut it.', 'yalla-flora' ),
				'descOk'     => __( 'Meta description length is good', 'yalla-flora' ),
				'descNone'   => __( 'No description of its own: an automatic one is used.', 'yalla-flora' ),
				'descShort'  => __( 'Meta description is short.', 'yalla-flora' ),
				'descLong'   => __( 'Meta description is long: Google will cut it.', 'yalla-flora' ),
				/* translators: 1: words, 2: minimum */
				'words'      => __( '%1$d words of text (at least %2$d)', 'yalla-flora' ),
				/* translators: 1: words, 2: minimum */
				'wordsLow'   => __( 'Only %1$d words: write at least %2$d (stems, colours, size, care).', 'yalla-flora' ),
				'img'        => __( 'Has a main photo', 'yalla-flora' ),
				'imgNo'      => __( 'No main photo: add one for Google Images and sharing.', 'yalla-flora' ),
				'altOk'      => __( 'Every image has alt text', 'yalla-flora' ),
				/* translators: %d: images */
				'altNo'      => __( '%d images have no alt text (the product name is used meanwhile).', 'yalla-flora' ),
				'noindex'    => __( 'Hidden from search results (noindex).', 'yalla-flora' ),
			),
		)
	);
}

add_action(
	'after_setup_theme',
	function () {
		if ( ! yf_seo_on() ) {
			return;
		}
		add_action( 'add_meta_boxes', 'yf_seo_add_box', 10, 2 );
		add_action( 'save_post', 'yf_seo_save_box' );
		add_action( 'admin_enqueue_scripts', 'yf_seo_box_assets' );
		add_action(
			'admin_init',
			function () {
				foreach ( yf_seo_box_taxonomies() as $tax ) {
					add_action( $tax . '_edit_form', 'yf_seo_term_form' );
					add_action( 'edited_' . $tax, 'yf_seo_save_term' );
				}
			}
		);
	},
	20
);
