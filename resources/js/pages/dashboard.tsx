
import { Head } from '@inertiajs/react';
import { dashboard } from '@/routes';

type Tenant = {
    id: number;
    name: string;
    slug: string;
};

type Props = {
    tenant: Tenant;
};

export default function Dashboard({ tenant }: Props) {
    return (
        <>
            <Head title="Dashboard" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6">
                <div>
                    <h1 className="text-2xl font-semibold">
                        Welcome to {tenant.name}
                    </h1>
                    <p className="text-muted-foreground">
                        Here's an overview of your business.
                    </p>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    <div className="rounded-xl border p-6">
                        <p className="text-sm text-muted-foreground">
                            Total Orders
                        </p>
                        <p className="mt-2 text-2xl font-semibold">0</p>
                    </div>

                    <div className="rounded-xl border p-6">
                        <p className="text-sm text-muted-foreground">
                            Products
                        </p>
                        <p className="mt-2 text-2xl font-semibold">0</p>
                    </div>

                    <div className="rounded-xl border p-6">
                        <p className="text-sm text-muted-foreground">
                            Conversations
                        </p>
                        <p className="mt-2 text-2xl font-semibold">0</p>
                    </div>
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
