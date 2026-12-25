{{-- Where a customer's parcels are, by mobile number. Filled in by resources/js/track.js. --}}
<div class="glass" id="track">
    <h2>Track with your mobile number</h2>
    <form class="form">
        <div class="field"><label for="track-phone">Mobile number on the parcel</label>
            <input class="in num" id="track-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel-national" maxlength="20" placeholder="98XXXXXXXX" required></div>
        <button class="btn" type="submit" disabled>Find my parcel</button>
    </form>
    <div id="track-answer" role="status" tabindex="-1"></div>
    <p class="small">You see the shop and each step of the parcel. We never show names, addresses or COD here.</p>
    <template id="track-none"><p><b>No parcel found with this number.</b> Check that it's the number you gave the shop. If it is, call <a class="link" href="tel:{{ config('seo.phone') }}">{{ config('seo.phone_display') }}</a>.</p></template>
    <template id="track-call"><a class="link" href="tel:{{ config('seo.phone') }}">Call {{ config('seo.phone_display') }}</a></template>
</div>
