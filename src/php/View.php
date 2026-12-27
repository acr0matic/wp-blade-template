<?php

namespace WpBlade;

use eftec\bladeone\BladeOne;

defined('ABSPATH') || exit;

final class View
{
  public static function render(string $template, array $data = []): void
  {
    $cache = get_temp_dir() . 'wp-blade-' . wp_hash(get_template_directory());
    if (!is_dir($cache) && !wp_mkdir_p($cache)) {
      wp_die('Не удалось создать каталог кеша BladeOne.', '', ['response' => 500]);
    }

    $local = in_array(wp_get_environment_type(), ['local', 'development'], true);
    $views = new BladeOne(dirname(__DIR__) . '/views', $cache, $local ? BladeOne::MODE_DEBUG : BladeOne::MODE_AUTO);

    // Параметры одного @include не должны попадать в следующую карточку.
    $views->includeScope = true;
    echo $views->run($template, $data);
  }
}
