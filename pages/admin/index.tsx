import React, { useCallback, useMemo, useState } from 'react';
import { Product, ProductFormData } from '@/lib/types';
import { mockProducts } from '@/lib/firebase';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

const FALLBACK_IMAGE = '/images/placeholder.png';

type ProductRowProps = {
  product: Product;
  onEdit: (p: Product) => void;
  onDelete: (id: string) => void;
};

const ProductRow: React.FC<ProductRowProps> = React.memo(({ product, onEdit, onDelete }) => {
  const handleImgError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    (e.target as HTMLImageElement).src = FALLBACK_IMAGE;
  };

  return (
    <tr key={product.id} className="hover:bg-gray-50">
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex items-center">
          <img
            className="h-12 w-12 rounded-lg object-cover"
            src={product.image || FALLBACK_IMAGE}
            alt={product.name}
            onError={handleImgError}
          />
          <div className="ml-4">
            <div className="text-sm font-medium text-gray-900">{product.name}</div>
            <div className="text-sm text-gray-500 max-w-xs truncate">{product.description}</div>
          </div>
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{product.category}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${product.price.toFixed(2)}</td>
      <td className="px-6 py-4 whitespace-nowrap">
        <span
          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
            product.inStock ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}
        >
          {product.inStock ? 'In Stock' : 'Out of Stock'}
        </span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
        <Button size="sm" variant="secondary" onClick={() => onEdit(product)} aria-label={`Edit ${product.name}`}>
          Edit
        </Button>
        <Button size="sm" variant="danger" onClick={() => onDelete(product.id)} aria-label={`Delete ${product.name}`}>
          Delete
        </Button>
      </td>
    </tr>
  );
});

export default function AdminPage(): JSX.Element {
  const [products, setProducts] = useState<Product[]>(mockProducts);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<ProductFormData>({
    name: '',
    description: '',
    price: 0,
    image: '',
    category: '',
    inStock: true,
  });

  const productsCount = useMemo(() => products.length, [products]);

  const handleInputChange = useCallback(
    (field: keyof ProductFormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      let value: any = (e.target as HTMLInputElement).value;

      if (field === 'price') {
        value = Number(value) || 0;
      } else if (field === 'inStock') {
        // select element returns string
        value = (value === 'true') || (value === true);
      }

      setFormData(prev => ({ ...prev, [field]: value }));
    },
    []
  );

  const resetForm = useCallback(() => {
    setFormData({ name: '', description: '', price: 0, image: '', category: '', inStock: true });
    setIsAddingProduct(false);
    setEditingProduct(null);
  }, []);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    if (!formData.name.trim()) return alert('Product name is required');
    if (formData.price < 0) return alert('Price must be 0 or greater');

    if (editingProduct) {
      setProducts(prev =>
        prev.map(p => (p.id === editingProduct.id ? { ...p, ...formData, updatedAt: new Date() } : p))
      );
    } else {
      const newProduct: Product = {
        ...formData,
        id: Date.now().toString(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      setProducts(prev => [...prev, newProduct]);
    }

    resetForm();
  }, [editingProduct, formData, resetForm]);

  const handleEdit = useCallback((product: Product) => {
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price,
      image: product.image,
      category: product.category,
      inStock: product.inStock,
    });
    setEditingProduct(product);
    setIsAddingProduct(true);
  }, []);

  const handleDelete = useCallback((productId: string) => {
    // keep simple for now: browser confirmation
    if (!confirm('Are you sure you want to delete this product?')) return;
    setProducts(prev => prev.filter(p => p.id !== productId));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <Button onClick={() => setIsAddingProduct(true)} disabled={isAddingProduct} aria-label="Add new product">
          Add New Product
        </Button>
      </div>

      {isAddingProduct && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <h2 className="text-xl font-semibold mb-6">{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6" noValidate>
            <Input label="Product Name" type="text" value={formData.name} onChange={handleInputChange('name')} required placeholder="Enter product name" />

            <Input label="Price" type="number" step="0.01" value={String(formData.price)} onChange={handleInputChange('price')} required placeholder="0.00" />

            <Input label="Category" type="text" value={formData.category} onChange={handleInputChange('category')} required placeholder="Enter category" />

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Stock Status</label>
              <select value={String(formData.inStock)} onChange={handleInputChange('inStock')} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500">
                <option value="true">In Stock</option>
                <option value="false">Out of Stock</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <Input label="Image URL" type="url" value={formData.image} onChange={handleInputChange('image')} placeholder="https://example.com/image.jpg" />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea value={formData.description} onChange={handleInputChange('description')} rows={4} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500" placeholder="Enter product description" />
            </div>

            <div className="md:col-span-2 flex space-x-4">
              <Button type="submit">{editingProduct ? 'Update Product' : 'Add Product'}</Button>
              <Button type="button" variant="secondary" onClick={resetForm}>Cancel</Button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold">Products ({productsCount})</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {products.map(product => (
                <ProductRow key={product.id} product={product} onEdit={handleEdit} onDelete={handleDelete} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}