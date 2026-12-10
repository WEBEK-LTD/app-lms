<?php
/**
 * Section "journal": the latest posts — the newest large, the others in a
 * column beside it.
 *
 * @package YallaFlora
 * @var array $args s, uid.
 */

defined( 'ABSPATH' ) || exit;

$s     = $args['s'];
$uid   = $args['uid'];
$posts = get_posts(
	array(
		'numberposts'      => max( 1, min( 12, (int) ( $s['limit'] ?? 3 ) ) ),
		'post_status'      => 'publish',
		'suppress_filters' => false,
	)
);
if ( ! $posts ) {
	return;
}
$all = (int) get_option( 'page_for_posts' ) ? get_permalink( (int) get_option( 'page_for_posts' ) ) : '';
$all = '' !== (string) $all ? '<a class="mj-link" href="' . esc_url( $all ) . '">' . esc_html__( 'The whole journal', 'yalla-flora' ) . yf_mj_arrow() . '</a>' : '';
?>
<div class="mj-wrap mj-journal-s">
	<?php echo yf_mj_head( $s, $uid, array( 'aside' => $all ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	<div class="mj-journal-s__grid">
		<?php foreach ( $posts as $i => $p ) : ?>
			<?php yf_part( 'majorelle/content/post-card', array( 'post' => $p, 'big' => 0 === $i ) ); ?>
		<?php endforeach; ?>
	</div>
</div>
