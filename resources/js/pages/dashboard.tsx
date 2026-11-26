import { Head } from '@inertiajs/react';
import { dashboard } from '@/routes';
import {
    AlertTriangle,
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
            title: 'Total Orders',
            value: stats.total_orders,
            icon: ShoppingBag,
        },
        {
            title: 'Total Products',
            value: stats.total_products,
            icon: Package,
        },
        {
            title: 'Total Customers',
            value: stats.total_customers,
            icon: Users,
        },
        {
            title: 'Conversations',
            value: stats.total_conversations,
            icon: MessageSquare,
        },
        {
            title: 'Total Order Value',
            value: formatNumber(stats.total_order_value),
            icon: Wallet,
        },
        {
            title: 'Low Stock Products',
            value: stats.low_stock_count,
            icon: AlertTriangle,
        },
    ];

    const maxMonthlyOrders = Math.max(
        ...monthlyOrders.map((item) => item.orders),
        1,
    );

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

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {cards.map((card) => {
                        const Icon = card.icon;

                        return (
                            <div
                                key={card.title}
                                className="rounded-xl border p-5"
                            >
                                <div className="flex items-center justify-between">
                                    <p className="text-sm text-muted-foreground">
                                        {card.title}
                                    </p>
                                    <Icon className="size-5 text-muted-foreground" />
                                </div>

                                <p className="mt-3 text-2xl font-semibold">
                                    {card.value}
                                </p>
                            </div>
                        );
                    })}
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    <div className="rounded-xl border p-6">
                        <h2 className="mb-6 text-lg font-semibold">
                            Monthly Orders
                        </h2>

                        <div className="flex h-48 items-end justify-between gap-3">
                            {monthlyOrders.map((item) => (
                                <div
                                    key={item.month}
                                    className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                                >
                                    <span className="text-xs text-muted-foreground">
                                        {item.orders}
                                    </span>

                                    <div
                                        className="w-full rounded-t-md bg-primary"
                                        style={{
                                            height: `${(item.orders / maxMonthlyOrders) * 100}%`,
                                            minHeight: '4px',
                                        }}
                                    />

                                    <span className="text-xs text-muted-foreground">
                                        {item.month}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="rounded-xl border p-6">
                        <h2 className="mb-5 text-lg font-semibold">
                            Orders by Status
                        </h2>

                        <div className="space-y-4">
                            {Object.entries(ordersByStatus).length > 0 ? (
                                Object.entries(ordersByStatus).map(
                                    ([status, count]) => (
                                        <div
                                            key={status}
                                            className="flex items-center justify-between"
                                        >
                                            <span className="text-sm">
                                                {formatStatus(status)}
                                            </span>
                                            <span className="font-semibold">
                                                {count}
                                            </span>
                                        </div>
                                    ),
                                )
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    No orders yet.
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    <div className="rounded-xl border p-6">
                        <h2 className="mb-5 text-lg font-semibold">
                            Recent Orders
                        </h2>

                        <div className="space-y-4">
                            {recentOrders.length > 0 ? (
                                recentOrders.map((order) => (
                                    <div
                                        key={order.id}
                                        className="flex items-center justify-between gap-3 border-b pb-3 last:border-0"
                                    >
                                        <div>
                                            <p className="font-medium">
                                                Order #{order.id}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                {order.customer} ·{' '}
                                                {order.created_at}
                                            </p>
                                        </div>

                                        <div className="text-right">
                                            <p className="font-medium">
                                                {formatNumber(order.total)}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {formatStatus(order.status)}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    No orders yet.
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="rounded-xl border p-6">
                        <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold">
                            <AlertTriangle className="size-5 text-amber-500" />
                            Low Stock Products
                        </h2>

                        <div className="space-y-4">
                            {lowStockProducts.length > 0 ? (
                                lowStockProducts.map((product) => (
                                    <div
                                        key={product.id}
                                        className="flex items-center justify-between border-b pb-3 last:border-0"
                                    >
                                        <p className="font-medium">
                                            {product.name}
                                        </p>
                                        <span className="text-sm text-amber-600">
                                            {product.stock} left
                                        </span>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    No low stock products.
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
