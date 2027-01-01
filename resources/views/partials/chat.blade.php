{{-- The button of the chat in the corner. It stays hidden without the script, since there is nothing to open then. --}}
<button id="chat-open" class="chat-open" type="button" hidden aria-haspopup="dialog" data-lang="{{ $lang }}" data-phone="{{ config('seo.phone') }}" data-phone-text="{{ config('seo.phone_display') }}">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01" stroke-width="2.6" stroke-linecap="round"/></svg>
    {{ $lang === 'ne' ? 'सोध्नुहोस्' : 'Ask us' }}
</button>
