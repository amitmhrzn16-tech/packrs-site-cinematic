{!! '<?xml version="1.0" encoding="UTF-8"?>' !!}
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
@foreach ($paths as $p)
    <url><loc>{{ config('seo.url').$p }}</loc></url>
@endforeach
</urlset>
