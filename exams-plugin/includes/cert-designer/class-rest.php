<?php
/**
 * REST API of the certificate designer (namespace yalla-cert/v1).
 *
 *   GET    templates                    own templates + default id
 *   POST   templates                    create
 *   GET    templates/{id}
 *   PUT    templates/{id}               save (POST also accepted)
 *   DELETE templates/{id}
 *   POST   templates/{id}/duplicate
 *   GET    designs                      ready designs (?lang=ar|en)
 *   POST   designs/{slug}/use           editable copy of a ready design ({ lang: ar|en })
 *   POST   preview                      template JSON → rendered HTML (when the renderer is installed)
 *   PUT    default                      { id } (POST also accepted)
 *
 * Every route needs Host::can_design() and the REST nonce (cookie auth).
 * Writes also stop when the host says it is read-only (Host::can_write(), when it has one).
 *
 * @package YallaCertDesigner
 */

namespace Yalla\CertDesigner;

use WP_Error;
use WP_REST_Request;
use WP_REST_Server;

defined( 'ABSPATH' ) || exit;

final class Rest {

	const NS = 'yalla-cert/v1';

	/** @var Host|null */
	private static $host = null;

	/**
	 * Registers the routes (on rest_api_init, or right away when it already ran).
	 *
	 * @param Host $host The plugin that runs the designer.
	 */
	public static function register( Host $host ) {
		self::$host = $host;
		if ( did_action( 'rest_api_init' ) && ! doing_action( 'rest_api_init' ) ) {
			self::routes();
		} else {
			add_action( 'rest_api_init', array( __CLASS__, 'routes' ) );
		}
	}

	/** @return Host|null */
	public static function host() {
		return self::$host;
	}

	public static function can() {
		return self::$host && self::$host->can_design();
	}

	/** Writes refused while the host is read-only. */
	private static function read_only() {
		if ( self::$host && method_exists( self::$host, 'can_write' ) && ! self::$host->can_write() ) {
			return new WP_Error( 'read_only', __( 'Certificate templates are read-only right now.', 'yalla-cert' ), array( 'status' => 403 ) );
		}
		return null;
	}

	/** Largest request body a route accepts (bytes). */
	const MAX_BODY = 1048576;

	/** The fields a template may send (Schema::clean() cleans each one). */
	private static function template_args() {
		return array(
			'name'     => array(
				'type'      => 'string',
				'maxLength' => 200,
			),
			'size'     => array(
				'type'      => 'string',
				'maxLength' => 20,
			),
			'orient'   => array(
				'type'      => 'string',
				'maxLength' => 20,
			),
			'design'   => array(
				'type'      => array( 'string', 'null' ),
				'maxLength' => 40,
			),
			'bg'       => array( 'type' => 'object' ),
			'frame'    => array( 'type' => 'object' ),
			'fonts'    => array( 'type' => 'object' ),
			'elements' => array(
				'type'     => 'array',
				'maxItems' => Schema::MAX_ELEMENTS,
				'items'    => array( 'type' => 'object' ),
			),
		);
	}

	/** Refuses a request body over MAX_BODY. */
	private static function too_big( WP_REST_Request $r ) {
		if ( strlen( (string) $r->get_body() ) > self::MAX_BODY ) {
			return new WP_Error( 'too_big', __( 'This template is too big to save.', 'yalla-cert' ), array( 'status' => 413 ) );
		}
		return null;
	}

	public static function routes() {
		$id   = '(?P<id>t_[a-z0-9]{5,16}|[1-9][0-9]{0,8})';
		$can  = array( __CLASS__, 'can' );
		$lang = array(
			'lang' => array(
				'type' => 'string',
				'enum' => array( 'ar', 'en', '' ),
			),
		);
		$tpl  = array(
			'methods'             => WP_REST_Server::CREATABLE,
			'permission_callback' => $can,
			'callback'            => array( __CLASS__, 'create' ),
			'args'                => self::template_args(),
		);
		$list = array(
			'methods'             => WP_REST_Server::READABLE,
			'permission_callback' => $can,
			'callback'            => array( __CLASS__, 'index' ),
		);
		register_rest_route( self::NS, '/templates', array( $list, $tpl ) );
		register_rest_route(
			self::NS,
			'/templates/' . $id,
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'permission_callback' => $can,
					'callback'            => array( __CLASS__, 'read' ),
				),
				array(
					'methods'             => WP_REST_Server::EDITABLE,
					'permission_callback' => $can,
					'callback'            => array( __CLASS__, 'update' ),
					'args'                => self::template_args(),
				),
				array(
					'methods'             => WP_REST_Server::DELETABLE,
					'permission_callback' => $can,
					'callback'            => array( __CLASS__, 'remove' ),
				),
			)
		);
		register_rest_route(
			self::NS,
			'/templates/' . $id . '/duplicate',
			array(
				'methods'             => WP_REST_Server::CREATABLE,
				'permission_callback' => $can,
				'callback'            => array( __CLASS__, 'duplicate' ),
			)
		);
		register_rest_route(
			self::NS,
			'/designs',
			array(
				'methods'             => WP_REST_Server::READABLE,
				'permission_callback' => $can,
				'callback'            => array( __CLASS__, 'designs' ),
				'args'                => $lang,
			)
		);
		register_rest_route(
			self::NS,
			'/designs/(?P<slug>[a-z0-9][a-z0-9-]{0,39})/use',
			array(
				'methods'             => WP_REST_Server::CREATABLE,
				'permission_callback' => $can,
				'callback'            => array( __CLASS__, 'use_design' ),
				'args'                => $lang,
			)
		);
		register_rest_route(
			self::NS,
			'/preview',
			array(
				'methods'             => WP_REST_Server::CREATABLE,
				'permission_callback' => $can,
				'callback'            => array( __CLASS__, 'preview' ),
				'args'                => array_merge(
					$lang,
					array(
						'template' => array(
							'type'     => 'object',
							'required' => true,
						),
					)
				),
			)
		);
		register_rest_route(
			self::NS,
			'/default',
			array(
				'methods'             => WP_REST_Server::EDITABLE,
				'permission_callback' => $can,
				'callback'            => array( __CLASS__, 'set_default' ),
				'args'                => array(
					'id' => array(
						'type'      => 'string',
						'required'  => true,
						'maxLength' => 40,
						'pattern'   => '^(t_[a-z0-9]{5,16}|[1-9][0-9]{0,8})$',
					),
				),
			)
		);
	}

	/* -------------------------------------------------------- callbacks */

	private static function not_found() {
		return new WP_Error( 'not_found', __( 'Template not found.', 'yalla-cert' ), array( 'status' => 404 ) );
	}

	/** Every own template, for the editor. */
	public static function index() {
		return array(
			'templates' => array_values( array_map( array( Store::class, 'for_editor' ), Store::all() ) ),
			'default'   => Store::default_id(),
		);
	}

	public static function read( WP_REST_Request $r ) {
		$t = Store::get( $r['id'] );
		return $t ? Store::for_editor( $t ) : self::not_found();
	}

	public static function create( WP_REST_Request $r ) {
		$err = self::read_only() ?? self::too_big( $r );
		if ( $err ) {
			return $err;
		}
		$t = Store::save( '', (array) $r->get_json_params() );
		return is_wp_error( $t ) ? $t : new \WP_REST_Response( Store::for_editor( $t ), 201 );
	}

	public static function update( WP_REST_Request $r ) {
		$err = self::read_only() ?? self::too_big( $r );
		if ( $err ) {
			return $err;
		}
		if ( ! Store::get( $r['id'] ) ) {
			return self::not_found();
		}
		$t = Store::save( $r['id'], (array) $r->get_json_params() );
		return is_wp_error( $t ) ? $t : Store::for_editor( $t );
	}

	public static function remove( WP_REST_Request $r ) {
		$err = self::read_only();
		if ( $err ) {
			return $err;
		}
		if ( ! Store::delete( $r['id'] ) ) {
			return self::not_found();
		}
		return array(
			'deleted' => true,
			'default' => Store::default_id(),
		);
	}

	public static function duplicate( WP_REST_Request $r ) {
		$err = self::read_only();
		if ( $err ) {
			return $err;
		}
		$t = Store::duplicate( $r['id'] );
		if ( null === $t ) {
			return self::not_found();
		}
		return is_wp_error( $t ) ? $t : new \WP_REST_Response( Store::for_editor( $t ), 201 );
	}

	/** Ready designs; ?lang=ar|en picks their language (default: the user's). */
	public static function designs( WP_REST_Request $r ) {
		return array_values( array_map( array( Store::class, 'for_editor' ), Store::designs( self::lang( $r ) ) ) );
	}

	/** The "lang" parameter (query or JSON body), or null. */
	private static function lang( WP_REST_Request $r ) {
		$l = $r->get_param( 'lang' );
		return is_string( $l ) && in_array( $l, array( 'ar', 'en' ), true ) ? $l : null;
	}

	public static function use_design( WP_REST_Request $r ) {
		$err = self::read_only();
		if ( $err ) {
			return $err;
		}
		$t = Store::use_design( $r['slug'], self::lang( $r ) );
		if ( null === $t ) {
			return new WP_Error( 'not_found', __( 'Design not found.', 'yalla-cert' ), array( 'status' => 404 ) );
		}
		return is_wp_error( $t ) ? $t : new \WP_REST_Response( Store::for_editor( $t ), 201 );
	}

	public static function set_default( WP_REST_Request $r ) {
		$err = self::read_only();
		if ( $err ) {
			return $err;
		}
		$id = (string) ( $r->get_param( 'id' ) ?? '' );
		if ( ! Store::set_default( $id ) ) {
			return self::not_found();
		}
		return array( 'default' => Store::default_id() );
	}

	/**
	 * The template drawn with sample values, by the module's HTML renderer.
	 *
	 * Body: { template: {…}, lang: "en"|"ar" }.
	 */
	public static function preview( WP_REST_Request $r ) {
		$err = self::too_big( $r );
		if ( $err ) {
			return $err;
		}
		$body = (array) $r->get_json_params();
		$t    = Schema::clean( isset( $body['template'] ) && is_array( $body['template'] ) ? $body['template'] : array() );
		$lang = 'ar' === ( $body['lang'] ?? '' ) ? 'ar' : 'en';
		$vars = self::$host ? (array) self::$host->sample( $lang ) : array();
		$fn   = self::renderer();
		if ( ! $fn ) {
			return new WP_Error( 'no_renderer', __( 'The certificate renderer is not installed.', 'yalla-cert' ), array( 'status' => 501 ) );
		}
		return array(
			'html' => (string) call_user_func( $fn, $t, $vars, $lang ),
			'lang' => $lang,
		);
	}

	/**
	 * The HTML renderer's entry point, when installed: filter yalla_cert_preview_renderer,
	 * else Render\Renderer::html( $template, $vars, array( 'lang' => $lang ) ).
	 *
	 * @return callable|null
	 */
	private static function renderer() {
		$fn = apply_filters( 'yalla_cert_preview_renderer', null );
		if ( is_callable( $fn ) ) {
			return $fn;
		}
		if ( class_exists( __NAMESPACE__ . '\\Render\\Renderer' ) && is_callable( array( __NAMESPACE__ . '\\Render\\Renderer', 'html' ) ) ) {
			return function ( $t, $vars, $lang ) {
				return call_user_func( array( __NAMESPACE__ . '\\Render\\Renderer', 'html' ), $t, $vars, array( 'lang' => $lang ) );
			};
		}
		return null;
	}
}
