<?php

if (PHP_SAPI !== 'cli') {
  exit;
}

chdir(dirname(__DIR__));

if (!class_exists(ZipArchive::class)) {
  throw new RuntimeException('Для сборки темы включите расширение PHP zip.');
}

foreach (['style.css', 'index.php', 'functions.php', 'src/views/app.blade.php', 'src/php/View.php',
  'vendor/autoload.php', 'vendor/eftec/bladeone/lib/BladeOne.php', 'public/assets/manifest.json'] as $file) {
  if (!is_file($file)) {
    throw new RuntimeException("Нет {$file}. Проверьте тему, composer install и yarn build.");
  }
}

$slug = json_decode(file_get_contents('package.json'), true, 512, JSON_THROW_ON_ERROR)['name'];
if (!preg_match('/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/D', $slug) ||
  !preg_match("/^Text Domain: {$slug}\r?$/m", file_get_contents('style.css'))) {
  throw new RuntimeException('Слаг в package.json и Text Domain в style.css должны совпадать.');
}

$files = ['style.css', 'vendor/autoload.php'];
foreach (glob('*.php') as $template) {
  if (preg_match('/^(404|archive|attachment|author|category|comments|date|embed|footer|front-page|functions|header|home|index|page|privacy-policy|search|searchform|sidebar|single|singular|tag|taxonomy|template)(-[\w-]+)?\.php$/', $template)) {
    $files[] = $template;
  }
}
foreach (['screenshot.png', 'screenshot.jpg', 'LICENSE'] as $optional) {
  if (is_file($optional)) {
    $files[] = $optional;
  }
}

// В сборку попадают только чанки и ресурсы, перечисленные Vite.
$manifest = json_decode(file_get_contents('public/assets/manifest.json'), true, 512, JSON_THROW_ON_ERROR);
if (empty($manifest['src/js/app.js']['file']) || empty($manifest['src/js/app.js']['css'])) {
  throw new RuntimeException('В manifest.json нет основной точки входа или стилей.');
}
foreach ($manifest as $entry) {
  foreach ([$entry['file'], ...($entry['css'] ?? []), ...($entry['assets'] ?? [])] as $asset) {
    $files[] = "public/assets/{$asset}";
  }
}
$files[] = 'public/assets/manifest.json';

$media = '/\.(avif|gif|ico|jpe?g|mp4|png|svg|webm|webp)$/i';
$directories = [
  'src/php' => '/\.php$/',
  'src/views' => '/\.blade\.php$/',
  'src/assets/images' => $media,
  'src/assets/favicons' => $media,
  'src/assets/fonts' => '~/(OFL|LICENSE)(\.txt)?$~i',
  'languages' => '/\.(mo|l10n\.php|json)$/',
  'vendor/composer' => '~(\.php|/LICENSE|/installed\.json)$~',
  'vendor/eftec/bladeone' => '~(/lib/[^/]+\.php|/LICENSE)$~',
];
foreach ($directories as $dir => $pattern) {
  if (!is_dir($dir)) {
    continue;
  }
  $entries = new RecursiveDirectoryIterator($dir, FilesystemIterator::SKIP_DOTS);
  foreach (new RecursiveIteratorIterator($entries) as $entry) {
    $path = str_replace('\\', '/', $entry->getPathname());
    if ($entry->isFile() && !str_contains($path, '/.') && preg_match($pattern, $path)) {
      $files[] = $path;
    }
  }
}

// Не выпускаем неполный архив при ошибке сборки или отсутствующем ассете.
$files = array_unique($files);
foreach ($files as $file) {
  if (str_contains($file, '/.') || str_contains($file, '\\') || is_link($file) || !is_file($file) || !is_readable($file)) {
    throw new RuntimeException("Недоступный или неверный файл: {$file}");
  }
}
if (!is_dir('dist') && !mkdir('dist')) {
  throw new RuntimeException('Не удалось создать dist.');
}

$target = "dist/{$slug}.zip";
$archive = new ZipArchive();
if ($archive->open($target, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) {
  throw new RuntimeException("Не удалось открыть {$target}.");
}
foreach ($files as $file) {
  if (!$archive->addFile($file, "{$slug}/{$file}")) {
    throw new RuntimeException("Не удалось добавить {$file}.");
  }
}

if (!$archive->close()) {
  throw new RuntimeException("Не удалось сохранить {$target}.");
}

echo "Тема: {$target}\n";
