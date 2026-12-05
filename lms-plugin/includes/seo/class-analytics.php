<?php
/**
 * Yalla SEO analytics tags: Google Analytics 4, Google Tag Manager, Yandex
 * Metrica and Microsoft Clarity. Each ID is checked against its service's
 * format before anything is printed. Administrators are left out by default
 * so the numbers stay true. With Site Kit by Google on the site, a Google tag
 * Site Kit already adds is not added again (see Site_Kit and source()).
 *
 * @package YallaLMS
 */

namespace YallaLMS\Seo;

defined( 'ABSPATH' ) || exit;

final class Analytics {

	public function register() {
		// Priority 2: after consent defaults printed at 1 (Site Kit's Consent Mode, consent tools), so they apply to these tags.
		add_action( 'wp_head', array( $this, 'head' ), 2 );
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

	/**
	 * Where the Google Analytics ('ga4') or Tag Manager ('gtm') tag on the pages comes from.
	 *
	 * 'site_kit'    Site Kit by Google adds it (Yalla SEO's field is empty or holds the same ID);
	 * 'site_kit_id' Site Kit is set up with an ID it doesn't add itself, so Yalla SEO adds that ID;
	 * 'own'         Yalla SEO adds the ID from its own field;
	 * ''            no tag.
	 *
	 * @param string $key 'ga4' or 'gtm'.
	 * @return array{0:string,1:string} Source and ID.
	 */
	public static function source( $key ) {
		$mine = self::id( $key, (string) Seo::opt( $key ) );
		$sk   = Site_Kit::tag( $key );
		if ( $sk['prints'] && ( '' === $mine || in_array( $mine, $sk['ids'], true ) ) ) {
			/**
			 * Whether Yalla SEO leaves out a Google tag that Site Kit by Google already adds.
			 * Return false to add Yalla SEO's own ID anyway (the tag then loads twice).
			 *
			 * @param bool   $defer True.
			 * @param string $key   'ga4' or 'gtm'.
			 * @param array  $tag   What Site Kit has: id, ids, live, prints.
			 */
			if ( apply_filters( 'yalla_lms_seo_defer_to_site_kit', true, $key, $sk ) ) {
				return array( 'site_kit', $sk['id'] );
			}
			return '' !== $mine ? array( 'own', $mine ) : array( '', '' );
		}
		if ( '' !== $mine ) {
			return array( 'own', $mine );
		}
		if ( '' === $sk['id'] || ! $sk['live'] ) {
			return array( '', '' );
		}
		if ( 'ga4' === $key ) {
			// With Tag Manager on the site, Analytics most likely loads through it: adding it again would count visits twice.
			$gtm = self::source( 'gtm' );
			if ( '' !== $gtm[0] ) {
				return array( '', '' );
			}
		}
		foreach ( $sk['ids'] as $id ) {
			if ( '' !== self::id( $key, $id ) ) {
				return array( 'site_kit_id', self::id( $key, $id ) );
			}
		}
		return array( '', '' );
	}

	/** The GA4 or Tag Manager ID Yalla SEO adds to the pages ('' when none, or when Site Kit adds it). */
	public static function printed( $key ) {
		$s = self::source( $key );
		return 'own' === $s[0] || 'site_kit_id' === $s[0] ? $s[1] : '';
	}

	/** Whether visits are measured (by Yalla SEO or by Site Kit). */
	public static function measured() {
		return '' !== self::source( 'ga4' )[0] || '' !== self::source( 'gtm' )[0]
			|| '' !== self::id( 'yandex_metrica', (string) Seo::opt( 'yandex_metrica' ) )
			|| '' !== self::id( 'clarity', (string) Seo::opt( 'clarity' ) );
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
		$gtm     = self::printed( 'gtm' );
		$ga4     = self::printed( 'ga4' );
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
		$gtm = self::printed( 'gtm' );
		if ( $gtm ) {
			echo '<noscript><iframe src="' . esc_url( 'https://www.googletagmanager.com/ns.html?id=' . $gtm ) . '" height="0" width="0" style="display:none;visibility:hidden" title="Google Tag Manager"></iframe></noscript>' . "\n";
		}
	}
}
