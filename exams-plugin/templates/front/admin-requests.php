<?php
/**
 * Exams › Exam requests: approve or decline what people sent from the site.
 *
 * @package YallaExams
 */

use YallaExams\Core\Admin;
use YallaExams\Core\UI;
use YallaExams\Frontend\Requests;
use YallaExams\Models\Category;

defined( 'ABSPATH' ) || exit;

// phpcs:disable WordPress.Security.NonceVerification.Recommended -- read-only filters.
$yx_state = isset( $_GET['state'] ) ? sanitize_key( wp_unslash( $_GET['state'] ) ) : 'pending';
$yx_paged = isset( $_GET['p'] ) ? max( 1, absint( $_GET['p'] ) ) : 1;
// phpcs:enable
$yx_tabs  = array(
	'pending'  => __( 'Waiting', 'yalla-exams' ),
	'approved' => __( 'Approved', 'yalla-exams' ),
	'declined' => __( 'Declined', 'yalla-exams' ),
);
$yx_state = isset( $yx_tabs[ $yx_state ] ) ? $yx_state : 'pending';
$yx_q     = Requests::of_state( $yx_state, $yx_paged );
$yx_cats  = Category::exam_categories();
$yx_types = Requests::types();
$yx_write = yalla_exams()->gate()->can_write();
?>
<div class="yl-hd">
	<div><div class="yl-mut" style="font-size:14px"><?php esc_html_e( 'Sent from the site', 'yalla-exams' ); ?></div><h1 class="yl-h1"><?php esc_html_e( 'Exam requests', 'yalla-exams' ); ?></h1></div>
</div>
<div class="yl-tabsbar">
	<nav class="yl-ptabs" aria-label="<?php esc_attr_e( 'Request state', 'yalla-exams' ); ?>">
		<?php
		foreach ( $yx_tabs as $k => $l ) :
			$yx_n = Requests::of_state( $k )->found_posts;
			?>
		<a class="<?php echo $k === $yx_state ? 'on' : ''; ?>" href="<?php echo esc_url( Admin::url( Requests::VIEW, array( 'state' => $k ) ) ); ?>"<?php echo $k === $yx_state ? ' aria-current="page"' : ''; ?>><?php echo esc_html( $l ); ?><span><?php echo esc_html( number_format_i18n( $yx_n ) ); ?></span></a>
		<?php endforeach; ?>
	</nav>
</div>

<?php if ( ! $yx_q->have_posts() ) : ?>
<div class="yl-tile yl-card"><div class="yl-empty yl-empty-lg">
	<span class="yl-empty-ic"><?php UI::e_icon( 'clipboard-list', 26 ); ?></span>
	<b><?php esc_html_e( 'Nothing here', 'yalla-exams' ); ?></b>
	<?php esc_html_e( 'Add the Exam request form widget, or the shortcode [yalla_exams_request_form], to a page so signed-in people can propose exams.', 'yalla-exams' ); ?>
</div></div>
<?php else : ?>
<ul class="yxa-list">
	<?php
	foreach ( $yx_q->posts as $yx_p ) :
		$yx_r    = get_post_meta( $yx_p->ID, '_yx_request', true );
		$yx_r    = is_array( $yx_r ) ? $yx_r : array( 'questions' => array() );
		$yx_u    = get_userdata( (int) $yx_p->post_author );
		$yx_exam = (int) get_post_meta( $yx_p->ID, '_yx_exam', true );
		$yx_for  = (int) ( $yx_r['exam'] ?? 0 );
		?>
	<li class="yl-tile yl-card yxa-req">
		<div class="yxa-req-hd">
			<div>
				<b class="yxa-req-t"><?php echo esc_html( $yx_for ? sprintf( /* translators: %s: exam */ __( 'Questions for %s', 'yalla-exams' ), get_the_title( $yx_for ) ) : $yx_p->post_title ); ?></b>
				<span class="yl-mut">
				<?php
				echo esc_html(
					implode(
						' · ',
						array_filter(
							array(
								$yx_u ? $yx_u->display_name : __( 'Deleted user', 'yalla-exams' ),
								/* translators: %s: time */
								sprintf( __( '%s ago', 'yalla-exams' ), human_time_diff( (int) get_post_time( 'U', true, $yx_p ) ) ),
								! empty( $yx_r['category'] ) && isset( $yx_cats[ (int) $yx_r['category'] ] ) ? $yx_cats[ (int) $yx_r['category'] ] : '',
								/* translators: %d: number of questions */
								sprintf( _n( '%d question', '%d questions', count( (array) $yx_r['questions'] ), 'yalla-exams' ), count( (array) $yx_r['questions'] ) ),
							)
						)
					)
				);
				?>
				</span>
			</div>
			<?php if ( $yx_exam && get_post( $yx_exam ) ) : ?>
			<a class="yl-btn" href="<?php echo esc_url( Admin::url( 'exam', array( 'id' => $yx_exam ) ) ); ?>"><?php UI::e_icon( 'pencil', 16 ); ?><?php esc_html_e( 'Open the exam', 'yalla-exams' ); ?></a>
			<?php endif; ?>
		</div>
		<?php if ( ! empty( $yx_r['description'] ) ) : ?>
		<p class="yxa-req-d"><?php echo esc_html( $yx_r['description'] ); ?></p>
		<?php endif; ?>
		<details class="yxa-req-qs">
			<summary><?php esc_html_e( 'Show the questions', 'yalla-exams' ); ?></summary>
			<ol>
				<?php foreach ( (array) $yx_r['questions'] as $yx_qq ) : ?>
				<li>
					<span class="yl-tag"><?php echo esc_html( $yx_types[ $yx_qq['type'] ] ?? $yx_qq['type'] ); ?></span>
					<p><?php echo esc_html( $yx_qq['text'] ); ?></p>
					<?php if ( 'true_false' === $yx_qq['type'] ) : ?>
					<p class="yl-mut"><?php echo 'false' === ( $yx_qq['correct'] ?? 'true' ) ? esc_html__( 'Correct: False', 'yalla-exams' ) : esc_html__( 'Correct: True', 'yalla-exams' ); ?></p>
					<?php elseif ( 'short_text' === $yx_qq['type'] ) : ?>
					<p class="yl-mut"><?php echo esc_html( __( 'Accepted:', 'yalla-exams' ) . ' ' . implode( ', ', (array) ( $yx_qq['accepted'] ?? array() ) ) ); ?></p>
					<?php else : ?>
					<ul class="yxa-ans">
						<?php foreach ( (array) ( $yx_qq['answers'] ?? array() ) as $yx_an ) : ?>
						<li class="<?php echo ! empty( $yx_an['correct'] ) ? 'is-ok' : ''; ?>"><?php UI::e_icon( ! empty( $yx_an['correct'] ) ? 'circle-check' : 'circle', 15 ); ?><span><?php echo esc_html( $yx_an['text'] ); ?></span><?php echo ! empty( $yx_an['correct'] ) ? '<span class="screen-reader-text">' . esc_html__( '(correct)', 'yalla-exams' ) . '</span>' : ''; ?></li>
						<?php endforeach; ?>
					</ul>
					<?php endif; ?>
				</li>
				<?php endforeach; ?>
			</ol>
		</details>
		<?php if ( $yx_write ) : ?>
		<form class="yxa-req-act" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
			<input type="hidden" name="action" value="<?php echo esc_attr( Requests::DECIDE ); ?>">
			<input type="hidden" name="id" value="<?php echo (int) $yx_p->ID; ?>">
			<input type="hidden" name="state" value="<?php echo esc_attr( $yx_state ); ?>">
			<?php wp_nonce_field( Requests::DECIDE . $yx_p->ID, '_yxnonce', true ); ?>
			<?php if ( 'approved' !== $yx_state ) : ?>
				<?php if ( $yx_for ) : ?>
			<button class="yl-btn pri" name="do" value="publish"><?php UI::e_icon( 'check', 16 ); ?><?php esc_html_e( 'Approve and add to the exam', 'yalla-exams' ); ?></button>
				<?php else : ?>
			<button class="yl-btn pri" name="do" value="publish"><?php UI::e_icon( 'check', 16 ); ?><?php esc_html_e( 'Approve and publish', 'yalla-exams' ); ?></button>
			<button class="yl-btn" name="do" value="draft"><?php esc_html_e( 'Approve as a draft', 'yalla-exams' ); ?></button>
				<?php endif; ?>
			<?php endif; ?>
			<?php if ( 'pending' === $yx_state ) : ?>
			<button class="yl-btn ghost" name="do" value="decline"><?php esc_html_e( 'Decline', 'yalla-exams' ); ?></button>
			<?php endif; ?>
			<?php if ( current_user_can( 'delete_post', $yx_p->ID ) ) : ?>
			<button class="yl-btn ghost danger" name="do" value="delete" data-yxa-ask="<?php esc_attr_e( 'Delete this request for good?', 'yalla-exams' ); ?>"><?php UI::e_icon( 'trash-2', 16 ); ?><?php esc_html_e( 'Delete', 'yalla-exams' ); ?></button>
			<?php endif; ?>
		</form>
		<?php endif; ?>
	</li>
	<?php endforeach; ?>
</ul>
	<?php if ( $yx_q->max_num_pages > 1 ) : ?>
<div class="yl-pager">
		<?php if ( $yx_paged > 1 ) : ?>
	<a class="yl-btn" href="
			<?php
			echo esc_url(
				Admin::url(
					Requests::VIEW,
					array(
						'state' => $yx_state,
						'p'     => $yx_paged - 1,
					)
				)
			);
			?>
							"><?php esc_html_e( 'Previous', 'yalla-exams' ); ?></a>
		<?php endif; ?>
	<span class="yl-mut"><?php echo esc_html( sprintf( /* translators: 1: page 2: pages */ __( 'Page %1$d of %2$d', 'yalla-exams' ), $yx_paged, $yx_q->max_num_pages ) ); ?></span>
		<?php if ( $yx_paged < $yx_q->max_num_pages ) : ?>
	<a class="yl-btn" href="
			<?php
			echo esc_url(
				Admin::url(
					Requests::VIEW,
					array(
						'state' => $yx_state,
						'p'     => $yx_paged + 1,
					)
				)
			);
			?>
							"><?php esc_html_e( 'Next', 'yalla-exams' ); ?></a>
		<?php endif; ?>
</div>
	<?php endif; ?>
<?php endif; ?>
