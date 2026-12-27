@if (!empty($resources))
  <section class="section section--bg" id="s-resources">
    <div class="container">
      <h2 class="section__title">{{ __('Другие страницы', 'wp-blade-template') }}</h2>

      <ul class="resources">
        @foreach ($resources as $resource)
          <li>
            @include('partials.card.resource', ['item' => $resource])
          </li>
        @endforeach
      </ul>
    </div>
    <!-- /.container -->
  </section>
@endif
