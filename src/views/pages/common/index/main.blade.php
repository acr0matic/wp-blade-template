@extends('app')

@section('content')
  <section id="ap-post-list" class="section">
    <div class="container">
      <h1 class="section__title">{{ single_post_title('', false) ?: __('Последние записи', 'wp-blade-template') }}</h1>

      @include('components.entries')
    </div>
    <!-- /.container -->
  </section>
@endsection
