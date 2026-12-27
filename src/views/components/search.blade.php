<form class="b-search" role="search" method="get" action="{!! esc_url(home_url('/')) !!}">
  <label class="b-search__field">
    <span class="screen-reader-text">{{ __('Поиск по сайту', 'wp-blade-template') }}</span>
    <input type="search" name="s" value="{!! esc_attr(get_search_query(false)) !!}"
      placeholder="{{ __('Поиск по сайту', 'wp-blade-template') }}" required>
  </label>

  <button type="submit" class="button button--primary">{{ __('Найти', 'wp-blade-template') }}</button>
</form>
