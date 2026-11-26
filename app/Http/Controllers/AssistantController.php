<?php

namespace App\Http\Controllers;

use App\AI\Agent;
use App\Http\Requests\SendAssistantMessageRequest;
use Illuminate\Http\JsonResponse;

class AssistantController extends Controller
{
    public function __invoke(
        SendAssistantMessageRequest $request,
        Agent $agent,
    ): JsonResponse {
        $tenant = $request->user()->tenants()->firstOrFail();

        $conversationId = $request->integer('conversation_id');

        if ($conversationId > 0) {
            $conversation = $tenant->conversations()
                ->findOrFail($conversationId);
        } else {
            $conversation = $tenant->conversations()->create([
                'channel' => 'web',
                'status' => 'open',
            ]);
        }

        $reply = $agent->reply(
            $tenant,
            $conversation,
            $request->validated('message'),
        );

        return response()->json([
            'conversation_id' => $conversation->id,
            'reply' => $reply,
        ]);
    }
}
