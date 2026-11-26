import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Customer = {
    id: number;
    name: string;
    email: string | null;
    phone: string | null;
    address: string | null;
    notes: string | null;
    created_at: string;
};

type Props = {
    customers: {
        data: Customer[];
        current_page: number;
        last_page: number;
        total: number;
    };
};

export default function Index({ customers }: Props) {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
        null,
    );
    const [customerToDelete, setCustomerToDelete] = useState<Customer | null>(
        null,
    );

    const {
        data,
        setData,
        post,
        put,
        delete: destroy,
        processing,
        errors,
        reset,
    } = useForm({
        name: '',
        email: '',
        phone: '',
        address: '',
        notes: '',
    });

    function closeForm() {
        setIsDialogOpen(false);
        setSelectedCustomer(null);
        reset();
    }

    function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const options = {
            onSuccess: () => {
                closeForm();
            },
        };

        if (selectedCustomer) {
            put(`/customers/${selectedCustomer.id}`, options);
            return;
        }

        post('/customers', options);
    }

    function editCustomer(customer: Customer) {
        setSelectedCustomer(customer);

        setData({
            name: customer.name,
            email: customer.email ?? '',
            phone: customer.phone ?? '',
            address: customer.address ?? '',
            notes: customer.notes ?? '',
        });

        setIsDialogOpen(true);
    }

    function deleteCustomer() {
        if (!customerToDelete) {
            return;
        }

        destroy(`/customers/${customerToDelete.id}`, {
            onSuccess: () => {
                setCustomerToDelete(null);
            },
        });
    }

    return (
        <>
            <Head title="Customers" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold">Customers</h1>
                        <p className="text-muted-foreground">
                            Manage your business customers.
                        </p>
                    </div>

                    <Dialog
                        open={isDialogOpen}
                        onOpenChange={(open) => {
                            if (!open) {
                                closeForm();
                            } else {
                                setIsDialogOpen(true);
                            }
                        }}
                    >
                        <DialogTrigger asChild>
                            <Button>Add Customer</Button>
                        </DialogTrigger>

                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>
                                    {selectedCustomer
                                        ? 'Edit Customer'
                                        : 'Add Customer'}
                                </DialogTitle>

                                <DialogDescription>
                                    {selectedCustomer
                                        ? 'Update the customer details.'
                                        : 'Add a new customer to your business.'}
                                </DialogDescription>
                            </DialogHeader>

                            <form onSubmit={submit} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Name</Label>
                                    <Input
                                        id="name"
                                        value={data.name}
                                        onChange={(event) =>
                                            setData('name', event.target.value)
                                        }
                                        required
                                    />
                                    {errors.name && (
                                        <p className="text-sm text-destructive">
                                            {errors.name}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={data.email}
                                        onChange={(event) =>
                                            setData('email', event.target.value)
                                        }
                                    />
                                    {errors.email && (
                                        <p className="text-sm text-destructive">
                                            {errors.email}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="phone">Phone</Label>
                                    <Input
                                        id="phone"
                                        value={data.phone}
                                        onChange={(event) =>
                                            setData('phone', event.target.value)
                                        }
                                    />
                                    {errors.phone && (
                                        <p className="text-sm text-destructive">
                                            {errors.phone}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="address">Address</Label>
                                    <Input
                                        id="address"
                                        value={data.address}
                                        onChange={(event) =>
                                            setData(
                                                'address',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    {errors.address && (
                                        <p className="text-sm text-destructive">
                                            {errors.address}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="notes">Notes</Label>
                                    <textarea
                                        id="notes"
                                        value={data.notes}
                                        onChange={(event) =>
                                            setData('notes', event.target.value)
                                        }
                                        className="min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    />
                                    {errors.notes && (
                                        <p className="text-sm text-destructive">
                                            {errors.notes}
                                        </p>
                                    )}
                                </div>

                                <DialogFooter>
                                    <Button type="submit" disabled={processing}>
                                        {processing
                                            ? 'Saving...'
                                            : selectedCustomer
                                              ? 'Update Customer'
                                              : 'Save Customer'}
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                <div className="rounded-xl border">
                    <table className="w-full text-sm">
                        <thead className="border-b bg-muted/50">
                            <tr>
                                <th className="px-4 py-3 text-left font-medium">
                                    Name
                                </th>
                                <th className="px-4 py-3 text-left font-medium">
                                    Contact
                                </th>
                                <th className="px-4 py-3 text-left font-medium">
                                    Address
                                </th>
                                <th className="px-4 py-3 text-right font-medium">
                                    Actions
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {customers.data.length > 0 ? (
                                customers.data.map((customer) => (
                                    <tr
                                        key={customer.id}
                                        className="border-b last:border-0"
                                    >
                                        <td className="px-4 py-3">
                                            <div className="font-medium">
                                                {customer.name}
                                            </div>
                                        </td>

                                        <td className="px-4 py-3">
                                            <div>{customer.email || '—'}</div>
                                            <div className="text-muted-foreground">
                                                {customer.phone || '—'}
                                            </div>
                                        </td>

                                        <td className="px-4 py-3">
                                            {customer.address || '—'}
                                        </td>

                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    aria-label="Edit customer"
                                                    onClick={() =>
                                                        editCustomer(customer)
                                                    }
                                                >
                                                    <Pencil className="size-4" />
                                                </Button>

                                                <Button
                                                    variant="destructive"
                                                    size="icon"
                                                    aria-label="Delete customer"
                                                    onClick={() =>
                                                        setCustomerToDelete(
                                                            customer,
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
                                        colSpan={4}
                                        className="px-4 py-8 text-center text-muted-foreground"
                                    >
                                        No customers found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <p className="text-sm text-muted-foreground">
                    Showing {customers.data.length} of {customers.total}{' '}
                    customers
                </p>

                <Dialog
                    open={customerToDelete !== null}
                    onOpenChange={(open) => {
                        if (!open) {
                            setCustomerToDelete(null);
                        }
                    }}
                >
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Delete Customer</DialogTitle>
                            <DialogDescription>
                                Are you sure you want to delete{' '}
                                <strong>{customerToDelete?.name}</strong>? This
                                action cannot be undone.
                            </DialogDescription>
                        </DialogHeader>

                        {(errors as Record<string, string>).customer && (
                            <p className="text-sm text-destructive">
                                {(errors as Record<string, string>).customer}
                            </p>
                        )}

                        <DialogFooter>
                            <Button
                                variant="outline"
                                onClick={() => setCustomerToDelete(null)}
                            >
                                Cancel
                            </Button>

                            <Button
                                variant="destructive"
                                onClick={deleteCustomer}
                                disabled={processing}
                            >
                                {processing ? 'Deleting...' : 'Delete Customer'}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </>
    );
}
