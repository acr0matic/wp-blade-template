@extends('app')

@section('content')
  <section id="mp-search-results" class="section">
    <div class="container">
      <h1 class="section__title">
        {{ $query === '' ? __('Поиск по сайту', 'wp-blade-template') : sprintf(__('Результаты поиска: %s', 'wp-blade-template'), $query) }}
      </h1>

      @include('components.search')

      @if ($query !== '')
        @include('components.entries')
      @endif
    </div>
    <!-- /.container -->
  </section>
@endsection
