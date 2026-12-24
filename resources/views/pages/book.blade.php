@extends('layouts.site')
@section('head')
    @include('partials.head', ['title' => $page['title'], 'description' => $page['description'], 'path' => $page['path'], 'index' => $page['index'], 'ogImage' => $page['og_image'], 'seo' => $page['seo'], 'crumbs' => [['Home', '/'], ['Book a pickup', '/book']]])
@endsection
@section('main')
@include('partials.top', ['title' => $t['title'], 'text' => $t['description']])
<section class="band">
    <div class="wrap split late">
        <div class="head">
            <h2>What happens next</h2>
            <div class="prose"><ol><li>We call you to confirm the pickup and the price.</li><li>A rider comes to your address.</li><li>We deliver, and collect the payment if it's COD.</li></ol></div>
            <p><a class="link" href="/rates">Check a price first</a></p>
        </div>
        <div>
            <form class="form" id="book" data-email="{{ config('seo.email') }}">
                <div class="pair">
                    <div class="field"><label for="b-name">Your name</label><input class="in" id="b-name" name="name" autocomplete="name" maxlength="120" required></div>
                    <div class="field"><label for="b-phone">Phone number</label><input class="in" id="b-phone" name="phone" type="tel" autocomplete="tel" placeholder="98XXXXXXXX" maxlength="32" required></div>
                </div>
                <div class="field"><label for="b-address">Pickup address</label><input class="in" id="b-address" name="address" autocomplete="street-address" placeholder="Street, area, city" maxlength="500" required></div>
                <div class="pair">
                    <div class="field"><label for="b-type">What do you do?</label>
                        <select class="in" id="b-type" name="business_type" required><option value="">Choose one</option>@foreach (config('site.business_types') as $o)<option>{{ $o }}</option>@endforeach</select></div>
                    <div class="field"><label for="b-volume">How many parcels a month?</label>
                        <select class="in" id="b-volume" name="volume" required><option value="">Choose one</option>@foreach (config('site.volumes') as $o)<option>{{ $o }}</option>@endforeach</select></div>
                </div>
                <fieldset class="field"><legend>Is your business registered?</legend>
                    <div class="pick"><label><input type="radio" name="business_registered" value="yes" required>Yes</label><label><input type="radio" name="business_registered" value="no" checked>No</label></div>
                </fieldset>
                <div class="field"><label for="b-notes">Anything we should know? <span class="hint">(optional)</span></label><textarea class="in" id="b-notes" name="notes" rows="4" maxlength="5000" placeholder="Fragile items, best time to come, regular pickups"></textarea></div>
                <p class="note bad" id="book-error" role="alert" hidden></p>
                <p class="btns"><button class="btn" type="submit">Send request</button><a class="btn line" href="tel:{{ config('seo.phone') }}">Call {{ config('seo.phone_display') }}</a></p>
                <p class="hint">Sending this gives your details to our team, so we can call you.</p>
                <noscript><p class="note">This form needs JavaScript. Please call {{ config('seo.phone_display') }} instead.</p></noscript>
            </form>
            <div class="box on-ink" id="book-done" tabindex="-1" hidden>
                <h2>We've got your request</h2>
                <p class="lead soft">We'll call you on the number you gave us to confirm the pickup and the price.</p>
            </div>
        </div>
    </div>
</section>
@endsection
