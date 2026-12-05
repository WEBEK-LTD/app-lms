<?php
/**
 * Yalla Admin › SEO (Yalla SEO): overview with the site's SEO health, Auto
 * SEO, the keyword library, search engines and instant indexing, titles,
 * social sharing, sitemaps, robots.txt and llms.txt, structured data,
 * redirects with the 404 log, analytics, and the module's own settings.
 * Actions are handled in includes/seo/class-seo-admin.php.
 *
 * @var \YallaLMS\Core\Settings $settings
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Seo\Seo;
use YallaLMS\Seo\Seo_Admin;
use YallaLMS\Seo\Sitemap;
use YallaLMS\Seo\Robots;
use YallaLMS\Seo\Redirects;
use YallaLMS\Seo\Index_Now;
use YallaLMS\Seo\Analytics;
use YallaLMS\Seo\Site_Kit;
use YallaLMS\Seo\Auto;

defined( 'ABSPATH' ) || exit;

$ys_tabs = array(
	'overview'  => array( 'gauge', __( 'Overview', 'yalla-lms' ) ),
	'auto'      => array( 'sparkles', __( 'Auto SEO', 'yalla-lms' ) ),
	'keywords'  => array( 'hash', __( 'Keywords', 'yalla-lms' ) ),
	'engines'   => array( 'globe', __( 'Search engines', 'yalla-lms' ) ),
	'titles'    => array( 'type', __( 'Titles and descriptions', 'yalla-lms' ) ),
	'social'    => array( 'image', __( 'Social sharing', 'yalla-lms' ) ),
	'sitemaps'  => array( 'list', __( 'Sitemaps', 'yalla-lms' ) ),
	'robots'    => array( 'shield', __( 'robots.txt and llms.txt', 'yalla-lms' ) ),
	'schema'    => array( 'clipboard-list', __( 'Structured data', 'yalla-lms' ) ),
	'redirects' => array( 'arrow-left-right', __( 'Redirects and 404', 'yalla-lms' ) ),
	'analytics' => array( 'chart-line', __( 'Analytics', 'yalla-lms' ) ),
	'settings'  => array( 'settings', __( 'Settings', 'yalla-lms' ) ),
);
$ys_tab  = isset( $_GET['tab'] ) ? sanitize_key( wp_unslash( $_GET['tab'] ) ) : 'overview'; // phpcs:ignore WordPress.Security.NonceVerification
if ( ! current_user_can( 'manage_options' ) ) {
	unset( $ys_tabs['analytics'] ); // Administrators only (Seo_Admin::ADMIN_TABS).
}
$ys_tab  = isset( $ys_tabs[ $ys_tab ] ) ? $ys_tab : 'overview';
$ys_o    = Seo::all();
$ys_on   = Seo::enabled();
$ys_owns = Seo::owns_head();
$ys_oth  = Seo::other_plugin();

/* ------------------------------------------------------------ field helpers */

$ys_label      = function ( $label, $desc = '' ) {
	return '<div class="lb"><b>' . esc_html( $label ) . '</b>' . ( '' !== $desc ? '<span>' . esc_html( $desc ) . '</span>' : '' ) . '</div>';
};
$ys_toggle     = function ( $key, $label, $desc = '' ) use ( $ys_o, $ys_label ) {
	$id = 'ys-' . $key;
	echo '<div class="yl-f">' . $ys_label( $label, $desc ) . '<input type="hidden" name="seo[' . esc_attr( $key ) . ']" value="0"><input class="yl-tg" type="checkbox" role="switch" id="' . esc_attr( $id ) . '" name="seo[' . esc_attr( $key ) . ']" value="1" ' . checked( ! empty( $ys_o[ $key ] ), true, false ) . ' aria-label="' . esc_attr( $label ) . '"></div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- label built with esc_html.
};
$ys_text       = function ( $key, $label, $desc = '', $placeholder = '', $mono = false, $type = 'text' ) use ( $ys_o, $ys_label ) {
	echo '<div class="yl-f">' . $ys_label( $label, $desc ) . '<input class="yl-field' . ( $mono ? ' mono' : '' ) . '" type="' . esc_attr( $type ) . '" id="ys-' . esc_attr( $key ) . '" name="seo[' . esc_attr( $key ) . ']" value="' . esc_attr( (string) $ys_o[ $key ] ) . '" placeholder="' . esc_attr( $placeholder ) . '" aria-label="' . esc_attr( $label ) . '" dir="auto"></div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- label built with esc_html.
};
$ys_area       = function ( $key, $label, $desc = '', $placeholder = '', $mono = false, $wide = false ) use ( $ys_o, $ys_label ) {
	echo '<div class="yl-f' . ( $wide ? ' wide' : '' ) . '">' . $ys_label( $label, $desc ) . '<textarea class="yl-field' . ( $mono ? ' mono' : '' ) . '" id="ys-' . esc_attr( $key ) . '" name="seo[' . esc_attr( $key ) . ']" placeholder="' . esc_attr( $placeholder ) . '" aria-label="' . esc_attr( $label ) . '" dir="auto"' . ( $wide ? ' rows="8"' : '' ) . '>' . esc_textarea( (string) $ys_o[ $key ] ) . '</textarea></div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- label built with esc_html.
};
$ys_seg        = function ( $key, $label, array $options, $desc = '' ) use ( $ys_o, $ys_label ) {
	echo '<div class="yl-f">' . $ys_label( $label, $desc ) . '<div class="yl-seg" role="radiogroup" aria-label="' . esc_attr( $label ) . '">'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- label built with esc_html.
	foreach ( $options as $v => $l ) {
		echo '<label><input type="radio" name="seo[' . esc_attr( $key ) . ']" value="' . esc_attr( (string) $v ) . '" ' . checked( (string) $ys_o[ $key ], (string) $v, false ) . '><span>' . esc_html( $l ) . '</span></label>';
	}
	echo '</div></div>';
};
$ys_chips      = function ( $key, $label, array $options, $desc = '' ) use ( $ys_o, $ys_label ) {
	echo '<div class="yl-f">' . $ys_label( $label, $desc ) . '<div class="yl-chips">'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- label built with esc_html.
	foreach ( $options as $v => $l ) {
		echo '<label><input type="checkbox" name="seo[' . esc_attr( $key ) . '][]" value="' . esc_attr( (string) $v ) . '" ' . checked( in_array( (string) $v, (array) $ys_o[ $key ], true ), true, false ) . '>' . esc_html( $l ) . '</label>';
	}
	echo '</div></div>';
};
$ys_image      = function ( $key, $label, $desc = '' ) use ( $ys_o, $ys_label ) {
	$img = (int) $ys_o[ $key ];
	$src = $img ? (string) wp_get_attachment_image_url( $img, 'medium' ) : '';
	echo '<div class="yl-f">' . $ys_label( $label, $desc ) . '<div data-yl-img class="ys-img"><input type="hidden" name="seo[' . esc_attr( $key ) . ']" value="' . esc_attr( $img ? (string) $img : '' ) . '"><img data-yl-img-view alt="" src="' . esc_url( $src ) . '"' . ( '' !== $src ? '' : ' hidden' ) . '><button class="yl-btn" type="button" data-yl-img-pick data-title="' . esc_attr( $label ) . '">' . UI::icon( 'image', 16 ) . esc_html__( 'Choose image', 'yalla-lms' ) . '</button><button class="yl-btn ghost" type="button" data-yl-img-rm' . ( $img ? '' : ' hidden' ) . '>' . esc_html__( 'Remove', 'yalla-lms' ) . '</button></div></div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built with esc_* and static icons.
};
$ys_section    = function ( $title, $desc = '' ) {
	echo '<div class="yl-sec"><h2 class="yl-h2">' . esc_html( $title ) . '</h2>' . ( '' !== $desc ? '<div class="sd">' . esc_html( $desc ) . '</div>' : '' ) . '</div>';
};
$ys_form_open  = function ( $tab, $intro ) {
	echo '<form class="yl-tile yl-form" method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '"><input type="hidden" name="action" value="yalla_lms_seo_save"><input type="hidden" name="tab" value="' . esc_attr( $tab ) . '">';
	wp_nonce_field( 'yalla_lms_seo_save' );
	echo '<div class="th"><p>' . esc_html( $intro ) . '</p></div>';
};
$ys_form_close = function () {
	echo '<div class="yl-savebar"><span class="note">' . esc_html__( 'Search engines see the change the next time they visit.', 'yalla-lms' ) . '</span><button class="yl-btn pri" type="submit">' . esc_html__( 'Save changes', 'yalla-lms' ) . '</button></div></form>';
};
/**
 * A small form with one button (an action), outside the settings form.
 */
$ys_action = function ( $action, $label, array $fields = array(), $css = 'yl-btn', $icon = '', $confirm = '' ) {
	echo '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '" class="ys-act"><input type="hidden" name="action" value="' . esc_attr( 'yalla_lms_seo_' . $action ) . '">';
	wp_nonce_field( 'yalla_lms_seo_' . $action );
	foreach ( $fields as $k => $v ) {
		echo '<input type="hidden" name="' . esc_attr( $k ) . '" value="' . esc_attr( (string) $v ) . '">';
	}
	echo '<button class="' . esc_attr( $css ) . '" type="submit"' . ( '' !== $confirm ? ' data-yl-confirm="' . esc_attr( $confirm ) . '"' : '' ) . '>' . ( '' !== $icon ? UI::icon( $icon, 15 ) : '' ) . esc_html( $label ) . '</button></form>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static icon.
};
$ys_ago    = function ( $ts ) {
	$ts = (int) $ts;
	if ( ! $ts ) {
		return '—';
	}
	/* translators: %s: time, like "3 hours" */
	return sprintf( __( '%s ago', 'yalla-lms' ), human_time_diff( $ts, time() ) );
};
?>
<div class="yl-hd"><div><div class="yl-mut" style="font-size:14px"><?php esc_html_e( 'Yalla SEO', 'yalla-lms' ); ?></div><h1 class="yl-h1"><?php echo esc_html( $ys_tabs[ $ys_tab ][1] ); ?></h1></div>
	<div class="ys-state">
	<?php if ( ! $ys_on ) : ?>
		<span class="yl-tag b"><?php esc_html_e( 'Off', 'yalla-lms' ); ?></span>
	<?php elseif ( ! $ys_owns ) : ?>
		<span class="yl-tag w">
		<?php
		/* translators: %s: plugin name */
		echo esc_html( sprintf( __( 'Beside %s', 'yalla-lms' ), $ys_oth ) );
		?>
		</span>
	<?php else : ?>
		<span class="yl-tag ok"><?php esc_html_e( 'On', 'yalla-lms' ); ?></span>
	<?php endif; ?>
	<a class="yl-btn ghost" href="<?php echo esc_url( Sitemap::index_url() ); ?>" target="_blank" rel="noopener"><?php UI::e_icon( 'external-link', 15 ); ?><span class="yl-hide-sm"><?php esc_html_e( 'Sitemap', 'yalla-lms' ); ?></span></a>
	</div>
</div>

<?php if ( ! $ys_on ) : ?>
<div class="yl-alert b ys-alert"><?php UI::e_icon( 'triangle-alert', 17 ); ?><div style="flex:1"><b><?php esc_html_e( 'Yalla SEO is off', 'yalla-lms' ); ?></b><div class="yl-mut"><?php esc_html_e( 'No titles, descriptions, structured data, sitemaps, redirects or analytics come from it until it is on again.', 'yalla-lms' ); ?></div></div><?php $ys_action( 'fix', __( 'Turn on', 'yalla-lms' ), array( 'fix' => 'enable' ), 'yl-btn pri' ); ?></div>
<?php elseif ( ! $ys_owns ) : ?>
<div class="yl-alert w ys-alert"><?php UI::e_icon( 'info', 17 ); ?><div>
	<b>
	<?php
	/* translators: %s: plugin name */
	echo esc_html( sprintf( __( '%s is active', 'yalla-lms' ), $ys_oth ) );
	?>
	</b>
	<div class="yl-mut"><?php esc_html_e( 'Yalla SEO leaves the page titles and descriptions, structured data, sitemaps and robots.txt to it, so nothing is printed twice. Redirects, the 404 log, instant indexing, analytics and Auto SEO keep working. Change this on the Settings tab.', 'yalla-lms' ); ?></div>
</div></div>
<?php endif; ?>

<div class="yl-set ys">
<nav class="yl-tile yl-tabs" aria-label="<?php esc_attr_e( 'SEO tabs', 'yalla-lms' ); ?>">
	<?php foreach ( $ys_tabs as $ys_k => $ys_t ) : ?>
	<a class="<?php echo $ys_k === $ys_tab ? 'on' : ''; ?>"<?php echo $ys_k === $ys_tab ? ' aria-current="page"' : ''; ?> href="<?php echo esc_url( Seo_Admin::url( $ys_k ) ); ?>"><?php UI::e_icon( $ys_t[0], 17 ); ?><?php echo esc_html( $ys_t[1] ); ?></a>
	<?php endforeach; ?>
</nav>
<div class="ys-main">
<?php
switch ( $ys_tab ) :
	/* ================================================================ OVERVIEW */
	case 'overview':
		$ys_score  = Seo_Admin::score();
		$ys_checks = Seo_Admin::checks();
		usort(
			$ys_checks,
			function ( $a, $b ) {
				$c = (int) $a['ok'] <=> (int) $b['ok'];
				return 0 !== $c ? $c : $b['weight'] <=> $a['weight'];
			}
		);
		$ys_circ = 2 * M_PI * 44;
		?>
		<section class="yl-tile ys-health">
			<div class="ys-ring" role="img" aria-label="<?php echo esc_attr( sprintf( /* translators: %d: score */ __( 'SEO health %d out of 100', 'yalla-lms' ), $ys_score['score'] ) ); ?>">
				<svg viewBox="0 0 100 100" width="112" height="112" aria-hidden="true"><circle cx="50" cy="50" r="44" class="bg"/><circle cx="50" cy="50" r="44" class="fg <?php echo $ys_score['score'] >= 80 ? 'ok' : ( $ys_score['score'] >= 50 ? 'w' : 'b' ); ?>" stroke-dasharray="<?php echo esc_attr( round( $ys_circ * $ys_score['score'] / 100, 2 ) . ' ' . round( $ys_circ, 2 ) ); ?>"/></svg>
				<b><?php echo (int) $ys_score['score']; ?></b>
			</div>
			<div class="ys-health-t">
				<h2 class="yl-h2" style="margin:0"><?php esc_html_e( 'Site SEO health', 'yalla-lms' ); ?></h2>
				<p class="yl-mut">
				<?php
				/* translators: 1: checks passed, 2: all checks */
				echo esc_html( sprintf( __( '%1$d of %2$d checks passed. Fix the ones at the top first: they matter most.', 'yalla-lms' ), $ys_score['passed'], $ys_score['total'] ) );
				?>
				</p>
			</div>
		</section>
		<section class="yl-tile ys-checks">
			<?php foreach ( $ys_checks as $ys_c ) : ?>
			<div class="ys-check <?php echo $ys_c['ok'] ? 'ok' : ( $ys_c['weight'] >= 1.5 ? 'b' : 'w' ); ?>">
				<span class="ys-dot" aria-hidden="true"><?php UI::e_icon( $ys_c['ok'] ? 'check' : ( $ys_c['weight'] >= 1.5 ? 'x' : 'info' ), 14 ); ?></span>
				<div class="ys-check-t"><b><?php echo esc_html( $ys_c['label'] ); ?></b><?php echo '' !== $ys_c['detail'] ? '<span>' . esc_html( $ys_c['detail'] ) . '</span>' : ''; ?></div>
				<?php
				if ( ! $ys_c['ok'] && ! empty( $ys_c['fix'] ) ) {
					$ys_f = $ys_c['fix'];
					if ( 'post' === $ys_f['type'] ) {
						$ys_action( 'fix', $ys_f['label'], array( 'fix' => $ys_f['fix'] ), 'yl-btn', '', (string) $ys_f['confirm'] );
					} elseif ( 'scan' === $ys_f['type'] ) {
						echo '<a class="yl-btn" href="' . esc_url( Seo_Admin::url( 'auto', array( 'run' => $ys_f['fields'] ) ) ) . '">' . esc_html( $ys_f['label'] ) . '</a>';
					} else {
						echo '<a class="yl-btn" href="' . esc_url( Seo_Admin::url( $ys_f['tab'] ) ) . '">' . esc_html( $ys_f['label'] ) . '</a>';
					}
				}
				?>
			</div>
			<?php endforeach; ?>
		</section>
		<div class="ys-grid">
			<section class="yl-tile yl-card">
				<h2 class="yl-h2"><?php esc_html_e( 'Search engines', 'yalla-lms' ); ?><a href="<?php echo esc_url( Seo_Admin::url( 'engines' ) ); ?>"><?php esc_html_e( 'Codes', 'yalla-lms' ); ?></a></h2>
				<div class="ys-engines">
				<?php foreach ( Seo_Admin::engines() as $ys_e ) : ?>
					<div class="ys-eng"><span class="ys-letter" aria-hidden="true"><?php echo esc_html( $ys_e[0] ); ?></span><div><b><?php echo esc_html( $ys_e[1] ); ?></b><span><?php echo esc_html( $ys_e[3] ); ?></span></div><span class="ys-dot <?php echo $ys_e[2] ? 'ok' : 'w'; ?>" aria-label="<?php echo $ys_e[2] ? esc_attr__( 'Ready', 'yalla-lms' ) : esc_attr__( 'Not set', 'yalla-lms' ); ?>"><?php UI::e_icon( $ys_e[2] ? 'check' : 'info', 14 ); ?></span></div>
				<?php endforeach; ?>
				</div>
			</section>
			<section class="yl-tile yl-card">
				<h2 class="yl-h2"><?php esc_html_e( 'Sitemap', 'yalla-lms' ); ?><a href="<?php echo esc_url( Seo_Admin::url( 'sitemaps' ) ); ?>"><?php esc_html_e( 'Options', 'yalla-lms' ); ?></a></h2>
				<?php if ( $ys_owns && ! empty( $ys_o['sitemap'] ) ) : ?>
					<?php $ys_sm = Sitemap::stats(); ?>
					<div class="ys-url"><code dir="ltr"><?php echo esc_html( preg_replace( '#^https?://#', '', Sitemap::index_url() ) ); ?></code><a class="yl-btn" href="<?php echo esc_url( Sitemap::index_url() ); ?>" target="_blank" rel="noopener"><?php UI::e_icon( 'external-link', 15 ); ?><?php esc_html_e( 'Open', 'yalla-lms' ); ?></a></div>
					<ul class="ys-counts">
						<?php foreach ( $ys_sm['types'] as $ys_name => $ys_n ) : ?>
						<li><span><?php echo esc_html( $ys_name ); ?></span><b><?php echo esc_html( number_format_i18n( (int) $ys_n ) ); ?></b></li>
						<?php endforeach; ?>
					</ul>
					<p class="yl-mut ys-small">
					<?php
					/* translators: %s: number of addresses */
					echo esc_html( sprintf( __( '%s addresses search engines are invited to read. Private and hidden pages are left out.', 'yalla-lms' ), number_format_i18n( $ys_sm['urls'] ) ) );
					?>
					</p>
				<?php else : ?>
					<div class="yl-empty"><b><?php esc_html_e( 'The sitemap is not served by Yalla SEO', 'yalla-lms' ); ?></b><?php echo $ys_owns ? esc_html__( 'Turn it on on the Sitemaps tab.', 'yalla-lms' ) : esc_html( sprintf( /* translators: %s: plugin name */ __( '%s serves it.', 'yalla-lms' ), $ys_oth ) ); ?></div>
				<?php endif; ?>
			</section>
		</div>
		<section class="yl-tile yl-card">
			<h2 class="yl-h2"><?php esc_html_e( 'Instant indexing', 'yalla-lms' ); ?><a href="<?php echo esc_url( Seo_Admin::url( 'engines' ) ); ?>"><?php esc_html_e( 'All activity', 'yalla-lms' ); ?></a></h2>
			<?php $ys_log = array_slice( (array) get_option( Seo::LOG, array() ), 0, 8 ); ?>
			<?php if ( $ys_log ) : ?>
			<div class="yl-tbl-wrap"><table class="yl-tbl ys-tbl"><thead><tr><th><?php esc_html_e( 'Address', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Sent to', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'When', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Answer', 'yalla-lms' ); ?></th></tr></thead><tbody>
				<?php foreach ( $ys_log as $ys_row ) : ?>
					<?php $ys_good = is_numeric( $ys_row['code'] ?? '' ) && (int) $ys_row['code'] >= 200 && (int) $ys_row['code'] < 300; ?>
				<tr><td class="ys-wrap" dir="ltr"><?php echo esc_html( preg_replace( '#^https?://[^/]+#', '', (string) ( $ys_row['url'] ?? '' ) ) ); ?></td><td><?php echo esc_html( (string) ( $ys_row['engine'] ?? '' ) ); ?></td><td class="yl-mut"><?php echo esc_html( $ys_ago( $ys_row['time'] ?? 0 ) ); ?></td><td><span class="yl-tag <?php echo $ys_good ? 'ok' : 'b'; ?>" title="<?php echo esc_attr( (string) ( $ys_row['code'] ?? '' ) ); ?>"><?php echo esc_html( is_numeric( $ys_row['code'] ?? '' ) ? (string) $ys_row['code'] : __( 'error', 'yalla-lms' ) ); ?></span></td></tr>
				<?php endforeach; ?>
			</tbody></table></div>
			<?php else : ?>
			<div class="yl-empty"><b><?php esc_html_e( 'Nothing sent yet', 'yalla-lms' ); ?></b><?php esc_html_e( 'New and changed pages are sent the moment you publish them.', 'yalla-lms' ); ?></div>
			<?php endif; ?>
		</section>
		<?php
		break;

	/* ================================================================ AUTO SEO */
	case 'auto':
		$ys_st  = Auto::stats();
		$ys_run = isset( $_GET['run'] ) ? array_intersect( array( 'title', 'desc', 'kw', 'alt' ), explode( ',', sanitize_text_field( wp_unslash( $_GET['run'] ) ) ) ) : array(); // phpcs:ignore WordPress.Security.NonceVerification
		$ys_sel = $ys_run ? $ys_run : (array) $ys_o['auto_fields'];
		?>
		<div class="yl-kpi ys-kpi">
			<div class="yl-tile"><div class="k"><?php esc_html_e( 'Pages', 'yalla-lms' ); ?></div><b><?php echo esc_html( number_format_i18n( $ys_st['total'] ) ); ?></b></div>
			<div class="yl-tile"><div class="k"><?php esc_html_e( 'No description', 'yalla-lms' ); ?></div><b><?php echo esc_html( number_format_i18n( $ys_st['no_desc'] ) ); ?></b></div>
			<div class="yl-tile"><div class="k"><?php esc_html_e( 'No SEO title', 'yalla-lms' ); ?></div><b><?php echo esc_html( number_format_i18n( $ys_st['no_title'] ) ); ?></b></div>
			<div class="yl-tile"><div class="k"><?php esc_html_e( 'No focus keyword', 'yalla-lms' ); ?></div><b><?php echo esc_html( number_format_i18n( $ys_st['no_focus'] ) ); ?></b></div>
			<div class="yl-tile"><div class="k"><?php esc_html_e( 'Images without alt', 'yalla-lms' ); ?></div><b><?php echo esc_html( number_format_i18n( $ys_st['no_alt'] ) ); ?></b></div>
		</div>
		<section class="yl-tile yl-card ys-scan" data-ys-scan data-autorun="<?php echo $ys_run ? '1' : ''; ?>">
			<h2 class="yl-h2"><?php esc_html_e( 'Fill in what is missing', 'yalla-lms' ); ?></h2>
			<p class="yl-mut"><?php esc_html_e( 'Goes through every published page and image and fills only what is empty. What a person wrote is never changed; a value Auto SEO wrote is marked "auto" until someone edits it.', 'yalla-lms' ); ?></p>
			<div class="yl-chips ys-fields" role="group" aria-label="<?php esc_attr_e( 'What to fill in', 'yalla-lms' ); ?>">
				<?php
				foreach ( array(
					'title' => __( 'SEO titles', 'yalla-lms' ),
					'desc'  => __( 'Meta descriptions', 'yalla-lms' ),
					'kw'    => __( 'Keywords from the library', 'yalla-lms' ),
					'alt'   => __( 'Image alt text', 'yalla-lms' ),
				) as $ys_k => $ys_l ) :
					?>
				<label><input type="checkbox" value="<?php echo esc_attr( $ys_k ); ?>" <?php checked( in_array( $ys_k, $ys_sel, true ) ); ?>><?php echo esc_html( $ys_l ); ?></label>
				<?php endforeach; ?>
			</div>
			<div class="ys-scan-go">
				<button class="yl-btn pri" type="button" data-ys-start<?php disabled( ! $ys_on ); ?>><?php UI::e_icon( 'sparkles', 16 ); ?><?php esc_html_e( 'Run Auto SEO now', 'yalla-lms' ); ?></button>
				<span class="yl-mut ys-scan-msg" data-ys-msg aria-live="polite">
				<?php
				$ys_last = $ys_st['last_scan'];
				if ( ! empty( $ys_last['time'] ) ) {
					$ys_ch = (array) ( $ys_last['changed'] ?? array() );
					/* translators: 1: time ago, 2: pages and images, 3: values filled */
					echo esc_html( sprintf( __( 'Last run %1$s: %2$d items checked, %3$d values filled.', 'yalla-lms' ), $ys_ago( $ys_last['time'] ), (int) ( $ys_ch['items'] ?? 0 ), (int) ( $ys_ch['title'] ?? 0 ) + (int) ( $ys_ch['desc'] ?? 0 ) + (int) ( $ys_ch['kw'] ?? 0 ) + (int) ( $ys_ch['alt'] ?? 0 ) ) );
				}
				?>
				</span>
			</div>
			<div class="ys-bar" data-ys-bar hidden><span></span></div>
			<ul class="ys-done" data-ys-list hidden></ul>
		</section>
		<?php
		$ys_form_open( 'auto', __( 'When Auto SEO runs by itself, and on what.', 'yalla-lms' ) );
		$ys_section( __( 'When', 'yalla-lms' ) );
		$ys_toggle( 'auto_on_save', __( 'When content is saved', 'yalla-lms' ), __( 'Fills what a page is missing each time it is saved.', 'yalla-lms' ) );
		$ys_toggle( 'auto_alt_upload', __( 'When an image is uploaded', 'yalla-lms' ), __( 'Alt text from the file name (my-course-cover.jpg becomes "My course cover").', 'yalla-lms' ) );
		$ys_toggle( 'auto_daily', __( 'Once a day', 'yalla-lms' ), __( 'Goes over the whole site in the background.', 'yalla-lms' ) );
		$ys_section( __( 'What', 'yalla-lms' ) );
		$ys_chips( 'auto_types', __( 'Content', 'yalla-lms' ), Seo_Admin::type_choices() );
		$ys_chips(
			'auto_fields',
			__( 'Fields', 'yalla-lms' ),
			array(
				'title' => __( 'SEO titles', 'yalla-lms' ),
				'desc'  => __( 'Meta descriptions', 'yalla-lms' ),
				'kw'    => __( 'Keywords', 'yalla-lms' ),
				'alt'   => __( 'Image alt text', 'yalla-lms' ),
			)
		);
		$ys_form_close();
		break;

	/* ================================================================ KEYWORDS */
	case 'keywords':
		$ys_groups = Auto::groups();
		$ys_sugg   = Auto::suggestions();
		$ys_can    = Auto::cannibalisation();
		$ys_gaps   = Auto::gaps();
		$ys_glabel = Seo::keyword_groups();
		$ys_form_open( 'keywords', __( 'The phrases your students type into search engines, one per line, grouped by what they want. Auto SEO gives each page the phrases it matches, one focus keyword per page.', 'yalla-lms' ) );
		echo '<div class="ys-kw">';
		foreach ( $ys_glabel as $ys_g => $ys_l ) {
			echo '<label class="ys-kw-g"><span><b>' . esc_html( $ys_l ) . '</b><em>' . esc_html( number_format_i18n( count( $ys_groups[ $ys_g ] ?? array() ) ) ) . '</em></span><textarea class="yl-field" name="seo[keywords][' . esc_attr( $ys_g ) . ']" rows="6" dir="auto">' . esc_textarea( implode( "\n", $ys_groups[ $ys_g ] ?? array() ) ) . '</textarea></label>';
		}
		echo '</div>';
		$ys_form_close();
		?>
		<section class="yl-tile yl-card">
			<h2 class="yl-h2"><?php esc_html_e( 'From your courses', 'yalla-lms' ); ?></h2>
			<?php if ( $ys_sugg ) : ?>
				<p class="yl-mut"><?php esc_html_e( 'Course, learning path and category names the library does not hold yet.', 'yalla-lms' ); ?></p>
				<div class="ys-tags">
				<?php foreach ( array_slice( $ys_sugg, 0, 40 ) as $ys_s ) : ?>
					<span class="yl-tag" dir="auto"><?php echo esc_html( $ys_s ); ?></span>
				<?php endforeach; ?>
				</div>
				<?php $ys_action( 'keywords_add', __( 'Add them to "Courses and topics"', 'yalla-lms' ), array(), 'yl-btn', 'plus' ); ?>
			<?php else : ?>
				<div class="yl-empty"><b><?php esc_html_e( 'Nothing to add', 'yalla-lms' ); ?></b><?php esc_html_e( 'The library already holds every course, path and category name.', 'yalla-lms' ); ?></div>
			<?php endif; ?>
		</section>
		<section class="yl-tile yl-card">
			<h2 class="yl-h2"><?php esc_html_e( 'Pages chasing the same phrase', 'yalla-lms' ); ?></h2>
			<?php if ( $ys_can ) : ?>
				<p class="yl-mut"><?php esc_html_e( 'Two pages with one focus keyword compete with each other in search results. Give one of them another phrase.', 'yalla-lms' ); ?></p>
				<ul class="ys-list">
				<?php foreach ( $ys_can as $ys_kw => $ys_ids ) : ?>
					<li><b dir="auto"><?php echo esc_html( $ys_kw ); ?></b><span>
					<?php
					$ys_links = array();
					foreach ( $ys_ids as $ys_id ) {
						$ys_links[] = '<a href="' . esc_url( (string) get_edit_post_link( $ys_id ) ) . '">' . esc_html( get_the_title( $ys_id ) ) . '</a>';
					}
					echo wp_kses_post( implode( ' · ', $ys_links ) );
					?>
					</span></li>
				<?php endforeach; ?>
				</ul>
			<?php else : ?>
				<div class="yl-empty"><b><?php esc_html_e( 'None', 'yalla-lms' ); ?></b><?php esc_html_e( 'Every focus keyword belongs to one page.', 'yalla-lms' ); ?></div>
			<?php endif; ?>
		</section>
		<section class="yl-tile yl-card">
			<h2 class="yl-h2"><?php esc_html_e( 'Phrases no page targets yet', 'yalla-lms' ); ?></h2>
			<?php if ( $ys_gaps ) : ?>
				<p class="yl-mut"><?php esc_html_e( 'Each is a page you could write. "Create a draft" makes a post with the phrase as its focus keyword and an outline of headings to fill in.', 'yalla-lms' ); ?></p>
				<div class="yl-tbl-wrap"><table class="yl-tbl ys-tbl"><thead><tr><th><?php esc_html_e( 'Keyword', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Group', 'yalla-lms' ); ?></th><th></th></tr></thead><tbody>
				<?php foreach ( array_slice( $ys_gaps, 0, 60 ) as $ys_gap ) : ?>
					<tr><td class="ys-wrap" dir="auto"><b><?php echo esc_html( $ys_gap[0] ); ?></b></td><td class="yl-mut"><?php echo esc_html( $ys_glabel[ $ys_gap[1] ] ?? $ys_gap[1] ); ?></td><td class="ys-end">
					<?php
					$ys_action(
						'draft',
						__( 'Create a draft', 'yalla-lms' ),
						array(
							'kw'    => $ys_gap[0],
							'group' => $ys_gap[1],
						),
						'yl-btn',
						'plus'
					);
					?>
					</td></tr>
				<?php endforeach; ?>
				</tbody></table></div>
			<?php else : ?>
				<div class="yl-empty"><b><?php echo Auto::index() ? esc_html__( 'Every phrase has a page', 'yalla-lms' ) : esc_html__( 'The library is empty', 'yalla-lms' ); ?></b><?php echo Auto::index() ? '' : esc_html__( 'Add phrases above to see which ones still need a page.', 'yalla-lms' ); ?></div>
			<?php endif; ?>
		</section>
		<?php
		break;

	/* ================================================================ ENGINES */
	case 'engines':
		$ys_form_open( 'engines', __( 'Prove to each search engine that the site is yours, so you can see your pages, searches and problems in its tools. Paste the code, or the whole meta tag.', 'yalla-lms' ) );
		$ys_section( __( 'Verification codes', 'yalla-lms' ) );
		$ys_text( 'verify_google', 'Google Search Console', __( 'search.google.com/search-console › Add property › URL prefix › HTML tag.', 'yalla-lms' ), '', true );
		$ys_text( 'verify_bing', 'Bing Webmaster Tools', __( 'bing.com/webmasters › Add a site › HTML Meta Tag. Bing\'s index also serves Yahoo and DuckDuckGo.', 'yalla-lms' ), '', true );
		$ys_text( 'verify_yandex', 'Yandex Webmaster', __( 'webmaster.yandex.com › Add site › Meta tag.', 'yalla-lms' ), '', true );
		$ys_text( 'verify_baidu', 'Baidu', __( 'ziyuan.baidu.com › Site verification › HTML tag. For visitors in China.', 'yalla-lms' ), '', true );
		$ys_text( 'verify_naver', 'Naver', __( 'searchadvisor.naver.com › Site registration › HTML tag. For visitors in Korea.', 'yalla-lms' ), '', true );
		$ys_text( 'verify_seznam', 'Seznam', __( 'search.seznam.cz/wmt › Add site › Meta tag. For visitors in the Czech Republic.', 'yalla-lms' ), '', true );
		$ys_text( 'verify_pinterest', 'Pinterest', __( 'Pinterest › Settings › Claimed accounts › Website › HTML tag.', 'yalla-lms' ), '', true );
		$ys_text( 'verify_facebook', 'Facebook', __( 'Meta Business Suite › Brand safety › Domains › Meta tag.', 'yalla-lms' ), '', true );
		if ( current_user_can( 'manage_options' ) ) {
			$ys_area( 'verify_extra', __( 'Other meta tags', 'yalla-lms' ), __( 'Any other verification <meta> tag, as given. Only meta tags are kept.', 'yalla-lms' ), '<meta name="…" content="…">', true );
		}
		$ys_section( __( 'Instant indexing', 'yalla-lms' ), __( 'IndexNow tells Bing, Yandex, Seznam, Naver and Yep about a page the moment it is published, changed or removed; Yahoo and DuckDuckGo read Bing\'s index. Google reads the sitemap instead.', 'yalla-lms' ) );
		$ys_toggle( 'indexnow', __( 'IndexNow', 'yalla-lms' ) );
		$ys_toggle( 'indexnow_publish', __( 'When a page is published', 'yalla-lms' ) );
		$ys_toggle( 'indexnow_update', __( 'When a page changes', 'yalla-lms' ) );
		$ys_toggle( 'indexnow_delete', __( 'When a page is removed', 'yalla-lms' ) );
		$ys_text( 'baidu_token', __( 'Baidu link push token', 'yalla-lms' ), __( 'ziyuan.baidu.com › Resource submission › API submission: the token= part of the address.', 'yalla-lms' ), '', true );
		$ys_form_close();
		$ys_key = Index_Now::key();
		?>
		<section class="yl-tile yl-card">
			<h2 class="yl-h2"><?php esc_html_e( 'Send pages now', 'yalla-lms' ); ?></h2>
			<div class="ys-url"><span class="yl-mut"><?php esc_html_e( 'IndexNow key', 'yalla-lms' ); ?></span><code dir="ltr"><?php echo esc_html( $ys_key ); ?></code><a class="yl-btn ghost" href="<?php echo esc_url( home_url( '/' . $ys_key . '.txt' ) ); ?>" target="_blank" rel="noopener"><?php UI::e_icon( 'external-link', 15 ); ?><?php esc_html_e( 'Key file', 'yalla-lms' ); ?></a><?php $ys_action( 'new_key', __( 'New key', 'yalla-lms' ), array(), 'yl-btn ghost', 'refresh-cw', __( 'Make a new key? Search engines check the new one the next time an address is sent.', 'yalla-lms' ) ); ?></div>
			<div class="ys-row">
				<?php $ys_action( 'submit_all', __( 'Send every page in the sitemap', 'yalla-lms' ), array(), 'yl-btn pri', 'refresh-cw' ); ?>
				<span class="yl-mut ys-small"><?php esc_html_e( 'Useful after a launch or a big change. Up to 10,000 addresses.', 'yalla-lms' ); ?></span>
			</div>
			<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" class="ys-urls">
				<input type="hidden" name="action" value="yalla_lms_seo_submit_urls"><?php wp_nonce_field( 'yalla_lms_seo_submit_urls' ); ?>
				<label for="ys-urls"><b><?php esc_html_e( 'Send some addresses', 'yalla-lms' ); ?></b><span class="yl-mut"><?php esc_html_e( 'Addresses of this site, one per line.', 'yalla-lms' ); ?></span></label>
				<textarea class="yl-field mono" id="ys-urls" name="urls" rows="4" dir="ltr" placeholder="<?php echo esc_attr( home_url( '/courses/' ) ); ?>"></textarea>
				<button class="yl-btn" type="submit"><?php esc_html_e( 'Send', 'yalla-lms' ); ?></button>
			</form>
		</section>
		<section class="yl-tile yl-card">
			<?php $ys_log = (array) get_option( Seo::LOG, array() ); ?>
			<h2 class="yl-h2"><?php esc_html_e( 'Activity', 'yalla-lms' ); ?>
			<?php
			if ( $ys_log ) {
				$ys_action( 'log_clear', __( 'Clear', 'yalla-lms' ), array(), 'yl-btn ghost' );
			}
			?>
			</h2>
			<?php if ( $ys_log ) : ?>
			<div class="yl-tbl-wrap"><table class="yl-tbl ys-tbl"><thead><tr><th><?php esc_html_e( 'Address', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Sent to', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'When', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Answer', 'yalla-lms' ); ?></th></tr></thead><tbody>
				<?php foreach ( $ys_log as $ys_row ) : ?>
					<?php $ys_good = is_numeric( $ys_row['code'] ?? '' ) && (int) $ys_row['code'] >= 200 && (int) $ys_row['code'] < 300; ?>
				<tr><td class="ys-wrap" dir="ltr"><?php echo esc_html( preg_replace( '#^https?://[^/]+#', '', (string) ( $ys_row['url'] ?? '' ) ) ); ?></td><td><?php echo esc_html( (string) ( $ys_row['engine'] ?? '' ) ); ?></td><td class="yl-mut"><?php echo esc_html( $ys_ago( $ys_row['time'] ?? 0 ) ); ?></td><td><span class="yl-tag <?php echo $ys_good ? 'ok' : 'b'; ?>" title="<?php echo esc_attr( (string) ( $ys_row['code'] ?? '' ) ); ?>"><?php echo esc_html( is_numeric( $ys_row['code'] ?? '' ) ? (string) $ys_row['code'] : __( 'error', 'yalla-lms' ) ); ?></span></td></tr>
				<?php endforeach; ?>
			</tbody></table></div>
			<?php else : ?>
			<div class="yl-empty"><b><?php esc_html_e( 'Nothing sent yet', 'yalla-lms' ); ?></b><?php esc_html_e( 'New and changed pages are sent the moment you publish them.', 'yalla-lms' ); ?></div>
			<?php endif; ?>
		</section>
		<?php
		break;

	/* ================================================================ TITLES */
	case 'titles':
		$ys_form_open( 'titles', __( 'How pages are named in search results and browser tabs, and which pages stay out of search.', 'yalla-lms' ) );
		$ys_section( __( 'Home page', 'yalla-lms' ) );
		$ys_text( 'home_title', __( 'Home page title', 'yalla-lms' ), __( 'Empty: the site name and tagline.', 'yalla-lms' ), wp_strip_all_tags( get_bloginfo( 'name' ) ) );
		$ys_area( 'home_desc', __( 'Home page description', 'yalla-lms' ), __( 'About 150 characters: what students learn here and why with you.', 'yalla-lms' ), wp_strip_all_tags( get_bloginfo( 'description' ) ) );
		$ys_seg( 'separator', __( 'Separator', 'yalla-lms' ), array_combine( Seo_Admin::SEPARATORS, Seo_Admin::SEPARATORS ), __( 'Between a page title and the site name.', 'yalla-lms' ) );
		$ys_section( __( 'Title templates', 'yalla-lms' ), __( 'Used when a page has no SEO title of its own. Variables:', 'yalla-lms' ) . ' %title% %sep% %sitename% %tagline% %category% %price% %instructor% %page% %year% %term%' );
		foreach ( array( 'post', 'page', 'yl_course', 'yalla_path', 'product' ) as $ys_type ) {
			$ys_obj = get_post_type_object( $ys_type );
			if ( $ys_obj ) {
				$ys_text( 'tpl_' . $ys_type, $ys_obj->labels->name, '', '%title% %sep% %sitename%', true );
			}
		}
		$ys_text( 'tpl_term', __( 'Categories and tags', 'yalla-lms' ), '', '%term% %sep% %sitename%', true );
		$ys_text( 'tpl_archive', __( 'Lists (course list, shop)', 'yalla-lms' ), '', '%title% %sep% %sitename%', true );
		$ys_text( 'tpl_author', __( 'Instructors and authors', 'yalla-lms' ), '', '%title% %sep% %sitename%', true );
		$ys_section( __( 'Keep out of search results', 'yalla-lms' ), __( 'These pages stay reachable; search engines only leave them out. Lessons, exams, the student dashboard, cart and checkout are always left out.', 'yalla-lms' ) );
		$ys_toggle( 'noindex_search', __( 'Search results pages', 'yalla-lms' ) );
		$ys_toggle( 'noindex_attachment', __( 'Media pages (they lead to the file instead)', 'yalla-lms' ) );
		$ys_toggle( 'noindex_tag', __( 'Tags', 'yalla-lms' ) );
		$ys_toggle( 'noindex_category', __( 'Blog categories', 'yalla-lms' ) );
		$ys_toggle( 'noindex_empty_terms', __( 'Empty categories', 'yalla-lms' ) );
		$ys_toggle( 'noindex_author', __( 'Author pages of the blog', 'yalla-lms' ), __( 'Instructor profiles are not affected.', 'yalla-lms' ) );
		$ys_toggle( 'noindex_date', __( 'Date archives', 'yalla-lms' ) );
		$ys_toggle( 'noindex_paged', __( 'Page 2 and later of lists', 'yalla-lms' ) );
		$ys_form_close();
		break;

	/* ================================================================ SOCIAL */
	case 'social':
		$ys_form_open( 'social', __( 'What a link to the site looks like on Facebook, WhatsApp, LinkedIn, X and Telegram. Each page can have its own title, text and image in its SEO box.', 'yalla-lms' ) );
		$ys_section( __( 'Default image', 'yalla-lms' ) );
		$ys_image( 'og_image', __( 'Sharing image', 'yalla-lms' ), __( 'For pages without an image of their own. 1200 × 630 pixels.', 'yalla-lms' ) );
		$ys_section( __( 'Accounts', 'yalla-lms' ) );
		$ys_text( 'twitter_site', __( 'X (Twitter) account', 'yalla-lms' ), __( 'The @name of the site\'s account.', 'yalla-lms' ), '@yourname', true );
		$ys_text( 'facebook_page', __( 'Facebook page', 'yalla-lms' ), __( 'The page\'s address.', 'yalla-lms' ), 'https://www.facebook.com/…', true, 'url' );
		$ys_text( 'facebook_app', __( 'Facebook app ID', 'yalla-lms' ), __( 'Optional: for Facebook\'s sharing reports.', 'yalla-lms' ), '', true );
		$ys_form_close();
		break;

	/* ================================================================ SITEMAPS */
	case 'sitemaps':
		$ys_form_open( 'sitemaps', __( 'The XML sitemaps list every public page for search engines, with their images and course videos. They replace WordPress\'s own and are listed in robots.txt.', 'yalla-lms' ) );
		$ys_section( __( 'Sitemap', 'yalla-lms' ) );
		$ys_toggle( 'sitemap', __( 'XML sitemaps', 'yalla-lms' ), Sitemap::index_url() );
		$ys_chips( 'sitemap_types', __( 'Content', 'yalla-lms' ), Seo_Admin::type_choices() );
		$ys_chips( 'sitemap_tax', __( 'Categories and tags', 'yalla-lms' ), Seo_Admin::taxonomy_choices() );
		$ys_toggle( 'sitemap_images', __( 'Images', 'yalla-lms' ), __( 'Each page\'s images, for image search.', 'yalla-lms' ) );
		$ys_toggle( 'sitemap_video', __( 'Course videos', 'yalla-lms' ), __( 'Each course\'s introduction video, for video search.', 'yalla-lms' ) );
		$ys_toggle( 'sitemap_people', __( 'Instructors', 'yalla-lms' ), __( 'Public instructor profiles.', 'yalla-lms' ) );
		$ys_text( 'sitemap_exclude', __( 'Leave out', 'yalla-lms' ), __( 'Page IDs, separated by commas. A page set to noindex is left out by itself.', 'yalla-lms' ), '12, 34', true );
		$ys_form_close();
		break;

	/* ================================================================ ROBOTS */
	case 'robots':
		$ys_form_open( 'robots', __( 'robots.txt tells crawlers where not to go; llms.txt is a short guide to the site for assistants and answer engines.', 'yalla-lms' ) );
		$ys_section( 'robots.txt' );
		$ys_toggle( 'robots_private', __( 'Keep crawlers out of private pages', 'yalla-lms' ), __( 'Cart, checkout, account, the student dashboard, sign-in and search results.', 'yalla-lms' ) );
		$ys_toggle( 'robots_training', __( 'Turn away crawlers that collect pages for model training', 'yalla-lms' ), __( 'Blocks: ', 'yalla-lms' ) . implode( ', ', Robots::training_bots() ) . '. ' . __( 'Search assistants stay open: ', 'yalla-lms' ) . implode( ', ', Robots::assistant_bots() ) . '.' );
		$ys_area( 'robots_custom', __( 'Custom robots.txt', 'yalla-lms' ), __( 'Replaces the automatic file. Leave empty to use the automatic one (recommended).', 'yalla-lms' ), '', true );
		$ys_section( 'llms.txt' );
		$ys_toggle( 'llms', __( 'llms.txt', 'yalla-lms' ), __( 'Lists your courses, learning paths and main pages with a line about each.', 'yalla-lms' ) );
		$ys_area( 'llms_intro', __( 'Introduction', 'yalla-lms' ), __( 'One or two sentences about the academy. Empty: the home page description.', 'yalla-lms' ) );
		$ys_form_close();
		?>
		<section class="yl-tile yl-card">
			<h2 class="yl-h2"><?php esc_html_e( 'The robots.txt served now', 'yalla-lms' ); ?><a href="<?php echo esc_url( home_url( '/robots.txt' ) ); ?>" target="_blank" rel="noopener"><?php esc_html_e( 'Open', 'yalla-lms' ); ?></a></h2>
			<pre class="ys-pre" dir="ltr"><?php echo esc_html( Seo_Admin::robots_live() ); ?></pre>
			<?php if ( ! empty( $ys_o['llms'] ) && $ys_owns ) : ?>
			<p><a class="yl-btn" href="<?php echo esc_url( home_url( '/llms.txt' ) ); ?>" target="_blank" rel="noopener"><?php UI::e_icon( 'external-link', 15 ); ?><?php esc_html_e( 'Open llms.txt', 'yalla-lms' ); ?></a></p>
			<?php endif; ?>
		</section>
		<?php
		break;

	/* ================================================================ SCHEMA */
	case 'schema':
		$ys_form_open( 'schema', __( 'Who runs the site, for Google\'s knowledge panel and the structured data of every page. Courses, learning paths, articles, instructors and breadcrumbs are described by themselves.', 'yalla-lms' ) );
		$ys_section( __( 'Organisation', 'yalla-lms' ) );
		echo '<div class="yl-f">' . $ys_label( __( 'Type', 'yalla-lms' ) ) . '<select class="yl-field" name="seo[org_type]" aria-label="' . esc_attr__( 'Type', 'yalla-lms' ) . '">'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- label built with esc_html.
		$ys_types = array(
			'EducationalOrganization' => __( 'Educational organisation (academy)', 'yalla-lms' ),
			'Organization'            => __( 'Organisation', 'yalla-lms' ),
			'CollegeOrUniversity'     => __( 'College or university', 'yalla-lms' ),
			'School'                  => __( 'School', 'yalla-lms' ),
			'HighSchool'              => __( 'High school', 'yalla-lms' ),
			'LocalBusiness'           => __( 'Local business', 'yalla-lms' ),
			'Corporation'             => __( 'Company', 'yalla-lms' ),
			'OnlineBusiness'          => __( 'Online business', 'yalla-lms' ),
			'Person'                  => __( 'A person (a single teacher)', 'yalla-lms' ),
		);
		foreach ( $ys_types as $ys_v => $ys_l ) {
			echo '<option value="' . esc_attr( $ys_v ) . '"' . selected( $ys_o['org_type'], $ys_v, false ) . '>' . esc_html( $ys_l ) . '</option>';
		}
		echo '</select></div>';
		$ys_text( 'org_name', __( 'Name', 'yalla-lms' ), __( 'Empty: the site name.', 'yalla-lms' ), wp_strip_all_tags( get_bloginfo( 'name' ) ) );
		$ys_text( 'org_legal', __( 'Legal name', 'yalla-lms' ) );
		$ys_image( 'org_logo', __( 'Logo', 'yalla-lms' ), __( 'Square or wide, at least 112 pixels. Empty: the site logo.', 'yalla-lms' ) );
		$ys_text( 'org_email', __( 'Email', 'yalla-lms' ), '', '', false, 'email' );
		$ys_text( 'org_phone', __( 'Phone', 'yalla-lms' ), __( 'With the country code: +20 100 000 0000.', 'yalla-lms' ), '', true );
		$ys_text( 'org_founded', __( 'Founded', 'yalla-lms' ), __( 'Year, or year-month-day.', 'yalla-lms' ), '2020', true );
		$ys_area( 'org_same_as', __( 'Profiles elsewhere', 'yalla-lms' ), __( 'Addresses of your pages on Facebook, Instagram, YouTube, LinkedIn, TikTok and others, one per line.', 'yalla-lms' ), 'https://www.youtube.com/@…', true );
		$ys_area( 'org_locations', __( 'Places', 'yalla-lms' ), __( 'One per line: Name | Street | City | Region | Postcode | Country code. Leave empty for an online-only academy.', 'yalla-lms' ), 'Main campus | 12 Tahrir St | Cairo | Cairo | 11511 | EG', true );
		$ys_section( __( 'Courses', 'yalla-lms' ) );
		$ys_seg(
			'course_mode',
			__( 'How courses are taught', 'yalla-lms' ),
			array(
				'Online'  => __( 'Online', 'yalla-lms' ),
				'Onsite'  => __( 'In person', 'yalla-lms' ),
				'Blended' => __( 'Both', 'yalla-lms' ),
			),
			__( 'Shown in Google\'s course results.', 'yalla-lms' )
		);
		$ys_form_close();
		break;

	/* ================================================================ REDIRECTS */
	case 'redirects':
		$ys_red   = Redirects::all();
		$ys_404   = Redirects::log();
		$ys_chain = Redirects::chains();
		$ys_pre   = isset( $_GET['from'] ) ? sanitize_text_field( wp_unslash( $_GET['from'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification
		?>
		<form class="yl-tile yl-card ys-redir" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
			<input type="hidden" name="action" value="yalla_lms_seo_redirect_add"><?php wp_nonce_field( 'yalla_lms_seo_redirect_add' ); ?>
			<h2 class="yl-h2"><?php esc_html_e( 'Add a redirect', 'yalla-lms' ); ?></h2>
			<div class="ys-redir-f">
				<label><span><?php echo esc_html_x( 'From', 'redirect: old address', 'yalla-lms' ); ?></span><input class="yl-field mono" name="from" value="<?php echo esc_attr( $ys_pre ); ?>" placeholder="/old-course/" dir="ltr" required></label>
				<label><span><?php echo esc_html_x( 'To', 'redirect: new address', 'yalla-lms' ); ?></span><input class="yl-field mono" name="to" placeholder="/courses/new-course/" dir="ltr"></label>
				<label><span><?php esc_html_e( 'Type', 'yalla-lms' ); ?></span><select class="yl-field" name="code">
					<option value="301"><?php esc_html_e( '301 Moved for good', 'yalla-lms' ); ?></option>
					<option value="302"><?php esc_html_e( '302 Moved for now', 'yalla-lms' ); ?></option>
					<option value="307"><?php esc_html_e( '307 Moved for now (keeps the method)', 'yalla-lms' ); ?></option>
					<option value="308"><?php esc_html_e( '308 Moved for good (keeps the method)', 'yalla-lms' ); ?></option>
					<option value="410"><?php esc_html_e( '410 Gone', 'yalla-lms' ); ?></option>
				</select></label>
				<button class="yl-btn pri" type="submit"><?php UI::e_icon( 'plus', 16 ); ?><?php esc_html_e( 'Add', 'yalla-lms' ); ?></button>
			</div>
			<p class="yl-mut ys-small"><?php esc_html_e( 'A path of this site or a full address. End "From" with * for everything under it: /old/* to /new/* keeps the rest of the address. Campaign tags (utm_…) travel with the visitor.', 'yalla-lms' ); ?></p>
		</form>
		<section class="yl-tile yl-card">
			<h2 class="yl-h2">
			<?php
			/* translators: %d: number of redirects */
			echo esc_html( sprintf( __( 'Redirects (%d)', 'yalla-lms' ), count( $ys_red ) ) );
			if ( $ys_chain ) {
				$ys_action( 'fix', __( 'Straighten chains', 'yalla-lms' ), array( 'fix' => 'redirect_chains' ), 'yl-btn' );
			}
			?>
			</h2>
			<?php if ( ! empty( $ys_o['auto_redirect_slug'] ) ) : ?>
			<p class="yl-mut ys-small"><?php esc_html_e( 'When a published page\'s address changes, a 301 from the old address is added here by itself (marked "auto"); it only works while nothing else lives at the old address.', 'yalla-lms' ); ?></p>
			<?php endif; ?>
			<?php if ( $ys_red ) : ?>
			<div class="yl-tbl-wrap"><table class="yl-tbl ys-tbl"><thead><tr><th><?php echo esc_html_x( 'From', 'redirect: old address', 'yalla-lms' ); ?></th><th><?php echo esc_html_x( 'To', 'redirect: new address', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Type', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Visits', 'yalla-lms' ); ?></th><th></th></tr></thead><tbody>
				<?php foreach ( $ys_red as $ys_r ) : ?>
				<tr>
					<td class="ys-wrap" dir="ltr"><code><?php echo esc_html( (string) $ys_r['from'] ); ?></code><?php echo ! empty( $ys_r['auto'] ) ? ' <span class="yl-tag">' . esc_html__( 'auto', 'yalla-lms' ) . '</span>' : ''; ?></td>
					<td class="ys-wrap" dir="ltr"><?php echo 410 === (int) $ys_r['code'] ? '<span class="yl-mut">—</span>' : '<code>' . esc_html( (string) $ys_r['to'] ) . '</code>'; ?></td>
					<td><span class="yl-tag <?php echo 410 === (int) $ys_r['code'] ? 'b' : ''; ?>"><?php echo (int) $ys_r['code']; ?></span></td>
					<td><?php echo esc_html( number_format_i18n( (int) $ys_r['hits'] ) ); ?><?php echo ! empty( $ys_r['last'] ) ? '<div class="yl-mut ys-small">' . esc_html( $ys_ago( $ys_r['last'] ) ) . '</div>' : ''; ?></td>
					<td class="ys-end"><?php $ys_action( 'redirect_delete', __( 'Remove', 'yalla-lms' ), array( 'from' => $ys_r['from'] ), 'yl-btn ghost danger', 'trash-2', __( 'Remove this redirect?', 'yalla-lms' ) ); ?></td>
				</tr>
				<?php endforeach; ?>
			</tbody></table></div>
			<?php else : ?>
			<div class="yl-empty"><b><?php esc_html_e( 'No redirects yet', 'yalla-lms' ); ?></b><?php esc_html_e( 'Add one when a page moves, so visitors and search engines follow it.', 'yalla-lms' ); ?></div>
			<?php endif; ?>
		</section>
		<section class="yl-tile yl-card">
			<h2 class="yl-h2">
			<?php
			/* translators: %d: number of addresses */
			echo esc_html( sprintf( __( 'Missing pages asked for (%d)', 'yalla-lms' ), count( $ys_404 ) ) );
			if ( $ys_404 ) {
				$ys_action( '404_clear', __( 'Clear all', 'yalla-lms' ), array(), 'yl-btn ghost', '', __( 'Clear the whole list?', 'yalla-lms' ) );
			}
			?>
			</h2>
			<?php if ( empty( $ys_o['monitor_404'] ) ) : ?>
			<p class="yl-mut"><?php esc_html_e( 'The 404 monitor is off.', 'yalla-lms' ); ?></p>
			<?php elseif ( $ys_404 ) : ?>
			<div class="yl-tbl-wrap"><table class="yl-tbl ys-tbl"><thead><tr><th><?php esc_html_e( 'Address', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Times', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Last', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Came from', 'yalla-lms' ); ?></th><th></th></tr></thead><tbody>
				<?php foreach ( array_slice( $ys_404, 0, 100, true ) as $ys_path => $ys_row ) : ?>
				<tr>
					<td class="ys-wrap" dir="ltr"><code><?php echo esc_html( (string) $ys_path ); ?></code></td>
					<td><?php echo esc_html( number_format_i18n( (int) $ys_row['n'] ) ); ?></td>
					<td class="yl-mut"><?php echo esc_html( $ys_ago( $ys_row['last'] ) ); ?></td>
					<td class="ys-wrap yl-mut ys-small" dir="ltr"><?php echo '' !== (string) $ys_row['ref'] ? esc_html( preg_replace( '#^https?://#', '', (string) $ys_row['ref'] ) ) : '—'; ?></td>
					<td class="ys-end"><div class="ys-row"><a class="yl-btn" href="<?php echo esc_url( Seo_Admin::url( 'redirects', array( 'from' => $ys_path ) ) ); ?>"><?php esc_html_e( 'Redirect', 'yalla-lms' ); ?></a><?php $ys_action( '404_clear', __( 'Clear', 'yalla-lms' ), array( 'path' => $ys_path ), 'yl-btn ghost' ); ?></div></td>
				</tr>
				<?php endforeach; ?>
			</tbody></table></div>
			<?php else : ?>
			<div class="yl-empty"><b><?php esc_html_e( 'Nothing missing', 'yalla-lms' ); ?></b><?php esc_html_e( 'Addresses that do not exist show here when someone asks for them.', 'yalla-lms' ); ?></div>
			<?php endif; ?>
		</section>
		<?php
		$ys_form_open( 'redirects', __( 'Redirects that look after themselves.', 'yalla-lms' ) );
		$ys_toggle( 'auto_redirect_slug', __( 'Redirect when an address changes', 'yalla-lms' ), __( 'A 301 from the old address of a published page.', 'yalla-lms' ) );
		$ys_toggle( 'monitor_404', __( '404 monitor', 'yalla-lms' ), __( 'Lists the missing addresses visitors and crawlers ask for.', 'yalla-lms' ) );
		$ys_form_close();
		break;

	/* ================================================================ ANALYTICS */
	case 'analytics':
		$ys_form_open( 'analytics', __( 'Measure visits with the tools you use. Each ID is checked before anything is added to the pages.', 'yalla-lms' ) );
		if ( Site_Kit::active() ) {
			// Site Kit by Google runs here: say where each Google tag comes from.
			$ys_sk_lines = array();
			foreach ( array(
				'ga4' => 'Google Analytics',
				'gtm' => 'Google Tag Manager',
			) as $ys_k => $ys_name ) {
				list( $ys_from, $ys_id ) = Analytics::source( $ys_k );
				if ( 'site_kit_id' === $ys_from ) {
					/* translators: 1: Google Analytics or Google Tag Manager, 2: its ID */
					$ys_sk_lines[] = sprintf( __( 'Site Kit by Google is set up with %1$s (%2$s) but doesn’t add it itself, so Yalla SEO adds it.', 'yalla-lms' ), $ys_name, $ys_id );
				}
			}
			if ( ! $ys_sk_lines && 'site_kit' !== Analytics::source( 'ga4' )[0] && 'site_kit' !== Analytics::source( 'gtm' )[0] ) {
				$ys_sk_lines[] = __( 'Site Kit by Google runs on this site. Once Analytics or Tag Manager is set up in Site Kit, Yalla SEO uses it and doesn’t add the same tag twice.', 'yalla-lms' );
			}
			if ( $ys_sk_lines ) {
				echo '<div class="yl-alert" role="status">' . UI::icon( 'info', 17 ) . '<span>' . implode( '<br>', array_map( 'esc_html', $ys_sk_lines ) ) . '</span></div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static icon, escaped lines.
			}
		}
		// Under each Google field: Site Kit adds this tag (the saved value is kept).
		$ys_sk_note = function ( $key ) {
			if ( 'site_kit' !== Analytics::source( $key )[0] ) {
				return '';
			}
			return ' ' . ( 'ga4' === $key ? __( 'Google Analytics is added by Site Kit, so Yalla SEO doesn’t add it again.', 'yalla-lms' ) : __( 'Google Tag Manager is added by Site Kit, so Yalla SEO doesn’t add it again.', 'yalla-lms' ) );
		};
		$ys_sk_ga4  = Site_Kit::tag( 'ga4' );
		$ys_sk_gtm  = Site_Kit::tag( 'gtm' );
		$ys_section( __( 'Tags', 'yalla-lms' ) );
		$ys_text( 'ga4', 'Google Analytics 4', __( 'Measurement ID, like G-XXXXXXXXXX.', 'yalla-lms' ) . ( '' !== $ys_sk_ga4['id'] && '' === $ys_sk_note( 'ga4' ) ? ' ' . __( 'Leave it empty to use the one from Site Kit.', 'yalla-lms' ) : '' ) . $ys_sk_note( 'ga4' ), '' !== $ys_sk_ga4['id'] ? $ys_sk_ga4['id'] : 'G-', true );
		$ys_text( 'gtm', 'Google Tag Manager', __( 'Container ID, like GTM-XXXXXXX. Use it instead of the GA4 ID if Tag Manager loads Analytics.', 'yalla-lms' ) . ( '' !== $ys_sk_gtm['id'] && '' === $ys_sk_note( 'gtm' ) ? ' ' . __( 'Leave it empty to use the one from Site Kit.', 'yalla-lms' ) : '' ) . $ys_sk_note( 'gtm' ), '' !== $ys_sk_gtm['id'] ? $ys_sk_gtm['id'] : 'GTM-', true );
		$ys_text( 'yandex_metrica', 'Yandex Metrica', __( 'Counter number.', 'yalla-lms' ), '', true );
		$ys_text( 'clarity', 'Microsoft Clarity', __( 'Project ID (heatmaps and recordings).', 'yalla-lms' ), '', true );
		$ys_section( __( 'Who is counted', 'yalla-lms' ) );
		$ys_toggle( 'analytics_skip_admin', __( 'Leave out administrators and editors', 'yalla-lms' ), __( 'Your own visits do not count.', 'yalla-lms' ) );
		$ys_form_close();
		break;

	/* ================================================================ SETTINGS */
	case 'settings':
		$ys_form_open( 'settings', __( 'Yalla SEO as a whole.', 'yalla-lms' ) );
		$ys_section( __( 'Yalla SEO', 'yalla-lms' ) );
		$ys_toggle( 'enabled', __( 'Yalla SEO', 'yalla-lms' ), __( 'Titles, descriptions, structured data, sitemaps, robots.txt, redirects, instant indexing, analytics and Auto SEO.', 'yalla-lms' ) );
		/* translators: %s: plugin name */
		$ys_toggle( 'step_aside', __( 'Step aside for another SEO plugin', 'yalla-lms' ), '' !== $ys_oth ? sprintf( __( '%s is active. With this on, it prints the page head, structured data, sitemaps and robots.txt, and Yalla SEO keeps redirects, instant indexing, analytics and Auto SEO.', 'yalla-lms' ), $ys_oth ) : __( 'No other SEO plugin is active now. With this on, Yalla SEO makes room for Yoast SEO, Rank Math, All in One SEO, SEOPress and others when one is turned on.', 'yalla-lms' ) );
		$ys_form_close();
		break;
endswitch;
?>
</div>
</div>
