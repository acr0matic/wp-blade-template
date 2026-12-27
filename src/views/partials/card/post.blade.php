<article class="card-post">
  <h2 class="card-post__title">
    <a class="link link-stretched" href="{!! esc_url(get_permalink()) !!}">{{ get_the_title() ?: __('Без названия', 'wp-blade-template') }}</a>
  </h2>

  @if (get_post_type() === 'post')
    <time class="card-post__date" datetime="{!! esc_attr(get_the_date(DATE_W3C)) !!}">{{ get_the_date() }}</time>
  @endif

  @php($summary = wp_trim_words(wp_strip_all_tags(get_the_excerpt()), 28))
  @if ($summary)
    <p class="card-post__summary">{{ $summary }}</p>
  @endif

  <svg class="card-post__arrow" width="24" height="24" aria-hidden="true">
    <use href="{!! esc_url(get_theme_file_uri('src/assets/images/icons/package.svg')) !!}#arrow-right"></use>
  </svg>
</article>
