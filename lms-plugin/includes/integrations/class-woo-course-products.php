<?php
/**
 * Stand-in for Yallapp's \Yallapp\Lms\Woo_Course_Products on Yallapp plugins
 * that don't have it yet. When the real interface exists, the adapter aliases
 * it to this name instead and this file is never loaded.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Integrations;

defined( 'ABSPATH' ) || exit;

interface Woo_Course_Products {
}
