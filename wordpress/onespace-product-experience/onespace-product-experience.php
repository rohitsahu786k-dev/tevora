<?php
/**
 * Plugin Name:       ONESPACE Product Experience
 * Description:       3D model, hotspot, related-product and CTA fields for the onespace_product post type; secure GLB/USDZ uploads; on-demand revalidation of the Next.js storefront.
 * Version:           1.0.0
 * Requires PHP:      7.4
 * Requires Plugins:  secure-custom-fields
 * Author:            ONESPACE
 * License:           GPL-2.0-or-later
 * Text Domain:       onespace-product-experience
 *
 * Additive only: it registers NEW fields and never touches the existing
 * onespace_product field groups, keys or stored values.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const ONESPACE_PX_POST_TYPE = 'onespace_product';
/** Largest GLB/USDZ accepted through the Media Library (MB). Override in wp-config.php. */
const ONESPACE_PX_DEFAULT_MAX_MB = 50;

/* -------------------------------------------------------------------------
 * 1. Dependency notice (SCF or ACF must be active).
 * ---------------------------------------------------------------------- */
add_action(
	'admin_notices',
	static function () {
		if ( function_exists( 'acf_add_local_field_group' ) || ! current_user_can( 'activate_plugins' ) ) {
			return;
		}
		echo '<div class="notice notice-error"><p><strong>ONESPACE Product Experience</strong> needs Secure Custom Fields (or ACF) to be active. The 3D product fields are not available until it is.</p></div>';
	}
);

/* -------------------------------------------------------------------------
 * 2. Field group (appears on the existing Products editor, exposed in REST).
 * ---------------------------------------------------------------------- */
add_action(
	'acf/init',
	static function () {
		if ( ! function_exists( 'acf_add_local_field_group' ) ) {
			return;
		}

		$when_3d_enabled = array(
			array(
				array(
					'field'    => 'field_onespace_px_enable_3d',
					'operator' => '==',
					'value'    => '1',
				),
			),
		);

		acf_add_local_field_group(
			array(
				'key'                   => 'group_onespace_product_experience',
				'title'                 => 'Product 3D Experience & Page Extras',
				'fields'                => array(
					/* ---- Tab: 3D experience ---- */
					array(
						'key'       => 'field_onespace_px_tab_3d',
						'label'     => '3D Experience',
						'type'      => 'tab',
						'placement' => 'top',
					),
					array(
						'key'           => 'field_onespace_px_enable_3d',
						'label'         => 'Enable 3D Viewer',
						'name'          => 'enable_3d_viewer',
						'type'          => 'true_false',
						'instructions'  => 'Shows the interactive 3D viewer on the product page. Needs a valid GLB file below. Leave on unless you want to hide an uploaded model.',
						'default_value' => 1,
						'ui'            => 1,
						'show_in_rest'  => 1,
					),
					array(
						'key'               => 'field_onespace_px_models',
						'label'             => 'Product 3D Models',
						'name'              => 'product_3d_models',
						'type'              => 'repeater',
						'instructions'      => 'Add every GLB available for this product. The first valid row is the default model. Leave empty to use the legacy single-model fields below.',
						'layout'            => 'block',
						'button_label'      => 'Add 3D model',
						'conditional_logic' => $when_3d_enabled,
						'show_in_rest'      => 1,
						'sub_fields'        => array(
							array(
								'key'      => 'field_onespace_px_model_key',
								'label'    => 'Model key',
								'name'     => 'model_key',
								'type'     => 'text',
								'required' => 1,
								'instructions' => 'Stable lowercase key, for example xlat-se.',
							),
							array(
								'key'      => 'field_onespace_px_model_name',
								'label'    => 'Model name',
								'name'     => 'model_name',
								'type'     => 'text',
								'required' => 1,
							),
							array(
								'key'   => 'field_onespace_px_model_kind',
								'label' => 'Model description',
								'name'  => 'model_kind',
								'type'  => 'text',
							),
							array(
								'key'           => 'field_onespace_px_model_file',
								'label'         => 'GLB file',
								'name'          => 'model_file',
								'type'          => 'file',
								'required'      => 1,
								'return_format' => 'id',
								'library'       => 'all',
								'mime_types'    => 'glb',
							),
							array(
								'key'           => 'field_onespace_px_model_poster',
								'label'         => 'Poster image',
								'name'          => 'model_poster',
								'type'          => 'image',
								'return_format' => 'id',
								'preview_size'  => 'medium',
							),
							array(
								'key'   => 'field_onespace_px_model_alt',
								'label' => 'Accessible description',
								'name'  => 'model_alt',
								'type'  => 'text',
							),
							array(
								'key'           => 'field_onespace_px_model_auto_rotate',
								'label'         => 'Auto rotate',
								'name'          => 'model_auto_rotate',
								'type'          => 'true_false',
								'default_value' => 1,
								'ui'            => 1,
							),
							array(
								'key'           => 'field_onespace_px_model_allow_download',
								'label'         => 'Allow download',
								'name'          => 'model_allow_download',
								'type'          => 'true_false',
								'default_value' => 0,
								'ui'            => 1,
							),
						),
					),
					array(
						'key'               => 'field_onespace_px_model',
						'label'             => 'Product 3D Model (GLB)',
						'name'              => 'product_3d_model',
						'type'              => 'file',
						'instructions'      => 'Upload the product .glb file. Recommended size 5-15 MB (maximum ' . ONESPACE_PX_DEFAULT_MAX_MB . ' MB). Use Draco/Meshopt compression and compressed textures where possible.',
						'return_format'     => 'id',
						'library'           => 'all',
						'mime_types'        => 'glb',
						'conditional_logic' => $when_3d_enabled,
						'show_in_rest'      => 1,
					),
					array(
						'key'               => 'field_onespace_px_poster',
						'label'             => '3D Poster Image',
						'name'              => 'product_3d_poster',
						'type'              => 'image',
						'instructions'      => 'Shown while the model loads and as the fallback when 3D is unavailable. Use a render of the same view as the model, about 1600 px wide.',
						'return_format'     => 'id',
						'preview_size'      => 'medium',
						'library'           => 'all',
						'conditional_logic' => $when_3d_enabled,
						'show_in_rest'      => 1,
					),
					array(
						'key'               => 'field_onespace_px_alt',
						'label'             => '3D Model Description',
						'name'              => 'product_3d_alt_text',
						'type'              => 'text',
						'instructions'      => 'Read by screen readers. Describe the product, e.g. "Mediawall with oak slats and a built-in credenza".',
						'conditional_logic' => $when_3d_enabled,
						'show_in_rest'      => 1,
					),
					array(
						'key'               => 'field_onespace_px_default_view',
						'label'             => 'Default Gallery View',
						'name'              => 'default_gallery_view',
						'type'              => 'select',
						'instructions'      => 'What visitors see first.',
						'choices'           => array(
							'images' => 'Images',
							'3d'     => '3D model',
						),
						'default_value'     => 'images',
						'return_format'     => 'value',
						'conditional_logic' => $when_3d_enabled,
						'show_in_rest'      => 1,
					),
					array(
						'key'               => 'field_onespace_px_auto_rotate',
						'label'             => 'Auto Rotate',
						'name'              => 'model_auto_rotate',
						'type'              => 'true_false',
						'instructions'      => 'Slowly rotates the model. Visitors can pause it, and it never runs for people who prefer reduced motion.',
						'default_value'     => 0,
						'ui'                => 1,
						'conditional_logic' => $when_3d_enabled,
						'show_in_rest'      => 1,
					),
					array(
						'key'               => 'field_onespace_px_enable_ar',
						'label'             => 'Enable AR',
						'name'              => 'enable_ar',
						'type'              => 'true_false',
						'instructions'      => 'Shows a "view in your space" button on phones and tablets that support AR. Android uses the GLB; iPhone and iPad need the USDZ file below.',
						'default_value'     => 0,
						'ui'                => 1,
						'conditional_logic' => $when_3d_enabled,
						'show_in_rest'      => 1,
					),
					array(
						'key'               => 'field_onespace_px_usdz',
						'label'             => 'iOS AR Model (USDZ)',
						'name'              => 'product_usdz_model',
						'type'              => 'file',
						'instructions'      => 'Optional. Needed only for AR on iPhone and iPad.',
						'return_format'     => 'id',
						'library'           => 'all',
						'mime_types'        => 'usdz',
						'conditional_logic' => array(
							array(
								array(
									'field'    => 'field_onespace_px_enable_3d',
									'operator' => '==',
									'value'    => '1',
								),
								array(
									'field'    => 'field_onespace_px_enable_ar',
									'operator' => '==',
									'value'    => '1',
								),
							),
						),
						'show_in_rest'      => 1,
					),
					array(
						'key'               => 'field_onespace_px_allow_download',
						'label'             => 'Allow Model Download',
						'name'              => 'allow_model_download',
						'type'              => 'true_false',
						'instructions'      => 'Adds the GLB to the public downloads. Leave off unless you intend to publish the 3D model.',
						'default_value'     => 0,
						'ui'                => 1,
						'conditional_logic' => $when_3d_enabled,
						'show_in_rest'      => 1,
					),
					array(
						'key'               => 'field_onespace_px_orbit',
						'label'             => 'Initial Camera Orbit',
						'name'              => 'model_camera_orbit',
						'type'              => 'text',
						'instructions'      => 'Advanced, optional. "theta phi radius", e.g. 0deg 75deg 105%. Leave blank to frame the model automatically.',
						'placeholder'       => 'auto auto auto',
						'conditional_logic' => $when_3d_enabled,
						'show_in_rest'      => 1,
					),
					array(
						'key'               => 'field_onespace_px_target',
						'label'             => 'Camera Target',
						'name'              => 'model_camera_target',
						'type'              => 'text',
						'instructions'      => 'Advanced, optional. "x y z", e.g. 0m 1m 0m.',
						'placeholder'       => 'auto auto auto',
						'conditional_logic' => $when_3d_enabled,
						'show_in_rest'      => 1,
					),
					array(
						'key'               => 'field_onespace_px_fov',
						'label'             => 'Field of View',
						'name'              => 'model_field_of_view',
						'type'              => 'text',
						'instructions'      => 'Advanced, optional. e.g. 30deg.',
						'placeholder'       => 'auto',
						'conditional_logic' => $when_3d_enabled,
						'show_in_rest'      => 1,
					),

					/* ---- Tab: hotspots ---- */
					array(
						'key'       => 'field_onespace_px_tab_hotspots',
						'label'     => '3D Hotspots',
						'type'      => 'tab',
						'placement' => 'top',
					),
					array(
						'key'               => 'field_onespace_px_hotspots',
						'label'             => 'Hotspots',
						'name'              => 'model_hotspots',
						'type'              => 'repeater',
						'instructions'      => 'Optional labelled points on the model. To find coordinates, open the model in a viewer that shows surface positions (for example the model-viewer editor) and copy "x y z" in metres.',
						'layout'            => 'block',
						'button_label'      => 'Add hotspot',
						'conditional_logic' => $when_3d_enabled,
						'show_in_rest'      => 1,
						'sub_fields'        => array(
							array(
								'key'      => 'field_onespace_px_hs_title',
								'label'    => 'Title',
								'name'     => 'title',
								'type'     => 'text',
								'required' => 1,
							),
							array(
								'key'   => 'field_onespace_px_hs_description',
								'label' => 'Description',
								'name'  => 'description',
								'type'  => 'textarea',
								'rows'  => 3,
							),
							array(
								'key'          => 'field_onespace_px_hs_position',
								'label'        => 'Position (x y z)',
								'name'         => 'position',
								'type'         => 'text',
								'required'     => 1,
								'instructions' => 'Three numbers in metres, e.g. 0.25m 1.1m 0.3m',
							),
							array(
								'key'          => 'field_onespace_px_hs_normal',
								'label'        => 'Surface normal (x y z)',
								'name'         => 'normal',
								'type'         => 'text',
								'instructions' => 'Optional. Direction the surface faces, e.g. 0 0 1. Hides the hotspot when it is behind the model.',
							),
							array(
								'key'           => 'field_onespace_px_hs_image',
								'label'         => 'Image',
								'name'          => 'image',
								'type'          => 'image',
								'return_format' => 'id',
								'preview_size'  => 'thumbnail',
							),
							array(
								'key'           => 'field_onespace_px_hs_order',
								'label'         => 'Display order',
								'name'          => 'order',
								'type'          => 'number',
								'default_value' => 1,
							),
							array(
								'key'           => 'field_onespace_px_hs_visible',
								'label'         => 'Visible',
								'name'          => 'visible',
								'type'          => 'true_false',
								'default_value' => 1,
								'ui'            => 1,
							),
						),
					),

					/* ---- Tab: page extras ---- */
					array(
						'key'       => 'field_onespace_px_tab_extras',
						'label'     => 'Page Extras',
						'type'      => 'tab',
						'placement' => 'top',
					),
					array(
						'key'           => 'field_onespace_px_related',
						'label'         => 'Related Products',
						'name'          => 'related_products',
						'type'          => 'relationship',
						'instructions'  => 'Optional. Leave empty to show other products from the same family automatically.',
						'post_type'     => array( ONESPACE_PX_POST_TYPE ),
						'filters'       => array( 'search' ),
						'return_format' => 'id',
						'max'           => 8,
						'show_in_rest'  => 1,
					),
					array(
						'key'           => 'field_onespace_px_cta_image',
						'label'         => 'Consultation Banner Image',
						'name'          => 'cta_background_image',
						'type'          => 'image',
						'instructions'  => 'Optional image beside the "Discuss this product" banner at the end of the page.',
						'return_format' => 'id',
						'preview_size'  => 'medium',
						'library'       => 'all',
						'show_in_rest'  => 1,
					),
				),
				'location'              => array(
					array(
						array(
							'param'    => 'post_type',
							'operator' => '==',
							'value'    => ONESPACE_PX_POST_TYPE,
						),
					),
				),
				'position'              => 'normal',
				'style'                 => 'default',
				'label_placement'       => 'top',
				'instruction_placement' => 'label',
				'active'                => true,
				'show_in_rest'          => 1,
			)
		);
	}
);

/* -------------------------------------------------------------------------
 * 3. Field validation (mirrors src/lib/products/experience.ts).
 * ---------------------------------------------------------------------- */
function onespace_px_validate_pattern( $valid, $value, $pattern, $message ) {
	if ( true !== $valid || '' === trim( (string) $value ) ) {
		return $valid;
	}
	return preg_match( $pattern, trim( (string) $value ) ) ? $valid : $message;
}

$onespace_px_angle    = '-?\d+(?:\.\d+)?(?:deg|rad)?';
$onespace_px_distance = '(?:auto|-?\d+(?:\.\d+)?(?:m|cm|mm|%)?)';

add_filter(
	'acf/validate_value/name=model_camera_orbit',
	static function ( $valid, $value ) use ( $onespace_px_angle, $onespace_px_distance ) {
		$pattern = '/^(?:auto|' . $onespace_px_angle . ')\s+(?:auto|' . $onespace_px_angle . ')\s+(?:auto|' . $onespace_px_distance . ')$/';
		return onespace_px_validate_pattern( $valid, $value, $pattern, 'Use three values such as 0deg 75deg 105% (or leave blank).' );
	},
	10,
	2
);
add_filter(
	'acf/validate_value/name=model_camera_target',
	static function ( $valid, $value ) use ( $onespace_px_distance ) {
		$pattern = '/^' . $onespace_px_distance . '\s+' . $onespace_px_distance . '\s+' . $onespace_px_distance . '$/';
		return onespace_px_validate_pattern( $valid, $value, $pattern, 'Use three values such as 0m 1m 0m (or leave blank).' );
	},
	10,
	2
);
add_filter(
	'acf/validate_value/name=model_field_of_view',
	static function ( $valid, $value ) {
		return onespace_px_validate_pattern( $valid, $value, '/^(?:auto|\d+(?:\.\d+)?(?:deg|rad)?)$/', 'Use a value such as 30deg (or leave blank).' );
	},
	10,
	2
);
foreach ( array( 'position', 'normal' ) as $onespace_px_vector_field ) {
	add_filter(
		'acf/validate_value/key=field_onespace_px_hs_' . $onespace_px_vector_field,
		static function ( $valid, $value ) {
			return onespace_px_validate_pattern( $valid, $value, '/^-?\d+(?:\.\d+)?m?(?:\s+-?\d+(?:\.\d+)?m?){2}$/', 'Use three numbers, e.g. 0.25m 1.1m 0.3m.' );
		},
		10,
		2
	);
}

/* -------------------------------------------------------------------------
 * 4. Secure GLB / USDZ uploads through the Media Library.
 *    - Only users who may already edit others' posts (editors, admins).
 *    - Extension AND file signature are checked; size is capped.
 * ---------------------------------------------------------------------- */
function onespace_px_model_types() {
	return array(
		'glb'  => 'model/gltf-binary',
		'usdz' => 'model/vnd.usdz+zip',
	);
}

add_filter(
	'upload_mimes',
	static function ( $mimes ) {
		if ( current_user_can( 'edit_others_posts' ) ) {
			foreach ( onespace_px_model_types() as $extension => $type ) {
				$mimes[ $extension ] = $type;
			}
		}
		return $mimes;
	}
);

add_filter(
	'wp_check_filetype_and_ext',
	static function ( $data, $file, $filename ) {
		$extension = strtolower( pathinfo( $filename, PATHINFO_EXTENSION ) );
		$types     = onespace_px_model_types();
		if ( ! isset( $types[ $extension ] ) ) {
			return $data;
		}
		if ( ! current_user_can( 'edit_others_posts' ) || ! is_readable( $file ) ) {
			return array( 'ext' => false, 'type' => false, 'proper_filename' => false );
		}
		$handle = fopen( $file, 'rb' ); // phpcs:ignore WordPress.WP.AlternativeFunctions
		$header = $handle ? fread( $handle, 4 ) : '';
		if ( $handle ) {
			fclose( $handle ); // phpcs:ignore WordPress.WP.AlternativeFunctions
		}
		// GLB files begin with "glTF"; USDZ is a zip archive ("PK\x03\x04").
		$valid = 'glb' === $extension ? 'glTF' === $header : "PK\x03\x04" === $header;
		if ( ! $valid ) {
			return array( 'ext' => false, 'type' => false, 'proper_filename' => false );
		}
		return array(
			'ext'             => $extension,
			'type'            => $types[ $extension ],
			'proper_filename' => false,
		);
	},
	10,
	3
);

add_filter(
	'wp_handle_upload_prefilter',
	static function ( $file ) {
		$extension = strtolower( pathinfo( $file['name'], PATHINFO_EXTENSION ) );
		if ( ! isset( onespace_px_model_types()[ $extension ] ) ) {
			return $file;
		}
		$limit_mb = defined( 'ONESPACE_MODEL_MAX_MB' ) ? (int) ONESPACE_MODEL_MAX_MB : ONESPACE_PX_DEFAULT_MAX_MB;
		if ( $file['size'] > $limit_mb * MB_IN_BYTES ) {
			$file['error'] = sprintf( 'This 3D model is larger than the %d MB limit. Compress it (Draco / Meshopt / KTX2 textures) and try again.', $limit_mb );
		}
		return $file;
	}
);

/* -------------------------------------------------------------------------
 * 5. Next.js revalidation webhook.
 *    Add to wp-config.php (the secret must match REVALIDATE_SECRET on Next.js):
 *      define( 'ONESPACE_REVALIDATE_URL',    'https://YOUR-SITE/api/revalidate' );
 *      define( 'ONESPACE_REVALIDATE_SECRET', 'a-long-random-string' );
 * ---------------------------------------------------------------------- */
function onespace_px_notify_storefront( $post ) {
	static $sent = array();
	if ( ! defined( 'ONESPACE_REVALIDATE_URL' ) || ! defined( 'ONESPACE_REVALIDATE_SECRET' ) ) {
		return;
	}
	if ( ! $post || ONESPACE_PX_POST_TYPE !== $post->post_type || wp_is_post_revision( $post ) || wp_is_post_autosave( $post ) ) {
		return;
	}
	if ( isset( $sent[ $post->ID ] ) ) {
		return;
	}
	$sent[ $post->ID ] = true;

	wp_remote_post(
		ONESPACE_REVALIDATE_URL,
		array(
			'timeout'  => 5,
			'blocking' => false,
			'headers'  => array(
				'Authorization' => 'Bearer ' . ONESPACE_REVALIDATE_SECRET,
				'Content-Type'  => 'application/json',
			),
			'body'     => wp_json_encode( array( 'slug' => $post->post_name ) ),
		)
	);
}

// After ACF has stored the field values (admin editor saves).
add_action(
	'acf/save_post',
	static function ( $post_id ) {
		if ( is_numeric( $post_id ) ) {
			onespace_px_notify_storefront( get_post( (int) $post_id ) );
		}
	},
	99
);
// Saves from REST, quick edit and status changes.
add_action(
	'save_post_' . ONESPACE_PX_POST_TYPE,
	static function ( $post_id, $post ) {
		onespace_px_notify_storefront( $post );
	},
	99,
	2
);
add_action(
	'transition_post_status',
	static function ( $new, $old, $post ) {
		if ( $new !== $old ) {
			onespace_px_notify_storefront( $post );
		}
	},
	99,
	3
);
add_action(
	'deleted_post',
	static function ( $post_id, $post ) {
		onespace_px_notify_storefront( $post );
	},
	99,
	2
);
