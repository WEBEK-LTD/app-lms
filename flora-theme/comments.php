<?php
/**
 * Comments on journal stories.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

if ( post_password_required() ) {
	return;
}
?>
<section id="comments" class="yf-comments yf-wrap yf-wrap--narrow" aria-labelledby="yf-comments-title">
	<?php if ( have_comments() ) : ?>
		<h2 class="yf-h3" id="yf-comments-title">
			<?php
			$yf_n = (int) get_comments_number();
			/* translators: %s: number of comments. */
			echo esc_html( sprintf( _n( '%s note left by a reader', '%s notes left by readers', $yf_n, 'yalla-flora' ), yf_num( $yf_n ) ) );
			?>
		</h2>
		<ol class="yf-comment-list">
			<?php
			wp_list_comments(
				array(
					'style'       => 'ol',
					'short_ping'  => true,
					'avatar_size' => 44,
					'callback'    => 'yf_layout_comment',
				)
			);
			?>
		</ol>
		<?php
		the_comments_navigation(
			array(
				'prev_text' => __( 'Older notes', 'yalla-flora' ),
				'next_text' => __( 'Newer notes', 'yalla-flora' ),
			)
		);
		?>
	<?php else : ?>
		<h2 class="screen-reader-text" id="yf-comments-title"><?php esc_html_e( 'Comments', 'yalla-flora' ); ?></h2>
	<?php endif; ?>

	<?php if ( ! comments_open() && get_comments_number() ) : ?>
		<p class="yf-notice yf-notice--info"><?php esc_html_e( 'Comments are closed.', 'yalla-flora' ); ?></p>
	<?php endif; ?>

	<?php
	comment_form(
		array(
			'class_container'      => 'yf-comment-form',
			'title_reply'          => __( 'Leave a note', 'yalla-flora' ),
			'title_reply_before'   => '<h2 id="reply-title" class="yf-h3">',
			'title_reply_after'    => '</h2>',
			'class_submit'         => 'yf-btn yf-btn--primary',
			'label_submit'         => __( 'Post the note', 'yalla-flora' ),
			'comment_notes_before' => '<p class="yf-hint">' . esc_html__( 'Your email address stays private.', 'yalla-flora' ) . '</p>',
			'comment_field'        => '<p class="yf-field comment-form-comment"><label class="yf-label" for="comment">' . esc_html__( 'Your note', 'yalla-flora' ) . '</label><textarea class="yf-textarea" id="comment" name="comment" rows="6" maxlength="65525" required></textarea></p>',
		)
	);
	?>
</section>
