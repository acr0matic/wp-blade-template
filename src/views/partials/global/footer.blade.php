<footer id="footer" class="footer">
  <div class="container">
    <small class="footer__name">&copy; {{ wp_date('Y') }} {{ get_bloginfo('name') }}</small>

    @if (has_nav_menu('footer'))
      <nav class="nav nav--footer" aria-label="{{ __('Меню в подвале', 'wp-blade-template') }}">
        @php(wp_nav_menu(['theme_location' => 'footer', 'container' => false, 'menu_class' => 'nav__list', 'fallback_cb' => false]))
      </nav>
    @endif
  </div>
  <!-- /.container -->
</footer>