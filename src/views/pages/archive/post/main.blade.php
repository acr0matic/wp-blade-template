@extends('app')

@section('content')
  <section id="ap-post-list" class="section">
    <div class="container">
      <h1 class="section__title">{{ $title ?: __('Архив', 'wp-blade-template') }}</h1>

      @if ($description)
        <div class="section__text" data-editor>
          {!! wp_kses_post($description) !!}
        </div>
        <!-- /.section__text -->
      @endif

      @include('components.entries')
    </div>
    <!-- /.container -->
  </section>
@endsection
