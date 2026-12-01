<?php
/**
 * The full list of a person's notifications, with mark read and mark all read.
 * Used by the student dashboard and Yalla Admin.
 *
 * @var string $page_url Address of this list (for paging).
 * @var string $btn      Button class of the surface.
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Notifications\Store;

defined( 'ABSPATH' ) || exit;

$yl_page = isset( $_GET['np'] ) ? max( 1, absint( $_GET['np'] ) ) : 1; // phpcs:ignore WordPress.Security.NonceVerification -- paging.
$yl_per  = 20;
$yl_data = Store::page( get_current_user_id(), $yl_page, $yl_per );
$yl_last = max( 1, (int) ceil( $yl_data['total'] / $yl_per ) );
\YallaLMS\Notifications\Bell::enqueue();
?>
<div data-yl-ntfs>
<div class="yl-ntfs-hd">
	<span class="yl-ntf-body"><?php /* translators: %s: number of unread notifications */ printf( esc_html__( 'Unread: %s', 'yalla-lms' ), '<b data-yl-bell-total>' . (int) $yl_data['unread'] . '</b>' ); ?></span>
	<?php if ( $yl_data['unread'] ) : ?>
	<button class="<?php echo esc_attr( $btn ); ?>" type="button" data-yl-ntfs-all><?php UI::e_icon( 'check', 16 ); ?><span><?php esc_html_e( 'Mark all as read', 'yalla-lms' ); ?></span></button>
	<?php endif; ?>
</div>
<?php if ( ! $yl_data['items'] ) : ?>
<p class="yl-ntf-empty"><?php echo is_admin() ? esc_html__( 'No notifications yet. New course orders, withdrawal requests, instructor applications and your students’ activity show up here.', 'yalla-lms' ) : esc_html__( 'No notifications yet. Enrolments, results, grades, answers, announcements and certificates show up here.', 'yalla-lms' ); ?></p>
<?php else : ?>
<ul class="yl-ntfs">
	<?php foreach ( $yl_data['items'] as $it ) : ?>
	<li class="yl-ntf<?php echo $it['read'] ? '' : ' unread'; ?>" data-yl-ntf="<?php echo (int) $it['id']; ?>">
		<?php $yl_tag = '' !== $it['url'] ? 'a' : 'div'; ?>
		<<?php echo esc_attr( $yl_tag ); ?> class="yl-ntf-a<?php echo 'a' === $yl_tag ? '' : ' nolink'; ?>"<?php echo 'a' === $yl_tag ? ' href="' . esc_url( $it['url'] ) . '"' : ''; ?>>
			<span class="yl-ntf-ic"><?php UI::e_icon( in_array( $it['icon'], \YallaLMS\Notifications\Bell::ICONS, true ) ? $it['icon'] : 'bell', 18 ); ?></span>
			<span class="yl-ntf-tx"><b dir="auto"><?php echo esc_html( $it['title'] ); ?></b>
			<?php if ( '' !== $it['body'] ) : ?>
			<span class="yl-ntf-body" dir="auto"><?php echo esc_html( $it['body'] ); ?></span>
			<?php endif; ?>
			<time class="yl-ntf-at" datetime="<?php echo esc_attr( $it['at'] ); ?>"><?php echo esc_html( $it['ago'] ); ?></time></span>
			<?php if ( ! $it['read'] ) : ?>
			<i class="yl-ntf-dot"></i>
			<?php endif; ?>
		</<?php echo esc_attr( $yl_tag ); ?>>
		<?php if ( ! $it['read'] ) : ?>
		<button class="yl-bell-link" type="button" data-yl-ntf-read><?php esc_html_e( 'Mark as read', 'yalla-lms' ); ?></button>
		<?php endif; ?>
	</li>
	<?php endforeach; ?>
</ul>
	<?php if ( $yl_last > 1 ) : ?>
<nav class="yl-ntfs-pager" aria-label="<?php esc_attr_e( 'Pages', 'yalla-lms' ); ?>">
		<?php if ( $yl_page > 1 ) : ?>
	<a class="<?php echo esc_attr( $btn ); ?>" href="<?php echo esc_url( add_query_arg( 'np', $yl_page - 1, $page_url ) ); ?>"><?php esc_html_e( 'Newer', 'yalla-lms' ); ?></a>
		<?php endif; ?>
		<?php if ( $yl_page < $yl_last ) : ?>
	<a class="<?php echo esc_attr( $btn ); ?>" href="<?php echo esc_url( add_query_arg( 'np', $yl_page + 1, $page_url ) ); ?>"><?php esc_html_e( 'Older', 'yalla-lms' ); ?></a>
		<?php endif; ?>
</nav>
	<?php endif; ?>
<?php endif; ?>
</div>
