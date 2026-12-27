@if (have_posts())
  <ul class="b-entries">
    @while (have_posts())
      @php(the_post())
      <li class="b-entries__item">
        @include('partials.card.post')
      </li>
    @endwhile
  </ul>

  @php(the_posts_pagination())
@else
  <p>{{ is_search() ? __('Ничего не нашлось. Попробуйте другой запрос.', 'wp-blade-template') : __('Записей пока нет.', 'wp-blade-template') }}</p>
@endif
