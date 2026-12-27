<?php

use WpBlade\View;

defined('ABSPATH') || exit;

View::render('pages.archive.post.main', [
  'pageId' => 'ap-post',
  'title' => wp_strip_all_tags(get_the_archive_title()),
  'description' => get_the_archive_description(),
]);
