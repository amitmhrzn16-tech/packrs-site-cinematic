@extends('layouts.site')
@section('head')
    @include('partials.head', ['title' => $page['title'], 'description' => $page['description'], 'path' => $page['path'], 'index' => $page['index'], 'ogImage' => $page['og_image'], 'seo' => $page['seo'], 'crumbs' => [['Home', '/'], ['Book a pickup', '/book']]])
@endsection
@section('main')
@include('partials.top', ['scene' => 'book', 'eyebrow' => $t['eyebrow'], 'title' => $t['title'], 'text' => $t['description']])
<section class="band">
    <div class="wrap narrow">
        <p class="note ask-price"><span>Looking for a price estimate?</span> <a class="link" href="/rates">Open the rate calculator <span aria-hidden="true">→</span></a></p>
        <form class="form" id="book" data-email="{{ config('seo.email') }}">
            <div class="pair">
                <div class="field"><label for="b-name">Your name<i>*</i></label><input class="in" id="b-name" name="name" autocomplete="name" placeholder="Full name" required></div>
                <div class="field"><label for="b-phone">Phone number<i>*</i></label><input class="in" id="b-phone" name="phone" type="tel" autocomplete="tel" placeholder="98XXXXXXXX" required></div>
            </div>
            <div class="field"><label for="b-address">Address<i>*</i></label><input class="in" id="b-address" name="address" autocomplete="street-address" placeholder="Pickup address — street, area, city" required></div>
            <fieldset class="field"><legend>Is your business registered?<i>*</i></legend>
                <div class="pick"><label><input type="radio" name="business_registered" value="yes" required>Yes</label><label><input type="radio" name="business_registered" value="no" checked>No</label></div>
            </fieldset>
            <div class="pair">
                <div class="field"><label for="b-type">Business type<i>*</i></label>
                    <select class="in" id="b-type" name="business_type" required><option value="" disabled selected>Select…</option>@foreach (config('site.business_types') as $o)<option>{{ $o }}</option>@endforeach</select></div>
                <div class="field"><label for="b-volume">Average parcel volume<i>*</i></label>
                    <select class="in" id="b-volume" name="volume" required><option value="" disabled selected>Select…</option>@foreach (config('site.volumes') as $o)<option>{{ $o }}</option>@endforeach</select></div>
            </div>
            <div class="field"><label for="b-notes">Notes</label><textarea class="in" id="b-notes" name="notes" rows="4" placeholder="Anything we should know — fragile items, special hours, recurring schedule, etc."></textarea></div>
            <p class="note bad" id="book-error" role="alert" hidden></p>
            <p class="btns"><button class="btn" type="submit" disabled>Submit request</button><a class="btn line" href="tel:{{ config('seo.phone') }}">Call {{ config('seo.phone_display') }}</a></p>
            <p class="hint">We'll call you to confirm logistics. Submitting this form sends the details to our team (and a Slack ping if our admin has Slack notifications turned on).</p>
        </form>
        <div class="box on-ink" id="book-done" tabindex="-1" hidden>
            <h2>Request received</h2>
            <p class="lead soft">Thanks — we'll call you on the number you provided to confirm pickup details and pricing.</p>
        </div>
    </div>
</section>
@endsection
