<?php
/**
 * Live classes: time zone math, the join window, the reminder time and who
 * gets which reminder channel.
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\Live\Schedule;
use YallaLMS\Live\Reminders;

final class LiveScheduleTest extends TestCase {

	public function test_local_time_in_a_zone_becomes_utc() {
		// Cairo is UTC+2 in December.
		$this->assertSame( gmmktime( 16, 0, 0, 12, 1, 2026 ), Schedule::to_utc( '2026-12-01 18:00', 'Africa/Cairo' ) );
		// The "T" form from <input type=datetime-local> works too.
		$this->assertSame( gmmktime( 15, 0, 0, 12, 1, 2026 ), Schedule::to_utc( '2026-12-01T18:00', 'Asia/Riyadh' ) );
		$this->assertSame( gmmktime( 18, 0, 0, 12, 1, 2026 ), Schedule::to_utc( '2026-12-01 18:00:00', 'UTC' ) );
	}

	public function test_daylight_saving_is_honoured() {
		// New York: UTC-5 in winter, UTC-4 after the second Sunday of March 2026.
		$this->assertSame( gmmktime( 15, 0, 0, 3, 7, 2026 ), Schedule::to_utc( '2026-03-07 10:00', 'America/New_York' ) );
		$this->assertSame( gmmktime( 14, 0, 0, 3, 9, 2026 ), Schedule::to_utc( '2026-03-09 10:00', 'America/New_York' ) );
		$this->assertSame( 'UTC-05:00', Schedule::offset_label( gmmktime( 15, 0, 0, 3, 7, 2026 ), 'America/New_York' ) );
		$this->assertSame( 'UTC-04:00', Schedule::offset_label( gmmktime( 14, 0, 0, 3, 9, 2026 ), 'America/New_York' ) );
		$this->assertSame( 'UTC+05:30', Schedule::offset_label( 0, 'Asia/Kolkata' ) );
	}

	public function test_bad_times_and_zones() {
		$this->assertNull( Schedule::to_utc( '2026-02-30 10:00', 'UTC' ) );
		$this->assertNull( Schedule::to_utc( '2026-12-01', 'UTC' ) );
		$this->assertNull( Schedule::to_utc( '10:00', 'UTC' ) );
		$this->assertNull( Schedule::to_utc( '2026-12-01 25:00', 'UTC' ) );
		// An unknown zone falls back to UTC rather than guessing.
		$this->assertSame( gmmktime( 18, 0, 0, 12, 1, 2026 ), Schedule::to_utc( '2026-12-01 18:00', 'Mars/Olympus' ) );
		$this->assertFalse( Schedule::valid_timezone( 'UTC+3' ) );
		$this->assertFalse( Schedule::valid_timezone( '' ) );
		$this->assertTrue( Schedule::valid_timezone( 'Europe/Istanbul' ) );
	}

	public function test_utc_back_to_local_and_iso() {
		$ts = gmmktime( 16, 0, 0, 12, 1, 2026 );
		$this->assertSame( '2026-12-01T18:00', Schedule::local( $ts, 'Africa/Cairo' ) );
		$this->assertSame( '19:00', Schedule::local( $ts, 'Europe/Istanbul', 'H:i' ) );
		$this->assertSame( '2026-12-01T16:00:00Z', Schedule::iso( $ts ) );
		$this->assertNull( Schedule::iso( 0 ) );
	}

	public function test_join_window_and_states() {
		$start = 1000000;
		$this->assertSame( 'upcoming', Schedule::state( $start - 601, $start, 60, 10 ) );
		$this->assertSame( 'open', Schedule::state( $start - 600, $start, 60, 10 ) );
		$this->assertSame( 'live', Schedule::state( $start, $start, 60, 10 ) );
		$this->assertSame( 'live', Schedule::state( $start + 3599, $start, 60, 10 ) );
		$this->assertSame( 'ended', Schedule::state( $start + 3600, $start, 60, 10 ) );
		$this->assertSame( 'recording', Schedule::state( $start + 3600, $start, 60, 10, true ) );
		// A recording does not hide a class that is still coming.
		$this->assertSame( 'upcoming', Schedule::state( $start - 3600, $start, 60, 10, true ) );
		$this->assertFalse( Schedule::can_join( $start - 601, $start, 60, 10 ) );
		$this->assertTrue( Schedule::can_join( $start - 600, $start, 60, 10 ) );
		$this->assertTrue( Schedule::can_join( $start + 60, $start, 60, 10 ) );
		$this->assertFalse( Schedule::can_join( $start + 3600, $start, 60, 10 ) );
		// No window: join opens at the start.
		$this->assertSame( 'upcoming', Schedule::state( $start - 1, $start, 60, 0 ) );
		$this->assertSame( $start - 900, Schedule::opens_at( $start, 15 ) );
		$this->assertSame( $start + 60, Schedule::ends_at( $start, 0 ) );
	}

	public function test_reminder_time() {
		$start = 2000000;
		$this->assertSame( $start - 1800, Schedule::reminder_at( $start, 30, $start - 7200 ) );
		// Made less than 30 minutes before: remind now.
		$this->assertSame( $start - 600, Schedule::reminder_at( $start, 30, $start - 600 ) );
		$this->assertNull( Schedule::reminder_at( $start, 30, $start ) );
		$this->assertNull( Schedule::reminder_at( $start, 0, $start - 7200 ) );
		$this->assertNull( Schedule::reminder_at( 0, 30, 100 ) );
	}

	public function test_whatsapp_first_then_email() {
		$all = new Fake_Live_Settings( array( 'Email', 'WhatsApp' ), true, true );
		$this->assertSame( array( 'whatsapp', 'email' ), Reminders::channels( $all, true, true ) );
		// No phone, no Waabek key, or WhatsApp switched off: email only.
		$this->assertSame( array( 'email' ), Reminders::channels( $all, false, true ) );
		$this->assertSame( array( 'email' ), Reminders::channels( $all, true, false ) );
		$this->assertSame( array( 'email' ), Reminders::channels( new Fake_Live_Settings( array( 'Email', 'WhatsApp' ), false, true ), true, true ) );
		$this->assertSame( array( 'email' ), Reminders::channels( new Fake_Live_Settings( array( 'Email', 'WhatsApp' ), true, false ), true, true ) );
		$this->assertSame( array( 'whatsapp' ), Reminders::channels( new Fake_Live_Settings( array( 'WhatsApp' ), true, true ), true, true ) );
		$this->assertSame( array(), Reminders::channels( new Fake_Live_Settings( array( 'On-site' ), true, true ), true, true ) );
	}
}

/** The two Settings methods Reminders::channels() reads. */
final class Fake_Live_Settings {
	private $channels;
	private $wa;
	private $live;
	public function __construct( array $channels, $wa, $live ) {
		$this->channels = $channels;
		$this->wa       = $wa;
		$this->live     = $live;
	}
	public function has( $key, $option ) {
		return 'live.reminder_channels' === $key && in_array( $option, $this->channels, true );
	}
	public function enabled( $key ) {
		return 'notifications.whatsapp_notifications_waabek' === $key ? $this->wa : ( 'notifications.send_on_whatsapp_live_class_reminder' === $key ? $this->live : false );
	}
}
