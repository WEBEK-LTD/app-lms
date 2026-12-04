<?php
/**
 * Exams › Exam chains: the list, and one chain's builder (?id=…|new).
 *
 * @package YallaExams
 */

use YallaExams\Chains\Chains;
use YallaExams\Core\Admin;
use YallaExams\Core\UI;
use YallaExams\Popups\Popups;

defined( 'ABSPATH' ) || exit;

// phpcs:disable WordPress.Security.NonceVerification.Recommended -- which chain to show.
$yx_raw = isset( $_GET['id'] ) ? sanitize_key( wp_unslash( $_GET['id'] ) ) : '';
// phpcs:enable
$yx_write = yalla_exams()->gate()->can_write();

if ( '' === $yx_raw ) :
	$yx_ids = Chains::ids();
	?>
<div class="yl-hd">
	<div><div class="yl-mut" style="font-size:14px"><?php echo esc_html( sprintf( /* translators: %d: number */ _n( '%d chain', '%d chains', count( $yx_ids ), 'yalla-exams' ), count( $yx_ids ) ) ); ?></div><h1 class="yl-h1"><?php esc_html_e( 'Exam chains', 'yalla-exams' ); ?></h1></div>
	<?php if ( $yx_write ) : ?>
	<a class="yl-btn pri" href="<?php echo esc_url( Admin::url( Chains::VIEW, array( 'id' => 'new' ) ) ); ?>"><?php UI::e_icon( 'plus', 16 ); ?><?php esc_html_e( 'New chain', 'yalla-exams' ); ?></a>
	<?php endif; ?>
</div>
<div class="yl-tile yl-card">
	<?php if ( ! $yx_ids ) : ?>
	<div class="yl-empty yl-empty-lg">
		<span class="yl-empty-ic"><?php UI::e_icon( 'list-ordered', 26 ); ?></span>
		<b><?php esc_html_e( 'Exams taken one after another', 'yalla-exams' ); ?></b>
		<?php esc_html_e( 'A chain opens each exam once the one before is done, or passed, and ends with a report.', 'yalla-exams' ); ?>
	</div>
	<?php else : ?>
	<div class="yl-tbl-wrap">
	<table class="yl-tbl">
		<thead><tr><th><?php esc_html_e( 'Chain', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Exams', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Rules', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Shortcode', 'yalla-exams' ); ?></th><th></th></tr></thead>
		<tbody>
		<?php
		foreach ( $yx_ids as $yx_id ) :
			$yx_c = Chains::get( $yx_id );
			$yx_r = array();
			if ( $yx_c['pass'] ) {
				$yx_r[] = __( 'Pass to continue', 'yalla-exams' );
			}
			if ( $yx_c['guests'] ) {
				$yx_r[] = __( 'Guests', 'yalla-exams' );
			}
			if ( $yx_c['report'] ) {
				$yx_r[] = __( 'Report', 'yalla-exams' );
			}
			?>
		<tr>
			<td><a href="<?php echo esc_url( Admin::url( Chains::VIEW, array( 'id' => $yx_id ) ) ); ?>"><b><?php echo esc_html( $yx_c['title'] ); ?></b></a></td>
			<td><?php echo esc_html( implode( ' → ', array_map( 'get_the_title', array_slice( $yx_c['exams'], 0, 4 ) ) ) . ( count( $yx_c['exams'] ) > 4 ? ' …' : '' ) ); ?></td>
			<td><?php echo esc_html( implode( ' · ', $yx_r ) ); ?></td>
			<td><code dir="ltr">[yalla_exam_chain id="<?php echo (int) $yx_id; ?>"]</code></td>
			<td class="yl-actions"><a class="yl-btn ghost" href="<?php echo esc_url( Admin::url( Chains::VIEW, array( 'id' => $yx_id ) ) ); ?>"><?php esc_html_e( 'Edit', 'yalla-exams' ); ?></a></td>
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
	if ( $yx_id && \YallaExams\Core\Post_Types::CHAIN !== get_post_type( $yx_id ) ) {
		echo '<div class="yl-empty"><b>' . esc_html__( 'This chain doesn’t exist.', 'yalla-exams' ) . '</b></div>';
		return;
	}
	$yx_c    = $yx_id ? Chains::get( $yx_id ) : array_merge( Chains::get( 0 ), array( 'title' => '' ) );
	$yx_opts = Popups::exam_options();
	unset( $yx_opts['0'] );
	?>
<div class="yl-hd">
	<div><a class="yl-mut" style="font-size:14px" href="<?php echo esc_url( Admin::url( Chains::VIEW ) ); ?>"><?php UI::e_icon( is_rtl() ? 'arrow-right' : 'arrow-left', 14 ); ?> <?php esc_html_e( 'Exam chains', 'yalla-exams' ); ?></a><h1 class="yl-h1"><?php echo $yx_id ? esc_html( $yx_c['title'] ) : esc_html__( 'New chain', 'yalla-exams' ); ?></h1></div>
	<?php if ( $yx_id ) : ?>
	<code class="yxa-code" dir="ltr">[yalla_exam_chain id="<?php echo (int) $yx_id; ?>"]</code>
	<?php endif; ?>
</div>
<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" class="yxa-form">
	<input type="hidden" name="action" value="<?php echo esc_attr( Chains::SAVE ); ?>">
	<input type="hidden" name="id" value="<?php echo (int) $yx_id; ?>">
	<?php wp_nonce_field( Chains::SAVE . $yx_id, '_yxnonce', true ); ?>
	<section class="yl-tile yl-card yxa-sec">
		<div class="yl-f"><div class="lb"><b><?php esc_html_e( 'Name', 'yalla-exams' ); ?></b></div><input class="yl-field" name="title" value="<?php echo esc_attr( $yx_c['title'] ); ?>" maxlength="200" required aria-label="<?php esc_attr_e( 'Name', 'yalla-exams' ); ?>"></div>
		<div class="yl-f wide"><div class="lb"><b><?php esc_html_e( 'Description', 'yalla-exams' ); ?></b><span><?php esc_html_e( 'Shown above the steps.', 'yalla-exams' ); ?></span></div><textarea class="yl-field" name="description" rows="3" aria-label="<?php esc_attr_e( 'Description', 'yalla-exams' ); ?>"><?php echo esc_textarea( $yx_c['description'] ); ?></textarea></div>
	</section>
	<section class="yl-tile yl-card yxa-sec">
		<h2 class="yxa-h2"><?php esc_html_e( 'Exams, in order', 'yalla-exams' ); ?></h2>
		<ol class="yxa-chain" data-yxa-chain data-empty="<?php esc_attr_e( 'No exams yet. Add the first one below.', 'yalla-exams' ); ?>">
			<?php foreach ( $yx_c['exams'] as $yx_e ) : ?>
			<li class="yxa-chain-i">
				<input type="hidden" name="exams[]" value="<?php echo (int) $yx_e; ?>">
				<span class="yxa-chain-n" aria-hidden="true"></span>
				<span class="yxa-chain-t"><?php echo esc_html( get_the_title( $yx_e ) ); ?><?php echo 'publish' !== get_post_status( $yx_e ) ? ' <span class="yl-tag w">' . esc_html__( 'Not published', 'yalla-exams' ) . '</span>' : ''; ?></span>
				<button class="yl-btn ghost yl-icon-btn" type="button" data-yxa-mv="-1" aria-label="<?php esc_attr_e( 'Move up', 'yalla-exams' ); ?>"><?php UI::e_icon( 'chevron-up', 16 ); ?></button>
				<button class="yl-btn ghost yl-icon-btn" type="button" data-yxa-mv="1" aria-label="<?php esc_attr_e( 'Move down', 'yalla-exams' ); ?>"><?php UI::e_icon( 'chevron-down', 16 ); ?></button>
				<button class="yl-btn ghost yl-icon-btn" type="button" data-yxa-rm aria-label="<?php esc_attr_e( 'Remove', 'yalla-exams' ); ?>"><?php UI::e_icon( 'x', 16 ); ?></button>
			</li>
			<?php endforeach; ?>
		</ol>
		<template data-yxa-chain-tpl>
			<li class="yxa-chain-i">
				<input type="hidden" name="exams[]" value="">
				<span class="yxa-chain-n" aria-hidden="true"></span>
				<span class="yxa-chain-t"></span>
				<button class="yl-btn ghost yl-icon-btn" type="button" data-yxa-mv="-1" aria-label="<?php esc_attr_e( 'Move up', 'yalla-exams' ); ?>"><?php UI::e_icon( 'chevron-up', 16 ); ?></button>
				<button class="yl-btn ghost yl-icon-btn" type="button" data-yxa-mv="1" aria-label="<?php esc_attr_e( 'Move down', 'yalla-exams' ); ?>"><?php UI::e_icon( 'chevron-down', 16 ); ?></button>
				<button class="yl-btn ghost yl-icon-btn" type="button" data-yxa-rm aria-label="<?php esc_attr_e( 'Remove', 'yalla-exams' ); ?>"><?php UI::e_icon( 'x', 16 ); ?></button>
			</li>
		</template>
		<div class="yxa-add">
			<select class="yl-field" name="add_exam" aria-label="<?php esc_attr_e( 'Exam to add', 'yalla-exams' ); ?>" data-yxa-pick>
				<option value=""><?php esc_html_e( '— Add an exam —', 'yalla-exams' ); ?></option>
				<?php foreach ( $yx_opts as $yx_v => $yx_l ) : ?>
				<option value="<?php echo (int) $yx_v; ?>"><?php echo esc_html( $yx_l ); ?></option>
				<?php endforeach; ?>
			</select>
			<button class="yl-btn" type="button" data-yxa-add hidden><?php UI::e_icon( 'plus', 16 ); ?><?php esc_html_e( 'Add', 'yalla-exams' ); ?></button>
		</div>
	</section>
	<section class="yl-tile yl-card yxa-sec">
		<h2 class="yxa-h2"><?php esc_html_e( 'Rules', 'yalla-exams' ); ?></h2>
		<?php
		foreach ( array(
			'pass'   => array( __( 'Pass to continue', 'yalla-exams' ), __( 'The next exam opens only once the one before is passed. An exam’s own “Chain needs the pass mark” setting does the same for that exam.', 'yalla-exams' ) ),
			'guests' => array( __( 'Guests can take the chain', 'yalla-exams' ), __( 'Their progress is kept in their browser.', 'yalla-exams' ) ),
			'report' => array( __( 'Report after the last exam', 'yalla-exams' ), '' ),
			'retake' => array( __( 'Retake button', 'yalla-exams' ), __( 'After the last exam, people can start the chain over.', 'yalla-exams' ) ),
		) as $yx_k => $yx_l ) :
			?>
		<div class="yl-f"><div class="lb"><b><?php echo esc_html( $yx_l[0] ); ?></b><?php echo '' !== $yx_l[1] ? '<span>' . esc_html( $yx_l[1] ) . '</span>' : ''; ?></div><input class="yl-tg" type="checkbox" role="switch" name="<?php echo esc_attr( $yx_k ); ?>" value="1" <?php checked( $yx_c[ $yx_k ] ); ?> aria-label="<?php echo esc_attr( $yx_l[0] ); ?>"></div>
		<?php endforeach; ?>
		<div class="yl-f"><div class="lb"><b><?php esc_html_e( 'The report counts', 'yalla-exams' ); ?></b></div>
			<div class="yl-seg" role="radiogroup" aria-label="<?php esc_attr_e( 'The report counts', 'yalla-exams' ); ?>">
				<label><input type="radio" name="count" value="take_quiz" <?php checked( 'take_quiz', $yx_c['count'] ); ?>><span><?php esc_html_e( 'Exams taken', 'yalla-exams' ); ?></span></label>
				<label><input type="radio" name="count" value="pass_quiz" <?php checked( 'pass_quiz', $yx_c['count'] ); ?>><span><?php esc_html_e( 'Exams passed', 'yalla-exams' ); ?></span></label>
			</div>
		</div>
	</section>
	<div class="yxa-bar">
		<?php if ( $yx_write ) : ?>
		<button class="yl-btn pri" name="do" value="save"><?php UI::e_icon( 'check', 16 ); ?><?php esc_html_e( 'Save chain', 'yalla-exams' ); ?></button>
			<?php if ( $yx_id ) : ?>
		<button class="yl-btn ghost danger" name="do" value="delete" formnovalidate data-yxa-ask="<?php esc_attr_e( 'Delete this chain? Results are kept.', 'yalla-exams' ); ?>"><?php UI::e_icon( 'trash-2', 16 ); ?><?php esc_html_e( 'Delete', 'yalla-exams' ); ?></button>
			<?php endif; ?>
		<?php else : ?>
		<p class="yl-mut"><?php esc_html_e( 'Activate Yalla Exams to change chains.', 'yalla-exams' ); ?></p>
		<?php endif; ?>
	</div>
</form>
<?php endif; ?>
