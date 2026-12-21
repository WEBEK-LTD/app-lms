<?php
/**
 * Ruban: a page or a policy (see templates/page.php).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$rb_body = apply_filters( 'the_content', get_the_content() ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- core hook.
$rb_t    = yf_rb_pg_toc( $rb_body );
$rb_toc  = count( $rb_t['toc'] ) >= 3 ? $rb_t['toc'] : array();
$rb_mod  = get_the_modified_date();
$rb_lead = has_excerpt() ? wp_strip_all_tags( get_the_excerpt() ) : '';
$rb_par  = wp_get_post_parent_id( get_the_ID() );
?>
<article id="post-<?php the_ID(); ?>" <?php post_class( 'rb-pg rb-page' . ( $rb_toc ? ' has-toc' : '' ) ); ?>>
	<header class="rb-pg__head rb-page__head">
		<?php echo yf_rb_pg_crumbs(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- the SEO module's markup. ?>
		<?php echo yf_rb_pg_kick( $rb_par ? get_the_title( $rb_par ) : (string) yf_opt_t( 'store.name', get_bloginfo( 'name' ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<h1 class="rb-h1 rb-pg__t"><?php echo yf_rb_pg_title( get_the_title() ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h1>
		<?php if ( '' !== $rb_lead ) : ?>
			<p class="rb-pg__lead"><?php echo esc_html( $rb_lead ); ?></p>
		<?php endif; ?>
		<?php if ( $rb_toc ) : ?>
			<p class="rb-page__mod"><?php echo esc_html( sprintf( /* translators: %s: date */ __( 'Last updated %s', 'yalla-flora' ), $rb_mod ) ); ?></p>
		<?php endif; ?>
	</header>
	<div class="rb-page__grid">
		<?php if ( $rb_toc ) : ?>
			<nav class="rb-toc" aria-label="<?php esc_attr_e( 'Contents', 'yalla-flora' ); ?>" data-rb-toc>
				<div class="rb-toc__in" data-rb-ribbon-root data-rb-runs="<?php echo esc_attr( (string) wp_json_encode( array( 'toc' => array( 'layer' => 'back', 'media' => '(min-width: 1024px)', 'notch' => 'both', 'width' => 18, 'unspool' => 'reveal', 'rate' => M_PI / 500 ) ) ) ); ?>">
					<p class="rb-toc__k"><?php esc_html_e( 'Contents', 'yalla-flora' ); ?></p>
					<span class="rb-anchor rb-toc__a1" data-rb-anchor="toc:1" aria-hidden="true"></span>
					<ol>
						<?php
						$rb_top = min( array_map( static function ( $x ) { return (int) $x[2]; }, $rb_toc ) );
						foreach ( $rb_toc as $rb_x ) :
							?>
							<li class="rb-toc__l<?php echo (int) $rb_x[2] === $rb_top ? '1' : '2'; ?>"><a href="#<?php echo esc_attr( $rb_x[0] ); ?>"><span><?php echo esc_html( $rb_x[1] ); ?></span></a></li>
						<?php endforeach; ?>
					</ol>
					<span class="rb-anchor rb-toc__a2" data-rb-anchor="toc:2" aria-hidden="true"></span>
				</div>
			</nav>
		<?php endif; ?>
		<div class="rb-prose">
			<?php
			echo $rb_t['html']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- the_content output, ids added and escaped.
			wp_link_pages(
				array(
					'before' => '<nav class="rb-pager"><span>' . esc_html__( 'Pages:', 'yalla-flora' ) . '</span>',
					'after'  => '</nav>',
				)
			);
			?>
		</div>
	</div>
</article>
<?php
if ( comments_open() || get_comments_number() ) {
	echo '<div class="rb-pg rb-pg--narrow rb-comments">';
	comments_template();
	echo '</div>';
}
