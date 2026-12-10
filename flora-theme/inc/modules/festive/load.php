<?php
/**
 * Module "festive": occasion decorations (New Year, Yennayer, Ramadan, the
 * two Eids, Mother's Day, the national days, winter…) drawn by one small
 * canvas engine (assets/js/festive.js) as modern light forms, petals,
 * leaves, foil and snow.
 *
 * Dates come from calendar.php (Gregorian rules and Umm al-Qura Hijri dates
 * with the shop's offset), the occasions and their settings from
 * settings.php, the front end from render.php and Flora Admin › Occasions
 * from admin.php. Templates hook in through the filters and CSS variables
 * listed in docs/ARCHITECTURE.md ("Festive").
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

define( 'YF_FESTIVE_DIR', __DIR__ . '/' );

require YF_FESTIVE_DIR . 'settings.php';
require YF_FESTIVE_DIR . 'calendar.php';
require YF_FESTIVE_DIR . 'render.php';
require YF_FESTIVE_DIR . 'admin.php';
