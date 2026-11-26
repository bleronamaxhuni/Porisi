import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { MessageSquare } from 'lucide-react';

interface Conversation {
    id: number;
    channel: string;
    status: string;
    subject: string | null;
    last_message_at: string | null;
    messages_count: number;
    customer: {
        id: number;
        name: string;
    } | null;
}

interface Props {
    conversations: {
        data: Conversation[];
        links: {
            url: string | null;
            label: string;
            active: boolean;
        }[];
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Conversations',
        href: '/conversations',
    },
];

export default function ConversationsIndex({ conversations }: Props) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Conversations" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6">
                <div>
                    <h1 className="text-2xl font-semibold">Conversations</h1>
                    <p className="text-sm text-muted-foreground">
                        Manage your customer conversations.
                    </p>
                </div>

                <div className="rounded-xl border">
                    {conversations.data.length === 0 ? (
                        <div className="flex flex-col items-center justify-center gap-3 p-12 text-center">
                            <MessageSquare className="size-10 text-muted-foreground" />
                            <h2 className="font-medium">
                                No conversations yet
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Customer conversations will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="divide-y">
                            {conversations.data.map((conversation) => (
                                <Link
                                    key={conversation.id}
                                    href={`/conversations/${conversation.id}`}
                                    className="flex items-center justify-between gap-4 p-4 transition-colors hover:bg-muted/50"
                                >
                                    <div className="min-w-0">
                                        <p className="truncate font-medium">
                                            {conversation.customer?.name ??
                                                conversation.subject ??
                                                `Conversation #${conversation.id}`}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {conversation.channel} ·{' '}
                                            {conversation.messages_count}{' '}
                                            messages
                                        </p>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-3">
                                        <span className="rounded-full bg-muted px-2.5 py-1 text-xs capitalize">
                                            {conversation.status}
                                        </span>

                                        <span className="text-sm text-muted-foreground">
                                            {conversation.last_message_at
                                                ? new Date(
                                                      conversation.last_message_at,
                                                  ).toLocaleDateString()
                                                : '—'}
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>

                <div className="flex flex-wrap gap-2">
                    {conversations.links.map((link, index) => (
                        <Link
                            key={index}
                            href={link.url ?? '#'}
                            className={`rounded-md border px-3 py-2 text-sm ${
                                link.active
                                    ? 'bg-primary text-primary-foreground'
                                    : 'hover:bg-muted'
                            } ${!link.url ? 'pointer-events-none opacity-50' : ''}`}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}
