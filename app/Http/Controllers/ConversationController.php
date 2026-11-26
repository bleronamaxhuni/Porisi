<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ConversationController extends Controller
{
    public function index(Request $request): Response
    {
        $tenant = $request->user()->tenants()->firstOrFail();

        $conversations = $tenant->conversations()
            ->with('customer:id,name')
            ->withCount('messages')
            ->latest('last_message_at')
            ->paginate(15);

        return Inertia::render('conversations/index', [
            'conversations' => $conversations,
        ]);
    }

    public function show(Request $request, int $conversation): Response
    {
        $tenant = $request->user()->tenants()->firstOrFail();

        $conversation = $tenant->conversations()
            ->with([
                'customer:id,name',
                'messages' => fn ($query) => $query->orderBy('id'),
            ])
            ->findOrFail($conversation);

        return Inertia::render('conversations/show', [
            'conversation' => $conversation,
        ]);
    }
}
