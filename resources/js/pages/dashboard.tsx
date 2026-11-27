import { Head, Link } from '@inertiajs/react';
import { dashboard } from '@/routes';
import {
    AlertTriangle,
    ArrowUpRight,
    Bot,
    MessageSquare,
    Package,
    ShoppingBag,
    Users,
    Wallet,
} from 'lucide-react';

type Tenant = {
    id: number;
    name: string;
    slug: string;
};

type Stats = {
    total_orders: number;
    total_products: number;
    total_customers: number;
    total_conversations: number;
    total_order_value: number;
    low_stock_count: number;
};

type MonthlyOrder = {
    month: string;
    orders: number;
};

type RecentOrder = {
    id: number;
    customer: string;
    status: string;
    total: number;
    created_at: string;
};

type LowStockProduct = {
    id: number;
    name: string;
    stock: number;
};

type Props = {
    tenant: Tenant;
    stats: Stats;
    ordersByStatus: Record<string, number>;
    monthlyOrders: MonthlyOrder[];
    recentOrders: RecentOrder[];
    lowStockProducts: LowStockProduct[];
};

const formatNumber = (value: number) =>
    new Intl.NumberFormat('en-US', {
        maximumFractionDigits: 2,
    }).format(value);

const formatStatus = (status: string) =>
    status.replaceAll('_', ' ').replace(/\b\w/g, (char) => char.toUpperCase());

export default function Dashboard({
    tenant,
    stats,
    ordersByStatus,
    monthlyOrders,
    recentOrders,
    lowStockProducts,
}: Props) {
    const cards = [
        {
            title: 'Total revenue',
            value: `€${formatNumber(stats.total_order_value)}`,
            icon: Wallet,
            accent: 'bg-orange-50 text-orange-700',
            href: '/orders',
        },
        {
            title: 'Orders',
            value: stats.total_orders,
            icon: ShoppingBag,
            accent: 'bg-blue-50 text-blue-700',
            href: '/orders',
        },
        {
            title: 'Customers',
            value: stats.total_customers,
            icon: Users,
            accent: 'bg-emerald-50 text-emerald-700',
            href: '/customers',
        },
        {
            title: 'Conversations',
            value: stats.total_conversations,
            icon: MessageSquare,
            accent: 'bg-violet-50 text-violet-700',
            href: '/conversations',
        },
    ];

    const maxMonthlyOrders = Math.max(
        ...monthlyOrders.map((item) => item.orders),
        1,
    );

    return (
        <>
            <Head title="Dashboard" />

            <div className="rise-in flex h-full flex-1 flex-col gap-6 p-5 md:p-7">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="mb-1 text-xs font-semibold tracking-[0.16em] text-primary uppercase">
                            Command center
                        </p>
                        <h1 className="text-3xl font-semibold tracking-tight">
                            Good morning
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Here is what is happening at {tenant.name} today.
                        </p>
                    </div>

                    <Link
                        href="/assistant"
                        prefetch
                        className="group inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-[0_10px_30px_oklch(0.52_0.16_38_/_0.22)] hover:-translate-y-0.5 hover:shadow-[0_14px_34px_oklch(0.52_0.16_38_/_0.28)]"
                    >
                        <Bot className="size-4" />
                        Ask your assistant
                        <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {cards.map((card) => {
                        const Icon = card.icon;

                        return (
                            <Link
                                key={card.title}
                                href={card.href}
                                prefetch
                                className="group rounded-2xl border border-border/80 bg-card p-5 shadow-[0_10px_35px_oklch(0.22_0.025_250_/_0.04)] hover:-translate-y-1 hover:border-primary/20 hover:shadow-[0_18px_40px_oklch(0.22_0.025_250_/_0.08)]"
                            >
                                <div className="flex items-start justify-between">
                                    <div
                                        className={`rounded-xl p-2.5 ${card.accent}`}
                                    >
                                        <Icon className="size-5" />
                                    </div>
                                    <ArrowUpRight className="size-4 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                                </div>
                                <p className="mt-5 text-sm text-muted-foreground">
                                    {card.title}
                                </p>
                                <p className="mt-1 text-2xl font-semibold tracking-tight">
                                    {card.value}
                                </p>
                            </Link>
                        );
                    })}
                </div>

                <div className="grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.75fr)]">
                    <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-[0_10px_35px_oklch(0.22_0.025_250_/_0.04)] md:p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="font-semibold">
                                    Order activity
                                </h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Monthly orders
                                </p>
                            </div>
                            <div className="rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-700">
                                Last {monthlyOrders.length} months
                            </div>
                        </div>

                        <div className="mt-7 flex h-52 items-end justify-between gap-2 sm:gap-4">
                            {monthlyOrders.map((item, index) => (
                                <div
                                    key={item.month}
                                    className="group flex h-full flex-1 flex-col items-center justify-end gap-2"
                                >
                                    <span className="text-xs font-medium opacity-0 transition-opacity group-hover:opacity-100">
                                        {item.orders}
                                    </span>
                                    <div
                                        className="w-full max-w-12 rounded-t-lg bg-gradient-to-t from-primary to-orange-300 shadow-[0_-8px_20px_oklch(0.52_0.16_38_/_0.10)] transition-[height,filter] duration-300 group-hover:brightness-95"
                                        style={{
                                            height: `${(item.orders / maxMonthlyOrders) * 100}%`,
                                            minHeight: '5px',
                                            animationDelay: `${index * 60}ms`,
                                        }}
                                    />
                                    <span className="text-[11px] text-muted-foreground">
                                        {item.month}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-[0_10px_35px_oklch(0.22_0.025_250_/_0.04)] md:p-6">
                        <h2 className="font-semibold">Order status</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Current pipeline
                        </p>

                        <div className="mt-6 space-y-5">
                            {Object.entries(ordersByStatus).length > 0 ? (
                                Object.entries(ordersByStatus).map(
                                    ([status, count], index) => {
                                        const total = Object.values(
                                            ordersByStatus,
                                        ).reduce(
                                            (sum, value) => sum + value,
                                            0,
                                        );
                                        const percentage =
                                            total > 0
                                                ? (count / total) * 100
                                                : 0;
                                        const colors = [
                                            'bg-orange-500',
                                            'bg-blue-500',
                                            'bg-emerald-500',
                                            'bg-violet-500',
                                        ];

                                        return (
                                            <div key={status}>
                                                <div className="mb-2 flex items-center justify-between text-sm">
                                                    <span>
                                                        {formatStatus(status)}
                                                    </span>
                                                    <span className="font-semibold">
                                                        {count}
                                                    </span>
                                                </div>
                                                <div className="h-2 overflow-hidden rounded-full bg-muted">
                                                    <div
                                                        className={`h-full rounded-full ${colors[index % colors.length]}`}
                                                        style={{
                                                            width: `${percentage}%`,
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    },
                                )
                            ) : (
                                <p className="py-8 text-center text-sm text-muted-foreground">
                                    No orders yet.
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                <div className="grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.75fr)]">
                    <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-[0_10px_35px_oklch(0.22_0.025_250_/_0.04)] md:p-6">
                        <div className="mb-5 flex items-center justify-between">
                            <h2 className="font-semibold">Recent orders</h2>
                            <Link
                                href="/orders"
                                className="text-sm font-medium text-primary hover:underline"
                            >
                                View all
                            </Link>
                        </div>

                        <div>
                            {recentOrders.length > 0 ? (
                                recentOrders.map((order) => (
                                    <div
                                        key={order.id}
                                        className="flex items-center justify-between gap-3 border-t border-border/70 py-4 first:border-t-0"
                                    >
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-sm font-semibold">
                                                #{order.id}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="truncate font-medium">
                                                    {order.customer}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {order.created_at}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="shrink-0 text-right">
                                            <p className="font-semibold">
                                                €{formatNumber(order.total)}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {formatStatus(order.status)}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="py-8 text-center text-sm text-muted-foreground">
                                    No orders yet.
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="rounded-2xl border border-amber-200/70 bg-gradient-to-br from-amber-50 to-orange-50 p-5 shadow-[0_10px_35px_oklch(0.22_0.025_250_/_0.04)] md:p-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="rounded-lg bg-amber-100 p-2 text-amber-700">
                                    <AlertTriangle className="size-4" />
                                </div>
                                <h2 className="font-semibold">Low stock</h2>
                            </div>
                            <span className="rounded-full bg-white/80 px-2.5 py-1 text-xs font-semibold text-amber-700">
                                {stats.low_stock_count}
                            </span>
                        </div>

                        <div className="mt-5">
                            {lowStockProducts.length > 0 ? (
                                lowStockProducts.map((product) => (
                                    <div
                                        key={product.id}
                                        className="flex items-center justify-between border-t border-amber-200/60 py-3 first:border-t-0"
                                    >
                                        <div className="flex min-w-0 items-center gap-2">
                                            <Package className="size-4 shrink-0 text-amber-600" />
                                            <p className="truncate text-sm font-medium">
                                                {product.name}
                                            </p>
                                        </div>
                                        <span className="ml-3 shrink-0 text-xs font-semibold text-amber-700">
                                            {product.stock} left
                                        </span>
                                    </div>
                                ))
                            ) : (
                                <p className="py-8 text-center text-sm text-muted-foreground">
                                    Inventory looks healthy.
                                </p>
                            )}
                        </div>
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
