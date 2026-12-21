<?php
/**
 * Plugin Name: ONESPACE Product Media 20261219
 * Description: Imports the approved product renders and models and exposes their attachment IDs to the product catalogue.
 * Version: 1.0.0
 */
defined('ABSPATH') || exit;

function onespace_media_261219_import() {
    $root = __DIR__ . '/assets/';
    $manifest = json_decode(file_get_contents(__DIR__ . '/manifest.json'), true);
    if (!is_array($manifest)) return;
    $uploads = wp_upload_dir();
    if ($uploads['error']) return;
    require_once ABSPATH . 'wp-admin/includes/image.php';
    $start = microtime(true);
    foreach ($manifest as $slug => $product) {
        $post = get_page_by_path($slug, OBJECT, 'onespace_product');
        if (!$post || $post->post_status !== 'publish') continue;
        $saved = (array) get_post_meta($post->ID, '_onespace_media_261219', true);
        foreach ($product as $role => $asset) {
            if (!empty($saved[$role]) && get_attached_file($saved[$role]) && is_file(get_attached_file($saved[$role]))) continue;
            if (microtime(true) - $start > 9) {
                if (!wp_next_scheduled('onespace_media_261219_next')) wp_schedule_single_event(time()+5, 'onespace_media_261219_next');
                return;
            }
            $name = basename($asset['file']);
            $source = $root . $name;
            $mime = array('glb'=>'model/gltf-binary', 'webp'=>'image/webp', 'png'=>'image/png')[pathinfo($name, PATHINFO_EXTENSION)] ?? '';
            if (!$mime || !is_file($source) || hash_file('sha256', $source) !== $asset['sha256']) continue;
            $target = $uploads['path'] . '/' . wp_unique_filename($uploads['path'], $name);
            if (!copy($source, $target)) continue;
            $id = wp_insert_attachment(array(
                'post_title'=>sanitize_text_field($asset['title']),
                'post_mime_type'=>$mime, 'post_status'=>'inherit'
            ), $target, $post->ID, true);
            if (is_wp_error($id)) continue;
            $saved[$role] = $id;
            update_post_meta($post->ID, '_onespace_media_261219', $saved);
            if ($mime === 'image/webp') {
                update_post_meta($id, '_wp_attachment_image_alt', $asset['title']);
                wp_update_attachment_metadata($id, wp_generate_attachment_metadata($id, $target));
                if ($role === 'poster' && !has_post_thumbnail($post->ID)) set_post_thumbnail($post->ID, $id);
            } elseif ($mime === 'image/png') {
                update_post_meta($id, '_wp_attachment_image_alt', $asset['title']);
                $size = getimagesize($target);
                wp_update_attachment_metadata($id, array('width'=>$size[0], 'height'=>$size[1], 'file'=>_wp_relative_upload_path($target), 'filesize'=>filesize($target)));
            } else {
                wp_update_attachment_metadata($id, array('filesize'=>filesize($target)));
            }
        }
    }
}
register_activation_hook(__FILE__, 'onespace_media_261219_import');
add_action('onespace_media_261219_next', 'onespace_media_261219_import');
register_deactivation_hook(__FILE__, function () {wp_clear_scheduled_hook('onespace_media_261219_next');});

add_filter('rest_prepare_onespace_product', function ($response, $post, $request) {
    if ($request->get_param('context') === 'edit' || $post->post_status !== 'publish' || $post->post_password) return $response;
    $assets = get_post_meta($post->ID, '_onespace_media_261219', true);
    $data = $response->get_data();
    if (!$assets || !isset($data['acf']) || !is_array($data['acf'])) return $response;
    $fields = &$data['acf'];
    if (!empty($assets['model']) && empty($fields['product_3d_model']) && empty($fields['product_3d_models'])) {
        $fields['product_3d_model'] = (int) $assets['model'];
        $fields['model_auto_rotate'] = true;
        if (!empty($assets['poster'])) $fields['product_3d_poster'] = (int) $assets['poster'];
    }
    if (!empty($assets['alternate'])) {
        if (!is_array($fields['gallery'] ?? null)) $fields['gallery'] = array();
        $fields['gallery'][] = array('image'=>(int)$assets['alternate'],'title'=>'Alternate view');
    }
    $response->set_data($data);
    return $response;
}, 30, 3);
