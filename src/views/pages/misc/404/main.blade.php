@extends('app')

@section('content')
  <section id="mp-404-content" class="section">
    <div class="container">
      <h1 class="section__title">{{ __('Страница не найдена', 'wp-blade-template') }}</h1>

      @include('components.search')
      <a class="link link--underline" href="{!! esc_url(home_url('/')) !!}">{{ __('На главную', 'wp-blade-template') }}</a>
    </div>
    <!-- /.container -->
  </section>
@endsection
