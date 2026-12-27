<details class="c-accordion">
  <summary class="c-accordion__header">
    {{ __('Как открыть раздел?', 'wp-blade-template') }}
    <span class="c-accordion__arrow" aria-hidden="true">
      <svg class="icon">
        <use href="{!! esc_url(get_theme_file_uri('src/assets/images/icons/package.svg')) !!}#arrow-down"></use>
      </svg>
    </span>
  </summary>

  <div class="c-accordion__body">
    <p class="c-accordion__content">{{ __('Нажмите на заголовок или выберите его клавишей Tab и нажмите Enter.', 'wp-blade-template') }}</p>
  </div>
  <!-- /.c-accordion__body -->
</details>
