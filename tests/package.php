<?php

if (PHP_SAPI !== 'cli') {
  exit;
}

chdir(dirname(__DIR__));
$slug = json_decode(file_get_contents('package.json'), true, 512, JSON_THROW_ON_ERROR)['name'];
$path = "dist/{$slug}.zip";
$zip = new ZipArchive();
if ($zip->open($path, ZipArchive::CHECKCONS) !== true) {
  throw new RuntimeException("Нет корректного ZIP: {$path}");
}

for ($i = 0; $i < $zip->numFiles; ++$i) {
  $entry = $zip->getNameIndex($i);
  if (!str_starts_with($entry, "{$slug}/") ||
    preg_match('~(?:/\.|\\\\|/(?:examples|node_modules|tests|node_scripts|docs|languages/cache|src/(?:scss|js))/|/public/hot$|/wp-config\.php$|\.(?:map|sqlite|log|sql|bak|zip)$)~i', $entry)) {
    throw new RuntimeException("Посторонний путь: {$entry}");
  }
}

$read = static function (string $file) use ($slug, $zip): string {
  $content = $zip->getFromName("{$slug}/{$file}");
  if ($content === false || $content === '') {
    throw new RuntimeException("Не найден или пуст: {$file}");
  }
  return $content;
};

$style = $read('style.css');
if (!preg_match('/^Theme Name:\s*\S+/m', $style) || !preg_match("/^Text Domain: {$slug}\r?$/m", $style)) {
  throw new RuntimeException('Заголовок темы не соответствует имени архива.');
}

foreach (['index.php', 'functions.php', 'src/php/View.php', 'src/views/app.blade.php',
  'vendor/autoload.php', 'vendor/eftec/bladeone/lib/BladeOne.php', 'src/assets/images/icons/package.svg'] as $file) {
  $read($file);
}

$manifest = json_decode($read('public/assets/manifest.json'), true, 512, JSON_THROW_ON_ERROR);
if (empty($manifest['src/js/app.js']['css'])) {
  throw new RuntimeException('В основной сборке нет CSS.');
}
foreach ($manifest as $entry) {
  foreach ([$entry['file'], ...($entry['css'] ?? []), ...($entry['assets'] ?? [])] as $asset) {
    $read("public/assets/{$asset}");
  }
}

echo "Проверено: {$path}, файлов: {$zip->numFiles}\n";
