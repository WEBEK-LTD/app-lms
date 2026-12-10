<?php
/**
 * Festive: Gregorian dates of the Hijri days the occasions start on, by the
 * Umm al-Qura calendar, for Hijri years 1447–1460 (2025–2039). Used when the
 * PHP intl extension is missing. Generated with the hijri-converter package
 * (Umm al-Qura tables) and checked against published dates: 1 Ramadan 1447 =
 * 18 Feb 2026, 1 Shawwal 1447 = 20 Mar 2026, 10 Dhu al-Hijjah 1447 =
 * 27 May 2026, 1 Muharram 1448 = 16 Jun 2026. It matches ICU's
 * islamic-umalqura calendar up to 1451 (2030); from 1452 ICU is one day
 * later on some dates. Either way the owner confirms each year's dates in
 * Flora Admin › Occasions › Settings (offset or the date typed in).
 *
 * Keys: muharram (1 Muharram), mawlid (12 Rabi' al-Awwal), ramadan
 * (1 Ramadan), shawwal (1 Shawwal), adha (10 Dhu al-Hijjah).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	1447 => array( 'muharram' => '2025-06-26', 'mawlid' => '2025-09-04', 'ramadan' => '2026-02-18', 'shawwal' => '2026-03-20', 'adha' => '2026-05-27' ),
	1448 => array( 'muharram' => '2026-06-16', 'mawlid' => '2026-08-25', 'ramadan' => '2027-02-08', 'shawwal' => '2027-03-09', 'adha' => '2027-05-16' ),
	1449 => array( 'muharram' => '2027-06-06', 'mawlid' => '2027-08-14', 'ramadan' => '2028-01-28', 'shawwal' => '2028-02-26', 'adha' => '2028-05-05' ),
	1450 => array( 'muharram' => '2028-05-25', 'mawlid' => '2028-08-03', 'ramadan' => '2029-01-16', 'shawwal' => '2029-02-14', 'adha' => '2029-04-24' ),
	1451 => array( 'muharram' => '2029-05-14', 'mawlid' => '2029-07-24', 'ramadan' => '2030-01-05', 'shawwal' => '2030-02-04', 'adha' => '2030-04-13' ),
	1452 => array( 'muharram' => '2030-05-03', 'mawlid' => '2030-07-13', 'ramadan' => '2030-12-26', 'shawwal' => '2031-01-24', 'adha' => '2031-04-02' ),
	1453 => array( 'muharram' => '2031-04-23', 'mawlid' => '2031-07-02', 'ramadan' => '2031-12-15', 'shawwal' => '2032-01-14', 'adha' => '2032-03-22' ),
	1454 => array( 'muharram' => '2032-04-11', 'mawlid' => '2032-06-20', 'ramadan' => '2032-12-04', 'shawwal' => '2033-01-02', 'adha' => '2033-03-11' ),
	1455 => array( 'muharram' => '2033-04-01', 'mawlid' => '2033-06-09', 'ramadan' => '2033-11-23', 'shawwal' => '2033-12-23', 'adha' => '2034-03-01' ),
	1456 => array( 'muharram' => '2034-03-21', 'mawlid' => '2034-05-30', 'ramadan' => '2034-11-12', 'shawwal' => '2034-12-12', 'adha' => '2035-02-18' ),
	1457 => array( 'muharram' => '2035-03-11', 'mawlid' => '2035-05-20', 'ramadan' => '2035-11-01', 'shawwal' => '2035-12-01', 'adha' => '2036-02-07' ),
	1458 => array( 'muharram' => '2036-02-28', 'mawlid' => '2036-05-08', 'ramadan' => '2036-10-20', 'shawwal' => '2036-11-19', 'adha' => '2037-01-26' ),
	1459 => array( 'muharram' => '2037-02-16', 'mawlid' => '2037-04-28', 'ramadan' => '2037-10-10', 'shawwal' => '2037-11-08', 'adha' => '2038-01-16' ),
	1460 => array( 'muharram' => '2038-02-05', 'mawlid' => '2038-04-17', 'ramadan' => '2038-09-30', 'shawwal' => '2038-10-29', 'adha' => '2039-01-05' ),
);
