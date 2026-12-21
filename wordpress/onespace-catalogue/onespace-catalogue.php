<?php
/**
 * Plugin Name: ONESPACE Catalogue
 * Description: Product catalogue taxonomies, approved pricing and WPGraphQL projection.
 * Version: 1.0.0
 */

defined( 'ABSPATH' ) || exit;

function onespace_catalogue_taxonomies() {
	return array(
		'category'    => array( 'os_product_category', 'Product categories', true ),
		'material'    => array( 'os_material', 'Materials', false ),
		'colour'      => array( 'os_colour', 'Colours', false ),
		'displaySize' => array( 'os_display_size', 'Display sizes', false ),
		'mounting'    => array( 'os_mounting_type', 'Mounting types', false ),
	);
}

add_action( 'init', static function () {
	if ( ! post_type_exists( 'onespace_product' ) ) {
		return;
	}
	foreach ( onespace_catalogue_taxonomies() as list( $name, $label, $hierarchical ) ) {
		if ( taxonomy_exists( $name ) ) {
			register_taxonomy_for_object_type( $name, 'onespace_product' );
			continue;
		}
		register_taxonomy( $name, 'onespace_product', array(
			'label'             => $label,
			'hierarchical'      => $hierarchical,
			'public'            => false,
			'show_ui'           => true,
			'show_admin_column' => true,
			'show_in_rest'      => true,
			'rewrite'           => false,
			'query_var'         => false,
		) );
	}
}, 30 );

add_action( 'acf/init', static function () {
	if ( ! function_exists( 'acf_add_local_field_group' ) ) {
		return;
	}
	acf_add_local_field_group( array(
		'key'          => 'group_onespace_catalogue_price',
		'title'        => 'Catalogue pricing',
		'show_in_rest' => 0,
		'location'     => array( array( array( 'param' => 'post_type', 'operator' => '==', 'value' => 'onespace_product' ) ) ),
		'fields'       => array(
			array( 'key' => 'field_os_catalogue_price', 'name' => 'catalogue_price', 'label' => 'Unit price', 'type' => 'number', 'min' => 0.01, 'step' => 0.01 ),
			array( 'key' => 'field_os_catalogue_currency', 'name' => 'catalogue_currency', 'label' => 'ISO currency code', 'type' => 'text', 'maxlength' => 3, 'placeholder' => 'INR' ),
			array( 'key' => 'field_os_catalogue_approved', 'name' => 'catalogue_price_approved', 'label' => 'Publish this price', 'type' => 'true_false', 'default_value' => 0, 'ui' => 1 ),
		),
	) );
} );

add_action( 'rest_api_init', static function () {
	register_rest_field( 'onespace_product', 'catalogue_terms', array(
		'get_callback' => static function ( $object ) {
			$post = get_post( (int) ( $object['id'] ?? 0 ) );
			if ( ! $post || '' !== $post->post_password ) {
				return (object) array();
			}
			$result = array();
			foreach ( onespace_catalogue_taxonomies() as $key => list( $name ) ) {
				$names = wp_get_post_terms( $post->ID, $name, array( 'fields' => 'names' ) );
				$result[ $key ] = is_wp_error( $names ) ? array() : array_values( $names );
			}
			return $result;
		},
		'schema'       => array( 'type' => 'object', 'context' => array( 'view', 'edit' ) ),
	) );
	register_rest_field( 'onespace_product', 'catalogue_pricing', array(
		'get_callback' => static function ( $object ) {
			$post = get_post( (int) ( $object['id'] ?? 0 ) );
			if ( ! $post || '' !== $post->post_password ) {
				return null;
			}
			$id = $post->ID;
			$price = get_post_meta( $id, 'catalogue_price', true );
			$currency = strtoupper( trim( (string) get_post_meta( $id, 'catalogue_currency', true ) ) );
			if ( ! in_array( get_post_meta( $id, 'catalogue_price_approved', true ), array( true, '1', 1 ), true )
				|| ! is_numeric( $price ) || ! is_finite( (float) $price ) || (float) $price <= 0
				|| ! preg_match( '/^[A-Z]{3}$/', $currency ) ) {
				return null;
			}
			return array( 'amount' => (float) $price, 'currency' => $currency );
		},
		'schema'       => array( 'type' => array( 'object', 'null' ), 'context' => array( 'view', 'edit' ) ),
	) );
} );

add_action( 'graphql_register_types', static function () {
	register_graphql_object_type( 'OnespaceCataloguePage', array(
		'fields' => array(
			'rows'       => array( 'type' => array( 'list_of' => 'String' ), 'description' => 'Public catalogue records, serialized as JSON.' ),
			'totalPages' => array( 'type' => 'Int' ),
		),
	) );
	register_graphql_field( 'RootQuery', 'onespaceCatalogue', array(
		'type'    => 'OnespaceCataloguePage',
		'args'    => array( 'page' => array( 'type' => 'Int', 'defaultValue' => 1 ) ),
		'resolve' => static function ( $root, $args ) {
			$request = new WP_REST_Request( 'GET', '/wp/v2/onespace_product' );
			$request->set_query_params( array(
				'status'   => 'publish',
				'context'  => 'view',
				'page'     => max( 1, min( 500, (int) ( $args['page'] ?? 1 ) ) ),
				'per_page' => 100,
				'orderby'  => 'date',
				'order'    => 'desc',
				'_embed'   => 'wp:featuredmedia',
				'_fields'  => 'id,slug,status,date,menu_order,title,content.protected,featured_media,acf,catalogue_terms,catalogue_pricing,_links,_embedded',
			) );
			$response = rest_do_request( $request );
			if ( $response->is_error() ) {
				throw new \GraphQL\Error\UserError( 'The public product catalogue could not be loaded.' );
			}
			$allowed_fields = array_flip( array(
				'product_family', 'summary', 'descriptor', 'hero_media', 'supported_spaces',
				'supported_sectors', 'compatible_accessories', 'key_features', 'finishes',
				'display_compatibility', 'mobility', 'height_adjustment', 'configurable',
			) );
			$rows = array();
			foreach ( rest_get_server()->response_to_data( $response, array( 'wp:featuredmedia' ) ) as $row ) {
				$post = get_post( (int) ( $row['id'] ?? 0 ) );
				if ( ! $post || 'publish' !== $post->post_status || '' !== $post->post_password ) {
					continue;
				}
				$row['acf'] = array_intersect_key( (array) ( $row['acf'] ?? array() ), $allowed_fields );
				$row['menu_order'] = (int) $post->menu_order;
				$rows[] = wp_json_encode( $row );
			}
			$headers = array_change_key_case( $response->get_headers(), CASE_LOWER );
			return array( 'rows' => $rows, 'totalPages' => (int) ( $headers['x-wp-totalpages'] ?? 1 ) );
		},
	) );
} );
