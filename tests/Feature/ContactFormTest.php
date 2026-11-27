<?php

namespace Tests\Feature;

use App\Mail\ContactInquiryMail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ContactFormTest extends TestCase
{
    use RefreshDatabase;

    public function test_landing_page_displays_the_public_contact_address(): void
    {
        config()->set('services.contact_form.recipient', 'hello@example.test');

        $this->get(route('home'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('welcome')
                ->where('contactEmail', 'hello@example.test'));
    }

    public function test_valid_contact_submission_sends_an_email_to_the_configured_recipient(): void
    {
        Mail::fake();
        config()->set('services.contact_form.recipient', 'hello@example.test');

        $response = $this->from(route('home'))->post(route('contact.store'), [
            'name' => 'Alex Visitor',
            'email' => 'alex@example.test',
            'business' => 'Alex Studio',
            'interest' => 'demo',
            'message' => 'I would like to see a demo.',
        ]);

        $response->assertRedirect(route('home'));

        Mail::assertSent(ContactInquiryMail::class, function (ContactInquiryMail $mail): bool {
            return $mail->hasTo('hello@example.test')
                && $mail->hasReplyTo('alex@example.test', 'Alex Visitor')
                && $mail->inquiry['message'] === 'I would like to see a demo.'
                && str_contains($mail->render(), 'I would like to see a demo.');
        });
    }

    public function test_invalid_contact_submission_is_rejected_without_sending_email(): void
    {
        Mail::fake();

        $this->from(route('home'))
            ->post(route('contact.store'), [
                'name' => '',
                'email' => 'not-an-email',
                'interest' => 'unknown',
                'message' => '',
            ])
            ->assertRedirect(route('home'))
            ->assertSessionHasErrors(['name', 'email', 'interest', 'message']);

        Mail::assertNothingSent();
    }
}
