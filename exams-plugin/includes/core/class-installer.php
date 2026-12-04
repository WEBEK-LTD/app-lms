<?php
/**
 * Tables, roles, capabilities and schedules; versioned upgrades.
 *
 * Storage names are Yalla LMS's (yl_exam, {prefix}yalla_questions,
 * yalla_question_cats, yalla_attempts, yalla_question_reports, yalla_certificates),
 * so a site that used the exams of Yalla LMS keeps every exam, question and
 * result. dbDelta only adds: it never drops a column Yalla LMS wrote.
 *
 * Upgrades: bump YALLA_EXAMS_DB_VERSION and add a step to upgrade_steps().
 *
 * @package YallaExams
 */

namespace YallaExams\Core;

defined( 'ABSPATH' ) || exit;

final class Installer {

	const DB_OPTION = 'yalla_exams_db_version';

	/** Cron hooks of this plugin, cleared on deactivation. */
	const CRONS = array( 'yalla_exams_license_check', 'yalla_exams_cleanup', 'yalla_exams_sweep' );

	public static function activate() {
		self::create_tables();
		self::create_roles();
		self::upgrade_steps( (int) get_option( self::DB_OPTION, 0 ) );
		update_option( self::DB_OPTION, YALLA_EXAMS_DB_VERSION );
		// The exam and category addresses.
		update_option( 'yalla_exams_flush_rewrites', 1 );
		if ( did_action( 'init' ) ) {
			self::schedule();
		} else {
			add_action( 'init', array( __CLASS__, 'schedule' ) );
		}
		/**
		 * Fires after Yalla Exams created or upgraded its tables.
		 */
		do_action( 'yalla_exams_installed' );
	}

	public static function deactivate() {
		foreach ( self::CRONS as $hook ) {
			wp_clear_scheduled_hook( $hook );
		}
		if ( function_exists( 'yalla_exams' ) && yalla_exams()->license() ) {
			yalla_exams()->license()->release_site();
		}
	}

	public static function maybe_upgrade() {
		if ( (int) get_option( self::DB_OPTION, 0 ) < YALLA_EXAMS_DB_VERSION ) {
			self::activate();
		}
	}

	public static function schedule() {
		if ( ! wp_next_scheduled( 'yalla_exams_license_check' ) ) {
			wp_schedule_event( time() + 300, 'twicedaily', 'yalla_exams_license_check' );
		}
		if ( ! wp_next_scheduled( 'yalla_exams_cleanup' ) ) {
			wp_schedule_event( time() + 600, 'daily', 'yalla_exams_cleanup' );
		}
	}

	/**
	 * A table's full name: {prefix}yalla_{name}.
	 *
	 * @param string $name questions, question_cats, attempts…
	 * @return string
	 */
	public static function table( $name ) {
		global $wpdb;
		return $wpdb->prefix . 'yalla_' . $name;
	}

	/** Whether a table exists. */
	public static function has_table( $name ) {
		global $wpdb;
		$t = self::table( $name );
		return $t === $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $t ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	}

	/**
	 * Every table. Yalla LMS's ones keep Yalla LMS's columns, plus this plugin's.
	 */
	public static function create_tables() {
		global $wpdb;
		require_once ABSPATH . 'wp-admin/includes/upgrade.php';
		$c = $wpdb->get_charset_collate();

		// Question bank (Yalla LMS's table).
		dbDelta(
			'CREATE TABLE ' . self::table( 'questions' ) . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			type varchar(30) NOT NULL,
			title varchar(255) NOT NULL DEFAULT '',
			content longtext NULL,
			answers longtext NULL,
			settings longtext NULL,
			points decimal(8,2) NOT NULL DEFAULT 1,
			category_id bigint(20) unsigned NOT NULL DEFAULT 0,
			tags varchar(255) NOT NULL DEFAULT '',
			status varchar(20) NOT NULL DEFAULT 'publish',
			author bigint(20) unsigned NOT NULL DEFAULT 0,
			created_at datetime NOT NULL,
			updated_at datetime NOT NULL,
			PRIMARY KEY  (id),
			KEY category_id (category_id),
			KEY type (type),
			KEY author (author)
		) $c;"
		);

		// Question categories, nested (Yalla LMS's table).
		dbDelta(
			'CREATE TABLE ' . self::table( 'question_cats' ) . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			parent_id bigint(20) unsigned NOT NULL DEFAULT 0,
			name varchar(190) NOT NULL,
			description text NULL,
			PRIMARY KEY  (id),
			KEY parent_id (parent_id)
		) $c;"
		);

		// Attempts (Yalla LMS's table, with the columns its exam extras added, and this plugin's).
		dbDelta(
			'CREATE TABLE ' . self::table( 'attempts' ) . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			exam_id bigint(20) unsigned NOT NULL,
			course_id bigint(20) unsigned NOT NULL DEFAULT 0,
			user_id bigint(20) unsigned NOT NULL DEFAULT 0,
			token char(32) NOT NULL,
			attempt smallint(5) unsigned NOT NULL DEFAULT 1,
			status varchar(20) NOT NULL DEFAULT 'in_progress',
			questions longtext NULL,
			responses longtext NULL,
			score decimal(10,2) NULL,
			max_score decimal(10,2) NULL,
			percent decimal(6,2) NULL,
			passed tinyint(1) NULL,
			pending smallint(5) unsigned NOT NULL DEFAULT 0,
			violations smallint(5) unsigned NOT NULL DEFAULT 0,
			guest text NULL,
			ip varchar(64) NOT NULL DEFAULT '',
			note text NULL,
			started_at datetime NOT NULL,
			deadline_at datetime NULL,
			finished_at datetime NULL,
			time_spent int(10) unsigned NOT NULL DEFAULT 0,
			code varchar(20) NOT NULL DEFAULT '',
			rating tinyint(1) unsigned NULL,
			rating_note text NULL,
			extra longtext NULL,
			last_seen datetime NULL,
			is_read tinyint(1) unsigned NOT NULL DEFAULT 0,
			reviewed_by bigint(20) unsigned NOT NULL DEFAULT 0,
			reviewed_at datetime NULL,
			order_id bigint(20) unsigned NOT NULL DEFAULT 0,
			anonymous tinyint(1) unsigned NOT NULL DEFAULT 0,
			PRIMARY KEY  (id),
			UNIQUE KEY token (token),
			KEY exam_user (exam_id, user_id),
			KEY status (status),
			KEY code (code)
		) $c;"
		);

		// Questions reported by students (Yalla LMS's table).
		dbDelta(
			'CREATE TABLE ' . self::table( 'question_reports' ) . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			exam_id bigint(20) unsigned NOT NULL,
			question_id bigint(20) unsigned NOT NULL,
			attempt_id bigint(20) unsigned NOT NULL DEFAULT 0,
			user_id bigint(20) unsigned NOT NULL DEFAULT 0,
			reason varchar(20) NOT NULL DEFAULT 'other',
			body text NULL,
			status varchar(12) NOT NULL DEFAULT 'open',
			created_at datetime NOT NULL,
			resolved_by bigint(20) unsigned NOT NULL DEFAULT 0,
			resolved_at datetime NULL,
			PRIMARY KEY  (id),
			KEY exam_status (exam_id, status),
			KEY question_id (question_id)
		) $c;"
		);

		// Certificates: Yalla LMS's table when it runs; the same table (and columns) on their own.
		dbDelta(
			'CREATE TABLE ' . self::table( 'certificates' ) . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			code varchar(40) NOT NULL,
			user_id bigint(20) unsigned NOT NULL,
			course_id bigint(20) unsigned NOT NULL,
			template varchar(40) NOT NULL DEFAULT '',
			name varchar(190) NOT NULL DEFAULT '',
			issued_at datetime NOT NULL,
			exam_id bigint(20) unsigned NOT NULL DEFAULT 0,
			attempt_id bigint(20) unsigned NOT NULL DEFAULT 0,
			percent decimal(6,2) NULL,
			PRIMARY KEY  (id),
			UNIQUE KEY code (code),
			UNIQUE KEY user_course (user_id, course_id)
		) $c;"
		);

		// Question tags (the questions table keeps tag names, comma-separated, for Yalla LMS).
		dbDelta(
			'CREATE TABLE ' . self::table( 'question_tags' ) . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			name varchar(190) NOT NULL,
			slug varchar(190) NOT NULL,
			description text NULL,
			status varchar(20) NOT NULL DEFAULT 'publish',
			created_at datetime NOT NULL,
			PRIMARY KEY  (id),
			UNIQUE KEY slug (slug)
		) $c;"
		);

		// Information-form fields shared by every exam.
		dbDelta(
			'CREATE TABLE ' . self::table( 'exam_fields' ) . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			name varchar(190) NOT NULL,
			slug varchar(64) NOT NULL,
			type varchar(20) NOT NULL DEFAULT 'text',
			options text NULL,
			description text NULL,
			placeholder varchar(190) NOT NULL DEFAULT '',
			file_types varchar(190) NOT NULL DEFAULT '',
			max_mb smallint(5) unsigned NOT NULL DEFAULT 0,
			in_shortcodes tinyint(1) unsigned NOT NULL DEFAULT 0,
			status varchar(20) NOT NULL DEFAULT 'publish',
			sort int(10) NOT NULL DEFAULT 0,
			created_at datetime NOT NULL,
			PRIMARY KEY  (id),
			UNIQUE KEY slug (slug)
		) $c;"
		);

		// One row per answered question of a finished attempt (statistics).
		dbDelta(
			'CREATE TABLE ' . self::table( 'attempt_answers' ) . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			attempt_id bigint(20) unsigned NOT NULL,
			exam_id bigint(20) unsigned NOT NULL,
			question_id bigint(20) unsigned NOT NULL,
			user_id bigint(20) unsigned NOT NULL DEFAULT 0,
			value longtext NULL,
			answered tinyint(1) unsigned NOT NULL DEFAULT 0,
			correct tinyint(1) NULL,
			score decimal(10,2) NOT NULL DEFAULT 0,
			max_score decimal(10,2) NOT NULL DEFAULT 0,
			keyword varchar(40) NOT NULL DEFAULT '',
			created_at datetime NOT NULL,
			PRIMARY KEY  (id),
			UNIQUE KEY attempt_question (attempt_id, question_id),
			KEY exam_question (exam_id, question_id),
			KEY question_id (question_id)
		) $c;"
		);

		// Ratings and reviews of exams.
		dbDelta(
			'CREATE TABLE ' . self::table( 'exam_reviews' ) . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			exam_id bigint(20) unsigned NOT NULL,
			attempt_id bigint(20) unsigned NOT NULL DEFAULT 0,
			user_id bigint(20) unsigned NOT NULL DEFAULT 0,
			stars tinyint(1) unsigned NOT NULL DEFAULT 0,
			review text NULL,
			anonymous tinyint(1) unsigned NOT NULL DEFAULT 0,
			status varchar(20) NOT NULL DEFAULT 'publish',
			created_at datetime NOT NULL,
			PRIMARY KEY  (id),
			KEY exam_id (exam_id),
			KEY attempt_id (attempt_id)
		) $c;"
		);

		// Payments for paid exams.
		dbDelta(
			'CREATE TABLE ' . self::table( 'exam_orders' ) . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			exam_id bigint(20) unsigned NOT NULL,
			user_id bigint(20) unsigned NOT NULL DEFAULT 0,
			email varchar(190) NOT NULL DEFAULT '',
			name varchar(190) NOT NULL DEFAULT '',
			provider varchar(30) NOT NULL DEFAULT '',
			amount decimal(12,2) NOT NULL DEFAULT 0,
			currency char(3) NOT NULL DEFAULT '',
			terms varchar(20) NOT NULL DEFAULT 'lifetime',
			period_end datetime NULL,
			remaining int(10) NULL,
			status varchar(20) NOT NULL DEFAULT 'pending',
			external_id varchar(190) NOT NULL DEFAULT '',
			meta longtext NULL,
			created_at datetime NOT NULL,
			updated_at datetime NOT NULL,
			PRIMARY KEY  (id),
			KEY exam_user (exam_id, user_id),
			KEY status (status),
			KEY external_id (external_id)
		) $c;"
		);

		// What happened during an attempt (tab changes, hints, copies, violations).
		dbDelta(
			'CREATE TABLE ' . self::table( 'exam_events' ) . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			attempt_id bigint(20) unsigned NOT NULL,
			exam_id bigint(20) unsigned NOT NULL DEFAULT 0,
			user_id bigint(20) unsigned NOT NULL DEFAULT 0,
			type varchar(30) NOT NULL,
			value varchar(255) NOT NULL DEFAULT '',
			at datetime NOT NULL,
			PRIMARY KEY  (id),
			KEY attempt_type (attempt_id, type),
			KEY exam_id (exam_id)
		) $c;"
		);

		// Flashcards a person knows.
		dbDelta(
			'CREATE TABLE ' . self::table( 'flashcard_progress' ) . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			user_id bigint(20) unsigned NOT NULL,
			question_id bigint(20) unsigned NOT NULL,
			known tinyint(1) unsigned NOT NULL DEFAULT 0,
			updated_at datetime NOT NULL,
			PRIMARY KEY  (id),
			UNIQUE KEY user_question (user_id, question_id)
		) $c;"
		);

		/**
		 * Lets a package add its own tables (dbDelta with the charset given).
		 *
		 * @param string $charset_collate Charset and collation.
		 */
		do_action( 'yalla_exams_create_tables', $c );
	}

	/**
	 * One-time steps per database version (run from the version the site had).
	 *
	 * @param int $from Previous version (0 = first install).
	 */
	private static function upgrade_steps( $from ) {
		global $wpdb;
		if ( $from < 1 ) {
			$t = self::table( 'attempts' );
			// phpcs:disable WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
			// Unique codes for attempts made before Yalla LMS's exam extras.
			foreach ( (array) $wpdb->get_col( "SELECT id FROM {$t} WHERE code = '' LIMIT 5000" ) as $id ) {
				$wpdb->update( $t, array( 'code' => \YallaExams\Models\Attempt::new_code() ), array( 'id' => (int) $id ) );
			}
			// Ratings given on attempts become reviews.
			$rt = self::table( 'exam_reviews' );
			if ( ! (int) $wpdb->get_var( "SELECT COUNT(*) FROM {$rt}" ) ) {
				$wpdb->query( "INSERT INTO {$rt} (exam_id, attempt_id, user_id, stars, review, anonymous, status, created_at) SELECT exam_id, id, user_id, rating, rating_note, 0, 'publish', COALESCE(finished_at, started_at) FROM {$t} WHERE rating IS NOT NULL AND rating > 0" );
			}
			// Tags typed on questions become managed tags.
			$names = array();
			foreach ( (array) $wpdb->get_col( 'SELECT DISTINCT tags FROM ' . self::table( 'questions' ) . " WHERE tags <> ''" ) as $csv ) { // phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared -- fixed table name, no input.
				foreach ( explode( ',', (string) $csv ) as $n ) {
					$n = trim( $n );
					if ( '' !== $n ) {
						$names[ $n ] = true;
					}
				}
			}
			foreach ( array_keys( $names ) as $n ) {
				\YallaExams\Models\Tag::ensure( $n );
			}
			// phpcs:enable
			// Yalla LMS's general exam settings become this plugin's.
			\YallaExams\Settings\Lms_Migration::run();
		}
		/**
		 * Lets a package run its own one-time upgrade step.
		 *
		 * @param int $from Previous database version.
		 */
		do_action( 'yalla_exams_upgrade', $from );
	}

	/** Capabilities: everything for administrators, own exams for editors and instructors. */
	public static function create_roles() {
		foreach ( array( 'administrator', 'editor' ) as $role_name ) {
			$role = get_role( $role_name );
			if ( ! $role ) {
				continue;
			}
			foreach ( Access::caps( true ) as $cap ) {
				$role->add_cap( $cap );
			}
			$role->add_cap( 'edit_yalla_exams' );
			if ( 'administrator' === $role_name ) {
				$role->add_cap( 'manage_yalla_exams' );
			}
		}
		foreach ( array( 'yalla_instructor', 'author' ) as $role_name ) {
			$role = get_role( $role_name );
			if ( ! $role ) {
				continue;
			}
			foreach ( Access::caps( false ) as $cap ) {
				$role->add_cap( $cap );
			}
			$role->add_cap( 'edit_yalla_exams' );
		}
	}
}
