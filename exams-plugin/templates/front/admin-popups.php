<?php
/**
 * Exams › Exam popups: the list, and one popup's settings (?id=…|new).
 *
 * @package YallaExams
 */

use YallaExams\Core\Admin;
use YallaExams\Core\UI;
use YallaExams\Popups\Popups;
use YallaExams\Settings\Fields;

defined( 'ABSPATH' ) || exit;

// phpcs:disable WordPress.Security.NonceVerification.Recommended -- which popup to show.
$yx_raw = isset( $_GET['id'] ) ? sanitize_key( wp_unslash( $_GET['id'] ) ) : '';
// phpcs:enable
$yx_write = yalla_exams()->gate()->can_write();

if ( '' === $yx_raw ) :
	$yx_all = Popups::all();
	$yx_lbl = array();
	foreach ( array( 'show_on', 'trigger' ) as $yx_k ) {
		$yx_lbl[ $yx_k ] = Popups::fields()[ $yx_k ][5];
	}
	?>
<div class="yl-hd">
	<div><div class="yl-mut" style="font-size:14px"><?php echo esc_html( sprintf( /* translators: %d: number */ _n( '%d popup', '%d popups', count( $yx_all ), 'yalla-exams' ), count( $yx_all ) ) ); ?></div><h1 class="yl-h1"><?php esc_html_e( 'Exam popups', 'yalla-exams' ); ?></h1></div>
	<?php if ( $yx_write ) : ?>
	<a class="yl-btn pri" href="<?php echo esc_url( Admin::url( Popups::VIEW, array( 'id' => 'new' ) ) ); ?>"><?php UI::e_icon( 'plus', 16 ); ?><?php esc_html_e( 'New popup', 'yalla-exams' ); ?></a>
	<?php endif; ?>
</div>
<div class="yl-tile yl-card">
	<?php if ( ! $yx_all ) : ?>
	<div class="yl-empty yl-empty-lg">
		<span class="yl-empty-ic"><?php UI::e_icon( 'monitor-smartphone', 26 ); ?></span>
		<b><?php esc_html_e( 'Open an exam over your pages', 'yalla-exams' ); ?></b>
		<?php esc_html_e( 'A popup shows an exam in a window: when the page loads, on a click, when someone is about to leave, after scrolling or after a quiet moment.', 'yalla-exams' ); ?>
	</div>
	<?php else : ?>
	<div class="yl-tbl-wrap">
	<table class="yl-tbl">
		<thead><tr><th><?php esc_html_e( 'Popup', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Exam', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Shows on', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Opens', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Shortcode', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Status', 'yalla-exams' ); ?></th><th></th></tr></thead>
		<tbody>
		<?php foreach ( $yx_all as $yx_id => $yx_p ) : ?>
		<tr>
			<td><a href="<?php echo esc_url( Admin::url( Popups::VIEW, array( 'id' => $yx_id ) ) ); ?>"><b><?php echo esc_html( $yx_p['title'] ); ?></b></a></td>
			<td><?php echo (int) $yx_p['exam'] ? esc_html( get_the_title( (int) $yx_p['exam'] ) ) : '<span class="yl-faint">—</span>'; ?></td>
			<td><?php echo esc_html( $yx_lbl['show_on'][ $yx_p['show_on'] ] ?? '' ); ?></td>
			<td><?php echo esc_html( $yx_lbl['trigger'][ $yx_p['trigger'] ] ?? '' ); ?></td>
			<td><code dir="ltr">[yalla_exam_popup id="<?php echo (int) $yx_id; ?>"]</code></td>
			<td><span class="yl-tag <?php echo $yx_p['enabled'] ? 'ok' : ''; ?>"><?php echo $yx_p['enabled'] ? esc_html__( 'On', 'yalla-exams' ) : esc_html__( 'Off', 'yalla-exams' ); ?></span></td>
			<td class="yl-actions">
				<a class="yl-btn ghost" href="<?php echo esc_url( Admin::url( Popups::VIEW, array( 'id' => $yx_id ) ) ); ?>"><?php esc_html_e( 'Edit', 'yalla-exams' ); ?></a>
				<?php if ( $yx_write ) : ?>
				<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" class="yxa-inline">
					<input type="hidden" name="action" value="<?php echo esc_attr( Popups::SAVE ); ?>"><input type="hidden" name="id" value="<?php echo (int) $yx_id; ?>">
					<?php wp_nonce_field( Popups::SAVE . $yx_id, '_yxnonce', false ); ?>
					<button class="yl-btn ghost" name="do" value="toggle"><?php echo $yx_p['enabled'] ? esc_html__( 'Turn off', 'yalla-exams' ) : esc_html__( 'Turn on', 'yalla-exams' ); ?></button>
				</form>
				<?php endif; ?>
			</td>
		</tr>
		<?php endforeach; ?>
		</tbody>
	</table>
	</div>
	<?php endif; ?>
</div>
	<?php
else :
	$yx_id = 'new' === $yx_raw ? 0 : absint( $yx_raw );
	$yx_p  = $yx_id ? Popups::get( $yx_id ) : Popups::get( 0 );
	if ( $yx_id && \YallaExams\Core\Post_Types::POPUP !== get_post_type( $yx_id ) ) {
		echo '<div class="yl-empty"><b>' . esc_html__( 'This popup doesn’t exist.', 'yalla-exams' ) . '</b></div>';
		return;
	}
	$yx_groups = array();
	foreach ( array_keys( Popups::fields() ) as $yx_k ) {
		$yx_f                          = Popups::field( $yx_k );
		$yx_groups[ $yx_f['group'] ][] = $yx_k;
	}
	?>
<div class="yl-hd">
	<div><a class="yl-mut" style="font-size:14px" href="<?php echo esc_url( Admin::url( Popups::VIEW ) ); ?>"><?php UI::e_icon( is_rtl() ? 'arrow-right' : 'arrow-left', 14 ); ?> <?php esc_html_e( 'Exam popups', 'yalla-exams' ); ?></a><h1 class="yl-h1"><?php echo $yx_id ? esc_html( $yx_p['title'] ) : esc_html__( 'New popup', 'yalla-exams' ); ?></h1></div>
	<?php if ( $yx_id ) : ?>
	<code class="yxa-code" dir="ltr">[yalla_exam_popup id="<?php echo (int) $yx_id; ?>"]</code>
	<?php endif; ?>
</div>
<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" class="yxa-form" data-yxa-showif>
	<input type="hidden" name="action" value="<?php echo esc_attr( Popups::SAVE ); ?>">
	<input type="hidden" name="id" value="<?php echo (int) $yx_id; ?>">
	<?php wp_nonce_field( Popups::SAVE . $yx_id, '_yxnonce', true ); ?>
	<div class="yl-tile yl-card yxa-sec">
		<div class="yl-f" data-ye-key="title"><div class="lb"><b><?php esc_html_e( 'Name', 'yalla-exams' ); ?></b><span><?php esc_html_e( 'Only you see it. Empty: the exam’s title.', 'yalla-exams' ); ?></span></div><input class="yl-field" name="title" value="<?php echo esc_attr( $yx_id ? $yx_p['title'] : '' ); ?>" maxlength="200" aria-label="<?php esc_attr_e( 'Name', 'yalla-exams' ); ?>"></div>
	</div>
	<?php foreach ( $yx_groups as $yx_g => $yx_keys ) : ?>
	<section class="yl-tile yl-card yxa-sec">
		<h2 class="yxa-h2"><?php echo esc_html( $yx_g ); ?></h2>
		<?php
		foreach ( $yx_keys as $yx_k ) {
			echo Fields::row( $yx_k, Popups::field( $yx_k ), $yx_p[ $yx_k ] ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside.
		}
		?>
	</section>
	<?php endforeach; ?>
	<div class="yxa-bar">
		<?php if ( $yx_write ) : ?>
		<button class="yl-btn pri" name="do" value="save"><?php UI::e_icon( 'check', 16 ); ?><?php esc_html_e( 'Save popup', 'yalla-exams' ); ?></button>
			<?php if ( $yx_id ) : ?>
		<button class="yl-btn ghost danger" name="do" value="delete" data-yxa-ask="<?php esc_attr_e( 'Delete this popup? Its buttons on your pages stop working.', 'yalla-exams' ); ?>" formnovalidate><?php UI::e_icon( 'trash-2', 16 ); ?><?php esc_html_e( 'Delete', 'yalla-exams' ); ?></button>
			<?php endif; ?>
		<?php else : ?>
		<p class="yl-mut"><?php esc_html_e( 'Activate Yalla Exams to change popups.', 'yalla-exams' ); ?></p>
		<?php endif; ?>
	</div>
</form>
<?php endif; ?>
