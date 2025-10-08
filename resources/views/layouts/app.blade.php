<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">

    <title>@yield('title')</title>

    <link href="{{ asset('img/favi.png') }}" rel="icon" />

    <link href="{{ asset('css/bootstrap.5.2.3.min.css') }}" rel="stylesheet" />
    <link href="{{ asset('css/datatables.css') }}" rel="stylesheet" />
    <link href="{{ asset('css/sweetalert2.min.css') }}" rel="stylesheet" />
    <link href="{{ asset('css/boxicons-2.1.4/css/boxicons.min.css') }}" rel='stylesheet'>
    <link href="{{ asset('css/fontawesome-free-6.7.2-web/css/all.min.css') }}" rel="stylesheet" />
    <link href="{{ asset('css/select2.min.css') }}" rel="stylesheet" />

    {!! asset_versioned('css/style.css', 'css') !!}
    {!! asset_versioned('css/sidebar.css', 'css') !!}

    @stack('styles')
    @yield('styles')

    <script>
        const session = "{{ auth()->check() ? 'true' : 'false' }}"
        if (!session)
            window.location.replace("{{ route('sign-in.index') }}")

        if (!document.documentElement.classList.contains('inverted') && localStorage.getItem("theme") == 'moon') {
            document.documentElement.classList.add('inverted');
        }
    </script>
</head>

<body class="app-container">

    <header class="header fixed-top header-scrolled">
        <div class="header-content">

            <div class="d-flex justify-content-between align-items-center">
                <a href="{{ url('/') }}">
                    <div class="d-flex align-items-center gap-2">
                        <h4 class="mb-0 text-black font-times-new-roman">Address API</h4>
                    </div>
                </a>
            </div>
        </div>

        <i class='bx bx-menu' id="header-menu-box" onclick="document.getElementById('menu-box').click()"
            style="font-size: 25px"></i>
    </header>

    <div class="system-theme">
        <button id="system-theme" class="progress-btn">
            <i class='bx bxs-moon' id="system-theme-icon"></i>
        </button>
    </div>

    {{-- Sidebar --}}
    @include('includes.sidebar')

    <main class="home-section">
        @yield('contents')
    </main>

    <script src="{{ asset('js/jquery-3.6.3.min.js') }}"></script>
    <script src="{{ asset('js/bootstrap.5.2.3.bundle.min.js') }}"></script>
    <script type="text/javascript" src="{{ asset('js/datatables.js') }}" charset="utf8"></script>
    <script src="{{ asset('js/sweetalert2.js') }}"></script>
    <script src="{{ asset('js/select2.min.js') }}"></script>
    <script src="https://cdn.jsdelivr.net/npm/zod@3.22.2/lib/index.umd.min.js"></script>
    {!! asset_versioned('js/form-utils.js', 'js') !!}
    {!! asset_versioned('js/utils.js', 'js') !!}

    @include('layouts.js.app_js')

    @yield('scripts')
    @stack('scripts')
</body>


</html>
