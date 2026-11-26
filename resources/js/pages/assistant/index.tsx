import { Head } from '@inertiajs/react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Bot, Plus, Send, User } from 'lucide-react';

interface Message {
    role: 'user' | 'assistant';
    content: string;
}

interface AssistantResponse {
    conversation_id: number;
    reply: string;
}

export default function AssistantIndex() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [conversationId, setConversationId] = useState<number | null>(null);
    const [input, setInput] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [error, setError] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isSending]);

    async function sendMessage(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const message = input.trim();

        if (!message || isSending) {
            return;
        }

        setIsSending(true);
        setError('');

        try {
            const csrfToken = document.querySelector<HTMLMetaElement>(
                'meta[name="csrf-token"]',
            )?.content;

            const response = await fetch('/assistant/reply', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrfToken ?? '',
                },
                body: JSON.stringify({
                    message,
                    conversation_id: conversationId,
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to send message.');
            }

            const data: AssistantResponse = await response.json();

            setConversationId(data.conversation_id);

            setMessages((previous) => [
                ...previous,
                { role: 'user', content: message },
                { role: 'assistant', content: data.reply },
            ]);

            setInput('');
        } catch {
            setError('Something went wrong. Please try again.');
        } finally {
            setIsSending(false);
        }
    }

    function startNewConversation() {
        setMessages([]);
        setConversationId(null);
        setInput('');
        setError('');
    }

    return (
        <div className="flex h-full flex-1 flex-col gap-6 p-6">
            <Head title="AI Assistant" />

            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold">AI Assistant</h1>
                    <p className="text-sm text-muted-foreground">
                        Your AI-powered sales assistant.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={startNewConversation}
                    className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-muted"
                >
                    <Plus className="size-4" />
                    New conversation
                </button>
            </div>

            <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto rounded-xl border p-6">
                {messages.length === 0 ? (
                    <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
                        <Bot className="size-12 text-muted-foreground" />
                        <h2 className="font-medium">
                            How can I help you today?
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            Ask me about your products, customers or orders.
                        </p>
                        <div className="mt-4 flex flex-wrap justify-center gap-2">
                            {[
                                'Show me my products',
                                'List my latest orders',
                                'Show my customers',
                            ].map((prompt) => (
                                <button
                                    key={prompt}
                                    type="button"
                                    onClick={() => setInput(prompt)}
                                    className="rounded-full border px-4 py-2 text-sm transition-colors hover:bg-muted"
                                >
                                    {prompt}
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    messages.map((message, index) => (
                        <div
                            key={index}
                            className={`flex gap-3 ${
                                message.role === 'user'
                                    ? 'justify-end'
                                    : 'justify-start'
                            }`}
                        >
                            {message.role === 'assistant' && (
                                <Bot className="mt-1 size-5 shrink-0" />
                            )}

                            <div
                                className={`max-w-[80%] rounded-xl px-4 py-3 ${
                                    message.role === 'user'
                                        ? 'bg-primary text-primary-foreground'
                                        : 'bg-muted'
                                }`}
                            >
                                <p className="text-sm whitespace-pre-wrap">
                                    {message.content}
                                </p>
                            </div>

                            {message.role === 'user' && (
                                <User className="mt-1 size-5 shrink-0" />
                            )}
                        </div>
                    ))
                )}

                {isSending && (
                    <div className="flex items-center gap-3">
                        <Bot className="mt-1 size-5 shrink-0" />

                        <div className="rounded-xl bg-muted px-4 py-3">
                            <p className="text-sm text-muted-foreground">
                                AI is thinking...
                            </p>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />

                {isSending && (
                    <p className="text-sm text-muted-foreground">
                        Assistant is typing...
                    </p>
                )}
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <form onSubmit={sendMessage} className="flex gap-2">
                <input
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    onKeyDown={(event) => {
                        if (event.key === 'Enter' && !event.shiftKey) {
                            event.preventDefault();
                            event.currentTarget.form?.requestSubmit();
                        }
                    }}
                    placeholder="Ask your assistant..."
                    disabled={isSending}
                    className="min-w-0 flex-1 rounded-md border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                />

                <button
                    type="submit"
                    disabled={!input.trim() || isSending}
                    className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-3 text-sm text-primary-foreground disabled:opacity-50"
                >
                    <Send className="size-4" />
                    Send
                </button>
            </form>
        </div>
    );
}
