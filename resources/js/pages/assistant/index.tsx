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
        <div className="rise-in flex h-full flex-1 flex-col gap-5 p-5 md:p-7">
            <Head title="AI Assistant" />

            <div className="flex items-center justify-between">
                <div>
                    <p className="mb-1 text-xs font-semibold tracking-[0.16em] text-primary uppercase">
                        Copilot
                    </p>
                    <h1 className="text-3xl font-semibold tracking-tight">
                        AI Assistant
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Turn customer and sales questions into clear actions.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={startNewConversation}
                    className="inline-flex items-center gap-2 rounded-xl border border-border/80 bg-card px-3 py-2.5 text-sm shadow-sm hover:-translate-y-0.5 hover:border-primary/20 hover:bg-white"
                >
                    <Plus className="size-4" />
                    New conversation
                </button>
            </div>

            <div className="relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto rounded-2xl border border-border/80 bg-card p-5 shadow-[0_12px_40px_oklch(0.22_0.025_250_/_0.05)] md:p-7">
                {messages.length === 0 ? (
                    <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
                        <div className="relative rounded-2xl bg-primary p-4 text-primary-foreground shadow-[0_14px_34px_oklch(0.52_0.16_38_/_0.24)]">
                            <span className="absolute inset-1 rounded-xl border border-white/20" />
                            <Bot className="size-7" />
                        </div>
                        <h2 className="mt-2 text-lg font-semibold">
                            How can I help you today?
                        </h2>
                        <p className="max-w-md text-sm text-muted-foreground">
                            Ask me about your products, customers or orders.
                        </p>
                        <div className="mt-5 grid w-full max-w-xl gap-2 sm:grid-cols-3">
                            {[
                                'Show me my products',
                                'List my latest orders',
                                'Show my customers',
                            ].map((prompt) => (
                                <button
                                    key={prompt}
                                    type="button"
                                    onClick={() => setInput(prompt)}
                                    className="rounded-xl border border-border/80 bg-background px-4 py-3 text-left text-sm shadow-sm hover:-translate-y-0.5 hover:border-primary/25 hover:bg-orange-50/60"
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
                                <div className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                    <Bot className="size-4" />
                                </div>
                            )}

                            <div
                                className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                                    message.role === 'user'
                                        ? 'rounded-br-md bg-primary text-primary-foreground shadow-[0_8px_24px_oklch(0.52_0.16_38_/_0.14)]'
                                        : 'rounded-bl-md bg-muted'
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
                        <div className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                            <Bot className="size-4" />
                        </div>

                        <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md bg-muted px-4 py-3">
                            <span className="pulse-soft size-1.5 rounded-full bg-primary" />
                            <span className="pulse-soft size-1.5 rounded-full bg-primary [animation-delay:150ms]" />
                            <span className="pulse-soft size-1.5 rounded-full bg-primary [animation-delay:300ms]" />
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <form
                onSubmit={sendMessage}
                className="flex items-end gap-2 rounded-2xl border border-border/80 bg-card p-2 shadow-[0_12px_40px_oklch(0.22_0.025_250_/_0.06)]"
            >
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
                    className="min-w-0 flex-1 border-0 bg-transparent px-3 py-3 text-sm outline-none placeholder:text-muted-foreground"
                />

                <button
                    type="submit"
                    disabled={!input.trim() || isSending}
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground shadow-[0_8px_20px_oklch(0.52_0.16_38_/_0.18)] hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-50"
                >
                    <Send className="size-4" />
                    Send
                </button>
            </form>
        </div>
    );
}
