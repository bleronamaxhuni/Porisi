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

        $reply = $agent->reply(
            $tenant,
            $request->validated('message'),
        );

        return response()->json([
            'reply' => $reply,
        ]);
    }
}
