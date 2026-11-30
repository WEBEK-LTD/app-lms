<?php
/**
 * Comments.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

if ( post_password_required() ) {
	return;
}
?>
<section id="comments" class="yl-comments">
	<?php if ( have_comments() ) : ?>
	<h2 class="yl-h3">
		<?php
		$yalla_n = get_comments_number();
		/* translators: %s: comments */
		echo esc_html( sprintf( _n( '%s comment', '%s comments', $yalla_n, 'yalla' ), yalla_theme_num( $yalla_n ) ) );
		?>
	</h2>
	<ol class="yl-comment-list">
		<?php
		wp_list_comments(
			array(
				'style'      => 'ol',
				'short_ping' => true,
				'callback'   => 'yalla_theme_comment',
			)
		);
		?>
	</ol>
		<?php the_comments_navigation(); ?>
	<?php endif; ?>
	<?php
	comment_form(
		array(
			'class_submit'       => 'yl-btn is-cta is-sm',
			'title_reply_before' => '<h2 id="reply-title" class="yl-h4">',
			'title_reply_after'  => '</h2>',
		)
	);
	?>
</section>
