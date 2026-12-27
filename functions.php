<?php

namespace WpBlade;

defined('ABSPATH') || exit;

if (!is_readable(__DIR__ . '/vendor/autoload.php')) {
  add_action('admin_notices', static function (): void {
    wp_admin_notice('Для запуска темы выполните composer install в её каталоге или установите собранный ZIP.', ['type' => 'error']);
  });
  add_action('template_redirect', static function (): void {
    wp_die('Тема не настроена.', '', ['response' => 503]);
  });
  return;
}

require_once __DIR__ . '/vendor/autoload.php';
require_once __DIR__ . '/src/php/assets.php';

add_action('after_setup_theme', static function (): void {
  load_theme_textdomain('wp-blade-template', get_template_directory() . '/languages');
  add_theme_support('title-tag');
  add_theme_support('yoast-seo-breadcrumbs');
  add_theme_support('post-thumbnails');
  add_theme_support('custom-logo');
  add_theme_support('automatic-feed-links');
  add_theme_support('responsive-embeds');
  add_theme_support('html5', ['search-form', 'gallery', 'caption', 'style', 'script']);

  register_nav_menus([
    'header' => __('Основное меню', 'wp-blade-template'),
    'footer' => __('Меню в подвале', 'wp-blade-template'),
  ]);
});
