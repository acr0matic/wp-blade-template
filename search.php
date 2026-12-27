<?php

use WpBlade\View;

defined('ABSPATH') || exit;

View::render('pages.misc.search.main', [
  'pageId' => 'mp-search',
  'query' => trim(get_search_query(false)),
]);
