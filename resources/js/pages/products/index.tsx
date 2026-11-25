import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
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
import { Pencil, Trash2 } from 'lucide-react';

type Product = {
    id: number;
    name: string;
    description: string | null;
    price: string;
    stock: number;
    created_at: string;
};

type Props = {
    products: {
        data: Product[];
        current_page: number;
        last_page: number;
        total: number;
    };
};

export default function Index({ products }: Props) {
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(
        null,
    );
    const [productToDelete, setProductToDelete] = useState<Product | null>(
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
        description: '',
        price: '',
        stock: '0',
    });

    function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const options = {
            onSuccess: () => {
                reset();
                setSelectedProduct(null);
                setIsCreateOpen(false);
            },
        };

        if (selectedProduct) {
            put(`/products/${selectedProduct.id}`, options);
            return;
        }

        post('/products', options);
    }

    function deleteProduct() {
        if (!productToDelete) {
            return;
        }

        destroy(`/products/${productToDelete.id}`, {
            onSuccess: () => {
                setProductToDelete(null);
            },
        });
    }

    return (
        <>
            <Head title="Products" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold">Products</h1>
                        <p className="text-muted-foreground">
                            Manage your business products and inventory.
                        </p>
                    </div>

                    <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                        <DialogTrigger asChild>
                            <Button>Add Product</Button>
                        </DialogTrigger>

                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>
                                    {selectedProduct
                                        ? 'Edit Product'
                                        : 'Add Product'}
                                </DialogTitle>
                                <DialogDescription>
                                    {selectedProduct
                                        ? 'Update the product details.'
                                        : 'Add a new product to your inventory.'}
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
                                    <Label htmlFor="description">
                                        Description
                                    </Label>
                                    <Input
                                        id="description"
                                        value={data.description}
                                        onChange={(event) =>
                                            setData(
                                                'description',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    {errors.description && (
                                        <p className="text-sm text-destructive">
                                            {errors.description}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="price">Price (€)</Label>
                                    <Input
                                        id="price"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={data.price}
                                        onChange={(event) =>
                                            setData('price', event.target.value)
                                        }
                                        required
                                    />
                                    {errors.price && (
                                        <p className="text-sm text-destructive">
                                            {errors.price}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="stock">Stock</Label>
                                    <Input
                                        id="stock"
                                        type="number"
                                        min="0"
                                        step="1"
                                        value={data.stock}
                                        onChange={(event) =>
                                            setData('stock', event.target.value)
                                        }
                                        required
                                    />
                                    {errors.stock && (
                                        <p className="text-sm text-destructive">
                                            {errors.stock}
                                        </p>
                                    )}
                                </div>

                                <DialogFooter>
                                    <Button type="submit" disabled={processing}>
                                        {processing
                                            ? 'Saving...'
                                            : selectedProduct
                                              ? 'Update Product'
                                              : 'Save Product'}
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>

                    <Dialog
                        open={productToDelete !== null}
                        onOpenChange={(open) => {
                            if (!open) {
                                setProductToDelete(null);
                            }
                        }}
                    >
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Delete Product</DialogTitle>
                                <DialogDescription>
                                    Are you sure you want to delete{' '}
                                    <strong>{productToDelete?.name}</strong>?
                                    This action cannot be undone.
                                </DialogDescription>
                            </DialogHeader>

                            <DialogFooter>
                                <Button
                                    variant="outline"
                                    onClick={() => setProductToDelete(null)}
                                >
                                    Cancel
                                </Button>

                                <Button
                                    variant="destructive"
                                    onClick={deleteProduct}
                                    disabled={processing}
                                >
                                    {processing
                                        ? 'Deleting...'
                                        : 'Delete Product'}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>

                <div className="rounded-xl border">
                    <table className="w-full text-sm">
                        <thead className="border-b bg-muted/50">
                            <tr>
                                <th className="px-4 py-3 text-left font-medium">
                                    Product
                                </th>
                                <th className="px-4 py-3 text-left font-medium">
                                    Price
                                </th>
                                <th className="px-4 py-3 text-left font-medium">
                                    Stock
                                </th>
                                <th className="px-4 py-3 text-right font-medium">
                                    Actions
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {products.data.length > 0 ? (
                                products.data.map((product) => (
                                    <tr
                                        key={product.id}
                                        className="border-b last:border-0"
                                    >
                                        <td className="px-4 py-3">
                                            <div className="font-medium">
                                                {product.name}
                                            </div>
                                            {product.description && (
                                                <div className="text-muted-foreground">
                                                    {product.description}
                                                </div>
                                            )}
                                        </td>

                                        <td className="px-4 py-3">
                                            €{Number(product.price).toFixed(2)}
                                        </td>

                                        <td className="px-4 py-3">
                                            {product.stock}
                                        </td>

                                        <td className="px-4 py-3 text-right">
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                aria-label="Edit product"
                                                onClick={() => {
                                                    setSelectedProduct(product);
                                                    setData({
                                                        name: product.name,
                                                        description:
                                                            product.description ??
                                                            '',
                                                        price: product.price,
                                                        stock: String(
                                                            product.stock,
                                                        ),
                                                    });
                                                    setIsCreateOpen(true);
                                                }}
                                            >
                                                <Pencil className="size-4" />
                                            </Button>
                                            <Button
                                                variant="destructive"
                                                size="icon"
                                                aria-label="Delete product"
                                                onClick={() =>
                                                    setProductToDelete(product)
                                                }
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td
                                        colSpan={3}
                                        className="px-4 py-8 text-center text-muted-foreground"
                                    >
                                        No products found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <p className="text-sm text-muted-foreground">
                    Showing {products.data.length} of {products.total} products
                </p>
            </div>
        </>
    );
}
