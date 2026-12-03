<?php
/**
 * Translations › Content: pages, posts, courses, lessons, products,
 * categories and menus, with whether each is translated into a language.
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Admin\Yalla_Admin;
use YallaLMS\I18n\Languages;
use YallaLMS\I18n\Content;
use YallaLMS\I18n\Content_Admin;

defined( 'ABSPATH' ) || exit;

if ( ! Languages::active() ) :
	?>
<div class="yl-tile yl-card yli-empty">
	<?php UI::e_icon( 'globe', 28 ); ?>
	<h2><?php esc_html_e( 'Your site is in one language', 'yalla-lms' ); ?></h2>
	<p class="yl-mut"><?php esc_html_e( 'Choose the languages your site is read in, then translate pages, courses, products and menus here. Nothing else to install.', 'yalla-lms' ); ?></p>
	<?php if ( current_user_can( 'manage_options' ) ) : ?>
	<a class="yl-btn pri" href="<?php echo esc_url( Yalla_Admin::url( 'translations', array( 'tab' => 'languages' ) ) ); ?>"><?php esc_html_e( 'Choose languages', 'yalla-lms' ); ?></a>
	<?php else : ?>
	<p class="yl-mut"><?php esc_html_e( 'Ask an administrator to choose the site’s languages.', 'yalla-lms' ); ?></p>
	<?php endif; ?>
</div>
	<?php
	return;
endif;

$yl_langs = Languages::all();
$yl_other = array_filter(
	$yl_langs,
	function ( $l ) {
		return ! $l['default'];
	}
);
$yl_kinds = Content_Admin::kinds();
// phpcs:disable WordPress.Security.NonceVerification.Recommended -- list filters.
$yl_locale = isset( $_GET['locale'] ) ? sanitize_text_field( wp_unslash( $_GET['locale'] ) ) : '';
$yl_kind   = isset( $_GET['kind'] ) ? sanitize_text_field( wp_unslash( $_GET['kind'] ) ) : '';
$yl_search = isset( $_GET['s'] ) ? sanitize_text_field( wp_unslash( $_GET['s'] ) ) : '';
$yl_show   = isset( $_GET['show'] ) && in_array( $_GET['show'], array( 'all', 'done', 'todo' ), true ) ? sanitize_key( $_GET['show'] ) : 'all';
$yl_page   = isset( $_GET['paged'] ) ? max( 1, absint( $_GET['paged'] ) ) : 1;
// phpcs:enable
if ( ! isset( $yl_other[ $yl_locale ] ) ) {
	$yl_locale = (string) array_key_first( $yl_other );
}
if ( ! isset( $yl_kinds[ $yl_kind ] ) ) {
	$yl_kind = isset( $yl_kinds['p:page'] ) ? 'p:page' : (string) array_key_first( $yl_kinds );
}
$yl_args = array(
	'tab'    => 'content',
	'locale' => $yl_locale,
	'kind'   => $yl_kind,
);
?>
<div class="yl-tile yl-card yli-bar">
	<div class="yli-langs" role="tablist" aria-label="<?php esc_attr_e( 'Language', 'yalla-lms' ); ?>">
		<?php foreach ( $yl_other as $yl_code => $yl_l ) : ?>
		<a class="yli-lang<?php echo $yl_code === $yl_locale ? ' on' : ''; ?>" href="<?php echo esc_url( Yalla_Admin::url( 'translations', array_merge( $yl_args, array( 'locale' => $yl_code ) ) ) ); ?>"><b><?php echo esc_html( $yl_l['name'] ); ?></b><span dir="ltr">/<?php echo esc_html( $yl_l['slug'] ); ?>/</span></a>
		<?php endforeach; ?>
	</div>
	<div class="yli-kinds">
		<?php foreach ( $yl_kinds as $yl_k => $yl_label ) : ?>
		<a class="yl-chip<?php echo $yl_k === $yl_kind ? ' on' : ''; ?>" href="<?php echo esc_url( Yalla_Admin::url( 'translations', array_merge( $yl_args, array( 'kind' => $yl_k ) ) ) ); ?>"><?php echo esc_html( $yl_label ); ?></a>
		<?php endforeach; ?>
	</div>
	<?php if ( 'site' !== $yl_kind ) : ?>
	<form class="yli-tools" method="get" action="<?php echo esc_url( admin_url( 'admin.php' ) ); ?>">
		<input type="hidden" name="page" value="<?php echo esc_attr( Yalla_Admin::SLUG ); ?>">
		<input type="hidden" name="view" value="translations">
		<?php foreach ( $yl_args as $yl_k => $yl_v ) : ?>
		<input type="hidden" name="<?php echo esc_attr( $yl_k ); ?>" value="<?php echo esc_attr( $yl_v ); ?>">
		<?php endforeach; ?>
		<input class="yl-field yli-search" type="search" name="s" value="<?php echo esc_attr( $yl_search ); ?>" placeholder="<?php esc_attr_e( 'Find by title', 'yalla-lms' ); ?>" aria-label="<?php esc_attr_e( 'Find by title', 'yalla-lms' ); ?>">
		<select class="yl-field yli-show" name="show" aria-label="<?php esc_attr_e( 'Show', 'yalla-lms' ); ?>">
			<option value="all" <?php selected( $yl_show, 'all' ); ?>><?php esc_html_e( 'All', 'yalla-lms' ); ?></option>
			<option value="todo" <?php selected( $yl_show, 'todo' ); ?>><?php esc_html_e( 'Not translated yet', 'yalla-lms' ); ?></option>
			<option value="done" <?php selected( $yl_show, 'done' ); ?>><?php esc_html_e( 'Translated', 'yalla-lms' ); ?></option>
		</select>
		<button class="yl-btn" type="submit"><?php esc_html_e( 'Show', 'yalla-lms' ); ?></button>
	</form>
	<?php endif; ?>
	<form class="yli-fill" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
		<input type="hidden" name="action" value="yalla_lms_tr_fill">
		<?php wp_nonce_field( 'yalla_lms_tr_fill' ); ?>
		<button class="yl-btn" type="submit"><?php UI::e_icon( 'globe', 16 ); ?> <?php esc_html_e( 'Fill in Yalla’s own texts', 'yalla-lms' ); ?></button>
		<span class="yl-mut"><?php esc_html_e( 'The starter pages, menus, theme texts and demo content get their wording in each language from Yalla LMS and the theme. What someone translated or changed is kept.', 'yalla-lms' ); ?></span>
	</form>
</div>

<?php
if ( 'site' === $yl_kind ) :
	$yl_site  = Content::site( $yl_locale );
	$yl_texts = array(
		'blogname'        => array( __( 'Site name', 'yalla-lms' ), (string) get_option( 'blogname' ), false ),
		'blogdescription' => array( __( 'Tagline', 'yalla-lms' ), (string) get_option( 'blogdescription' ), false ),
	) + Content_Admin::seo_texts() + Content_Admin::theme_texts();
	?>
<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" class="yl-tile yl-card yli-sitef">
	<input type="hidden" name="action" value="yalla_lms_tr_site">
	<input type="hidden" name="locale" value="<?php echo esc_attr( $yl_locale ); ?>">
	<?php wp_nonce_field( 'yalla_lms_tr_site' ); ?>
	<?php foreach ( $yl_texts as $yl_k => $yl_t ) : ?>
	<div class="yli-pair">
		<div class="yli-orig"><span class="yli-lbl"><?php echo esc_html( $yl_t[0] ); ?></span><div class="yli-text" dir="auto"><?php echo esc_html( $yl_t[1] ); ?></div></div>
		<div>
			<?php if ( $yl_t[2] ) : ?>
			<textarea class="yl-field" rows="3" name="site[<?php echo esc_attr( $yl_k ); ?>]" dir="auto" aria-label="<?php echo esc_attr( $yl_t[0] ); ?>"><?php echo esc_textarea( $yl_site[ $yl_k ] ?? '' ); ?></textarea>
			<?php else : ?>
			<input class="yl-field" name="site[<?php echo esc_attr( $yl_k ); ?>]" value="<?php echo esc_attr( $yl_site[ $yl_k ] ?? '' ); ?>" dir="auto" aria-label="<?php echo esc_attr( $yl_t[0] ); ?>">
			<?php endif; ?>
		</div>
	</div>
	<?php endforeach; ?>
	<p class="yl-mut"><?php esc_html_e( 'Leave a field empty to show the original.', 'yalla-lms' ); ?></p>
	<div><button class="yl-btn pri" type="submit"><?php esc_html_e( 'Save translation', 'yalla-lms' ); ?></button></div>
</form>
	<?php
	return;
endif;

$yl_res = Content_Admin::items( $yl_kind, $yl_locale, $yl_search, $yl_show, $yl_page );
?>
<div class="yl-tile yl-card">
	<?php if ( ! $yl_res['rows'] ) : ?>
	<p class="yli-msg"><?php esc_html_e( 'Nothing here.', 'yalla-lms' ); ?></p>
	<?php else : ?>
	<div class="yl-tbl-wrap">
	<table class="yl-tbl yli-tbl">
		<thead><tr><th><?php esc_html_e( 'Original', 'yalla-lms' ); ?></th><th><?php echo esc_html( $yl_other[ $yl_locale ]['name'] ); ?></th><th></th></tr></thead>
		<tbody>
		<?php
		$yl_group = null;
		foreach ( $yl_res['rows'] as $yl_r ) :
			if ( isset( $yl_r['group'] ) && $yl_r['group'] !== $yl_group ) :
				$yl_group = $yl_r['group'];
				?>
			<tr class="yli-group"><td colspan="3"><?php echo esc_html( $yl_group ); ?></td></tr>
				<?php
			endif;
			$yl_edit = Yalla_Admin::url(
				'translations',
				array(
					'tab'    => 'edit',
					'object' => $yl_r['object'],
					'id'     => $yl_r['id'],
					'locale' => $yl_locale,
				)
			);
			?>
			<tr>
				<td><a href="<?php echo esc_url( $yl_edit ); ?>" dir="auto"><b><?php echo esc_html( $yl_r['title'] ); ?></b></a>
					<?php if ( 'publish' !== $yl_r['status'] ) : ?>
					<span class="yl-tag"><?php echo esc_html( (string) ( get_post_status_object( $yl_r['status'] )->label ?? $yl_r['status'] ) ); ?></span>
					<?php endif; ?>
				</td>
				<td>
					<?php if ( $yl_r['done'] ) : ?>
					<span class="yl-tag ok"><?php esc_html_e( 'Translated', 'yalla-lms' ); ?></span> <span dir="auto"><?php echo esc_html( $yl_r['mine'] ); ?></span>
					<?php else : ?>
					<span class="yl-tag"><?php esc_html_e( 'Not translated yet', 'yalla-lms' ); ?></span>
					<?php endif; ?>
				</td>
				<td class="yli-rowacts">
					<a class="yl-btn<?php echo $yl_r['done'] ? '' : ' pri'; ?>" href="<?php echo esc_url( $yl_edit ); ?>"><?php echo $yl_r['done'] ? esc_html__( 'Edit', 'yalla-lms' ) : esc_html__( 'Translate', 'yalla-lms' ); ?></a>
					<?php if ( '' !== $yl_r['url'] ) : ?>
					<a class="yl-btn ghost" href="<?php echo esc_url( $yl_r['url'] ); ?>" target="_blank" rel="noopener"><?php esc_html_e( 'View', 'yalla-lms' ); ?></a>
					<?php endif; ?>
				</td>
			</tr>
		<?php endforeach; ?>
		</tbody>
	</table>
	</div>
		<?php if ( $yl_res['pages'] > 1 ) : ?>
	<div class="yli-pager">
			<?php if ( $yl_page > 1 ) : ?>
		<a class="yl-btn" href="
				<?php
				echo esc_url(
					Yalla_Admin::url(
						'translations',
						array_merge(
							$yl_args,
							array(
								's'     => $yl_search,
								'show'  => $yl_show,
								'paged' => $yl_page - 1,
							)
						)
					)
				);
				?>
								"><?php esc_html_e( 'Previous', 'yalla-lms' ); ?></a>
			<?php endif; ?>
		<span class="yl-mut">
			<?php
			/* translators: 1: page, 2: pages */
			echo esc_html( sprintf( __( 'Page %1$d of %2$d', 'yalla-lms' ), $yl_page, $yl_res['pages'] ) );
			?>
		</span>
			<?php if ( $yl_page < $yl_res['pages'] ) : ?>
		<a class="yl-btn" href="
				<?php
				echo esc_url(
					Yalla_Admin::url(
						'translations',
						array_merge(
							$yl_args,
							array(
								's'     => $yl_search,
								'show'  => $yl_show,
								'paged' => $yl_page + 1,
							)
						)
					)
				);
				?>
								"><?php esc_html_e( 'Next', 'yalla-lms' ); ?></a>
			<?php endif; ?>
	</div>
		<?php endif; ?>
	<?php endif; ?>
</div>
