<?php
/**
 * Yalla Admin › Campaigns: promotional emails written in the plugin's own
 * block editor or as HTML code, sent to an audience of people who agreed to
 * news and offers, in batches a minute, with opens, clicks and unsubscribes
 * counted. The screen is templates/admin/campaigns.php.
 *
 * Campaigns are a private post type (yl_campaign). Everything here needs
 * Access::can( 'campaigns' ) and the action's own nonce.
 *
 * Admin actions (admin-post): yalla_lms_campaign_{new, save, duplicate,
 * pause, resume, cancel, delete, settings}. AJAX: yalla_lms_campaign_preview
 * (the rendered email, sandboxed), yalla_lms_campaign_count (audience size).
 * Cron: yalla_lms_campaigns_tick every minute while a campaign is scheduled
 * or sending.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Marketing;

use YallaLMS\Admin\Access;
use YallaLMS\Admin\Yalla_Admin;
use YallaLMS\UI;

defined( 'ABSPATH' ) || exit;

final class Campaigns {

	const TYPE     = 'yl_campaign';
	const CRON     = 'yalla_lms_campaigns_tick';
	const SCHEDULE = 'yalla_lms_minute';
	const BATCH    = 'yalla_lms_campaigns_batch';
	const LOCK     = 'yalla_lms_campaigns_lock';
	/** Seconds a run may spend sending before it leaves the rest to the next minute. */
	const BUDGET = 45;
	/** Test emails a person may send in an hour. */
	const TEST_LIMIT = 20;
	const STATUSES   = array( 'draft', 'scheduled', 'sending', 'paused', 'sent', 'cancelled' );

	/** Meta keys. */
	const META = array(
		'subject'   => '_ylc_subject',
		'preheader' => '_ylc_preheader',
		'mode'      => '_ylc_mode',
		'blocks'    => '_ylc_blocks',
		'style'     => '_ylc_style',
		'html'      => '_ylc_html',
		'audience'  => '_ylc_audience',
		'from_name' => '_ylc_from_name',
		'reply_to'  => '_ylc_reply_to',
		'status'    => '_ylc_status',
		'scheduled' => '_ylc_scheduled',
		'track'     => '_ylc_track',
		'started'   => '_ylc_started',
		'finished'  => '_ylc_finished',
		'links'     => '_ylc_links',
	);

	public function register() {
		add_action( 'init', array( $this, 'post_type' ) );
		( new Tracking() )->register();
		foreach ( array( 'new', 'save', 'duplicate', 'pause', 'resume', 'cancel', 'delete', 'settings' ) as $a ) {
			add_action( 'admin_post_yalla_lms_campaign_' . $a, array( $this, 'handle_' . $a ) );
		}
		add_action( 'wp_ajax_yalla_lms_campaign_preview', array( $this, 'ajax_preview' ) );
		add_action( 'wp_ajax_yalla_lms_campaign_count', array( $this, 'ajax_count' ) );
		add_action( 'wp_ajax_yalla_lms_campaign_html', array( $this, 'ajax_html' ) );
		add_filter( 'cron_schedules', array( $this, 'cron_schedules' ) ); // phpcs:ignore WordPress.WP.CronInterval -- a one-minute schedule, used only while a campaign is sending.
		add_action( self::CRON, array( __CLASS__, 'tick' ) );
		add_action( 'admin_init', array( Queue::class, 'ensure' ) );
		add_action( 'admin_enqueue_scripts', array( $this, 'assets' ), 20 );
	}

	public function post_type() {
		register_post_type(
			self::TYPE,
			array(
				'labels'              => array(
					'name'          => __( 'Campaigns', 'yalla-lms' ),
					'singular_name' => __( 'Campaign', 'yalla-lms' ),
				),
				'public'              => false,
				'publicly_queryable'  => false,
				'show_ui'             => false,
				'show_in_rest'        => false,
				'show_in_nav_menus'   => false,
				'exclude_from_search' => true,
				'rewrite'             => false,
				'query_var'           => false,
				'can_export'          => false,
				'supports'            => array( 'title' ),
			)
		);
	}

	/**
	 * Cron schedule: every minute.
	 *
	 * @param array $s Schedules.
	 * @return array
	 */
	public function cron_schedules( $s ) {
		$s[ self::SCHEDULE ] = array(
			'interval' => MINUTE_IN_SECONDS,
			'display'  => __( 'Every minute', 'yalla-lms' ),
		);
		return $s;
	}

	/* ------------------------------------------------------------- storage */

	/**
	 * A campaign with its settings.
	 *
	 * @param int $id Campaign.
	 * @return array|null
	 */
	public static function get( $id ) {
		$post = get_post( (int) $id );
		if ( ! $post || self::TYPE !== $post->post_type ) {
			return null;
		}
		$m      = function ( $k ) use ( $post ) {
			return get_post_meta( $post->ID, self::META[ $k ], true );
		};
		$blocks = json_decode( (string) $m( 'blocks' ), true );
		$status = (string) $m( 'status' );
		return array(
			'id'        => (int) $post->ID,
			'name'      => (string) $post->post_title,
			'subject'   => (string) $m( 'subject' ),
			'preheader' => (string) $m( 'preheader' ),
			'mode'      => 'html' === $m( 'mode' ) ? 'html' : 'builder',
			'blocks'    => Email_Builder::clean_blocks( is_array( $blocks ) ? $blocks : array() ),
			'style'     => Email_Builder::clean_style( $m( 'style' ) ),
			'html'      => (string) $m( 'html' ),
			'audience'  => Audience::normalize( $m( 'audience' ) ),
			'from_name' => (string) $m( 'from_name' ),
			'reply_to'  => (string) $m( 'reply_to' ),
			'status'    => in_array( $status, self::STATUSES, true ) ? $status : 'draft',
			'scheduled' => (int) $m( 'scheduled' ),
			'track'     => '0' !== (string) $m( 'track' ),
			'started'   => (int) $m( 'started' ),
			'finished'  => (int) $m( 'finished' ),
			'links'     => is_array( $m( 'links' ) ) ? $m( 'links' ) : array(),
			'author'    => (int) $post->post_author,
			'modified'  => strtotime( $post->post_modified_gmt . ' UTC' ),
		);
	}

	/**
	 * Saves fields of a campaign.
	 *
	 * @param int   $id   Campaign.
	 * @param array $data Field => clean value.
	 */
	private static function put( $id, array $data ) {
		foreach ( $data as $k => $v ) {
			if ( 'name' === $k ) {
				wp_update_post(
					array(
						'ID'         => (int) $id,
						'post_title' => $v,
					)
				);
				continue;
			}
			if ( ! isset( self::META[ $k ] ) ) {
				continue;
			}
			if ( 'blocks' === $k ) {
				$v = wp_json_encode( $v );
			}
			update_post_meta( (int) $id, self::META[ $k ], is_string( $v ) ? wp_slash( $v ) : $v );
		}
	}

	/**
	 * Makes a campaign from a template (or a blank one, or HTML code).
	 *
	 * @param string $starter A template key, blank, or html (optionally html:{template}).
	 * @return int
	 */
	public static function create( $starter ) {
		$id = wp_insert_post(
			array(
				'post_type'   => self::TYPE,
				'post_status' => 'private',
				'post_title'  => __( 'New campaign', 'yalla-lms' ),
				'post_author' => get_current_user_id(),
			)
		);
		if ( ! $id || is_wp_error( $id ) ) {
			return 0;
		}
		self::put(
			$id,
			array(
				'audience' => Audience::normalize( array() ),
				'status'   => 'draft',
				'track'    => '1',
				'style'    => Email_Builder::clean_style( array() ),
			) + self::starter_fields( $starter )
		);
		return (int) $id;
	}

	/**
	 * The fields a starting point fills.
	 *
	 * @param string $starter A template key, blank, html, or html:{template}.
	 * @return array
	 */
	public static function starter_fields( $starter ) {
		$html = 0 === strpos( (string) $starter, 'html' );
		$key  = $html ? (string) substr( (string) $starter, 5 ) : (string) $starter;
		if ( ! in_array( $key, Templates::KEYS, true ) ) {
			$blocks = array(
				array(
					'type'  => 'logo',
					'align' => 'start',
				),
				array(
					'type' => 'text',
					'text' => __( 'Hi {first_name},', 'yalla-lms' ),
				),
			);
			return array(
				'mode'   => $html ? 'html' : 'builder',
				'blocks' => Email_Builder::clean_blocks( $blocks ),
				'html'   => $html ? self::template_html( '' ) : '',
			);
		}
		$sub = Templates::subject( $key );
		$cat = Templates::catalog();
		return array(
			'name'      => $cat[ $key ]['name'],
			'subject'   => $sub['subject'],
			'preheader' => $sub['preheader'],
			'mode'      => $html ? 'html' : 'builder',
			'blocks'    => Templates::blocks( $key ),
			'html'      => $html ? self::template_html( $key ) : '',
		);
	}

	/**
	 * A template as HTML code (merge tags kept), for HTML mode.
	 *
	 * @param string $key Template key ('' for a blank page).
	 * @return string
	 */
	public static function template_html( $key ) {
		if ( ! in_array( $key, Templates::KEYS, true ) ) {
			return Email_Builder::pretty(
				Email_Builder::render(
					Email_Builder::clean_blocks(
						array(
							array( 'type' => 'logo' ),
							array(
								'type' => 'text',
								'text' => __( 'Hi {first_name},', 'yalla-lms' ),
							),
						)
					),
					Email_Builder::clean_style( array() ),
					self::meta(
						array(
							'subject'   => '',
							'preheader' => '',
						)
					)
				)
			);
		}
		$sub = Templates::subject( $key );
		return Email_Builder::pretty( Email_Builder::render( Templates::blocks( $key ), Email_Builder::clean_style( array() ), self::meta( $sub ) ) );
	}

	/** @return int Emails sent per minute. */
	public static function batch_size() {
		$n = (int) get_option( self::BATCH, 50 );
		return min( 500, max( 5, $n ? $n : 50 ) );
	}

	/* ------------------------------------------------------------ rendering */

	/**
	 * Render meta for a campaign in the language active now.
	 *
	 * @param array $c Campaign (subject, preheader).
	 * @return array
	 */
	private static function meta( array $c ) {
		$locale = function_exists( 'determine_locale' ) ? determine_locale() : get_locale();
		return array(
			'subject'     => $c['subject'],
			'preheader'   => $c['preheader'],
			'footer'      => \YallaLMS\Core\Mailer::footer(),
			'site'        => wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES ),
			'logo'        => class_exists( '\YallaLMS\Core\Design' ) ? (string) \YallaLMS\Core\Design::logo_url( false, 'medium' ) : '',
			'rtl'         => function_exists( 'is_rtl' ) && is_rtl(),
			'lang'        => str_replace( '_', '-', $locale ),
			'unsubscribe' => __( 'Unsubscribe', 'yalla-lms' ),
			'view'        => __( 'View course', 'yalla-lms' ),
		);
	}

	/**
	 * The email with {tags} still in it.
	 *
	 * @param array $c Campaign.
	 * @return string
	 */
	public static function base_html( array $c ) {
		if ( 'html' === $c['mode'] ) {
			return Email_Builder::from_html( $c['html'], self::meta( $c ) );
		}
		return Email_Builder::render( $c['blocks'], $c['style'], self::meta( $c ) );
	}

	/**
	 * Merge values for a person.
	 *
	 * @param \WP_User $u   Person.
	 * @param int      $cid Campaign (0 for a preview).
	 * @return array
	 */
	private static function vars( \WP_User $u, $cid ) {
		return array(
			'first_name'      => '' !== (string) $u->first_name ? $u->first_name : $u->display_name,
			'last_name'       => (string) $u->last_name,
			'display_name'    => (string) $u->display_name,
			'email'           => (string) $u->user_email,
			'site_name'       => wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES ),
			'site_url'        => home_url( '/' ),
			'unsubscribe_url' => Tracking::url( 'unsub', $cid, $u->ID ),
			'date'            => wp_date( get_option( 'date_format' ) ),
		);
	}

	/**
	 * The email for one person.
	 *
	 * @param array    $c     Campaign.
	 * @param \WP_User $u     Person.
	 * @param bool     $track Add open and click tracking.
	 * @return array{subject:string, html:string, unsubscribe:string}
	 */
	public static function personal( array $c, \WP_User $u, $track ) {
		$vars = self::vars( $u, $c['id'] );
		$html = Email_Builder::merge( self::base_html( $c ), $vars );
		$html = Email_Builder::strip_active( $html );
		if ( $track && $c['id'] ) {
			$cid   = $c['id'];
			$uid   = $u->ID;
			$html  = Email_Builder::track_links(
				$html,
				function ( $link ) use ( $cid, $uid ) {
					return Tracking::url( 'click', $cid, $uid, $link );
				},
				array( $vars['unsubscribe_url'] )
			);
			$pixel = '<img src="' . esc_url( Tracking::url( 'open', $cid, $uid ) ) . '" width="1" height="1" alt="" style="display:block;width:1px;height:1px;border:0">';
			$html  = false !== stripos( $html, '</body>' ) ? preg_replace( '/<\/body>/i', str_replace( '$', '\\$', $pixel ) . '</body>', $html, 1 ) : $html . $pixel;
		}
		$subject = Email_Builder::merge( $c['subject'], $vars, true );
		return array(
			'subject'     => wp_strip_all_tags( '' !== trim( $subject ) ? $subject : $c['name'] ),
			'html'        => $html,
			'unsubscribe' => $vars['unsubscribe_url'],
		);
	}

	/** @var array<string, string[]> Links per campaign and person, for this request. */
	private static $links = array();

	/**
	 * The web links in a person's copy of a campaign (a click may only go to one of these).
	 *
	 * @param int $cid Campaign.
	 * @param int $uid Person.
	 * @return string[]
	 */
	public static function links_for( $cid, $uid ) {
		$key = (int) $cid . ':' . (int) $uid;
		if ( ! isset( self::$links[ $key ] ) ) {
			$c = self::get( $cid );
			$u = get_userdata( (int) $uid );
			if ( ! $c || ! $u ) {
				self::$links[ $key ] = array();
			} else {
				$sw  = \YallaLMS\Core\Emails::switch_to_person( $u->ID );
				$p   = self::personal( $c, $u, false );
				$all = Email_Builder::links( $p['html'] );
				if ( $sw ) {
					restore_previous_locale();
				}
				self::$links[ $key ] = array_values( array_diff( $all, array( $p['unsubscribe'] ) ) );
			}
		}
		return self::$links[ $key ];
	}

	/**
	 * Counts a click on a link of a campaign (the report's top links).
	 *
	 * @param int    $cid  Campaign.
	 * @param string $link Address.
	 */
	public static function count_click( $cid, $link ) {
		$links = get_post_meta( (int) $cid, self::META['links'], true );
		$links = is_array( $links ) ? $links : array();
		if ( ! isset( $links[ $link ] ) && count( $links ) >= 100 ) {
			return;
		}
		$links[ $link ] = (int) ( $links[ $link ] ?? 0 ) + 1;
		update_post_meta( (int) $cid, self::META['links'], $links );
	}

	/* -------------------------------------------------------------- sending */

	/**
	 * Sends a campaign to one address.
	 *
	 * @param array    $c     Campaign.
	 * @param \WP_User $u     Person (merge tags).
	 * @param string   $to    Address.
	 * @param bool     $track Tracking.
	 * @return true|string True, or why it failed.
	 */
	public static function send_one( array $c, \WP_User $u, $to, $track ) {
		$sw = \YallaLMS\Core\Emails::switch_to_person( $u->ID );
		try {
			$p = self::personal( $c, $u, $track );
		} finally {
			if ( $sw ) {
				restore_previous_locale();
			}
		}
		$headers = array(
			'Content-Type: text/html; charset=UTF-8',
			'List-Unsubscribe: <' . $p['unsubscribe'] . '>',
			'List-Unsubscribe-Post: List-Unsubscribe=One-Click',
			'Precedence: bulk',
		);
		if ( '' !== $c['reply_to'] && is_email( $c['reply_to'] ) ) {
			$headers[] = 'Reply-To: ' . $c['reply_to'];
		}
		$name = trim( $c['from_name'] );
		$from = function () use ( $name ) {
			return $name;
		};
		if ( '' !== $name ) {
			add_filter( 'wp_mail_from_name', $from, 99 );
		}
		$error = '';
		$catch = function ( $e ) use ( &$error ) {
			$error = is_wp_error( $e ) ? $e->get_error_message() : 'error';
		};
		add_action( 'wp_mail_failed', $catch );
		// Campaigns carry their own layout (logo, footer, unsubscribe link), so they go straight to wp_mail;
		// the sender name and address still come from Settings › Email (Mailer's filters).
		$ok = wp_mail( $to, $p['subject'], $p['html'], $headers );
		remove_action( 'wp_mail_failed', $catch );
		if ( '' !== $name ) {
			remove_filter( 'wp_mail_from_name', $from, 99 );
		}
		return $ok ? true : ( '' !== $error ? $error : __( 'The email could not be sent.', 'yalla-lms' ) );
	}

	/**
	 * Starts sending: the audience now goes into the queue.
	 *
	 * @param int $id Campaign.
	 * @return int|\WP_Error People queued.
	 */
	public static function start( $id ) {
		$c = self::get( $id );
		if ( ! $c ) {
			return new \WP_Error( 'none', __( 'That campaign no longer exists.', 'yalla-lms' ) );
		}
		Queue::ensure();
		$ids = Audience::ids( $c['audience'] );
		if ( ! $ids ) {
			return new \WP_Error( 'empty', __( 'No one matches this audience, so nothing was sent.', 'yalla-lms' ) );
		}
		$n = Queue::fill( $id, $ids );
		self::put(
			$id,
			array(
				'status'  => 'sending',
				'started' => time(),
			)
		);
		self::wake();
		return $n;
	}

	/** Schedules the minute job if it isn't. */
	public static function wake() {
		if ( ! wp_next_scheduled( self::CRON ) ) {
			wp_schedule_event( time() + 5, self::SCHEDULE, self::CRON );
		}
	}

	/**
	 * Campaign ids with a status.
	 *
	 * @param string $status Status.
	 * @return int[]
	 */
	private static function with_status( $status ) {
		return array_map(
			'intval',
			get_posts(
				array(
					'post_type'      => self::TYPE,
					'post_status'    => 'any',
					'posts_per_page' => -1,
					'fields'         => 'ids',
					'no_found_rows'  => true,
					'meta_key'       => self::META['status'], // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- a handful of campaigns.
					'meta_value'     => $status, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value
				)
			)
		);
	}

	/** The minute job: starts due campaigns, sends a batch, finishes done ones, sleeps when idle. */
	public static function tick() {
		$token = self::lock();
		if ( '' === $token ) {
			return;
		}
		$started = time();
		try {
			Queue::ensure();
			Queue::fail_stuck();
			foreach ( self::with_status( 'scheduled' ) as $id ) {
				$c = self::get( $id );
				if ( $c && $c['scheduled'] && $c['scheduled'] <= time() ) {
					$r = self::start( $id );
					if ( is_wp_error( $r ) ) {
						self::put(
							$id,
							array(
								'status'   => 'sent',
								'finished' => time(),
							)
						);
					}
				}
			}
			$sending = self::with_status( 'sending' );
			$cache   = array();
			// Claim first, then send: another run can never take the same rows.
			foreach ( Queue::claim( $sending, self::batch_size(), $token ) as $row ) {
				if ( time() - $started > self::BUDGET ) {
					break; // The rest goes back to the queue for the next minute (unclaim below).
				}
				$cid = (int) $row['campaign_id'];
				if ( ! isset( $cache[ $cid ] ) ) {
					$cache[ $cid ] = self::get( $cid );
				}
				$c = $cache[ $cid ];
				$u = get_userdata( (int) $row['user_id'] );
				if ( ! $c || ! $u ) {
					Queue::mark( $row['id'], 'skipped', 'missing' );
					continue;
				}
				if ( ! Audience::allowed( $u->ID ) ) {
					Queue::mark( $row['id'], 'skipped', 'no consent' );
					continue;
				}
				$r = self::send_one( $c, $u, $u->user_email, $c['track'] );
				Queue::mark( $row['id'], true === $r ? 'sent' : 'failed', true === $r ? '' : (string) $r );
			}
			Queue::unclaim( $token );
			foreach ( $sending as $id ) {
				$s = Queue::stats( array( $id ) );
				if ( 0 === $s[ $id ]['queued'] ) {
					self::put(
						$id,
						array(
							'status'   => 'sent',
							'finished' => time(),
						)
					);
				}
			}
			if ( ! self::with_status( 'sending' ) && ! self::with_status( 'scheduled' ) ) {
				wp_clear_scheduled_hook( self::CRON );
			}
		} finally {
			self::unlock( $token );
		}
	}

	/**
	 * Takes the sending lock atomically: INSERT IGNORE adds the row only when
	 * no other run holds it (add_option() would overwrite on a race). A lock
	 * older than five minutes belongs to a run that died and is taken over.
	 *
	 * @return string This run's token, or '' when another run holds the lock.
	 */
	private static function lock() {
		global $wpdb;
		$token = wp_generate_password( 20, false, false );
		$take  = function () use ( $wpdb, $token ) {
			// phpcs:ignore WordPress.DB -- an atomic insert of the lock row.
			return 1 === (int) $wpdb->query( $wpdb->prepare( "INSERT IGNORE INTO {$wpdb->options} (option_name, option_value, autoload) VALUES (%s, %s, 'no')", self::LOCK, $token . '|' . time() ) );
		};
		if ( $take() ) {
			return $token;
		}
		// phpcs:ignore WordPress.DB -- read the row itself, past any cache.
		$held = (string) $wpdb->get_var( $wpdb->prepare( "SELECT option_value FROM {$wpdb->options} WHERE option_name = %s", self::LOCK ) );
		$at   = (int) substr( (string) strrchr( $held, '|' ), 1 );
		if ( '' !== $held && $at && time() - $at > 300 ) {
			// Only the run that sees this exact stale value removes it.
			// phpcs:ignore WordPress.DB -- compare-and-delete of the lock row.
			$gone = $wpdb->query( $wpdb->prepare( "DELETE FROM {$wpdb->options} WHERE option_name = %s AND option_value = %s", self::LOCK, $held ) );
			if ( $gone && $take() ) {
				return $token;
			}
		}
		return '';
	}

	/**
	 * Releases the lock only if it is still this run's.
	 *
	 * @param string $token This run's token.
	 */
	private static function unlock( $token ) {
		global $wpdb;
		$wpdb->query( $wpdb->prepare( "DELETE FROM {$wpdb->options} WHERE option_name = %s AND option_value LIKE %s", self::LOCK, $wpdb->esc_like( $token . '|' ) . '%' ) ); // phpcs:ignore WordPress.DB
	}

	/* ------------------------------------------------------------- handlers */

	/**
	 * Address of the screen.
	 *
	 * @param array $args Query.
	 * @return string
	 */
	public static function url( array $args = array() ) {
		return Yalla_Admin::url( 'campaigns', $args );
	}

	/**
	 * Checks access and the nonce of an action.
	 *
	 * @param string $action Action.
	 */
	private function guard( $action ) {
		if ( ! Access::can( 'campaigns' ) ) {
			wp_die( esc_html__( 'You can’t manage email campaigns.', 'yalla-lms' ), 403 );
		}
		check_admin_referer( 'yalla_lms_campaign_' . $action );
	}

	/**
	 * A message for the next screen.
	 *
	 * @param string $kind ok | w | b.
	 * @param string $text Text.
	 */
	private static function flash( $kind, $text ) {
		set_transient( 'yalla_flash_' . get_current_user_id(), array( $kind, $text ), 60 );
	}

	/**
	 * Back to the screen.
	 *
	 * @param array $args Query.
	 */
	private function back( array $args = array() ) {
		wp_safe_redirect( self::url( $args ) );
		exit;
	}

	/**
	 * A posted value.
	 *
	 * @param string $key Field.
	 * @return mixed
	 */
	private static function post( $key ) {
		return isset( $_POST[ $key ] ) ? wp_unslash( $_POST[ $key ] ) : null; // phpcs:ignore WordPress.Security.NonceVerification.Missing, WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- the caller checked the nonce and cleans each field.
	}

	/** @return int The posted campaign id (one that exists). */
	private static function posted_id() {
		$id = absint( self::post( 'id' ) );
		return $id && self::TYPE === get_post_type( $id ) ? $id : 0;
	}

	public function handle_new() {
		$this->guard( 'new' );
		$starter = (string) preg_replace( '/[^a-z:]/', '', strtolower( (string) self::post( 'starter' ) ) );
		$key     = 0 === strpos( $starter, 'html' ) ? (string) substr( $starter, 5 ) : $starter;
		$starter = in_array( $key, Templates::KEYS, true ) || in_array( $starter, array( 'blank', 'html' ), true ) ? $starter : 'blank';
		$id      = self::create( $starter );
		if ( ! $id ) {
			self::flash( 'b', __( 'The campaign could not be made. Try again.', 'yalla-lms' ) );
			$this->back();
		}
		$this->back(
			array(
				'do' => 'edit',
				'id' => $id,
			)
		);
	}

	/**
	 * Fields posted from the editor, cleaned.
	 *
	 * @return array
	 */
	public static function posted_fields() {
		$mode   = 'html' === self::post( 'mode' ) ? 'html' : 'builder';
		$blocks = json_decode( (string) self::post( 'blocks' ), true );
		$html   = (string) self::post( 'html' );
		if ( ! current_user_can( 'unfiltered_html' ) ) {
			$html = wp_kses( $html, Email_Builder::allowed_html() );
		}
		$reply = sanitize_email( (string) self::post( 'reply_to' ) );
		return array(
			'name'      => mb_substr( sanitize_text_field( (string) self::post( 'name' ) ), 0, 120 ),
			'subject'   => mb_substr( sanitize_text_field( (string) self::post( 'subject' ) ), 0, 200 ),
			'preheader' => mb_substr( sanitize_text_field( (string) self::post( 'preheader' ) ), 0, 200 ),
			'mode'      => $mode,
			'blocks'    => Email_Builder::clean_blocks( is_array( $blocks ) ? $blocks : array() ),
			'style'     => Email_Builder::clean_style( self::post( 'style' ) ),
			'html'      => $html,
			'audience'  => Audience::normalize( self::post( 'aud' ) ),
			'from_name' => mb_substr( sanitize_text_field( (string) self::post( 'from_name' ) ), 0, 80 ),
			'reply_to'  => is_email( $reply ) ? $reply : '',
			'track'     => self::post( 'track' ) ? '1' : '0',
		);
	}

	public function handle_save() {
		$this->guard( 'save' );
		$id = self::posted_id();
		$c  = $id ? self::get( $id ) : null;
		if ( ! $c ) {
			self::flash( 'b', __( 'That campaign no longer exists.', 'yalla-lms' ) );
			$this->back();
		}
		$do   = sanitize_key( (string) self::post( 'do' ) );
		$do   = '' === $do && '' !== (string) self::post( 'template' ) ? 'template' : $do;
		$edit = array(
			'do' => 'edit',
			'id' => $id,
		);
		if ( in_array( $c['status'], array( 'sending', 'paused', 'sent', 'cancelled' ), true ) ) {
			self::flash( 'w', __( 'This campaign has been sent, so it can’t be changed. Duplicate it to send a new version.', 'yalla-lms' ) );
			$this->back( $edit );
		}
		$f = self::posted_fields();
		if ( '' === $f['name'] ) {
			$f['name'] = '' !== $f['subject'] ? $f['subject'] : $c['name'];
		}
		self::put( $id, $f );
		$c = self::get( $id );

		if ( 'template' === $do ) {
			$key = sanitize_key( (string) self::post( 'template' ) );
			if ( in_array( $key, Templates::KEYS, true ) ) {
				$fill = self::starter_fields( ( 'html' === $c['mode'] ? 'html:' : '' ) . $key );
				unset( $fill['name'] );
				if ( '' !== trim( $c['subject'] ) ) {
					unset( $fill['subject'], $fill['preheader'] );
				}
				self::put( $id, $fill );
				self::flash( 'ok', __( 'Template applied. Everything in it can be changed.', 'yalla-lms' ) );
			}
			$this->back( $edit );
		}
		if ( 'test' === $do ) {
			$me = wp_get_current_user();
			$to = sanitize_email( (string) self::post( 'test_to' ) );
			// Team members test to their own address only (the site's sender must not become a relay to strangers).
			$to = is_email( $to ) && current_user_can( 'manage_options' ) ? $to : $me->user_email;
			// At most TEST_LIMIT tests an hour per person.
			$key  = 'yalla_lms_campaign_tests_' . $me->ID;
			$done = (int) get_transient( $key );
			if ( $done >= self::TEST_LIMIT ) {
				/* translators: %d: tests per hour */
				self::flash( 'b', sprintf( __( 'That is %d test emails this hour. Try again later.', 'yalla-lms' ), self::TEST_LIMIT ) );
				$this->back( $edit );
			}
			set_transient( $key, $done + 1, HOUR_IN_SECONDS );
			$r = self::send_one( $c, $me, $to, false );
			/* translators: %s: email address */
			self::flash( true === $r ? 'ok' : 'b', true === $r ? sprintf( __( 'Test email sent to %s.', 'yalla-lms' ), $to ) : (string) $r );
			$this->back( $edit );
		}
		if ( in_array( $do, array( 'send', 'schedule' ), true ) && '' === trim( $c['subject'] ) ) {
			self::flash( 'b', __( 'Write a subject before sending.', 'yalla-lms' ) );
			$this->back( $edit );
		}
		if ( 'send' === $do ) {
			$r = self::start( $id );
			if ( is_wp_error( $r ) ) {
				self::flash( 'b', $r->get_error_message() );
				$this->back( $edit );
			}
			/* translators: %d: number of people */
			self::flash( 'ok', sprintf( _n( 'Sending to %d person. The emails go out in batches every minute.', 'Sending to %d people. The emails go out in batches every minute.', $r, 'yalla-lms' ), $r ) );
			$this->back(
				array(
					'do' => 'report',
					'id' => $id,
				)
			);
		}
		if ( 'schedule' === $do ) {
			$when = self::parse_local( (string) self::post( 'when' ) );
			if ( ! $when || $when <= time() + 60 ) {
				self::flash( 'b', __( 'Choose a time in the future.', 'yalla-lms' ) );
				$this->back( $edit );
			}
			self::put(
				$id,
				array(
					'status'    => 'scheduled',
					'scheduled' => $when,
				)
			);
			self::wake();
			/* translators: %s: date and time */
			self::flash( 'ok', sprintf( __( 'Scheduled for %s.', 'yalla-lms' ), wp_date( get_option( 'date_format' ) . ' ' . get_option( 'time_format' ), $when ) ) );
			$this->back();
		}
		if ( 'unschedule' === $do ) {
			self::put( $id, array( 'status' => 'draft' ) );
			self::flash( 'ok', __( 'Back to draft: it won’t be sent until you send or schedule it again.', 'yalla-lms' ) );
			$this->back( $edit );
		}
		self::flash( 'ok', __( 'Campaign saved.', 'yalla-lms' ) );
		$this->back( $edit );
	}

	/**
	 * A date and time typed in the site's time zone, as a UTC timestamp.
	 *
	 * @param string $value Y-m-d\TH:i.
	 * @return int
	 */
	public static function parse_local( $value ) {
		$value = trim( $value );
		if ( ! preg_match( '/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/', $value ) ) {
			return 0;
		}
		$d = \DateTimeImmutable::createFromFormat( 'Y-m-d\TH:i', $value, wp_timezone() );
		return $d ? $d->getTimestamp() : 0;
	}

	public function handle_duplicate() {
		$this->guard( 'duplicate' );
		$c = self::get( self::posted_id() );
		if ( ! $c ) {
			$this->back();
		}
		$id = self::create( 'blank' );
		if ( $id ) {
			/* translators: %s: campaign name */
			$c['name'] = sprintf( __( '%s (copy)', 'yalla-lms' ), $c['name'] );
			self::put(
				$id,
				array_intersect_key( $c, array_flip( array( 'name', 'subject', 'preheader', 'mode', 'blocks', 'style', 'html', 'audience', 'from_name', 'reply_to' ) ) ) + array(
					'track'  => $c['track'] ? '1' : '0',
					'status' => 'draft',
				)
			);
			self::flash( 'ok', __( 'Copy made. It is a draft.', 'yalla-lms' ) );
			$this->back(
				array(
					'do' => 'edit',
					'id' => $id,
				)
			);
		}
		$this->back();
	}

	public function handle_pause() {
		$this->guard( 'pause' );
		$c = self::get( self::posted_id() );
		if ( $c && 'sending' === $c['status'] ) {
			self::put( $c['id'], array( 'status' => 'paused' ) );
			self::flash( 'ok', __( 'Paused. Nothing more is sent until you resume.', 'yalla-lms' ) );
		}
		$this->back();
	}

	public function handle_resume() {
		$this->guard( 'resume' );
		$c = self::get( self::posted_id() );
		if ( $c && 'paused' === $c['status'] ) {
			self::put( $c['id'], array( 'status' => 'sending' ) );
			self::wake();
			self::flash( 'ok', __( 'Sending again.', 'yalla-lms' ) );
		}
		$this->back();
	}

	public function handle_cancel() {
		$this->guard( 'cancel' );
		$c = self::get( self::posted_id() );
		if ( $c && in_array( $c['status'], array( 'sending', 'paused', 'scheduled' ), true ) ) {
			Queue::skip_rest( $c['id'] );
			self::put(
				$c['id'],
				array(
					'status'   => 'scheduled' === $c['status'] ? 'draft' : 'cancelled',
					'finished' => time(),
				)
			);
			self::flash( 'ok', __( 'Stopped. Emails already sent stay sent.', 'yalla-lms' ) );
		}
		$this->back();
	}

	public function handle_delete() {
		$this->guard( 'delete' );
		$c = self::get( self::posted_id() );
		if ( $c ) {
			if ( 'sending' === $c['status'] ) {
				self::flash( 'b', __( 'Pause or stop the campaign before deleting it.', 'yalla-lms' ) );
				$this->back();
			}
			Queue::forget( $c['id'] );
			wp_delete_post( $c['id'], true );
			self::flash( 'ok', __( 'Campaign deleted.', 'yalla-lms' ) );
		}
		$this->back();
	}

	public function handle_settings() {
		$this->guard( 'settings' );
		$n = absint( self::post( 'batch' ) );
		update_option( self::BATCH, min( 500, max( 5, $n ? $n : 50 ) ), false );
		self::flash( 'ok', __( 'Sending speed saved.', 'yalla-lms' ) );
		$this->back();
	}

	/* ----------------------------------------------------------------- AJAX */

	/** The rendered email for the preview frame (scripts can't run in it). */
	public function ajax_preview() {
		check_ajax_referer( 'yalla_lms_campaign_preview' );
		if ( ! Access::can( 'campaigns' ) ) {
			wp_die( '', 403 );
		}
		$id = self::posted_id();
		if ( ! $id && isset( $_GET['id'] ) ) {
			$id = absint( $_GET['id'] );
		}
		$c   = $id ? self::get( $id ) : null;
		$tpl = isset( $_GET['template'] ) ? sanitize_key( wp_unslash( $_GET['template'] ) ) : '';
		if ( ! $c ) {
			$c = array(
				'id'   => 0,
				'name' => '',
			);
		}
		if ( isset( $_POST['mode'] ) ) {
			$c = array_merge( $c, self::posted_fields() );
		} elseif ( in_array( $tpl, Templates::KEYS, true ) ) {
			$sub = Templates::subject( $tpl );
			$c   = array_merge(
				$c,
				$sub,
				array(
					'mode'   => 'builder',
					'blocks' => Templates::blocks( $tpl ),
					'style'  => Email_Builder::clean_style( array() ),
				)
			);
		} elseif ( ! $id ) {
			wp_die( '', 404 );
		}
		$c   = $c + array(
			'subject'   => '',
			'preheader' => '',
			'mode'      => 'builder',
			'blocks'    => array(),
			'style'     => Email_Builder::clean_style( array() ),
			'html'      => '',
		);
		$p   = self::personal( $c, wp_get_current_user(), false );
		$csp = "sandbox; default-src 'none'; img-src * data:; style-src 'unsafe-inline' *; font-src * data:";
		status_header( 200 );
		header( 'Content-Type: text/html; charset=UTF-8' );
		header( 'Content-Security-Policy: ' . $csp );
		header( 'X-Content-Type-Options: nosniff' );
		header( 'Referrer-Policy: no-referrer' );
		nocache_headers();
		echo $p['html']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- the email built from escaped parts (or HTML cleaned for this user), served in a sandbox with no scripts.
		exit;
	}

	/** The editor's design as HTML code (merge tags kept), to start HTML mode from it. */
	public function ajax_html() {
		check_ajax_referer( 'yalla_lms_campaign_preview' );
		if ( ! Access::can( 'campaigns' ) ) {
			wp_send_json_error( null, 403 );
		}
		$f = self::posted_fields();
		wp_send_json_success( array( 'html' => Email_Builder::pretty( Email_Builder::render( $f['blocks'], $f['style'], self::meta( $f ) ) ) ) );
	}

	/** Audience size for the rules on the screen. */
	public function ajax_count() {
		check_ajax_referer( 'yalla_lms_campaign_count' );
		if ( ! Access::can( 'campaigns' ) ) {
			wp_send_json_error( null, 403 );
		}
		$rules = Audience::normalize( self::post( 'aud' ) );
		wp_send_json_success( array( 'count' => Audience::count( $rules ) ) );
	}

	/* --------------------------------------------------------------- assets */

	/**
	 * Styles and scripts of the screen.
	 *
	 * @param string $hook Admin page.
	 */
	public function assets( $hook ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.Found -- the hook's argument.
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended
		if ( ! isset( $_GET['page'], $_GET['view'] ) || 'yalla' !== $_GET['page'] || 'campaigns' !== $_GET['view'] || ! Access::can( 'campaigns' ) ) {
			return;
		}
		wp_enqueue_media();
		$code = function_exists( 'wp_enqueue_code_editor' ) ? wp_enqueue_code_editor(
			array(
				'type'       => 'text/html',
				'codemirror' => array(
					'lineWrapping' => true,
					'direction'    => 'ltr',
				),
			)
		) : false;
		wp_enqueue_style( 'yalla-campaigns', UI::asset( 'css/campaigns.css' ), array( 'yalla-admin' ), YALLA_LMS_VERSION );
		wp_enqueue_script( 'yalla-campaigns', UI::asset( 'js/campaigns.js' ), array( 'yalla-admin' ), YALLA_LMS_VERSION, true );
		$courses = array();
		foreach ( get_posts(
			array(
				'post_type'      => 'yl_course',
				'post_status'    => 'publish',
				'posts_per_page' => 100,
				'orderby'        => 'title',
				'order'          => 'ASC',
			)
		) as $p ) {
			$courses[] = array(
				'id'    => (int) $p->ID,
				'title' => wp_strip_all_tags( get_the_title( $p ) ),
			);
		}
		wp_localize_script(
			'yalla-campaigns',
			'yallaCampaigns',
			array(
				'ajax'    => admin_url( 'admin-ajax.php' ),
				'count'   => wp_create_nonce( 'yalla_lms_campaign_count' ),
				'code'    => $code ? $code : null,
				'courses' => $courses,
				'brand'   => Email_Builder::default_brand(),
				'i18n'    => array(
					'logo'          => __( 'Logo', 'yalla-lms' ),
					'hero'          => __( 'Hero', 'yalla-lms' ),
					'heading'       => __( 'Heading', 'yalla-lms' ),
					'text'          => __( 'Text', 'yalla-lms' ),
					'list'          => __( 'List', 'yalla-lms' ),
					'article'       => __( 'Article', 'yalla-lms' ),
					'button'        => __( 'Button', 'yalla-lms' ),
					'image'         => __( 'Image', 'yalla-lms' ),
					'course'        => __( 'Course', 'yalla-lms' ),
					'cards'         => __( 'Course cards', 'yalla-lms' ),
					'quote'         => __( 'Quote', 'yalla-lms' ),
					'stats'         => __( 'Numbers', 'yalla-lms' ),
					'datetime'      => __( 'Date and time', 'yalla-lms' ),
					'coupon'        => __( 'Coupon', 'yalla-lms' ),
					'signature'     => __( 'Signature', 'yalla-lms' ),
					'social'        => __( 'Social links', 'yalla-lms' ),
					'divider'       => __( 'Divider', 'yalla-lms' ),
					'spacer'        => __( 'Space', 'yalla-lms' ),
					'footer'        => __( 'Footer note', 'yalla-lms' ),
					'up'            => __( 'Move up', 'yalla-lms' ),
					'down'          => __( 'Move down', 'yalla-lms' ),
					'remove'        => __( 'Remove', 'yalla-lms' ),
					'size'          => __( 'Size', 'yalla-lms' ),
					'large'         => __( 'Large', 'yalla-lms' ),
					'medium'        => __( 'Medium', 'yalla-lms' ),
					'small'         => __( 'Small', 'yalla-lms' ),
					'align'         => __( 'Alignment', 'yalla-lms' ),
					'start'         => __( 'Start', 'yalla-lms' ),
					'center'        => __( 'Center', 'yalla-lms' ),
					'end'           => __( 'End', 'yalla-lms' ),
					'layout'        => __( 'Layout', 'yalla-lms' ),
					'layoutBelow'   => __( 'Picture, then title', 'yalla-lms' ),
					'layoutAbove'   => __( 'Title, then picture', 'yalla-lms' ),
					'layoutOverlay' => __( 'Title on the picture', 'yalla-lms' ),
					'layoutPanel'   => __( 'Coloured panel', 'yalla-lms' ),
					'eyebrow'       => __( 'Small line above', 'yalla-lms' ),
					'title'         => __( 'Title', 'yalla-lms' ),
					'label'         => __( 'Button text', 'yalla-lms' ),
					'link'          => __( 'Link', 'yalla-lms' ),
					'linkOpt'       => __( 'Link (optional)', 'yalla-lms' ),
					'linkText'      => __( 'Link text', 'yalla-lms' ),
					'color'         => __( 'Colour', 'yalla-lms' ),
					'look'          => __( 'Look', 'yalla-lms' ),
					'solid'         => __( 'Filled', 'yalla-lms' ),
					'outline'       => __( 'Outline', 'yalla-lms' ),
					'full'          => __( 'Full width on phones', 'yalla-lms' ),
					'choose'        => __( 'Choose image', 'yalla-lms' ),
					'alt'           => __( 'Image description (for people who can’t see it)', 'yalla-lms' ),
					'width'         => __( 'Width (%)', 'yalla-lms' ),
					'bleed'         => __( 'Edge to edge', 'yalla-lms' ),
					'pickCourse'    => __( 'Choose a course', 'yalla-lms' ),
					'courseHint'    => __( 'Empty fields below take the course’s own title, picture, price and link.', 'yalla-lms' ),
					'btnText'       => __( 'Button text (optional)', 'yalla-lms' ),
					'card'          => __( 'Card', 'yalla-lms' ),
					'addCard'       => __( 'Add a card', 'yalla-lms' ),
					'meta'          => __( 'Small line (price, label)', 'yalla-lms' ),
					'items'         => __( 'Items', 'yalla-lms' ),
					'itemsHint'     => __( 'One per line. Write "Title | detail" for a second line.', 'yalla-lms' ),
					'listStyle'     => __( 'Marks', 'yalla-lms' ),
					'checks'        => __( 'Checks', 'yalla-lms' ),
					'steps'         => __( 'Numbered steps', 'yalla-lms' ),
					'bullets'       => __( 'Dots', 'yalla-lms' ),
					'statsHint'     => __( 'One to three lines: "number | label".', 'yalla-lms' ),
					'soft'          => __( 'Soft grey', 'yalla-lms' ),
					'brandTone'     => __( 'Brand colour', 'yalla-lms' ),
					'plain'         => __( 'Plain', 'yalla-lms' ),
					'quoteText'     => __( 'What they said', 'yalla-lms' ),
					'name'          => __( 'Name', 'yalla-lms' ),
					'role'          => __( 'Role or city', 'yalla-lms' ),
					'photo'         => __( 'Photo (optional)', 'yalla-lms' ),
					'rating'        => __( 'Stars', 'yalla-lms' ),
					'day'           => __( 'Day', 'yalla-lms' ),
					'month'         => __( 'Month', 'yalla-lms' ),
					'dateLine'      => __( 'Date line', 'yalla-lms' ),
					'time'          => __( 'Time', 'yalla-lms' ),
					'place'         => __( 'Where', 'yalla-lms' ),
					'code'          => __( 'Code', 'yalla-lms' ),
					'note'          => __( 'Note under the code', 'yalla-lms' ),
					'signOff'       => __( 'Sign-off', 'yalla-lms' ),
					'links'         => __( 'Links', 'yalla-lms' ),
					'linksHint'     => __( 'One per line: "Name | https://…".', 'yalla-lms' ),
					'height'        => __( 'Height in pixels', 'yalla-lms' ),
					'footerText'    => __( 'Shown small under the email, above the unsubscribe link (an address, for example).', 'yalla-lms' ),
					'markup'        => __( 'Use **bold**, *italic* and [text](https://…) for a link. Leave an empty line for a new paragraph.', 'yalla-lms' ),
					'noOptions'     => __( 'Nothing to set.', 'yalla-lms' ),
					'empty'         => __( 'No blocks yet. Add one below.', 'yalla-lms' ),
					/* translators: %d: number of people */
					'people'        => __( '%d people', 'yalla-lms' ),
					'counting'      => __( 'Counting…', 'yalla-lms' ),
					'sendSure'      => __( 'Send this campaign now to everyone in the audience? This can’t be undone.', 'yalla-lms' ),
				),
			)
		);
	}
}
