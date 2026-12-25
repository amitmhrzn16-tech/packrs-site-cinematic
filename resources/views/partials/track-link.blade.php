{{-- Parcel status lives in the parcel system, so tracking happens there. --}}
<div class="glass">
    <p>Open our parcel system and enter your tracking ID to see where your parcel is.</p>
    <p><a class="btn" href="{{ config('seo.tracking_url') }}" target="_blank" rel="noopener noreferrer">Open parcel tracking</a></p>
    <p class="small">Don't have a tracking ID? Call <a class="link" href="tel:{{ config('seo.phone') }}">{{ config('seo.phone_display') }}</a> and we'll look it up.</p>
</div>
