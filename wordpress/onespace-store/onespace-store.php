<?php
/**
 * Plugin Name: ONESPACE Store
 * Description: Published product pricing, homepage benefits and customer testimonials.
 * Version: 1.0.0
 */
defined('ABSPATH') || exit;

function os_store_price($id) {
    $post = get_post($id);
    if (!$post || $post->post_type !== 'onespace_product' || $post->post_status !== 'publish' || $post->post_password !== '') return null;
    if (get_post_meta($id, 'catalogue_price_approved', true) !== '1') return null;
    $price = get_post_meta($id, 'catalogue_price', true);
    $currency = strtoupper(trim((string)get_post_meta($id, 'catalogue_currency', true)));
    if (!is_numeric($price) || $price <= 0 || !is_finite((float)$price) || !preg_match('/^[A-Z]{3}$/D', $currency)) return null;
    return ['amount'=>(float)$price, 'currency'=>$currency, 'estimate'=>get_post_meta($id,'catalogue_estimate',true)==='1'];
}

add_action('acf/init', static function () {
    if (!function_exists('acf_add_local_field_group')) return;
    if (!function_exists('onespace_catalogue_taxonomies')) {
        acf_add_local_field_group([
            'key'=>'group_onespace_catalogue_price', 'title'=>'Catalogue pricing', 'show_in_rest'=>0,
            'location'=>[[['param'=>'post_type','operator'=>'==','value'=>'onespace_product']]],
            'fields'=>[
                ['key'=>'field_os_catalogue_price','name'=>'catalogue_price','label'=>'Unit price','type'=>'number','min'=>0.01,'step'=>0.01],
                ['key'=>'field_os_catalogue_currency','name'=>'catalogue_currency','label'=>'ISO currency code','type'=>'text','maxlength'=>3,'default_value'=>'INR'],
                ['key'=>'field_os_estimate','name'=>'catalogue_estimate','label'=>'Display as estimate','type'=>'true_false','ui'=>1,'default_value'=>1],
                ['key'=>'field_os_catalogue_approved','name'=>'catalogue_price_approved','label'=>'Publish this price','type'=>'true_false','ui'=>1,'default_value'=>0],
            ],
        ]);
    }
    if (!function_exists('acf_add_options_page')) return;
    acf_add_options_page(['page_title'=>'Homepage highlights','menu_title'=>'Homepage highlights','menu_slug'=>'onespace-highlights',
        'capability'=>'manage_options','redirect'=>false,'autoload'=>false,'icon_url'=>'dashicons-format-quote']);
    acf_add_local_field_group([
        'key'=>'group_os_highlights','title'=>'Homepage content','show_in_rest'=>0,
        'location'=>[[['param'=>'options_page','operator'=>'==','value'=>'onespace-highlights']]],
        'fields'=>[
            ['key'=>'field_os_benefits','name'=>'os_benefits','label'=>'Additional selling points','type'=>'repeater','max'=>6,'layout'=>'block',
             'instructions'=>'Add rows to replace the three default benefits under Why ONESPACE.','button_label'=>'Add benefit',
             'sub_fields'=>[
                 ['key'=>'field_os_benefit_title','name'=>'heading','label'=>'Heading','type'=>'text','required'=>1,'maxlength'=>90],
                 ['key'=>'field_os_benefit_body','name'=>'body','label'=>'Description','type'=>'textarea','required'=>1,'rows'=>2,'maxlength'=>260],
             ]],
            ['key'=>'field_os_quotes','name'=>'os_quotes','label'=>'Customer testimonials','type'=>'repeater','max'=>12,'layout'=>'block','button_label'=>'Add testimonial',
             'instructions'=>'Only approved quotes are shown. Arrange rows in the order visitors should see them.',
             'sub_fields'=>[
                 ['key'=>'field_os_quote_text','name'=>'quote','label'=>'Customer quote','type'=>'textarea','maxlength'=>460,'rows'=>3,'required'=>1],
                 ['key'=>'field_os_quote_credit','name'=>'credit','label'=>'Approved attribution','type'=>'text','maxlength'=>100,'required'=>1],
                 ['key'=>'field_os_quote_role','name'=>'role','label'=>'Role and organisation','type'=>'text','maxlength'=>120],
                 ['key'=>'field_os_quote_location','name'=>'location','label'=>'City and country','type'=>'text','maxlength'=>100],
                 ['key'=>'field_os_quote_rating','name'=>'rating','label'=>'Client star rating (leave blank if unrated)','type'=>'number','min'=>1,'max'=>5,'step'=>1],
                 ['key'=>'field_os_quote_photo','name'=>'photo','label'=>'Approved client or project photo','type'=>'image','return_format'=>'id','mime_types'=>'jpg,jpeg,png,webp,avif','instructions'=>'Use a photo cleared for publication with this review. Set its alt text in the media library.'],
                 ['key'=>'field_os_quote_live','name'=>'approved','label'=>'Customer approved publication','type'=>'true_false','ui'=>1,'default_value'=>0],
             ]],
        ],
    ]);
});

add_action('rest_api_init', static function () {
    if (!function_exists('onespace_catalogue_taxonomies')) {
        register_rest_field('onespace_product','catalogue_pricing',[
            'get_callback'=>static fn($row)=>os_store_price((int)$row['id']),
            'schema'=>['type'=>['object','null'],'context'=>['view','edit']],
        ]);
    }
    register_rest_route('onespace/v1','/highlights',[
        'methods'=>'GET','permission_callback'=>'__return_true',
        'callback'=>static function () {
            $result = ['benefits'=>[], 'quotes'=>[]];
            if (!function_exists('get_field')) return $result;
            foreach (get_field('os_benefits','option') ?: [] as $row) {
                if (empty($row['heading']) || empty($row['body'])) continue;
                $result['benefits'][] = ['heading'=>sanitize_text_field($row['heading']), 'body'=>sanitize_text_field($row['body'])];
            }
            foreach (get_field('os_quotes','option') ?: [] as $row) {
                if (empty($row['approved']) || empty($row['quote']) || empty($row['credit'])) continue;
                $photo = absint($row['photo'] ?? 0);
                $result['quotes'][] = [
                    'quote'=>sanitize_text_field($row['quote']),
                    'credit'=>sanitize_text_field($row['credit']),
                    'role'=>sanitize_text_field($row['role'] ?? ''),
                    'location'=>sanitize_text_field($row['location'] ?? ''),
                    'rating'=>intval($row['rating'] ?? 0) ?: null,
                    'image'=>$photo ? (wp_get_attachment_image_url($photo, 'large') ?: '') : '',
                    'alt'=>$photo ? sanitize_text_field(get_post_meta($photo, '_wp_attachment_image_alt', true)) : '',
                ];
            }
            return $result;
        },
    ]);
});

function os_store_row($id) {
    return [
        'price'=>(string)get_post_meta($id,'catalogue_price',true),
        'currency'=>get_post_meta($id,'catalogue_currency',true) ?: 'INR',
        'estimate'=>get_post_meta($id,'catalogue_estimate',true)==='1' ? '1' : '0',
        'approved'=>get_post_meta($id,'catalogue_price_approved',true)==='1' ? '1' : '0',
    ];
}

add_action('admin_menu', static function () {
    add_submenu_page('edit.php?post_type=onespace_product','Product prices','Product prices','manage_options','onespace-prices',static function () {
        if (!current_user_can('manage_options')) return;
        $products = get_posts(['post_type'=>'onespace_product','post_status'=>'publish','numberposts'=>-1,'orderby'=>'title','order'=>'ASC']);
        echo '<div class="wrap"><h1>Product prices</h1><p>Enter a unit price and three-letter currency code. Select Publish to show an amount on the website. Other products show “Price on request”.</p>';
        if (isset($_POST['rates'])) {
            check_admin_referer('os_store_prices');
            $changes = [];
            $errors = [];
            $rates = wp_unslash($_POST['rates']);
            foreach ($products as $product) {
                $id = $product->ID;
                if (!isset($rates[$id]) || !current_user_can('edit_post',$id)) continue;
                $input = $rates[$id];
                $row = ['price'=>trim((string)$input['price']), 'currency'=>strtoupper(trim((string)$input['currency'])), 'estimate'=>isset($input['estimate'])?'1':'0', 'approved'=>isset($input['approved'])?'1':'0'];
                if (wp_hash(serialize($row)) === $input['original']) continue;
                if (wp_hash(serialize(os_store_row($id))) !== $input['original'] ||
                    !preg_match('/^[A-Z]{3}$/D',$row['currency']) ||
                    ($row['price']==='' ? $row['approved']==='1' : (!preg_match('/^\d{1,12}(\.\d{1,2})?$/D',$row['price']) || $row['price']<=0))) {
                    $errors[] = $product->post_title;
                    continue;
                }
                $changes[$id] = $row;
            }
            if ($errors) {
                echo '<p role="alert">No changes saved. Check prices, currency or concurrent edits for '.esc_html(implode(', ',$errors)).'.</p>';
            } else {
                foreach ($changes as $id=>$row) {
                    update_post_meta($id,'catalogue_price_approved','0');
                    update_post_meta($id,'catalogue_estimate',$row['estimate']);
                    update_post_meta($id,'catalogue_price',$row['price']);
                    update_post_meta($id,'catalogue_currency',$row['currency']);
                    update_post_meta($id,'catalogue_price_approved',$row['approved']);
                    clean_post_cache($id);
                }
                echo '<p role="status">Updated '.count($changes).' products.</p>';
            }
        }
        echo '<form method="post">';
        wp_nonce_field('os_store_prices');
        submit_button('Save prices');
        echo '<table class="widefat striped"><thead><tr><th>Product</th><th>Unit price</th><th>Currency</th><th>Estimate</th><th>Publish</th></tr></thead><tbody>';
        foreach ($products as $product) {
            $id = $product->ID;
            if (!current_user_can('edit_post',$id)) continue;
            $row = os_store_row($id);
            $name = esc_html($product->post_title);
            echo '<tr><th scope="row">'.$name.'<input type="hidden" name="rates['.$id.'][original]" value="'.esc_attr(wp_hash(serialize($row))).'"></th>';
            echo '<td><input aria-label="'.$name.' unit price" type="number" step="0.01" min="0.01" name="rates['.$id.'][price]" value="'.esc_attr($row['price']).'"></td>';
            echo '<td><input aria-label="'.$name.' currency" size="4" maxlength="3" required pattern="[a-zA-Z]{3}" name="rates['.$id.'][currency]" value="'.esc_attr($row['currency']).'"></td>';
            echo '<td><input aria-label="Estimate '.$name.' price" type="checkbox" name="rates['.$id.'][estimate]" value="1" '.checked($row['estimate'],'1',false).'></td>';
            echo '<td><input aria-label="Publish '.$name.' price" type="checkbox" name="rates['.$id.'][approved]" value="1" '.checked($row['approved'],'1',false).'></td></tr>';
        }
        echo '</tbody></table>';
        submit_button('Save prices');
        echo '</form></div>';
    });
}, 99);