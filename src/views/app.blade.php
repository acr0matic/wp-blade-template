<!DOCTYPE html>
<html @php(language_attributes())>

<head>
  <meta charset="{{ get_bloginfo('charset') }}">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="format-detection" content="telephone=no">
  @php(wp_head())
</head>

<body @php(body_class('page')) @if (is_preview() || is_customize_preview() || is_admin_bar_showing() || !apply_filters('wp_blade_swup_enabled', true)) data-no-swup @endif>
  @php(wp_body_open())

  @include('partials.global.header')

  <main id="{{ $pageId }}" class="page__body" tabindex="-1">
    @include('partials.global.breadcrumbs')

    @yield('content')
  </main>

  @include('partials.global.footer')

  @php(wp_footer())
</body>

</html>