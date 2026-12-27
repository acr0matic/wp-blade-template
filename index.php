<?php

use WpBlade\View;

defined('ABSPATH') || exit;

if (is_singular()) {
  View::render('pages.single.post.main', ['pageId' => 'sp-post']);
} else {
  View::render('pages.common.index.main', ['pageId' => 'ap-post']);
}
