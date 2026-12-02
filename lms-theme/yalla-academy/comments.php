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
<section id="comments" class="yac-comments">
	<?php if ( have_comments() ) : ?>
		<h2 class="yac-h3">
			<?php
			/* translators: %s: number of comments */
			echo esc_html( sprintf( _n( '%s comment', '%s comments', get_comments_number(), 'yalla' ), number_format_i18n( get_comments_number() ) ) );
			?>
		</h2>
		<ol class="yac-comments__list">
			<?php
			wp_list_comments(
				array(
					'style'       => 'ol',
					'short_ping'  => true,
					'avatar_size' => 44,
				)
			);
			?>
		</ol>
		<?php the_comments_navigation(); ?>
	<?php endif; ?>
	<?php
	comment_form(
		array(
			'class_submit' => 'yac-btn yac-btn--navy',
			'title_reply'  => __( 'Leave a comment', 'yalla' ),
		)
	);
	?>
</section>
