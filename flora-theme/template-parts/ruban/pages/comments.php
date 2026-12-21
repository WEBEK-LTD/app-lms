<?php
/**
 * Ruban: the notes readers left under a story, and the form. No avatars
 * (they would load from another site): a lettered seal instead.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

if ( post_password_required() ) {
	return;
}
$rb_n = (int) get_comments_number();
?>
<section class="rb-cnotes" id="comments" aria-labelledby="rb-notes-t">
	<?php if ( have_comments() ) : ?>
		<h2 class="rb-cnotes__t" id="rb-notes-t"><?php echo yf_rb_two_tone( sprintf( /* translators: %s: number of notes */ _n( '%s note from a {reader}', '%s notes from {readers}', $rb_n, 'yalla-flora' ), yf_num( $rb_n ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h2>
		<ol class="rb-cnotes__list">
			<?php
			wp_list_comments(
				array(
					'style'       => 'ol',
					'avatar_size' => 0,
					'short_ping'  => true,
					'callback'    => static function ( $c, $a, $depth ) {
						$name = get_comment_author( $c );
						?>
						<li id="comment-<?php comment_ID(); ?>" <?php comment_class( 'rb-cnote rb-paper', $c ); ?>>
							<span class="rb-cnote__seal" aria-hidden="true"><?php echo esc_html( mb_strtoupper( mb_substr( $name, 0, 1 ) ) ); ?></span>
							<p class="rb-cnote__who"><b><?php echo esc_html( $name ); ?></b> · <time datetime="<?php echo esc_attr( get_comment_date( 'c', $c ) ); ?>"><?php echo esc_html( get_comment_date( '', $c ) ); ?></time></p>
							<?php if ( '0' === (string) $c->comment_approved ) : ?>
								<p class="rb-cnote__wait"><?php esc_html_e( 'Your note is waiting to be approved.', 'yalla-flora' ); ?></p>
							<?php endif; ?>
							<div class="rb-cnote__x"><?php comment_text( $c ); ?></div>
							<?php
							comment_reply_link(
								array_merge(
									$a,
									array(
										'depth'     => $depth,
										'max_depth' => (int) $a['max_depth'],
									)
								),
								$c
							);
							?>
						<?php
					},
				)
			);
			?>
		</ol>
		<?php the_comments_navigation(); ?>
	<?php endif; ?>
	<?php
	$rb_req = get_option( 'require_name_email' ) ? ' <span class="required" aria-hidden="true">*</span>' : '';
	$rb_att = get_option( 'require_name_email' ) ? ' required' : '';
	$rb_cmt = wp_get_current_commenter();
	comment_form(
		array(
			'comment_field'        => '<p class="comment-form-comment"><label for="comment">' . esc_html__( 'Your note', 'yalla-flora' ) . ' <span class="required" aria-hidden="true">*</span></label><textarea id="comment" name="comment" rows="6" maxlength="65525" required></textarea></p>',
			'fields'               => array(
				'author'  => '<p class="comment-form-author"><label for="author">' . esc_html__( 'Name', 'yalla-flora' ) . $rb_req . '</label><input id="author" name="author" type="text" value="' . esc_attr( $rb_cmt['comment_author'] ) . '" maxlength="245" autocomplete="name"' . $rb_att . '></p>',
				'email'   => '<p class="comment-form-email"><label for="email">' . esc_html__( 'Email', 'yalla-flora' ) . $rb_req . '</label><input id="email" name="email" type="email" value="' . esc_attr( $rb_cmt['comment_author_email'] ) . '" maxlength="100" autocomplete="email"' . $rb_att . '></p>',
				'cookies' => '<p class="comment-form-cookies-consent"><input id="wp-comment-cookies-consent" name="wp-comment-cookies-consent" type="checkbox" value="yes"> <label for="wp-comment-cookies-consent">' . esc_html__( 'Remember my name and email on this browser.', 'yalla-flora' ) . '</label></p>',
			),
			'comment_notes_before' => '<p class="comment-notes">' . esc_html__( 'Your email address stays private.', 'yalla-flora' ) . '</p>',
			'title_reply'          => __( 'Leave a note', 'yalla-flora' ),
			'title_reply_before'   => '<h2 id="reply-title" class="comment-reply-title rb-cnotes__t">',
			'title_reply_after'    => '</h2>',
			'class_submit'         => 'submit rb-btn rb-btn--ink',
			'label_submit'         => __( 'Post the note', 'yalla-flora' ),
		)
	);
	?>
</section>
