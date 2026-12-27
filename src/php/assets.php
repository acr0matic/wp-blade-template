<?php

namespace WpBlade;

defined('ABSPATH') || exit;

function vite_origin(): string
{
  if (!in_array(wp_get_environment_type(), ['local', 'development'], true)) {
    return '';
  }

  $hot = get_template_directory() . '/public/hot';
  $origin = is_readable($hot) ? trim((string) file_get_contents($hot)) : '';
  if (!preg_match('~^http://127\.0\.0\.1:\d{1,5}$~', $origin)) {
    return '';
  }

  // При принудительной остановке Vite в Windows файл hot может остаться.
  $response = wp_remote_head($origin . '/src/js/app.js', ['timeout' => 0.5, 'redirection' => 0]);
  return wp_remote_retrieve_response_code($response) === 200 ? $origin : '';
}

add_action('wp_enqueue_scripts', static function (): void {
  $handle = get_template() . '-app';
  $origin = vite_origin();
  if ($origin !== '') {
    wp_enqueue_script_module(get_template() . '-vite', $origin . '/@vite/client', [], null);
    wp_enqueue_script_module($handle, $origin . '/src/js/app.js', [], null);
    return;
  }

  $manifest = get_template_directory() . '/public/assets/manifest.json';
  if (!is_readable($manifest)) {
    return;
  }

  $entry = json_decode(file_get_contents($manifest), true)['src/js/app.js'] ?? null;
  if (empty($entry['file'])) {
    return;
  }

  $base = get_template_directory_uri() . '/public/assets/';
  foreach ($entry['css'] ?? [] as $index => $file) {
    wp_enqueue_style($handle . '-' . $index, $base . $file, [], null);
  }

  wp_enqueue_script_module($handle, $base . $entry['file'], [], null);
});
