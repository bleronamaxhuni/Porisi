import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { ArrowLeft, MessageSquare } from 'lucide-react';

interface Message {
    id: number;
    role: string;
    content: string;
    created_at: string;
}

interface Conversation {
    id: number;
    channel: string;
    status: string;
    subject: string | null;
    customer: {
        id: number;
        name: string;
    } | null;
    messages: Message[];
}

interface Props {
    conversation: Conversation;
}

export default function ConversationShow({ conversation }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Conversations',
            href: '/conversations',
        },
        {
            title: `Conversation #${conversation.id}`,
            href: `/conversations/${conversation.id}`,
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Conversation #${conversation.id}`} />

            <div className="flex h-full flex-1 flex-col gap-6 p-6">
                <div className="flex items-center gap-3">
                    <Link
                        href="/conversations"
                        className="rounded-md p-2 transition-colors hover:bg-muted"
                    >
                        <ArrowLeft className="size-5" />
                    </Link>

                    <div>
                        <h1 className="text-2xl font-semibold">
                            {conversation.customer?.name ??
                                conversation.subject ??
                                `Conversation #${conversation.id}`}
                        </h1>

                        <p className="text-sm text-muted-foreground capitalize">
                            {conversation.channel} · {conversation.status}
                        </p>
                    </div>
                </div>

                <div className="flex flex-1 flex-col gap-4 rounded-xl border p-6">
                    {conversation.messages.length === 0 ? (
                        <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
                            <MessageSquare className="size-10 text-muted-foreground" />
                            <p className="text-sm text-muted-foreground">
                                No messages in this conversation yet.
                            </p>
                        </div>
                    ) : (
                        conversation.messages.map((message) => (
                            <div
                                key={message.id}
                                className={`flex ${
                                    message.role === 'user'
                                        ? 'justify-end'
                                        : 'justify-start'
                                }`}
                            >
                                <div
                                    className={`max-w-[80%] rounded-xl px-4 py-3 ${
                                        message.role === 'user'
                                            ? 'bg-primary text-primary-foreground'
                                            : 'bg-muted'
                                    }`}
                                >
                                    <p className="mb-1 text-xs font-medium capitalize opacity-70">
                                        {message.role}
                                    </p>

                                    <p className="text-sm whitespace-pre-wrap">
                                        {message.content}
                                    </p>

                                    <p className="mt-2 text-right text-xs opacity-60">
                                        {new Date(
                                            message.created_at,
                                        ).toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
