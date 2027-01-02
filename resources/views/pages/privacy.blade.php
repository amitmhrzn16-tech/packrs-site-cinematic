@extends('layouts.site')
@section('head')
    @include('partials.head', [
        'title' => 'Privacy Policy | Packrs Courier',
        'description' => 'How Packrs Courier collects, uses and protects your personal information.',
        'path' => '/privacy-policy',
    ])
@endsection
@php
    $collect = [
        'Personal Identifiers' => 'Name, email address, phone number, and other contact information.',
        'Device Information' => 'Information about the device you use to access our website, including the type of device, operating system, and browser.',
        'Usage Data' => 'Information about how you use our website, including pages visited, time spent on pages, and other usage statistics.',
        'Location Data' => 'Information about your location when using our website, if you have enabled location services on your device.',
        'Payment Information' => 'Information related to transactions conducted on our website, including payment method details and billing information.',
    ];
    if (\App\Http\Controllers\Api\V1\ChatController::isOn()) {
        $collect['Chat Messages'] = 'What you write in the chat on our website, and your number if you leave it there. An AI assistant answers, and our team reads the chat to help you.';
    }
    $use = ['Provide and improve our services.', 'Process transactions and send you related information, including purchase confirmations and invoices.', 'Communicate with you, including responding to your inquiries and sending updates about our services.', 'Personalize your experience on our website.', 'Monitor and analyze usage and trends to improve our website and services.', 'Ensure the security of our website and services.'];
    $rights = ['The right to access the personal information we hold about you.', 'The right to request that we correct or update your personal information.', 'The right to request that we delete your personal information.', 'The right to object to or restrict the processing of your personal information.', 'The right to withdraw your consent at any time, where we rely on your consent to process your personal information.'];
@endphp
@section('main')
    {{-- Text as published on packrscourier.com.np, effective July 15, 2024. --}}
    @include('partials.top', ['scene' => 'privacy-policy', 'title' => 'Privacy Policy'])
    <section class="band"><div class="wrap"><div class="prose">
        <p>Effective date: July 15, 2024</p>
        <h2>Introduction</h2>
        <p>Welcome to Packrs Courier (“we,” “our,” “us”). We are committed to protecting your privacy and ensuring that your personal information is handled safely and responsibly. This Privacy Policy outlines the types of personal information we collect, how we use and protect it, and your rights regarding your personal information.</p>
        <h2>Information We Collect</h2>
        <p>We collect personal information when you interact with our website or use our services. This information may include:</p>
        <ul>@foreach ($collect as $k => $v)<li><strong>{{ $k }}:</strong> {{ $v }}</li>@endforeach</ul>
        <h2>How We Use Your Information</h2>
        <p>We use your personal information to:</p>
        <ul>@foreach ($use as $i)<li>{{ $i }}</li>@endforeach</ul>
        <h2>Data Security</h2>
        <p>We implement appropriate technical and organizational measures to protect your personal information from unauthorized access, use, or disclosure. However, no method of transmission over the internet or electronic storage is completely secure, and we cannot guarantee absolute security.</p>
        <h2>Your Rights</h2>
        <p>You have certain rights regarding your personal information, including:</p>
        <ul>@foreach ($rights as $i)<li>{{ $i }}</li>@endforeach</ul>
        <h2>Contact Us</h2>
        <p>If you have any questions or concerns about this Privacy Policy or our privacy practices, please contact us at:</p>
        <p>Packrs Courier<br>Hadigaun, Kathmandu Valley, Kathmandu, Nepal<br><a href="mailto:{{ config('seo.email') }}">{{ config('seo.email') }}</a><br><a href="tel:{{ config('seo.phone') }}">{{ config('seo.phone_display') }}</a></p>
        <h2>Changes to This Privacy Policy</h2>
        <p>We may update this Privacy Policy from time to time to reflect changes in our practices or applicable laws. We will notify you of any material changes by posting the updated Privacy Policy on our website and updating the effective date at the top of this page.</p>
    </div></div></section>
@endsection
