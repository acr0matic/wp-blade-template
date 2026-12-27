@if (is_page() && !post_password_required() && function_exists('get_field'))
  @php($intro = get_field('page_intro', get_queried_object_id()))
  @if (is_string($intro) && trim($intro) !== '')
    <p class="section__intro">{{ $intro }}</p>
  @endif
@endif
