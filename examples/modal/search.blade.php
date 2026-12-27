<a class="link link--underline" href="{!! esc_url(home_url('/?s=')) !!}" data-modal-open="search" data-no-swup>
  {{ __('Открыть поиск', 'wp-blade-template') }}
</a>

<div class="modal mw-search" data-modal="search" role="dialog" aria-modal="true"
  aria-labelledby="search-title" aria-hidden="true" inert>
  <div class="modal__overlay">
    <div class="modal__container">
      <div class="modal__wrapper">
        <div class="modal__header">
          <h2 id="search-title">{{ __('Поиск по сайту', 'wp-blade-template') }}</h2>
          <button type="button" class="modal__close" aria-label="{{ __('Закрыть', 'wp-blade-template') }}" data-modal-close>
            <svg class="icon" aria-hidden="true">
              <use href="{!! esc_url(get_theme_file_uri('src/assets/images/icons/package.svg')) !!}#misc-close"></use>
            </svg>
          </button>
        </div>
        <!-- /.modal__header -->

        <form class="form form-custom" role="search" action="{!! esc_url(home_url('/')) !!}" method="get">
          <label class="input">
            <input class="input__field" type="search" name="s" placeholder=" " required>
            <span class="input__label">{{ __('Что найти?', 'wp-blade-template') }}</span>
          </label>

          <div class="form__action">
            <button class="button button--primary" type="submit">{{ __('Найти', 'wp-blade-template') }}</button>
            <button class="button" type="reset" data-action="reset">{{ __('Очистить', 'wp-blade-template') }}</button>
          </div>
          <!-- /.form__action -->
        </form>
      </div>
      <!-- /.modal__wrapper -->
    </div>
    <!-- /.modal__container -->
  </div>
  <!-- /.modal__overlay -->
</div>
<!-- /.modal -->
