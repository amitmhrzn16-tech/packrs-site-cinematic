{{-- The admin, a React app. The public pages are in views/pages. --}}
<!doctype html>
<html lang="en">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Packrs Courier</title>
        <meta name="robots" content="noindex">
        @include('partials.icons')
        @viteReactRefresh
        @vite(['resources/js/main.jsx'])
    </head>
    <body>
        <div id="root"></div>
    </body>
</html>
