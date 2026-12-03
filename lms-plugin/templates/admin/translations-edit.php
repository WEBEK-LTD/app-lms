<?php
/**
 * Translations › one item: the original beside its wording in a language.
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Admin\Yalla_Admin;
use YallaLMS\I18n\Languages;
use YallaLMS\I18n\Content;

defined( 'ABSPATH' ) || exit;

// phpcs:disable WordPress.Security.NonceVerification.Recommended -- which item to show.
$yl_object = isset( $_GET['object'] ) ? sanitize_key( wp_unslash( $_GET['object'] ) ) : '';
$yl_id     = isset( $_GET['id'] ) ? absint( $_GET['id'] ) : 0;
$yl_locale = isset( $_GET['locale'] ) ? sanitize_text_field( wp_unslash( $_GET['locale'] ) ) : '';
// phpcs:enable
$yl_langs = Languages::all();
$yl_post  = 'post' === $yl_object ? get_post( $yl_id ) : null;
$yl_term  = 'term' === $yl_object ? get_term( $yl_id ) : null;
$yl_term  = $yl_term instanceof WP_Term ? $yl_term : null;
if ( ! Languages::active() || ! isset( $yl_langs[ $yl_locale ] ) || $yl_langs[ $yl_locale ]['default'] || ( ! $yl_post && ! $yl_term ) ) {
	echo '<div class="yl-tile yl-card"><p class="yli-msg">' . esc_html__( 'That item was not found.', 'yalla-lms' ) . '</p></div>';
	return;
}
$yl_lang = $yl_langs[ $yl_locale ];
$yl_rtl  = in_array( strtok( $yl_locale, '_' ), array( 'ar', 'he', 'fa', 'ur' ), true ) ? 'rtl' : 'ltr';
$yl_kind = $yl_post ? 'p:' . $yl_post->post_type : 't:' . $yl_term->taxonomy;
$yl_list = Yalla_Admin::url(
	'translations',
	array(
		'tab'    => 'content',
		'locale' => $yl_locale,
		'kind'   => $yl_post && 'nav_menu_item' === $yl_post->post_type ? 'menu' : $yl_kind,
	)
);

/**
 * One row: the original on one side, the field on the other.
 *
 * @param string $label    Label.
 * @param string $original Original.
 * @param string $field    Field HTML.
 * @param bool   $code     Show the original as code.
 */
$yl_row   = function ( $label, $original, $field, $code = false ) {
	echo '<div class="yli-pair"><div class="yli-orig"><span class="yli-lbl">' . esc_html( $label ) . '</span>';
	echo '<div class="yli-text' . ( $code ? ' yli-code' : '' ) . '" dir="auto">' . ( '' !== $original ? esc_html( $original ) : '<span class="yli-none">' . esc_html__( 'Empty', 'yalla-lms' ) . '</span>' ) . '</div></div>';
	echo '<div class="yli-field">' . $field . '</div></div>'; // phpcs:ignore WordPress.Security.EscapeOutput -- fields built below with escaping.
};
$yl_input = function ( $name, $value, $label, $original, $attrs = '' ) use ( $yl_rtl ) {
	return '<input class="yl-field" name="tr[' . esc_attr( $name ) . ']" value="' . esc_attr( $value ) . '" dir="' . esc_attr( $yl_rtl ) . '" aria-label="' . esc_attr( $label ) . '" data-yli-orig="' . esc_attr( $original ) . '"' . $attrs . '>';
};
$yl_area  = function ( $name, $value, $label, $original, $rows = 3 ) use ( $yl_rtl ) {
	return '<textarea class="yl-field" rows="' . (int) $rows . '" name="tr[' . esc_attr( $name ) . ']" dir="' . esc_attr( $yl_rtl ) . '" aria-label="' . esc_attr( $label ) . '" data-yli-orig="' . esc_attr( $original ) . '">' . esc_textarea( $value ) . '</textarea>';
};
?>
<div class="yli-edithd">
	<a class="yl-btn ghost" href="<?php echo esc_url( $yl_list ); ?>"><?php esc_html_e( 'Back to the list', 'yalla-lms' ); ?></a>
	<div class="yli-langs">
		<?php
		foreach ( $yl_langs as $yl_code => $yl_l ) :
			if ( $yl_l['default'] ) {
				continue;
			}
			?>
		<a class="yli-lang<?php echo $yl_code === $yl_locale ? ' on' : ''; ?>" href="
			<?php
			echo esc_url(
				Yalla_Admin::url(
					'translations',
					array(
						'tab'    => 'edit',
						'object' => $yl_object,
						'id'     => $yl_id,
						'locale' => $yl_code,
					)
				)
			);
			?>
							"><b><?php echo esc_html( $yl_l['name'] ); ?></b></a>
		<?php endforeach; ?>
	</div>
</div>

<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" class="yl-tile yl-card yli-editf" data-yli-edit>
	<input type="hidden" name="action" value="yalla_lms_tr_save">
	<input type="hidden" name="object" value="<?php echo esc_attr( $yl_object ); ?>">
	<input type="hidden" name="id" value="<?php echo (int) $yl_id; ?>">
	<input type="hidden" name="locale" value="<?php echo esc_attr( $yl_locale ); ?>">
	<?php wp_nonce_field( 'yalla_lms_tr_save' ); ?>
	<div class="yli-pairhd">
		<div><?php esc_html_e( 'Original', 'yalla-lms' ); ?></div>
		<div><?php echo esc_html( $yl_lang['name'] ); ?> <button type="button" class="yl-btn ghost yli-copy" data-yli-copy><?php esc_html_e( 'Start from the original', 'yalla-lms' ); ?></button></div>
	</div>
	<?php
	if ( $yl_term ) :
		$yl_t = Content::get_term( $yl_term->term_id, $yl_locale );
		$yl_row( __( 'Name', 'yalla-lms' ), $yl_term->name, $yl_input( 'name', $yl_t['name'] ?? '', __( 'Name', 'yalla-lms' ), $yl_term->name ) );
		$yl_row( __( 'Address word', 'yalla-lms' ), rawurldecode( $yl_term->slug ), $yl_input( 'slug', rawurldecode( $yl_t['slug'] ?? '' ), __( 'Address word', 'yalla-lms' ), '', ' dir="auto"' ) );
		$yl_row( __( 'Description', 'yalla-lms' ), wp_strip_all_tags( $yl_term->description ), $yl_area( 'description', $yl_t['description'] ?? '', __( 'Description', 'yalla-lms' ), $yl_term->description, 4 ) );
	else :
		$yl_t    = Content::get( $yl_post->ID, $yl_locale );
		$yl_menu = 'nav_menu_item' === $yl_post->post_type;
		$yl_head = $yl_menu ? (string) wp_setup_nav_menu_item( $yl_post )->title : $yl_post->post_title;
		$yl_row( $yl_menu ? __( 'Menu label', 'yalla-lms' ) : __( 'Title', 'yalla-lms' ), $yl_head, $yl_input( 'title', $yl_t['title'] ?? '', __( 'Title', 'yalla-lms' ), $yl_head ) );
		if ( ! $yl_menu ) :
			if ( is_post_type_viewable( $yl_post->post_type ) ) {
				$yl_row( __( 'Address word', 'yalla-lms' ), rawurldecode( $yl_post->post_name ), $yl_input( 'slug', rawurldecode( $yl_t['slug'] ?? '' ), __( 'Address word', 'yalla-lms' ), '', ' dir="auto"' ) );
			}
			if ( post_type_supports( $yl_post->post_type, 'excerpt' ) || 'product' === $yl_post->post_type ) {
				$yl_row( 'product' === $yl_post->post_type ? __( 'Short description', 'yalla-lms' ) : __( 'Excerpt', 'yalla-lms' ), wp_strip_all_tags( $yl_post->post_excerpt ), $yl_area( 'excerpt', $yl_t['excerpt'] ?? '', __( 'Excerpt', 'yalla-lms' ), $yl_post->post_excerpt, 3 ) );
			}
			// An Elementor page: its words, element by element.
			$yl_el    = 'builder' === get_post_meta( $yl_post->ID, '_elementor_edit_mode', true ) ? json_decode( (string) Content::raw_meta( $yl_post->ID, '_elementor_data' ), true ) : null;
			$yl_is_el = is_array( $yl_el ) && $yl_el;
			if ( $yl_is_el ) {
				$yl_el_tr = json_decode( (string) ( $yl_t['elementor'] ?? '' ), true );
				$yl_el_tr = is_array( $yl_el_tr ) ? \YallaLMS\I18n\Elementor_Texts::texts( $yl_el_tr ) : array();
				?>
	<details class="yli-el" open>
		<summary><?php esc_html_e( 'Page built with Elementor: its texts', 'yalla-lms' ); ?></summary>
		<p class="yli-hint"><?php esc_html_e( 'Each text of the page, in order. The design stays the original’s; leave a text empty to show the original there.', 'yalla-lms' ); ?></p>
				<?php
				foreach ( \YallaLMS\I18n\Elementor_Texts::texts( $yl_el ) as $yl_place => $yl_text ) {
					$yl_key   = (string) preg_replace( '/^.*\//', '', (string) preg_replace( '/#.*$/', '', $yl_place ) );
					$yl_label = ucfirst( str_replace( '_', ' ', $yl_key ) );
					$yl_html  = wp_strip_all_tags( $yl_text ) !== $yl_text;
					$yl_long  = $yl_html || strlen( $yl_text ) > 90;
					$yl_val   = $yl_el_tr[ $yl_place ] ?? '';
					$yl_name  = 'tr_el[' . $yl_place . ']';
					$yl_field = $yl_long
						? '<textarea class="yl-field" rows="' . ( $yl_html ? 5 : 3 ) . '" name="' . esc_attr( $yl_name ) . '" dir="' . esc_attr( $yl_rtl ) . '" aria-label="' . esc_attr( $yl_label ) . '" data-yli-orig="' . esc_attr( $yl_text ) . '">' . esc_textarea( $yl_val ) . '</textarea>'
						: '<input class="yl-field" name="' . esc_attr( $yl_name ) . '" value="' . esc_attr( $yl_val ) . '" dir="' . esc_attr( $yl_rtl ) . '" aria-label="' . esc_attr( $yl_label ) . '" data-yli-orig="' . esc_attr( $yl_text ) . '">';
					$yl_row( $yl_label, wp_strip_all_tags( $yl_text ), $yl_field );
				}
				?>
	</details>
				<?php
			}
			$yl_blocks = has_blocks( $yl_post->post_content );
			$yl_be     = $yl_blocks && use_block_editor_for_post( $yl_post ) && current_user_can( 'edit_post', $yl_post->ID );
			?>
			<?php if ( $yl_is_el ) : ?>
	<details class="yli-el">
		<summary><?php esc_html_e( 'Content shown without Elementor', 'yalla-lms' ); ?></summary>
			<?php endif; ?>
	<div class="yli-pair yli-content">
		<div class="yli-orig"><span class="yli-lbl"><?php esc_html_e( 'Content', 'yalla-lms' ); ?></span>
			<div class="yli-text yli-prose" dir="auto"><?php echo '' !== trim( $yl_post->post_content ) ? wp_kses_post( $yl_blocks ? do_blocks( $yl_post->post_content ) : wpautop( $yl_post->post_content ) ) : '<span class="yli-none">' . esc_html__( 'Empty', 'yalla-lms' ) . '</span>'; ?></div>
		</div>
		<div class="yli-field">
			<?php if ( $yl_be ) : ?>
			<div class="yl-alert"><?php UI::e_icon( 'info', 17 ); ?><div><?php esc_html_e( 'This content is made of blocks. Translate it in the block editor: you see the page as it looks and change only the words. Saving there keeps the translation; the original stays as it is.', 'yalla-lms' ); ?></div></div>
			<p><a class="yl-btn pri" href="<?php echo esc_url( add_query_arg( 'yl_tr', $yl_locale, get_edit_post_link( $yl_post->ID, 'url' ) ) ); ?>"><?php esc_html_e( 'Translate in the block editor', 'yalla-lms' ); ?></a>
				<?php if ( '' !== ( $yl_t['content'] ?? '' ) ) : ?>
				<span class="yl-tag ok"><?php esc_html_e( 'Content translated', 'yalla-lms' ); ?></span>
				<?php endif; ?>
			</p>
			<details class="yli-raw"><summary><?php esc_html_e( 'Edit the content’s code instead', 'yalla-lms' ); ?></summary>
				<?php echo $yl_area( 'content', $yl_t['content'] ?? '', __( 'Content', 'yalla-lms' ), $yl_post->post_content, 14 ); // phpcs:ignore WordPress.Security.EscapeOutput -- built with escaping. ?>
			</details>
			<?php elseif ( $yl_blocks ) : ?>
				<?php echo $yl_area( 'content', $yl_t['content'] ?? '', __( 'Content', 'yalla-lms' ), $yl_post->post_content, 14 ); // phpcs:ignore WordPress.Security.EscapeOutput -- built with escaping. ?>
			<p class="yli-hint"><?php esc_html_e( 'Keep the lines that start with <!-- wp: as they are; translate the words between them.', 'yalla-lms' ); ?></p>
			<?php else : ?>
				<?php
				wp_editor(
					$yl_t['content'] ?? '',
					'yli_content',
					array(
						'textarea_name' => 'tr[content]',
						'textarea_rows' => 14,
						'media_buttons' => current_user_can( 'upload_files' ),
						'editor_class'  => 'yli-wpeditor',
					)
				);
				?>
			<textarea hidden data-yli-orig-editor><?php echo esc_textarea( $yl_post->post_content ); ?></textarea>
			<?php endif; ?>
		</div>
	</div>
			<?php if ( $yl_is_el ) : ?>
	</details>
			<?php endif; ?>
			<?php
			if ( \YallaLMS\Courses\Post_Types::COURSE === $yl_post->post_type ) {
				$yl_mine = Content::topic_rows( $yl_post->ID, $yl_locale );
				foreach ( \YallaLMS\Courses\Curriculum::topic_rows( $yl_post->ID ) as $yl_tid => $yl_topic ) {
					$yl_row( __( 'Section', 'yalla-lms' ), $yl_topic[0], '<input class="yl-field" name="tr_topics[' . (int) $yl_tid . ']" value="' . esc_attr( $yl_mine[ $yl_tid ][0] ?? '' ) . '" dir="' . esc_attr( $yl_rtl ) . '" aria-label="' . esc_attr__( 'Section', 'yalla-lms' ) . '" data-yli-orig="' . esc_attr( $yl_topic[0] ) . '">' );
					if ( '' !== trim( $yl_topic[1] ) || '' !== ( $yl_mine[ $yl_tid ][1] ?? '' ) ) {
						$yl_row( __( 'Summary', 'yalla-lms' ), $yl_topic[1], '<textarea class="yl-field" rows="2" name="tr_sums[' . (int) $yl_tid . ']" dir="' . esc_attr( $yl_rtl ) . '" aria-label="' . esc_attr__( 'Summary', 'yalla-lms' ) . '" data-yli-orig="' . esc_attr( $yl_topic[1] ) . '">' . esc_textarea( $yl_mine[ $yl_tid ][1] ?? '' ) . '</textarea>' );
					}
				}
				$yl_lists = array(
					'benefits'     => __( 'What you will learn', 'yalla-lms' ),
					'requirements' => __( 'Requirements', 'yalla-lms' ),
					'audience'     => __( 'Who this course is for', 'yalla-lms' ),
					'materials'    => __( 'Materials included', 'yalla-lms' ),
				);
				foreach ( $yl_lists as $yl_f => $yl_label ) {
					$yl_o = Content::original( $yl_post->ID, $yl_f );
					if ( '' !== trim( $yl_o ) || '' !== ( $yl_t[ $yl_f ] ?? '' ) ) {
						$yl_row( $yl_label, $yl_o, $yl_area( $yl_f, $yl_t[ $yl_f ] ?? '', $yl_label, $yl_o, 4 ) );
					}
				}
			}
			if ( 'yalla_path' === $yl_post->post_type ) {
				$yl_path = array(
					'note'     => __( 'Note under the price', 'yalla-lms' ),
					'facts'    => __( 'Facts (one per line)', 'yalla-lms' ),
					'outcomes' => __( 'What you will be able to do (one per line)', 'yalla-lms' ),
				);
				foreach ( $yl_path as $yl_f => $yl_label ) {
					$yl_o = Content::original( $yl_post->ID, $yl_f );
					if ( '' !== trim( $yl_o ) || '' !== ( $yl_t[ $yl_f ] ?? '' ) ) {
						$yl_row( $yl_label, $yl_o, 'note' === $yl_f ? $yl_input( $yl_f, $yl_t[ $yl_f ] ?? '', $yl_label, $yl_o ) : $yl_area( $yl_f, $yl_t[ $yl_f ] ?? '', $yl_label, $yl_o, 4 ) );
					}
				}
			}
			if ( is_post_type_viewable( $yl_post->post_type ) ) {
				$yl_row( __( 'SEO title', 'yalla-lms' ), (string) get_post_meta( $yl_post->ID, '_yalla_seo_title', true ), $yl_input( 'seo_title', $yl_t['seo_title'] ?? '', __( 'SEO title', 'yalla-lms' ), (string) get_post_meta( $yl_post->ID, '_yalla_seo_title', true ) ) );
				$yl_row( __( 'SEO description', 'yalla-lms' ), (string) get_post_meta( $yl_post->ID, '_yalla_seo_desc', true ), $yl_area( 'seo_desc', $yl_t['seo_desc'] ?? '', __( 'SEO description', 'yalla-lms' ), (string) get_post_meta( $yl_post->ID, '_yalla_seo_desc', true ), 2 ) );
			}
		endif;
	endif;
	?>
	<p class="yl-mut"><?php esc_html_e( 'Leave a field empty to show the original there.', 'yalla-lms' ); ?></p>
	<div class="yli-editacts">
		<button class="yl-btn pri" type="submit"><?php esc_html_e( 'Save translation', 'yalla-lms' ); ?></button>
		<?php
		$yl_view = $yl_post ? ( 'publish' === $yl_post->post_status && is_post_type_viewable( $yl_post->post_type ) ? Languages::permalink( $yl_post->ID, $yl_locale ) : '' ) : Languages::term_permalink( $yl_term, $yl_locale );
		if ( '' !== $yl_view ) :
			?>
		<a class="yl-btn" href="<?php echo esc_url( $yl_view ); ?>" target="_blank" rel="noopener"><?php esc_html_e( 'View in this language', 'yalla-lms' ); ?></a>
		<?php endif; ?>
	</div>
</form>
