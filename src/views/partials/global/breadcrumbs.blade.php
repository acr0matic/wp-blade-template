@if (!is_front_page() && !is_404() && function_exists('yoast_breadcrumb'))
  @php($trail = yoast_breadcrumb('', '', false))

  @if ($trail)
    <nav class="g-breadcrumbs" aria-label="{{ __('Хлебные крошки', 'wp-blade-template') }}">
      <div class="container">
        {!! $trail !!}
      </div>
      <!-- /.container -->
    </nav>
  @endif
@endif
