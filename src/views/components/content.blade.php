@while (have_posts())
  @php(the_post())

  <h1 class="section__title">{{ get_the_title() ?: __('Без названия', 'wp-blade-template') }}</h1>

  @if (is_singular('post'))
    <time class="section__date" datetime="{!! esc_attr(get_the_date(DATE_W3C)) !!}">{{ get_the_date() }}</time>
  @endif

  @if (has_post_thumbnail() && !post_password_required())
    @php(the_post_thumbnail('large', ['class' => 'section__cover']))
  @endif

  <div class="section__text" data-editor>
    @php(the_content())
    @php(wp_link_pages())
  </div>
  <!-- /.section__text -->
@endwhile
