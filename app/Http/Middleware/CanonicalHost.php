<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Sends www.<site> to <site>, so Google sees one address and not two. */
class CanonicalHost
{
    public function handle(Request $request, Closure $next): Response
    {
        $canonical = config('seo.url');

        if ($request->isMethodSafe() && $request->getHost() === 'www.'.parse_url($canonical, PHP_URL_HOST)) {
            return redirect()->to($canonical.$request->getRequestUri(), 301);
        }

        return $next($request);
    }
}
