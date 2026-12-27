@extends('app')

@section('content')
  <section id="cp-home-hero" class="section">
    <div class="container">
      @if (is_home())
        <div class="hero">
          <h1 class="section__title">{{ __('Последние записи', 'wp-blade-template') }}</h1>
          @include('components.search')
        </div>
        <!-- /.hero -->

        @include('components.entries')
      @else
        @include('components.content')
      @endif
    </div>
    <!-- /.container -->
  </section>
@endsection