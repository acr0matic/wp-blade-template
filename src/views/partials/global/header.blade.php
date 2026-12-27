<header id="header" class="header">
  <a href="#{{ $pageId }}" class="header__skip" data-no-swup>{{ __('Перейти к содержимому', 'wp-blade-template') }}</a>

  <div class="container">
    @if (has_custom_logo())
      @php(the_custom_logo())
    @else
      <a class="header__brand" href="{!! esc_url(home_url('/')) !!}" rel="home">{{ get_bloginfo('name') }}</a>
    @endif

    @if (has_nav_menu('header'))
      <button type="button" class="header__toggle" aria-expanded="false" aria-controls="header-menu" data-menu-toggle hidden>
        {{ __('Меню', 'wp-blade-template') }}
      </button>

      <nav id="header-menu" class="nav nav--header" aria-label="{{ __('Основное меню', 'wp-blade-template') }}">
        @php(wp_nav_menu(['theme_location' => 'header', 'container' => false, 'menu_class' => 'nav__list', 'fallback_cb' => false]))
      </nav>
    @endif
  </div>
  <!-- /.container -->
</header>