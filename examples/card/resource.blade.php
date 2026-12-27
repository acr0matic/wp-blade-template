<a class="card-resource" href="{!! esc_url(get_permalink($item)) !!}">
  @if (has_post_thumbnail($item) && !post_password_required($item))
    <span class="card-resource__cover">
      {!! wp_get_attachment_image(get_post_thumbnail_id($item), 'medium_large', false, ['class' => 'image image--cover', 'alt' => '']) !!}
    </span>
  @endif

  <h3 class="card-resource__title">{{ get_the_title($item) ?: __('Без названия', 'wp-blade-template') }}</h3>
</a>
