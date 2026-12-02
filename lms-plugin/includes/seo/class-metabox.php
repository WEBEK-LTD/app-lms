<?php
/**
 * Yalla SEO box on edit screens (posts, pages, products, learning paths,
 * courses and any public content) and SEO fields on category and tag
 * screens.
 *
 * The box shows how the page looks in Google, the title and description with
 * their length, the focus and secondary keywords (with a warning when another
 * page already targets the same phrase), a checklist with a score, and,
 * folded away, the canonical address, noindex, the article type and the
 * social title, description and image.
 *
 * Where the Yalla Academy look shows its own SEO panel in the block editor
 * (posts and pages), the box steps aside; Yalla SEO reads that panel's values.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Seo;

use YallaLMS\UI;

defined( 'ABSPATH' ) || exit;

final class Metabox {

	public function register() {
		add_action( 'add_meta_boxes', array( $this, 'add' ), 10, 2 );
		add_action( 'save_post', array( $this, 'save' ) );
		add_action( 'admin_enqueue_scripts', array( $this, 'assets' ) );
		add_action( 'admin_init', array( $this, 'term_hooks' ) );
	}

	/** @return string[] Content types with the box. */
	public static function types() {
		/**
		 * Content types that get the Yalla SEO box.
		 *
		 * @param string[] $types Post types.
		 */
		return (array) apply_filters( 'yalla_lms_seo_metabox_types', Seo::post_types() );
	}

	/**
	 * Whether the Yalla Academy panel edits this post's SEO already.
	 *
	 * @param \WP_Post $post Post.
	 * @return bool
	 */
	public static function theme_panel( $post ) {
		return function_exists( 'yalla_ac_article_meta_fields' ) && function_exists( 'yalla_ac_active' ) && yalla_ac_active()
			&& in_array( $post->post_type, array( 'post', 'page' ), true )
			&& function_exists( 'use_block_editor_for_post' ) && use_block_editor_for_post( $post );
	}

	/**
	 * Adds the box.
	 *
	 * @param string   $type Post type.
	 * @param \WP_Post $post Post.
	 */
	public function add( $type, $post = null ) {
		if ( ! $post instanceof \WP_Post || ! in_array( $type, self::types(), true ) || self::theme_panel( $post ) ) {
			return;
		}
		add_meta_box( 'yalla-seo', __( 'SEO', 'yalla-lms' ), array( $this, 'render' ), $type, 'normal', 'high', array( '__back_compat_meta_box' => false ) );
	}

	/**
	 * Styles and script on edit screens.
	 *
	 * @param string $hook Screen.
	 */
	public function assets( $hook ) {
		$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
		$post   = in_array( $hook, array( 'post.php', 'post-new.php' ), true ) && $screen && in_array( $screen->post_type, self::types(), true );
		$term   = in_array( $hook, array( 'term.php', 'edit-tags.php' ), true );
		if ( ! $post && ! $term ) {
			return;
		}
		wp_enqueue_style( 'yalla-seo-box', UI::asset( 'css/seo-box.css' ), array(), YALLA_LMS_VERSION );
		wp_enqueue_script( 'yalla-seo-box', UI::asset( 'js/seo-box.js' ), array(), YALLA_LMS_VERSION, true );
		if ( $post ) {
			wp_enqueue_media();
		}
		wp_localize_script(
			'yalla-seo-box',
			'yallaSeoBox',
			array(
				'sep'  => Meta::sep(),
				'site' => wp_strip_all_tags( get_bloginfo( 'name' ) ),
				'i18n' => array(
					/* translators: 1: characters, 2: low end, 3: high end */
					'count'   => __( '%1$d characters (best %2$d–%3$d)', 'yalla-lms' ),
					'choose'  => __( 'Choose image', 'yalla-lms' ),
					'use'     => __( 'Use this image', 'yalla-lms' ),
					'good'    => __( 'Good', 'yalla-lms' ),
					'improve' => __( 'Can be better', 'yalla-lms' ),
				),
			)
		);
	}

	/**
	 * Checklist for a post.
	 *
	 * @param \WP_Post $post Post.
	 * @param array    $m    Fields.
	 * @return array<string, array{0:bool,1:string}> Check => [passed, label].
	 */
	public static function checks( $post, array $m ) {
		$title = '' !== $m['title'] ? Meta::render( $m['title'], $post ) : Auto::title( $post );
		$desc  = '' !== $m['desc'] ? $m['desc'] : Meta::auto_description( $post );
		$kw    = Auto::norm( (string) $m['focus'] );
		$body  = (string) $post->post_content;
		$plain = Meta::plain( $body );
		$first = Auto::norm( mb_substr( $plain, 0, 400 ) );
		$words = Schema::word_count( $body );
		$imgs  = preg_match_all( '/<img\b[^>]*>/i', $body, $im ) ? $im[0] : array();
		$noalt = 0;
		foreach ( $imgs as $tag ) {
			if ( ! preg_match( '/\balt=["\'][^"\']+["\']/i', $tag ) ) {
				++$noalt;
			}
		}
		$host  = (string) wp_parse_url( home_url(), PHP_URL_HOST );
		$links = preg_match_all( '/<a\s[^>]*href=["\']([^"\']+)["\']/i', $body, $lm ) ? $lm[1] : array();
		$inner = 0;
		foreach ( $links as $l ) {
			if ( 0 === strpos( $l, '/' ) || false !== strpos( $l, $host ) ) {
				++$inner;
			}
		}
		$tl  = mb_strlen( $title );
		$dl  = mb_strlen( $desc );
		$has = function ( $text ) use ( $kw ) {
			return '' !== $kw && false !== strpos( ' ' . Auto::norm( $text ) . ' ', ' ' . $kw . ' ' );
		};
		$out = array(
			'title_len' => array( $tl >= 30 && $tl <= 60, __( 'The SEO title is 30 to 60 characters long.', 'yalla-lms' ) ),
			'desc_len'  => array( $dl >= 120 && $dl <= 160, __( 'The meta description is 120 to 160 characters long.', 'yalla-lms' ) ),
			'kw_set'    => array( '' !== $kw, __( 'A focus keyword is set.', 'yalla-lms' ) ),
			'kw_title'  => array( $has( $title ), __( 'The focus keyword is in the SEO title.', 'yalla-lms' ) ),
			'kw_desc'   => array( $has( $desc ), __( 'The focus keyword is in the meta description.', 'yalla-lms' ) ),
			'kw_slug'   => array( '' !== $kw && $has( str_replace( '-', ' ', rawurldecode( (string) $post->post_name ) ) ), __( 'The focus keyword is in the address.', 'yalla-lms' ) ),
			'kw_first'  => array( '' !== $kw && false !== strpos( ' ' . $first . ' ', ' ' . $kw . ' ' ), __( 'The focus keyword is in the first paragraph.', 'yalla-lms' ) ),
			'length'    => array( $words >= 300, __( 'The text has at least 300 words.', 'yalla-lms' ) ),
			'alt'       => array( 0 === $noalt, __( 'Every image has alt text.', 'yalla-lms' ) ),
			'links'     => array( $inner > 0, __( 'The text links to another page of the site.', 'yalla-lms' ) ),
			'image'     => array( (bool) get_post_thumbnail_id( $post ) || (int) $m['social_image'] > 0, __( 'There is an image for sharing (featured or social image).', 'yalla-lms' ) ),
		);
		if ( '' === trim( $plain ) && 'page' === $post->post_type ) {
			// A page built with blocks or Elementor may hold its text elsewhere: the length and link checks do not apply.
			unset( $out['length'], $out['links'], $out['kw_first'] );
		}
		return $out;
	}

	/**
	 * The box.
	 *
	 * @param \WP_Post $post Post.
	 */
	public function render( $post ) {
		wp_nonce_field( 'yalla_lms_seo_box', 'yalla_lms_seo_box_nonce' );
		$m       = Meta::fields( $post->ID );
		$auto_t  = Auto::title( $post );
		$auto_d  = Meta::auto_description( $post );
		$url     = 'publish' === $post->post_status ? (string) get_permalink( $post ) : home_url( '/' . ( $post->post_name ? $post->post_name . '/' : '' ) );
		$img     = (int) $m['social_image'];
		$img_src = $img ? (string) wp_get_attachment_image_url( $img, 'medium' ) : '';
		$clash   = array();
		if ( '' !== $m['focus'] ) {
			$clash = array_diff( Auto::usage()[ mb_strtolower( $m['focus'] ) ]['focus'] ?? array(), array( $post->ID ) );
		}
		$checks = self::checks( $post, $m );
		$passed = count( array_filter( wp_list_pluck( $checks, 0 ) ) );
		$score  = $checks ? (int) round( 100 * $passed / count( $checks ) ) : 0;
		$tag    = function ( $field ) use ( $post ) {
			return Meta::is_auto( $post->ID, $field ) ? ' <span class="ysb-auto" title="' . esc_attr__( 'Filled by Auto SEO. Edit it and it becomes yours.', 'yalla-lms' ) . '">' . esc_html__( 'auto', 'yalla-lms' ) . '</span>' : '';
		};
		?>
		<div class="ysb" data-ysb>
			<div class="ysb-top">
				<div class="ysb-snippet" aria-label="<?php esc_attr_e( 'Google preview', 'yalla-lms' ); ?>">
					<div class="ysb-k"><?php esc_html_e( 'Google preview', 'yalla-lms' ); ?></div>
					<div class="ysb-url"><?php echo esc_html( preg_replace( '#^https?://#', '', untrailingslashit( $url ) ) ); ?></div>
					<div class="ysb-t" data-ysb-out="title" data-fallback="<?php echo esc_attr( $auto_t ); ?>"><?php echo esc_html( '' !== $m['title'] ? Meta::render( $m['title'], $post ) : $auto_t ); ?></div>
					<div class="ysb-d" data-ysb-out="desc" data-fallback="<?php echo esc_attr( $auto_d ); ?>"><?php echo esc_html( '' !== $m['desc'] ? $m['desc'] : $auto_d ); ?></div>
				</div>
				<div class="ysb-score" style="--p:<?php echo (int) $score; ?>" title="<?php esc_attr_e( 'SEO score: checks passed', 'yalla-lms' ); ?>"><b><?php echo (int) $score; ?></b><span><?php esc_html_e( 'SEO score', 'yalla-lms' ); ?></span></div>
			</div>
			<div class="ysb-grid">
				<p class="ysb-f">
					<label for="ysb-title"><?php esc_html_e( 'SEO title', 'yalla-lms' ); ?><?php echo $tag( 'title' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in the closure. ?></label>
					<input type="text" id="ysb-title" name="yalla_seo[title]" value="<?php echo esc_attr( Meta::get( $post->ID, 'title' ) ); ?>" placeholder="<?php echo esc_attr( $auto_t ); ?>" data-ysb-in="title" data-ysb-count="30,60">
					<span class="ysb-count" aria-live="polite"></span>
					<span class="ysb-hint"><?php echo esc_html__( 'Variables:', 'yalla-lms' ) . ' %title% %sep% %sitename% %category% %price% %year%'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped text and fixed variable names. ?></span>
				</p>
				<p class="ysb-f">
					<label for="ysb-desc"><?php esc_html_e( 'Meta description', 'yalla-lms' ); ?><?php echo $tag( 'desc' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in the closure. ?></label>
					<textarea id="ysb-desc" name="yalla_seo[desc]" rows="3" placeholder="<?php echo esc_attr( $auto_d ); ?>" data-ysb-in="desc" data-ysb-count="120,160"><?php echo esc_textarea( Meta::get( $post->ID, 'desc' ) ); ?></textarea>
					<span class="ysb-count" aria-live="polite"></span>
				</p>
				<div class="ysb-row">
					<p class="ysb-f">
						<label for="ysb-kw"><?php esc_html_e( 'Focus keyword', 'yalla-lms' ); ?><?php echo $tag( 'focus' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in the closure. ?></label>
						<input type="text" id="ysb-kw" name="yalla_seo[focus]" value="<?php echo esc_attr( $m['focus'] ); ?>" list="ysb-kwlist" autocomplete="off">
						<?php if ( $clash ) : ?>
							<span class="ysb-warn">
								<?php esc_html_e( 'Also the focus keyword of:', 'yalla-lms' ); ?>
								<?php
								$links = array();
								foreach ( array_slice( $clash, 0, 3 ) as $cid ) {
									$links[] = '<a href="' . esc_url( (string) get_edit_post_link( $cid ) ) . '">' . esc_html( get_the_title( $cid ) ) . '</a>';
								}
								echo wp_kses_post( implode( ', ', $links ) );
								?>
								<?php esc_html_e( 'Two pages chasing one phrase compete with each other.', 'yalla-lms' ); ?>
							</span>
						<?php else : ?>
							<span class="ysb-hint"><?php esc_html_e( 'The main phrase this page should rank for. One page per phrase.', 'yalla-lms' ); ?></span>
						<?php endif; ?>
						<datalist id="ysb-kwlist">
							<?php foreach ( Auto::index() as $item ) : ?>
								<option value="<?php echo esc_attr( $item[0] ); ?>"></option>
							<?php endforeach; ?>
						</datalist>
					</p>
					<p class="ysb-f">
						<label for="ysb-kw2"><?php esc_html_e( 'Secondary keywords', 'yalla-lms' ); ?><?php echo $tag( 'keywords' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in the closure. ?></label>
						<input type="text" id="ysb-kw2" name="yalla_seo[keywords]" value="<?php echo esc_attr( $m['keywords'] ); ?>">
						<span class="ysb-hint"><?php esc_html_e( 'Separated by commas.', 'yalla-lms' ); ?></span>
					</p>
				</div>
				<details class="ysb-checks"<?php echo $score < 70 ? ' open' : ''; ?>>
					<summary>
					<?php
					/* translators: 1: checks passed, 2: all checks */
					echo esc_html( sprintf( __( 'Checklist: %1$d of %2$d', 'yalla-lms' ), $passed, count( $checks ) ) );
					?>
					</summary>
					<ul>
						<?php foreach ( $checks as $k => $c ) : ?>
							<li class="<?php echo $c[0] ? 'ok' : 'no'; ?>" data-ysb-check="<?php echo esc_attr( $k ); ?>"><?php echo esc_html( $c[1] ); ?></li>
						<?php endforeach; ?>
					</ul>
				</details>
				<details class="ysb-more"<?php echo ( '' !== Meta::get( $post->ID, 'canonical', true ) || $m['noindex'] || '' !== Meta::get( $post->ID, 'social_title', true ) || $img ) ? ' open' : ''; ?>>
					<summary><?php esc_html_e( 'Advanced and social', 'yalla-lms' ); ?></summary>
					<div class="ysb-row">
						<p class="ysb-f">
							<label for="ysb-canon"><?php esc_html_e( 'Canonical address', 'yalla-lms' ); ?></label>
							<input type="url" id="ysb-canon" name="yalla_seo[canonical]" value="<?php echo esc_attr( Meta::get( $post->ID, 'canonical', true ) ); ?>" placeholder="<?php echo esc_attr( $url ); ?>">
							<span class="ysb-hint"><?php esc_html_e( 'Only when this text was first published at another address.', 'yalla-lms' ); ?></span>
						</p>
						<div class="ysb-f">
							<label class="ysb-check"><input type="checkbox" name="yalla_seo[noindex]" value="1"<?php checked( $m['noindex'] ); ?>> <?php esc_html_e( 'Hide from search engines (noindex)', 'yalla-lms' ); ?></label>
							<span class="ysb-hint"><?php esc_html_e( 'Also leaves it out of the sitemap.', 'yalla-lms' ); ?></span>
							<?php if ( 'post' === $post->post_type ) : ?>
								<label for="ysb-schema"><?php esc_html_e( 'Article type', 'yalla-lms' ); ?></label>
								<select id="ysb-schema" name="yalla_seo[schema]">
									<?php
									$labels = array(
										''            => __( 'Blog post (default)', 'yalla-lms' ),
										'Article'     => __( 'Article', 'yalla-lms' ),
										'NewsArticle' => __( 'News', 'yalla-lms' ),
										'HowTo'       => __( 'How-to guide', 'yalla-lms' ),
										'TechArticle' => __( 'Technical article', 'yalla-lms' ),
									);
									foreach ( $labels as $v => $l ) {
										echo '<option value="' . esc_attr( $v ) . '"' . selected( Meta::get( $post->ID, 'schema', true ), $v, false ) . '>' . esc_html( $l ) . '</option>';
									}
									?>
								</select>
							<?php endif; ?>
						</div>
					</div>
					<div class="ysb-row">
						<p class="ysb-f">
							<label for="ysb-stitle"><?php esc_html_e( 'Social title', 'yalla-lms' ); ?></label>
							<input type="text" id="ysb-stitle" name="yalla_seo[social_title]" value="<?php echo esc_attr( Meta::get( $post->ID, 'social_title', true ) ); ?>" placeholder="<?php echo esc_attr( $auto_t ); ?>">
						</p>
						<p class="ysb-f">
							<label for="ysb-sdesc"><?php esc_html_e( 'Social description', 'yalla-lms' ); ?></label>
							<textarea id="ysb-sdesc" name="yalla_seo[social_desc]" rows="2" placeholder="<?php echo esc_attr( $auto_d ); ?>"><?php echo esc_textarea( Meta::get( $post->ID, 'social_desc', true ) ); ?></textarea>
						</p>
					</div>
					<div class="ysb-f ysb-media" data-ysb-media>
						<span class="ysb-l"><?php esc_html_e( 'Social image', 'yalla-lms' ); ?></span>
						<input type="hidden" name="yalla_seo[social_image]" value="<?php echo esc_attr( $img ? (string) $img : '' ); ?>">
						<span class="ysb-media-prev"><?php echo '' !== $img_src ? '<img src="' . esc_url( $img_src ) . '" alt="">' : ''; ?></span>
						<button type="button" class="button" data-ysb-pick><?php esc_html_e( 'Choose image', 'yalla-lms' ); ?></button>
						<button type="button" class="button-link ysb-remove" data-ysb-clear<?php echo $img ? '' : ' hidden'; ?>><?php esc_html_e( 'Remove', 'yalla-lms' ); ?></button>
						<span class="ysb-hint"><?php esc_html_e( '1200 × 630 pixels works everywhere. Empty: the featured image.', 'yalla-lms' ); ?></span>
					</div>
				</details>
			</div>
		</div>
		<?php
	}

	/**
	 * Saves the box.
	 *
	 * @param int $post_id Post.
	 */
	public function save( $post_id ) {
		if ( ! isset( $_POST['yalla_lms_seo_box_nonce'] ) || ! wp_verify_nonce( sanitize_key( wp_unslash( $_POST['yalla_lms_seo_box_nonce'] ) ), 'yalla_lms_seo_box' ) ) {
			return;
		}
		if ( ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) || wp_is_post_revision( $post_id ) || ! current_user_can( 'edit_post', $post_id ) ) {
			return;
		}
		$in = isset( $_POST['yalla_seo'] ) && is_array( $_POST['yalla_seo'] ) ? wp_unslash( $_POST['yalla_seo'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- each field is cleaned by Meta::clean().
		foreach ( array( 'title', 'desc', 'focus', 'keywords', 'canonical', 'social_title', 'social_desc', 'social_image', 'schema' ) as $f ) {
			Meta::set( $post_id, $f, isset( $in[ $f ] ) ? $in[ $f ] : '' );
		}
		Meta::set( $post_id, 'noindex', ! empty( $in['noindex'] ) ? '1' : '' );
		// Values a person changed stop being "auto".
		Meta::auto_map( $post_id );
	}

	/* ------------------------------------------------------------------ terms */

	/** Hooks for every public taxonomy's screens. */
	public function term_hooks() {
		foreach ( get_taxonomies(
			array(
				'public'  => true,
				'show_ui' => true,
			)
		) as $tax ) {
			add_action( $tax . '_edit_form_fields', array( $this, 'term_fields' ), 20 );
			add_action( 'edited_' . $tax, array( $this, 'term_save' ) );
		}
	}

	/**
	 * Fields on a term's edit screen.
	 *
	 * @param \WP_Term $term Term.
	 */
	public function term_fields( $term ) {
		wp_nonce_field( 'yalla_lms_seo_term', 'yalla_lms_seo_term_nonce' );
		?>
		<tr class="form-field"><th scope="row" colspan="2"><h2 style="margin:24px 0 0"><?php esc_html_e( 'SEO', 'yalla-lms' ); ?></h2></th></tr>
		<tr class="form-field">
			<th scope="row"><label for="ysb-term-title"><?php esc_html_e( 'SEO title', 'yalla-lms' ); ?></label></th>
			<td><input type="text" id="ysb-term-title" name="yalla_seo[title]" value="<?php echo esc_attr( Meta::term( $term->term_id, 'title' ) ); ?>" placeholder="<?php echo esc_attr( Meta::render( (string) Seo::opt( 'tpl_term' ), null, $term ) ); ?>" data-ysb-count="30,60"><p class="description ysb-count"></p></td>
		</tr>
		<tr class="form-field">
			<th scope="row"><label for="ysb-term-desc"><?php esc_html_e( 'Meta description', 'yalla-lms' ); ?></label></th>
			<td><textarea id="ysb-term-desc" name="yalla_seo[desc]" rows="3" data-ysb-count="120,160"><?php echo esc_textarea( Meta::term( $term->term_id, 'desc' ) ); ?></textarea><p class="description ysb-count"></p></td>
		</tr>
		<tr class="form-field">
			<th scope="row"><?php esc_html_e( 'Search engines', 'yalla-lms' ); ?></th>
			<td><label><input type="checkbox" name="yalla_seo[noindex]" value="1"<?php checked( '1' === Meta::term( $term->term_id, 'noindex' ) ); ?>> <?php esc_html_e( 'Hide from search engines (noindex)', 'yalla-lms' ); ?></label></td>
		</tr>
		<?php
	}

	/**
	 * Saves a term's fields.
	 *
	 * @param int $term_id Term.
	 */
	public function term_save( $term_id ) {
		if ( ! isset( $_POST['yalla_lms_seo_term_nonce'] ) || ! wp_verify_nonce( sanitize_key( wp_unslash( $_POST['yalla_lms_seo_term_nonce'] ) ), 'yalla_lms_seo_term' ) || ! current_user_can( 'edit_term', $term_id ) ) {
			return;
		}
		$in = isset( $_POST['yalla_seo'] ) && is_array( $_POST['yalla_seo'] ) ? wp_unslash( $_POST['yalla_seo'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- each field is cleaned by Meta::clean().
		Meta::set_term( $term_id, 'title', $in['title'] ?? '' );
		Meta::set_term( $term_id, 'desc', $in['desc'] ?? '' );
		Meta::set_term( $term_id, 'noindex', ! empty( $in['noindex'] ) ? '1' : '' );
	}
}
