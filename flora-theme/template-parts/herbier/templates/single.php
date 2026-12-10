<?php
/**
 * Herbier: a journal entry (and any other single post type).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

yf_hb_get_header();

while ( have_posts() ) :
	the_post();
	$hb_id   = get_the_ID();
	$hb_cat  = get_the_category();
	$hb_mins = max( 1, (int) round( str_word_count( wp_strip_all_tags( (string) get_the_content() ) ) / 220 ) );
	$hb_meta = '<dl class="hb-meta">'
		. '<div><dt>' . esc_html__( 'Filed', 'yalla-flora' ) . '</dt><dd class="hb-mono"><time datetime="' . esc_attr( get_the_date( 'c' ) ) . '">' . esc_html( get_the_date() ) . '</time></dd></div>'
		. ( $hb_cat ? '<div><dt>' . esc_html__( 'Section', 'yalla-flora' ) . '</dt><dd><a href="' . esc_url( get_category_link( $hb_cat[0] ) ) . '">' . esc_html( $hb_cat[0]->name ) . '</a></dd></div>' : '' )
		/* translators: %d: minutes */
		. '<div><dt>' . esc_html__( 'Reading', 'yalla-flora' ) . '</dt><dd class="hb-mono">' . esc_html( sprintf( _n( '%d min', '%d min', $hb_mins, 'yalla-flora' ), $hb_mins ) ) . '</dd></div>'
		. '</dl>';
	$hb_body = apply_filters( 'the_content', get_the_content() ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- core hook.
	$hb_toc  = yf_hb_toc( $hb_body );
	?>
	<article <?php post_class( 'hb-article' ); ?>>
		<?php
		yf_hb_title_band(
			array(
				'eyebrow' => __( 'Journal', 'yalla-flora' ),
				'title'   => yf_hb_title( get_the_title() ),
				'lead'    => has_excerpt() ? wp_strip_all_tags( get_the_excerpt() ) : '',
				'meta'    => $hb_meta,
				'image'   => (int) get_post_thumbnail_id(),
			)
		);
		?>
		<div class="hb-wrap hb-article__in<?php echo count( $hb_toc['toc'] ) > 2 ? ' has-toc' : ''; ?>">
			<?php if ( count( $hb_toc['toc'] ) > 2 ) : ?>
				<aside class="hb-article__side"><?php yf_hb_part( 'content/toc', array( 'toc' => $hb_toc['toc'] ) ); ?></aside>
			<?php endif; ?>
			<div class="hb-prose hb-prose--article"><?php echo $hb_toc['html']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- the_content output. ?></div>
		</div>
		<?php
		$hb_secs = yf_hb_post_sections( $hb_id );
		if ( $hb_secs ) {
			yf_hb_render_sections( $hb_secs, array( 'page' => $hb_id, 'index' => 1 ) );
		}
		$hb_more = get_posts(
			array(
				'post_type'      => 'post',
				'posts_per_page' => 3,
				'post__not_in'   => array( $hb_id ),
			)
		);
		if ( $hb_more ) :
			?>
			<section class="hb-section hb-related">
				<div class="hb-wrap">
					<header class="hb-sec-head"><p class="hb-label"><span class="hb-mono">§</span> <?php esc_html_e( 'Further reading', 'yalla-flora' ); ?></p></header>
					<ol class="hb-register">
						<?php foreach ( $hb_more as $hb_k => $hb_p ) : ?>
							<li><?php yf_hb_part( 'content/entry', array( 'post' => $hb_p, 'n' => $hb_k + 1 ) ); ?></li>
						<?php endforeach; ?>
					</ol>
				</div>
			</section>
		<?php endif; ?>
		<?php
		if ( comments_open() || get_comments_number() ) {
			echo '<div class="hb-wrap hb-comments">';
			comments_template();
			echo '</div>';
		}
		?>
	</article>
	<?php
endwhile;

yf_hb_get_footer();
