<?php
/**
 * Herbier section: the latest journal entries, as a numbered register.
 *
 * @package YallaFlora
 *
 * @var array $args s, ctx.
 */

defined( 'ABSPATH' ) || exit;

$s     = $args['s'];
$posts = get_posts(
	array(
		'post_type'      => 'post',
		'posts_per_page' => max( 1, min( 12, (int) ( $s['limit'] ?? 3 ) ) ),
		'post_status'    => 'publish',
	)
);
if ( ! $posts ) {
	return;
}
$more = (int) get_option( 'page_for_posts' ) ? get_permalink( (int) get_option( 'page_for_posts' ) ) : '';
?>
<div class="hb-wrap">
	<?php echo yf_hb_sec_head( $s, array( 'extra' => $more ? '<a class="hb-link hb-sec-head__more" href="' . esc_url( $more ) . '">' . esc_html__( 'The whole journal', 'yalla-flora' ) . ' <span aria-hidden="true">' . yf_hb_arrow() . '</span></a>' : '' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	<ol class="hb-register">
		<?php foreach ( $posts as $k => $p ) : ?>
			<li><?php yf_hb_part( 'content/entry', array( 'post' => $p, 'n' => $k + 1 ) ); ?></li>
		<?php endforeach; ?>
	</ol>
</div>
