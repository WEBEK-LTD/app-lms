<?php
/**
 * The addresses a campaign email links to on this site:
 *
 *   ?yl_mail=open   a 1×1 image that marks the email as opened;
 *   ?yl_mail=click  marks a click and sends the person on, only to an
 *                   address that is in that campaign's email;
 *   ?yl_mail=unsub  a page that unsubscribes the person (also the one-click
 *                   POST that email apps make from the List-Unsubscribe
 *                   header, RFC 8058).
 *
 * Each address carries the campaign, the person and a signature over them
 * (Signer). A changed address fails the check and does nothing.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Marketing;

defined( 'ABSPATH' ) || exit;

final class Tracking {

	public function register() {
		add_action( 'init', array( $this, 'route' ), 1 );
	}

	/**
	 * A signed address.
	 *
	 * @param string $kind        open | click | unsub.
	 * @param int    $campaign_id Campaign.
	 * @param int    $user_id     Person.
	 * @param string $link        Where a click goes.
	 * @return string
	 */
	public static function url( $kind, $campaign_id, $user_id, $link = '' ) {
		$args = array(
			'yl_mail' => $kind,
			'c'       => (int) $campaign_id,
			'u'       => (int) $user_id,
		);
		if ( 'click' === $kind ) {
			$args['l'] = Signer::b64( $link );
		}
		$args['s'] = Signer::sign( self::payload( $kind, $campaign_id, $user_id, $link ) );
		return add_query_arg( $args, home_url( '/' ) );
	}

	/**
	 * What the signature covers.
	 *
	 * @param string $kind        Kind.
	 * @param int    $campaign_id Campaign.
	 * @param int    $user_id     Person.
	 * @param string $link        Link.
	 * @return string
	 */
	public static function payload( $kind, $campaign_id, $user_id, $link = '' ) {
		return $kind . '|' . (int) $campaign_id . '|' . (int) $user_id . '|' . $link;
	}

	/**
	 * Whether a click may go to an address: it must be one of the web links
	 * in the campaign's email.
	 *
	 * @param string   $link    Address.
	 * @param string[] $allowed The email's links.
	 * @return bool
	 */
	public static function link_allowed( $link, array $allowed ) {
		return '' !== $link && preg_match( '#^https?://#i', $link ) && in_array( $link, $allowed, true );
	}

	/** Answers ?yl_mail=… */
	public function route() {
		// phpcs:disable WordPress.Security.NonceVerification -- signed links from emails; the signature is the check.
		if ( empty( $_GET['yl_mail'] ) || ! is_string( $_GET['yl_mail'] ) ) {
			return;
		}
		$kind = sanitize_key( wp_unslash( $_GET['yl_mail'] ) );
		$cid  = isset( $_GET['c'] ) ? absint( $_GET['c'] ) : 0;
		$uid  = isset( $_GET['u'] ) ? absint( $_GET['u'] ) : 0;
		$sig  = isset( $_GET['s'] ) && is_string( $_GET['s'] ) ? sanitize_key( wp_unslash( $_GET['s'] ) ) : '';
		$link = 'click' === $kind && isset( $_GET['l'] ) && is_string( $_GET['l'] ) ? Signer::unb64( sanitize_text_field( wp_unslash( $_GET['l'] ) ) ) : '';
		// phpcs:enable
		if ( ! in_array( $kind, array( 'open', 'click', 'unsub' ), true ) ) {
			return;
		}
		$ok = $cid && $uid && Signer::verify( self::payload( $kind, $cid, $uid, $link ), $sig ) && Campaigns::TYPE === get_post_type( $cid );
		nocache_headers();
		header( 'X-Robots-Tag: noindex, nofollow' );
		header( 'Referrer-Policy: no-referrer' );
		if ( 'open' === $kind ) {
			if ( $ok ) {
				Queue::stamp( $cid, $uid, 'opened' );
			}
			header( 'Content-Type: image/gif' );
			echo base64_decode( 'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7' ); // phpcs:ignore WordPress.Security.EscapeOutput, WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_decode -- a fixed transparent 1x1 GIF.
			exit;
		}
		if ( 'click' === $kind ) {
			if ( $ok && self::link_allowed( $link, Campaigns::links_for( $cid, $uid ) ) ) {
				Queue::stamp( $cid, $uid, 'clicked' );
				Campaigns::count_click( $cid, $link );
				wp_redirect( $link, 302, 'Yalla LMS' ); // phpcs:ignore WordPress.Security.SafeRedirect.wp_redirect_wp_redirect -- checked above: a signed link that is in this campaign's email.
				exit;
			}
			wp_safe_redirect( home_url( '/' ) );
			exit;
		}
		$this->unsubscribe_page( $ok, $cid, $uid );
	}

	/**
	 * The unsubscribe page and its one-click POST.
	 *
	 * @param bool $ok  Signature valid.
	 * @param int  $cid Campaign.
	 * @param int  $uid Person.
	 */
	private function unsubscribe_page( $ok, $cid, $uid ) {
		$method = isset( $_SERVER['REQUEST_METHOD'] ) ? strtoupper( sanitize_key( wp_unslash( $_SERVER['REQUEST_METHOD'] ) ) ) : 'GET';
		$state  = 'ask';
		if ( ! $ok ) {
			$state = 'bad';
		} elseif ( 'POST' === $method ) {
			// phpcs:ignore WordPress.Security.NonceVerification.Missing -- signed link; a resubscribe also needs the person's own nonce.
			$again = isset( $_POST['again'] ) && get_current_user_id() === $uid && isset( $_POST['_wpnonce'] ) && wp_verify_nonce( sanitize_key( wp_unslash( $_POST['_wpnonce'] ) ), 'yalla_lms_resubscribe' );
			if ( $again ) {
				delete_user_meta( $uid, Audience::UNSUB );
				\YallaLMS\Auth\Account::set_marketing( $uid, true );
				$state = 'again';
			} else {
				update_user_meta( $uid, Audience::UNSUB, time() );
				\YallaLMS\Auth\Account::set_marketing( $uid, false );
				Queue::stamp( $cid, $uid, 'unsub' );
				$state = 'done';
				// A one-click POST from an email app needs no page.
				if ( empty( $_POST['yl_confirm'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Missing
					status_header( 200 );
					header( 'Content-Type: text/plain; charset=UTF-8' );
					echo 'OK';
					exit;
				}
			}
		} elseif ( get_user_meta( $uid, Audience::UNSUB, true ) ) {
			$state = 'done';
		}
		status_header( 'bad' === $state ? 400 : 200 );
		header( 'Content-Type: text/html; charset=UTF-8' );
		$site  = wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES );
		$brand = Email_Builder::default_brand();
		$texts = array(
			'ask'   => array( __( 'Unsubscribe from our emails?', 'yalla-lms' ), __( 'You will stop getting news and offers by email. Emails about your account and your courses still arrive.', 'yalla-lms' ) ),
			'done'  => array( __( 'You are unsubscribed', 'yalla-lms' ), __( 'You won’t get these emails any more.', 'yalla-lms' ) ),
			'again' => array( __( 'You are subscribed again', 'yalla-lms' ), __( 'You will get our news and offers by email again.', 'yalla-lms' ) ),
			'bad'   => array( __( 'This link does not work', 'yalla-lms' ), __( 'It may be incomplete. Open it again from the email, or change your email choices in your account.', 'yalla-lms' ) ),
		);
		$here  = self::url( 'unsub', $cid, $uid );
		?>
<!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title><?php echo esc_html( $texts[ $state ][0] . ' · ' . $site ); ?></title>
<style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f4f4f5;color:#1f2328;font:16px/1.6 system-ui,-apple-system,'Segoe UI',Tahoma,sans-serif;padding:24px;box-sizing:border-box}
main{max-width:440px;width:100%;background:#fff;border:1px solid #e4e4e7;border-radius:14px;padding:28px}
h1{font-size:21px;margin:0 0 8px}p{margin:0 0 18px;color:#52525b}
.s{font-size:13px;color:#71717a;margin:18px 0 0}.s a{color:#52525b}
button,.b{display:inline-block;border:0;border-radius:10px;padding:11px 20px;font:600 15px system-ui,sans-serif;cursor:pointer;text-decoration:none;background:<?php echo esc_attr( $brand ); ?>;color:<?php echo esc_attr( Email_Builder::ink( $brand ) ); ?>}
.g{background:#f4f4f5;color:#1f2328}
</style>
</head>
<body>
<main>
<h1><?php echo esc_html( $texts[ $state ][0] ); ?></h1>
<p><?php echo esc_html( $texts[ $state ][1] ); ?></p>
		<?php if ( 'ask' === $state ) : ?>
<form method="post" action="<?php echo esc_url( $here ); ?>"><input type="hidden" name="yl_confirm" value="1"><button type="submit"><?php esc_html_e( 'Unsubscribe', 'yalla-lms' ); ?></button></form>
		<?php elseif ( 'done' === $state && get_current_user_id() === $uid ) : ?>
<form method="post" action="<?php echo esc_url( $here ); ?>"><input type="hidden" name="again" value="1"><input type="hidden" name="yl_confirm" value="1"><?php wp_nonce_field( 'yalla_lms_resubscribe' ); ?><button class="g" type="submit"><?php esc_html_e( 'Subscribe again', 'yalla-lms' ); ?></button></form>
		<?php endif; ?>
<p class="s"><a href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php echo esc_html( $site ); ?></a></p>
</main>
</body>
</html>
		<?php
		exit;
	}
}
