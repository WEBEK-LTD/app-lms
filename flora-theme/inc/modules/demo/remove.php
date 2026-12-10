<?php
/**
 * Demo: removes what the import created, in batches, and puts back the
 * settings and options it changed (only where they still hold the demo's
 * value: anything the shop changed since is left as the shop set it).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The marketing collections' option names, for when the module is gone.
 *
 * @return array<string,string>
 */
function yf_demo_marketing_stores() {
	return function_exists( 'yf_marketing_stores' ) ? yf_marketing_stores() : array(
		'flash'  => 'flash_sales',
		'gifts'  => 'gifts',
		'offers' => 'offers',
		'popups' => 'popups',
	);
}

/**
 * Loosely equal values (an option read back may be a string).
 *
 * @param mixed $a Value.
 * @param mixed $b Value.
 * @return bool
 */
function yf_demo_same( $a, $b ) {
	if ( is_scalar( $a ) && is_scalar( $b ) ) {
		return (string) $a === (string) $b;
	}
	return $a == $b; // phpcs:ignore Universal.Operators.StrictComparisons.LooseEqual -- arrays from options.
}

/**
 * Removes a batch of demo content.
 *
 * @param int $budget How many posts or terms to delete in this request.
 * @return array{removed:int,remaining:int,done:bool}
 */
function yf_demo_remove_batch( $budget = 20 ) {
	yf_demo_raise_limits();
	$log     = &yf_demo_log( true );
	$removed = 0;

	// 1. Marketing items.
	if ( $log['marketing'] ) {
		$stores = yf_demo_marketing_stores();
		foreach ( $log['marketing'] as $type => $ids ) {
			if ( isset( $stores[ $type ] ) ) {
				$all = yf_data( $stores[ $type ], array() );
				$all = is_array( $all ) ? $all : array();
				foreach ( array_keys( (array) $ids ) as $id ) {
					unset( $all[ $id ] );
					++$removed;
				}
				if ( function_exists( 'yf_marketing_save_items' ) ) {
					yf_marketing_save_items( $type, $all );
				} else {
					yf_set_data( $stores[ $type ], $all );
				}
			}
		}
		$log['marketing'] = array();
	}

	// 2. Settings, options, data and theme mods back to what they were.
	if ( $log['settings'] ) {
		$raw     = get_option( YF_OPTION, array() );
		$raw     = is_array( $raw ) ? $raw : array();
		$changed = array();
		foreach ( $log['settings'] as $k => $s ) {
			if ( array_key_exists( $k, $raw ) && yf_demo_same( $raw[ $k ], $s['set'] ?? null ) ) {
				if ( ! empty( $s['had'] ) ) {
					$raw[ $k ] = $s['prev'];
				} else {
					unset( $raw[ $k ] );
				}
				$changed[ $k ] = $raw[ $k ] ?? null;
			}
		}
		update_option( YF_OPTION, $raw, true );
		if ( $changed ) {
			/** This action is documented in inc/core/options.php */
			do_action( 'yf_settings_saved', $changed );
		}
		$removed        += count( $log['settings'] );
		$log['settings'] = array();
	}
	foreach ( $log['options'] as $name => $o ) {
		if ( yf_demo_same( get_option( $name ), $o['set'] ?? null ) ) {
			if ( ! empty( $o['had'] ) ) {
				update_option( $name, $o['prev'] );
			} else {
				delete_option( $name );
			}
		}
		++$removed;
	}
	$log['options'] = array();
	foreach ( $log['data'] as $name => $d ) {
		if ( yf_demo_same( yf_data( $name, null ), $d['set'] ?? null ) ) {
			if ( ! empty( $d['had'] ) ) {
				yf_set_data( $name, $d['prev'] );
			} else {
				delete_option( 'yf_data_' . sanitize_key( $name ) );
			}
		}
		++$removed;
	}
	$log['data'] = array();
	foreach ( $log['mods'] as $name => $m ) {
		if ( yf_demo_same( get_theme_mod( $name, null ), $m['set'] ?? null ) ) {
			if ( ! empty( $m['had'] ) ) {
				set_theme_mod( $name, $m['prev'] );
			} else {
				remove_theme_mod( $name );
			}
		}
		++$removed;
	}
	$log['mods'] = array();

	// 3. Menus (their items go with them).
	foreach ( $log['created']['term'] as $id => $tax ) {
		if ( 'nav_menu' !== $tax ) {
			continue;
		}
		if ( '' !== (string) get_term_meta( (int) $id, '_yf_demo', true ) ) {
			wp_delete_nav_menu( (int) $id );
		}
		unset( $log['created']['term'][ $id ] );
		++$removed;
	}
	yf_demo_log_commit();

	// 4. Posts: coupons, pages, products, then photographs.
	$order = array( 'shop_coupon', 'page', 'product', 'attachment' );
	foreach ( $order as $type ) {
		foreach ( $log['created']['post'] as $id => $kind ) {
			if ( $budget <= 0 ) {
				break 2;
			}
			if ( $kind !== $type && ! ( 'attachment' === $type && ! in_array( $kind, $order, true ) ) ) {
				continue;
			}
			yf_demo_delete_post( (int) $id, (string) $kind );
			unset( $log['created']['post'][ $id ] );
			++$removed;
			--$budget;
		}
	}
	yf_demo_log_commit();

	// 5. Categories and tags, once their products are gone.
	if ( ! $log['created']['post'] ) {
		foreach ( $log['created']['term'] as $id => $tax ) {
			if ( $budget <= 0 ) {
				break;
			}
			if ( '' !== (string) get_term_meta( (int) $id, '_yf_demo', true ) && taxonomy_exists( $tax ) ) {
				wp_delete_term( (int) $id, $tax );
			}
			unset( $log['created']['term'][ $id ] );
			++$removed;
			--$budget;
		}
		// 6. Translations the demo added to the shop's own pages and terms.
		if ( ! $log['created']['term'] ) {
			foreach ( $log['meta'] as $k => $m ) {
				list( $type, $id, $key ) = $m;
				if ( 'term' === $type ) {
					delete_term_meta( (int) $id, $key );
				} else {
					delete_post_meta( (int) $id, $key );
				}
				unset( $log['meta'][ $k ] );
				++$removed;
			}
		}
	}

	$remaining = yf_demo_log_count();
	if ( 0 === $remaining ) {
		delete_option( 'yf_data_demo_log' );
		yf_demo_flush_caches();
		/**
		 * After the demo content was removed.
		 */
		do_action( 'yf_demo_removed' );
	} else {
		yf_demo_log_commit();
	}
	return array(
		'removed'   => $removed,
		'remaining' => $remaining,
		'done'      => 0 === $remaining,
	);
}

/**
 * Deletes one post the demo created (only while it still carries the demo mark).
 *
 * @param int    $id   Post.
 * @param string $kind Post type.
 */
function yf_demo_delete_post( $id, $kind ) {
	if ( ! get_post( $id ) || ! yf_demo_is_ours( $id ) ) {
		return;
	}
	if ( 'attachment' === $kind ) {
		wp_delete_attachment( $id, true );
		return;
	}
	if ( 'product' === $kind ) {
		foreach ( get_children( array( 'post_parent' => $id, 'post_type' => 'product_variation', 'post_status' => 'any', 'fields' => 'ids' ) ) as $vid ) {
			wp_delete_post( (int) $vid, true );
		}
		$product = function_exists( 'wc_get_product' ) ? wc_get_product( $id ) : null;
		if ( $product ) {
			$product->delete( true );
			return;
		}
	}
	wp_delete_post( $id, true );
}
