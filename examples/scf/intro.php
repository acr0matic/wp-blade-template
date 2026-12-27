<?php

namespace WpBlade;

defined('ABSPATH') || exit;

add_action('acf/include_fields', static function (): void {
  if (!function_exists('acf_add_local_field_group')) {
    return;
  }
  acf_add_local_field_group([
    'key' => 'group_wp_blade_page_intro',
    'title' => __('Вступление', 'wp-blade-template'),
    'location' => [[['param' => 'post_type', 'operator' => '==', 'value' => 'page']]],
    'fields' => [
      [
        'key' => 'field_wp_blade_page_intro',
        'name' => 'page_intro',
        'label' => __('Краткое описание страницы', 'wp-blade-template'),
        'type' => 'text',
        'required' => 0,
      ],
    ],
  ]);
});
