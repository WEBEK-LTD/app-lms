<?php
/**
 * Sends each final result to the services the exam turned on.
 *
 * On yalla_exams_result every service the exam uses gets one WP-Cron job
 * (yalla_exams_integration_job), so the taker's page never waits on an
 * outside service. A job that fails because a service is down is tried
 * again twice (after 5 and 15 minutes). Each attempt is sent at most once
 * per service (marked in the attempt's extra data).
 *
 * @package YallaExams
 */

namespace YallaExams\Integrations;

use WP_Error;
use YallaExams\Core\Settings;
use YallaExams\Models\Attempt;

defined( 'ABSPATH' ) || exit;

final class Dispatcher {

	const JOB   = 'yalla_exams_integration_job';
	const MARK  = 'integrations';
	const TRIES = 3;

	public function register() {
		add_action( 'yalla_exams_result', array( $this, 'on_result' ), 30 );
		add_action( self::JOB, array( __CLASS__, 'run' ) );
	}

	/**
	 * Jobs for one attempt: kind:service keys.
	 *
	 * @param array $a Attempt.
	 * @param array $s Exam settings.
	 * @return string[]
	 */
	public static function jobs_for( array $a, array $s ) {
		$jobs = array();
		$r    = Result::of( $a );
		if ( is_email( $r['email'] ) && Lms_Bridge::marketing_allowed( $r['user_id'] ) ) {
			foreach ( Services::lists() as $k => $svc ) {
				if ( ! empty( $s[ $svc::ON ] ) && $svc->ready() ) {
					$jobs[] = 'list:' . $k;
				}
			}
		}
		if ( ! empty( $s['zapier_on'] ) && '' !== Automation::webhook_url() ) {
			$jobs[] = 'webhook:zapier';
		}
		if ( ! empty( $s['slack_on'] ) && Slack::ready() ) {
			$jobs[] = 'slack:slack';
		}
		if ( ! empty( $s['google_sheets_on'] ) && Automation::sheets_ready() && '' !== Google::spreadsheet_id( $s['exam_spreadsheet_id'] ?? '' ) ) {
			$jobs[] = 'sheets:google_sheets';
		}
		/**
		 * The integration jobs for a result.
		 *
		 * @param string[] $jobs kind:service.
		 * @param array    $a    Attempt.
		 * @param array    $s    Exam settings.
		 */
		return (array) apply_filters( 'yalla_exams_integration_jobs', $jobs, $a, $s );
	}

	/** yalla_exams_result: queues the jobs (once per attempt and service). */
	public function on_result( $a ) {
		if ( ! is_array( $a ) || empty( $a['id'] ) || empty( $a['exam_id'] ) ) {
			return;
		}
		$s     = Settings::exam( (int) $a['exam_id'] );
		$extra = Attempt::extra( $a );
		$done  = isset( $extra[ self::MARK ] ) && is_array( $extra[ self::MARK ] ) ? $extra[ self::MARK ] : array();
		$new   = array();
		foreach ( self::jobs_for( $a, $s ) as $job ) {
			if ( isset( $done[ $job ] ) ) {
				continue;
			}
			$new[ $job ] = 'queued';
			wp_schedule_single_event(
				time(),
				self::JOB,
				array(
					array(
						'job'     => $job,
						'attempt' => (int) $a['id'],
						'try'     => 1,
					),
				)
			);
		}
		if ( $new ) {
			Attempt::set_extra( (int) $a['id'], array( self::MARK => array_merge( $done, $new ) ) );
		}
	}

	/**
	 * Runs one job now.
	 *
	 * @param string $job Kind:service.
	 * @param array  $a   Attempt.
	 * @param array  $s   Exam settings.
	 * @return true|WP_Error
	 */
	public static function send( $job, array $a, array $s ) {
		list( $kind, $svc ) = array_pad( explode( ':', (string) $job, 2 ), 2, '' );
		$r                  = Result::of( $a );
		switch ( $kind ) {
			case 'list':
				$service = Services::get( $svc );
				if ( ! $service ) {
					return new WP_Error( 'yalla_exams_source', __( 'Unknown service.', 'yalla-exams' ) );
				}
				return $service->subscribe( $r, (string) ( $s[ $service::LIST_KEY ] ?? '' ), self::list_options( $svc, $r, $s ) );
			case 'webhook':
				return Automation::send_webhook( 'exam.result', Automation::webhook_data( $r, array_map( 'strval', (array) Settings::get( 'zapier_fields', array() ) ) ) );
			case 'slack':
				return Slack::post( Slack::message( $r ), (string) ( $s['exam_slack_conversation'] ?? '' ) );
			case 'sheets':
				return Automation::sheet_result( $r, $s );
		}
		return new WP_Error( 'yalla_exams_source', __( 'Unknown service.', 'yalla-exams' ) );
	}

	/**
	 * Per-service options from the exam: tags by score range, double opt-in,
	 * the ActiveCampaign automation.
	 *
	 * @param string $svc Service key.
	 * @param array  $r   Result.
	 * @param array  $s   Exam settings.
	 * @return array
	 */
	public static function list_options( $svc, array $r, array $s ) {
		$o = array( 's' => $s );
		if ( 'mailchimp' === $svc ) {
			$o['double_optin'] = ! empty( $s['exam_double_optin'] ) || ! empty( $s['double_opt_in_on'] );
			if ( ! empty( $s['tags_interval_on'] ) ) {
				$o['tags'] = self::interval_tags( $r, $s );
			}
		}
		if ( 'activecampaign' === $svc ) {
			$o['automation'] = (string) ( $s['exam_active_camp_automation'] ?? '' );
		}
		return $o;
	}

	/**
	 * Tags for the score range the taker landed in: the exam's own "tags by
	 * score range" rows, else one tag named after the result message's range.
	 *
	 * @param array $r Result.
	 * @param array $s Exam settings.
	 * @return string[]
	 */
	public static function interval_tags( array $r, array $s ) {
		$tags = array();
		foreach ( Result::in_range( (array) ( $s['mailchimp_interval_tags'] ?? array() ), $r['percent'] ) as $row ) {
			foreach ( preg_split( '/\s*,\s*/', (string) ( $row['tag'] ?? '' ) ) as $t ) {
				if ( '' !== trim( $t ) ) {
					$tags[] = trim( $t );
				}
			}
		}
		if ( ! $tags ) {
			$iv = Result::interval( (array) ( $s['intervals'] ?? array() ), $r['percent'] );
			if ( $iv ) {
				/* translators: 1: exam 2: lowest percent 3: highest percent */
				$tags[] = sprintf( __( '%1$s: %2$d–%3$d%%', 'yalla-exams' ), $r['exam'], (int) $iv['min'], (int) $iv['max'] );
			}
		}
		return array_values( array_unique( $tags ) );
	}

	/** WP-Cron: runs a queued job, tries again later when a service is down. */
	public static function run( $job ) {
		$job = (array) $job;
		if ( isset( $job['order'] ) ) {
			self::run_paid( $job );
			return;
		}
		$a = Attempt::get( (int) ( $job['attempt'] ?? 0 ) );
		if ( ! $a ) {
			return;
		}
		$s   = Settings::exam( (int) $a['exam_id'] );
		$res = self::send( (string) ( $job['job'] ?? '' ), $a, $s );
		$svc = explode( ':', (string) ( $job['job'] ?? '' ) . ':' )[1];
		Log::add( $svc, $res, html_entity_decode( get_the_title( (int) $a['exam_id'] ), ENT_QUOTES, 'UTF-8' ) );
		$try = (int) ( $job['try'] ?? 1 );
		if ( is_wp_error( $res ) ) {
			$data   = (array) $res->get_error_data();
			$status = (int) ( $data['status'] ?? 0 );
			if ( $try < self::TRIES && ( 0 === $status || 429 === $status || $status >= 500 ) ) {
				$job['try'] = $try + 1;
				wp_schedule_single_event( time() + ( 1 === $try ? 5 : 15 ) * MINUTE_IN_SECONDS, self::JOB, array( $job ) );
				return;
			}
		}
		$extra                        = Attempt::extra( $a );
		$done                         = isset( $extra[ self::MARK ] ) && is_array( $extra[ self::MARK ] ) ? $extra[ self::MARK ] : array();
		$done[ (string) $job['job'] ] = is_wp_error( $res ) ? 'failed' : 'sent';
		Attempt::set_extra( (int) $a['id'], array( self::MARK => $done ) );
	}

	/**
	 * The webhook of a paid order (event exam.paid).
	 *
	 * @param array $order Order row.
	 * @return array
	 */
	public static function paid_data( array $order ) {
		$keep = array_map( 'strval', (array) Settings::get( 'zapier_fields', array() ) );
		$all  = ! $keep;
		$out  = array(
			'order_id'   => (int) $order['id'],
			'user_id'    => (int) $order['user_id'],
			'exam'       => array(
				'id'    => (int) $order['exam_id'],
				'title' => html_entity_decode( get_the_title( (int) $order['exam_id'] ), ENT_QUOTES, 'UTF-8' ),
				'url'   => get_permalink( (int) $order['exam_id'] ),
			),
			'provider'   => (string) $order['provider'],
			'amount'     => (float) $order['amount'],
			'currency'   => (string) $order['currency'],
			'terms'      => (string) $order['terms'],
			'payment_id' => (string) $order['external_id'],
		);
		if ( $all || in_array( 'name', $keep, true ) ) {
			$out['name'] = (string) $order['name'];
		}
		if ( $all || in_array( 'email', $keep, true ) ) {
			$out['email'] = (string) $order['email'];
		}
		return $out;
	}

	/** WP-Cron: sends a paid order to the webhook, with the same retries. */
	private static function run_paid( array $job ) {
		$order = \YallaExams\Models\Order::get( (int) $job['order'] );
		if ( ! $order ) {
			return;
		}
		$res = Automation::send_webhook( 'exam.paid', self::paid_data( $order ) );
		/* translators: %d: order number */
		Log::add( 'webhook', $res, sprintf( __( 'Order #%d paid', 'yalla-exams' ), (int) $order['id'] ) );
		$try = (int) ( $job['try'] ?? 1 );
		if ( is_wp_error( $res ) && $try < self::TRIES ) {
			$job['try'] = $try + 1;
			wp_schedule_single_event( time() + ( 1 === $try ? 5 : 15 ) * MINUTE_IN_SECONDS, self::JOB, array( $job ) );
		}
	}
}
