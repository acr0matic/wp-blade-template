import { execSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [slug = '', name = '', ...rest] = process.argv.slice(2);
const template = 'wp-blade-template';
const read = path => readFileSync(path, 'utf8');

function init() {
  if (rest.length > 0 || !name.trim() || name.length > 120 || /[\n\r<>]|\*\//.test(name)) {
    throw new Error('Использование: yarn theme:init my-site "Название сайта"');
  }
  if (slug.length > 64 || !/^[a-z][\da-z]*(-[\da-z]+)*$/.test(slug) ||
    /^(con|prn|aux|nul|com\d|lpt\d)$/.test(slug) || slug === template) {
    throw new Error('Выберите новый слаг: латинские строчные буквы, цифры и дефисы, начиная с буквы.');
  }

  const style = read('style.css');
  const pkg = JSON.parse(read('package.json'));
  const composer = JSON.parse(read('composer.json'));
  if (pkg.name !== template || composer.name !== `acr0matic/${template}` ||
    !style.includes('Theme Name: WP Blade Template') || !style.includes(`Text Domain: ${template}`)) {
    throw new Error('Команда запускается один раз в новой копии шаблона. Метаданные уже изменены.');
  }

  pkg.name = slug;
  composer.name = `acr0matic/${slug}`;
  const changes = new Map([
    ['package.json', `${JSON.stringify(pkg, undefined, 2)}\n`],
    ['composer.json', `${JSON.stringify(composer, undefined, 2)}\n`],
    ['style.css', style.replace(`Text Domain: ${template}`, `Text Domain: ${slug}`)
      .replace('Theme Name: WP Blade Template', () => `Theme Name: ${name.trim()}`)],
    ['.env.example', read('.env.example').replace(`${template}.local`, `${slug}.local`)],
  ]);

  // WordPress извлекает переводы по строковым литералам. Не трогаем .env, vendor и сторонние скиллы.
  for (const dir of ['.', 'src/php', 'src/views', 'examples']) {
    if (!existsSync(dir)) continue;
    for (const file of readdirSync(dir, { recursive: dir !== '.', withFileTypes: true })) {
      if (!file.isFile() || !file.name.endsWith('.php')) continue;
      const path = join(file.parentPath, file.name);
      const source = read(path);
      const updated = source.replaceAll(`'${template}'`, `'${slug}'`);
      if (source !== updated) changes.set(path, updated);
    }
  }

  // Структуру lock-файлов и хеш Composer обновляют сами менеджеры пакетов.
  const originals = new Map([...changes.keys(), 'composer.lock', 'yarn.lock'].map(path => [path, read(path)]));
  try {
    for (const [path, text] of changes) writeFileSync(path, text);
    execSync('yarn install --mode=skip-build', { stdio: 'inherit' });
    execSync('composer update --lock --no-interaction --no-plugins --no-scripts --no-audit --no-progress', { stdio: 'inherit' });
  } catch (error) {
    for (const [path, text] of originals) writeFileSync(path, text);
    throw error;
  }
  console.log(`Тема: ${name.trim()}. Каталог WordPress: ${slug}. После yarn build:wp: dist/${slug}.zip`);
}

try {
  init();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
