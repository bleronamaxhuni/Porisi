<?php

namespace App\Http\Controllers;

use App\Mail\ContactInquiryMail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;
use LogicException;

class ContactController extends Controller
{
    public function __invoke(Request $request): RedirectResponse
    {
        $inquiry = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:255'],
            'business' => ['nullable', 'string', 'max:160'],
            'interest' => ['required', 'in:demo,pricing,partnership,other'],
            'message' => ['required', 'string', 'max:5000'],
        ]);

        $recipient = config('services.contact_form.recipient');

        if (! is_string($recipient) || $recipient === '') {
            throw new LogicException('The contact form recipient is not configured.');
        }

        Mail::to($recipient)->send(new ContactInquiryMail($inquiry));

        $isPreviewMailer = in_array(config('mail.default'), ['log', 'array'], true);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $isPreviewMailer
                ? 'Thanks! Your message is in the local preview mail log; email delivery is not configured yet.'
                : 'Thanks! Your message is on its way. We will be in touch soon.',
        ]);

        return to_route('home');
    }
}
