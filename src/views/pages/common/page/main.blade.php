@extends('app')

@section('content')
  <section id="{{ $pageId }}-content" class="section">
    <div class="container">
      @include('components.content')
    </div>
    <!-- /.container -->
  </section>
@endsection
