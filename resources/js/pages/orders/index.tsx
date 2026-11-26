import { Head, Link, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Customer = {
    id: number;
    name: string;
};

type Product = {
    id: number;
    name: string;
    price: string;
    stock: number;
};

type OrderItem = {
    id: number;
    product_id: number;
    quantity: number;
    unit_price: string;
    subtotal: string;
    product: {
        id: number;
        name: string;
    };
};

type Order = {
    id: number;
    order_number: string;
    status: string;
    subtotal: string;
    delivery_fee: string;
    total: string;
    notes: string | null;
    created_at: string;
    customer: Customer;
    items: OrderItem[];
};

type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type PaginatedOrders = {
    data: Order[];
    current_page: number;
    last_page: number;
    total: number;
    links: PaginationLink[];
};

type Props = {
    orders: PaginatedOrders;
    customers: Customer[];
    products: Product[];
};

type OrderFormData = {
    customer_id: number | '';
    items: {
        product_id: number | '';
        quantity: number;
    }[];
    delivery_fee: number;
    status: string;
    notes: string;
};

const statuses = [
    'pending',
    'confirmed',
    'processing',
    'completed',
    'cancelled',
];

const formatCurrency = (value: string | number) =>
    new Intl.NumberFormat('en-IE', {
        style: 'currency',
        currency: 'EUR',
    }).format(Number(value));

const formatStatus = (status: string) =>
    status.charAt(0).toUpperCase() + status.slice(1);

export default function OrdersIndex({ orders, customers, products }: Props) {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [orderToDelete, setOrderToDelete] = useState<Order | null>(null);

    const form = useForm<OrderFormData>({
        customer_id: '',
        items: [{ product_id: '', quantity: 1 }],
        delivery_fee: 0,
        status: 'pending',
        notes: '',
    });

    const openCreateDialog = () => {
        setSelectedOrder(null);
        form.reset();
        form.clearErrors();
        setIsDialogOpen(true);
    };

    const closeDialog = () => {
        setIsDialogOpen(false);
        setSelectedOrder(null);
        form.reset();
        form.clearErrors();
    };

    const editOrder = (order: Order) => {
        setSelectedOrder(order);
        form.clearErrors();

        form.setData({
            customer_id: order.customer.id,
            items: order.items.map((item) => ({
                product_id: item.product_id,
                quantity: item.quantity,
            })),
            delivery_fee: Number(order.delivery_fee),
            status: order.status,
            notes: order.notes ?? '',
        });

        setIsDialogOpen(true);
    };

    const addItem = () => {
        form.setData('items', [
            ...form.data.items,
            { product_id: '', quantity: 1 },
        ]);
    };

    const removeItem = (index: number) => {
        form.setData(
            'items',
            form.data.items.filter((_, itemIndex) => itemIndex !== index),
        );
    };

    const updateItem = (
        index: number,
        field: 'product_id' | 'quantity',
        value: number | '',
    ) => {
        form.setData(
            'items',
            form.data.items.map((item, itemIndex) =>
                itemIndex === index ? { ...item, [field]: value } : item,
            ),
        );
    };

    const getProduct = (productId: number | '') =>
        products.find((product) => product.id === productId);

    const calculateSubtotal = () =>
        form.data.items.reduce((total, item) => {
            const product = getProduct(item.product_id);

            return (
                total + (product ? Number(product.price) * item.quantity : 0)
            );
        }, 0);

    const calculateTotal = () =>
        calculateSubtotal() + Number(form.data.delivery_fee || 0);

    const submit = () => {
        if (selectedOrder) {
            form.put(`/orders/${selectedOrder.id}`, {
                preserveScroll: true,
                onSuccess: closeDialog,
            });

            return;
        }

        form.post('/orders', {
            preserveScroll: true,
            onSuccess: closeDialog,
        });
    };

    const deleteOrder = () => {
        if (!orderToDelete) {
            return;
        }

        router.delete(`/orders/${orderToDelete.id}`, {
            preserveScroll: true,
            onSuccess: () => setOrderToDelete(null),
        });
    };

    return (
        <>
            <Head title="Orders" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold">Orders</h1>
                        <p className="text-sm text-muted-foreground">
                            Manage your business orders.
                        </p>
                    </div>

                    <Button onClick={openCreateDialog}>
                        <Plus className="mr-2 size-4" />
                        Add Order
                    </Button>
                </div>

                <div className="rounded-xl border">
                    <div className="border-b p-4">
                        <h2 className="font-medium">
                            All Orders ({orders.total})
                        </h2>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50 text-left">
                                <tr>
                                    <th className="px-4 py-3 font-medium">
                                        Order
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Customer
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Items
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Total
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Status
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Date
                                    </th>
                                    <th className="px-4 py-3 text-right font-medium">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {orders.data.length > 0 ? (
                                    orders.data.map((order) => (
                                        <tr key={order.id}>
                                            <td className="px-4 py-3 font-medium">
                                                {order.order_number}
                                            </td>
                                            <td className="px-4 py-3">
                                                {order.customer.name}
                                            </td>
                                            <td className="px-4 py-3">
                                                {order.items.reduce(
                                                    (total, item) =>
                                                        total + item.quantity,
                                                    0,
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                {formatCurrency(order.total)}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium">
                                                    {formatStatus(order.status)}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-muted-foreground">
                                                {new Date(
                                                    order.created_at,
                                                ).toLocaleDateString()}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex justify-end gap-2">
                                                    <Button
                                                        variant="outline"
                                                        size="icon"
                                                        aria-label="Edit order"
                                                        onClick={() =>
                                                            editOrder(order)
                                                        }
                                                    >
                                                        <Pencil className="size-4" />
                                                    </Button>

                                                    <Button
                                                        variant="destructive"
                                                        size="icon"
                                                        aria-label="Delete order"
                                                        onClick={() =>
                                                            setOrderToDelete(
                                                                order,
                                                            )
                                                        }
                                                    >
                                                        <Trash2 className="size-4" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="px-4 py-10 text-center text-muted-foreground"
                                        >
                                            No orders found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {orders.last_page > 1 && (
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t p-4">
                            <p className="text-sm text-muted-foreground">
                                Page {orders.current_page} of {orders.last_page}
                            </p>

                            <div className="flex flex-wrap gap-1">
                                {orders.links.map((link, index) =>
                                    link.url ? (
                                        <Button
                                            key={index}
                                            variant={
                                                link.active
                                                    ? 'default'
                                                    : 'outline'
                                            }
                                            size="sm"
                                            asChild
                                        >
                                            <Link href={link.url}>
                                                <span
                                                    dangerouslySetInnerHTML={{
                                                        __html: link.label,
                                                    }}
                                                />
                                            </Link>
                                        </Button>
                                    ) : (
                                        <Button
                                            key={index}
                                            variant="outline"
                                            size="sm"
                                            disabled
                                        >
                                            <span
                                                dangerouslySetInnerHTML={{
                                                    __html: link.label,
                                                }}
                                            />
                                        </Button>
                                    ),
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <Dialog
                open={isDialogOpen}
                onOpenChange={(open) =>
                    open ? setIsDialogOpen(true) : closeDialog()
                }
            >
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>
                            {selectedOrder ? 'Edit Order' : 'Create Order'}
                        </DialogTitle>
                        <DialogDescription>
                            Add customer, products and order details.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-5">
                        <div className="space-y-2">
                            <Label htmlFor="customer_id">Customer</Label>
                            <select
                                id="customer_id"
                                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                                value={form.data.customer_id}
                                onChange={(event) =>
                                    form.setData(
                                        'customer_id',
                                        event.target.value
                                            ? Number(event.target.value)
                                            : '',
                                    )
                                }
                            >
                                <option value="">Select a customer</option>
                                {customers.map((customer) => (
                                    <option
                                        key={customer.id}
                                        value={customer.id}
                                    >
                                        {customer.name}
                                    </option>
                                ))}
                            </select>
                            {form.errors.customer_id && (
                                <p className="text-sm text-destructive">
                                    {form.errors.customer_id}
                                </p>
                            )}
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <Label>Products</Label>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={addItem}
                                >
                                    <Plus className="mr-2 size-4" />
                                    Add Product
                                </Button>
                            </div>

                            {form.data.items.map((item, index) => {
                                const product = getProduct(item.product_id);
                                const alreadySelected = form.data.items
                                    .filter(
                                        (_, itemIndex) => itemIndex !== index,
                                    )
                                    .map((selected) => selected.product_id);

                                return (
                                    <div
                                        key={index}
                                        className="grid grid-cols-1 gap-3 rounded-lg border p-3 sm:grid-cols-[1fr_100px_100px_auto] sm:items-end"
                                    >
                                        <div className="space-y-2">
                                            <Label htmlFor={`product-${index}`}>
                                                Product
                                            </Label>
                                            <select
                                                id={`product-${index}`}
                                                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                                                value={item.product_id}
                                                onChange={(event) =>
                                                    updateItem(
                                                        index,
                                                        'product_id',
                                                        event.target.value
                                                            ? Number(
                                                                  event.target
                                                                      .value,
                                                              )
                                                            : '',
                                                    )
                                                }
                                            >
                                                <option value="">
                                                    Select product
                                                </option>
                                                {products.map(
                                                    (productOption) => (
                                                        <option
                                                            key={
                                                                productOption.id
                                                            }
                                                            value={
                                                                productOption.id
                                                            }
                                                            disabled={alreadySelected.includes(
                                                                productOption.id,
                                                            )}
                                                        >
                                                            {productOption.name}{' '}
                                                            (
                                                            {
                                                                productOption.stock
                                                            }{' '}
                                                            in stock)
                                                        </option>
                                                    ),
                                                )}
                                            </select>
                                            {product && (
                                                <p className="text-xs text-muted-foreground">
                                                    {formatCurrency(
                                                        product.price,
                                                    )}{' '}
                                                    each
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label
                                                htmlFor={`quantity-${index}`}
                                            >
                                                Quantity
                                            </Label>
                                            <Input
                                                id={`quantity-${index}`}
                                                type="number"
                                                min="1"
                                                max={product?.stock}
                                                value={item.quantity}
                                                onChange={(event) =>
                                                    updateItem(
                                                        index,
                                                        'quantity',
                                                        Number(
                                                            event.target.value,
                                                        ),
                                                    )
                                                }
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label>Subtotal</Label>
                                            <p className="flex h-9 items-center text-sm font-medium">
                                                {formatCurrency(
                                                    product
                                                        ? Number(
                                                              product.price,
                                                          ) * item.quantity
                                                        : 0,
                                                )}
                                            </p>
                                        </div>

                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            aria-label="Remove product"
                                            disabled={
                                                form.data.items.length === 1
                                            }
                                            onClick={() => removeItem(index)}
                                        >
                                            <X className="size-4" />
                                        </Button>
                                    </div>
                                );
                            })}

                            {form.errors.items && (
                                <p className="text-sm text-destructive">
                                    {form.errors.items}
                                </p>
                            )}
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="delivery_fee">
                                    Delivery Fee (€)
                                </Label>
                                <Input
                                    id="delivery_fee"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={form.data.delivery_fee}
                                    onChange={(event) =>
                                        form.setData(
                                            'delivery_fee',
                                            Number(event.target.value),
                                        )
                                    }
                                />
                                {form.errors.delivery_fee && (
                                    <p className="text-sm text-destructive">
                                        {form.errors.delivery_fee}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="status">Status</Label>
                                <select
                                    id="status"
                                    className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                                    value={form.data.status}
                                    onChange={(event) =>
                                        form.setData(
                                            'status',
                                            event.target.value,
                                        )
                                    }
                                >
                                    {statuses.map((status) => (
                                        <option key={status} value={status}>
                                            {formatStatus(status)}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="notes">Notes</Label>
                            <textarea
                                id="notes"
                                rows={3}
                                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                value={form.data.notes}
                                onChange={(event) =>
                                    form.setData('notes', event.target.value)
                                }
                                placeholder="Additional order notes..."
                            />
                            {form.errors.notes && (
                                <p className="text-sm text-destructive">
                                    {form.errors.notes}
                                </p>
                            )}
                        </div>

                        <div className="space-y-2 rounded-lg bg-muted/50 p-4">
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">
                                    Subtotal
                                </span>
                                <span>
                                    {formatCurrency(calculateSubtotal())}
                                </span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">
                                    Delivery Fee
                                </span>
                                <span>
                                    {formatCurrency(form.data.delivery_fee)}
                                </span>
                            </div>
                            <div className="flex justify-between border-t pt-2 font-semibold">
                                <span>Total</span>
                                <span>{formatCurrency(calculateTotal())}</span>
                            </div>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={closeDialog}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            onClick={submit}
                            disabled={form.processing}
                        >
                            {form.processing
                                ? 'Saving...'
                                : selectedOrder
                                  ? 'Update Order'
                                  : 'Create Order'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog
                open={!!orderToDelete}
                onOpenChange={(open) => {
                    if (!open) {
                        setOrderToDelete(null);
                    }
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Order</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete order{' '}
                            <strong>{orderToDelete?.order_number}</strong>? The
                            quantities will be returned to product stock. This
                            action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setOrderToDelete(null)}
                        >
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={deleteOrder}>
                            Delete Order
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
