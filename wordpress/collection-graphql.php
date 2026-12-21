<?php
/**
 * Add this file to the active theme and require it from functions.php.
 * The collection type and fields are maintained in Secure Custom Fields.
 */
defined( 'ABSPATH' ) || exit;

add_action( 'graphql_register_types', static function () {
	register_graphql_field( 'RootQuery', 'onespaceCollectionSettings', array(
		'type' => 'String',
		'description' => 'Public storefront collection settings as JSON.',
		'args' => array( 'slug' => array( 'type' => array( 'non_null' => 'String' ) ) ),
		'resolve' => static function ( $root, $args ) {
			$slug = sanitize_title( $args['slug'] );
			$post = get_page_by_path( $slug, OBJECT, 'onespace_collection' );
			if ( ! $post || 'onespace_collection' !== $post->post_type || 'publish' !== $post->post_status || '' !== $post->post_password ) {
				return null;
			}
			$meta = static function ( $key ) use ( $post ) {
				return get_post_meta( $post->ID, 'osc_' . $key, true );
			};
			$lines = static function ( $key ) use ( $meta ) {
				return preg_split( '/\R/', (string) $meta( $key ) );
			};
			$slugs = static function ( $key ) use ( $lines ) {
				return array_values( array_unique( array_filter( array_map( 'sanitize_title', $lines( $key ) ) ) ) );
			};
			$copy = static function ( $prefix ) use ( $meta ) {
				return array(
					'enabled' => '0' !== $meta( $prefix . '_enabled' ),
					'eyebrow' => sanitize_text_field( $meta( $prefix . '_eyebrow' ) ),
					'title' => sanitize_text_field( $meta( $prefix . '_title' ) ),
					'description' => sanitize_textarea_field( $meta( $prefix . '_description' ) ),
				);
			};
			$filters = array();
			foreach ( $lines( 'filter_fields' ) as $line ) {
				$parts = explode( '|', $line, 2 );
				$field = strtolower( trim( $parts[0] ) );
				if ( in_array( $field, array( 'series', 'space', 'sector' ), true ) && ! isset( $filters[ $field ] ) ) {
					$filters[ $field ] = array( 'field' => $field, 'label' => sanitize_text_field( $parts[1] ?? '' ) );
				}
			}
			$faq = array();
			$count = min( 30, (int) $meta( 'faq_items' ) );
			for ( $index = 0; $index < $count; $index++ ) {
				$question = sanitize_text_field( $meta( "faq_items_{$index}_osc_question" ) );
				$answer = sanitize_textarea_field( $meta( "faq_items_{$index}_osc_answer" ) );
				if ( '' !== $question && '' !== $answer ) {
					$faq[] = array( 'question' => $question, 'answer' => $answer );
				}
			}
			return wp_json_encode( array(
				'product' => $copy( 'product' ) + array(
					'searchEnabled' => '0' !== $meta( 'search_enabled' ),
					'searchPlaceholder' => sanitize_text_field( $meta( 'search_placeholder' ) ),
					'slugs' => $slugs( 'product_slugs' ),
				),
				'filters' => array( 'enabled' => '0' !== $meta( 'filters_enabled' ), 'fields' => array_values( $filters ) ),
				'faq' => $copy( 'faq' ) + array( 'items' => $faq ),
				'accessories' => $copy( 'accessories' ) + array( 'slugs' => $slugs( 'accessory_slugs' ) ),
				'related' => $copy( 'related' ) + array(
					'familySlugs' => $slugs( 'family_slugs' ),
					'limit' => max( 1, min( 20, (int) ( $meta( 'related_limit' ) ?: 20 ) ) ),
				),
				'cta' => $copy( 'cta' ) + array(
					'primaryLabel' => sanitize_text_field( $meta( 'primary_label' ) ),
					'primaryHref' => esc_url_raw( $meta( 'primary_href' ), array( 'https', 'http' ) ),
					'secondaryLabel' => sanitize_text_field( $meta( 'secondary_label' ) ),
					'secondaryHref' => esc_url_raw( $meta( 'secondary_href' ), array( 'https', 'http' ) ),
				),
			) );
		},
	) );
} );
