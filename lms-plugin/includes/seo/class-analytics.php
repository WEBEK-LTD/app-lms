<?php
/**
 * Yalla SEO analytics tags: Google Analytics 4, Google Tag Manager, Yandex
 * Metrica and Microsoft Clarity. Each ID is checked against its service's
 * format before anything is printed. Administrators are left out by default
 * so the numbers stay true.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Seo;

defined( 'ABSPATH' ) || exit;

final class Analytics {

	public function register() {
		add_action( 'wp_head', array( $this, 'head' ), 1 );
		add_action( 'wp_body_open', array( $this, 'body' ), 1 );
	}

	/** @return array<string, string> ID formats. */
	public static function patterns() {
		return array(
			'ga4'            => '/^G-[A-Z0-9]{4,15}$/',
			'gtm'            => '/^GTM-[A-Z0-9]{4,12}$/',
			'yandex_metrica' => '/^[0-9]{4,12}$/',
			'clarity'        => '/^[a-z0-9]{6,20}$/i',
		);
	}

	/**
	 * A clean ID, or '' when it does not match the service's format.
	 *
	 * @param string $key   Setting.
	 * @param string $value Value.
	 * @return string
	 */
	public static function id( $key, $value ) {
		$p     = self::patterns();
		$value = trim( (string) $value );
		if ( 'ga4' === $key || 'gtm' === $key ) {
			$value = strtoupper( $value );
		}
		return isset( $p[ $key ] ) && preg_match( $p[ $key ], $value ) ? $value : '';
	}

	/** Whether tags print on this request. */
	public static function on() {
		if ( is_admin() || is_preview() || is_customize_preview() || wp_doing_ajax() || is_feed() ) {
			return false;
		}
		if ( Seo::opt( 'analytics_skip_admin' ) && is_user_logged_in() && ( current_user_can( 'manage_options' ) || current_user_can( 'edit_others_posts' ) ) ) {
			return false;
		}
		/**
		 * Whether analytics tags print on this page.
		 *
		 * @param bool $on On.
		 */
		return (bool) apply_filters( 'yalla_lms_seo_analytics_on', true );
	}

	public function head() {
		if ( ! self::on() ) {
			return;
		}
		$gtm     = self::id( 'gtm', (string) Seo::opt( 'gtm' ) );
		$ga4     = self::id( 'ga4', (string) Seo::opt( 'ga4' ) );
		$yandex  = self::id( 'yandex_metrica', (string) Seo::opt( 'yandex_metrica' ) );
		$clarity = self::id( 'clarity', (string) Seo::opt( 'clarity' ) );
		if ( ! $gtm && ! $ga4 && ! $yandex && ! $clarity ) {
			return;
		}
		echo "\n<!-- Yalla SEO analytics -->\n";
		if ( $gtm ) {
			echo "<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer'," . wp_json_encode( $gtm ) . ");</script>\n";
		}
		if ( $ga4 ) {
			echo '<script async src="' . esc_url( 'https://www.googletagmanager.com/gtag/js?id=' . $ga4 ) . '"></script>' . "\n"; // phpcs:ignore WordPress.WP.EnqueuedResources.NonEnqueuedScript -- Google's tag must load in <head> as Google gives it.
			echo '<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("js",new Date());gtag("config",' . wp_json_encode( $ga4 ) . ');</script>' . "\n";
		}
		if ( $yandex ) {
			echo '<script>(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();for(var j=0;j<document.scripts.length;j++){if(document.scripts[j].src===r){return;}}k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,"script","https://mc.yandex.ru/metrika/tag.js","ym");ym(' . (int) $yandex . ',"init",{clickmap:true,trackLinks:true,accurateTrackBounce:true});</script>' . "\n";
			echo '<noscript><div><img src="' . esc_url( 'https://mc.yandex.ru/watch/' . $yandex ) . '" style="position:absolute;left:-9999px" alt=""></div></noscript>' . "\n";
		}
		if ( $clarity ) {
			echo '<script>(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script",' . wp_json_encode( $clarity ) . ');</script>' . "\n";
		}
		echo "<!-- / Yalla SEO analytics -->\n";
	}

	/** Google Tag Manager's <noscript> part, right after <body>. */
	public function body() {
		if ( ! self::on() ) {
			return;
		}
		$gtm = self::id( 'gtm', (string) Seo::opt( 'gtm' ) );
		if ( $gtm ) {
			echo '<noscript><iframe src="' . esc_url( 'https://www.googletagmanager.com/ns.html?id=' . $gtm ) . '" height="0" width="0" style="display:none;visibility:hidden" title="Google Tag Manager"></iframe></noscript>' . "\n";
		}
	}
}
