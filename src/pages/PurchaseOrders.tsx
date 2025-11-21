import { useState } from 'react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ClipboardList, Plus, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';

interface POItem {
  id: string;
  productId?: string;
  brand: string;
  productName: string;
  category: 'flavor' | 'battery' | 'other';
  customCategory?: string;
  quantity: number;
  unitPrice: number;
}

interface PurchaseOrder {
  id: string;
  items: POItem[];
  subtotal: number;
  tax: number;
  discount: number;
  totalAmount: number;
  supplier: {
    name: string;
    address: string;
    tin: string;
  };
  buyer: {
    name: string;
    email: string;
    role: string;
  };
  orderDate: string;
  status: 'pending' | 'completed' | 'cancelled';
}

const DEMO_INVENTORY = [
  { id: '1', brand: 'XFORGE', name: 'Blueberry Ice', category: 'flavor' },
  { id: '2', brand: 'XFORGE', name: 'Mango Tango', category: 'flavor' },
  { id: '3', brand: 'XFORGE', name: 'Grape Fusion', category: 'flavor' },
  { id: '4', brand: 'XFORGE', name: '850mAh', category: 'battery' },
  { id: '5', brand: 'XFORGE', name: '1200mAh', category: 'battery' },
];

const DEMO_PURCHASE_ORDERS: PurchaseOrder[] = [
  {
    id: 'PO-001',
    items: [
      { id: '1', productId: '1', brand: 'XFORGE', productName: 'Blueberry Ice', category: 'flavor', quantity: 500, unitPrice: 180 },
      { id: '2', productId: '4', brand: 'XFORGE', productName: '850mAh', category: 'battery', quantity: 500, unitPrice: 50 },
    ],
    subtotal: 115000,
    tax: 13800,
    discount: 5000,
    totalAmount: 123800,
    supplier: {
      name: 'B1G Corporation',
      address: '12 Lopez Building Street, Poblacion A 2306 Camiling, Tarlac, Philippines',
      tin: '620-898-155-00000',
    },
    buyer: {
      name: 'John Doe',
      email: 'superadmin@acme.com',
      role: 'Super Admin',
    },
    orderDate: '2024-01-15',
    status: 'completed',
  },
  {
    id: 'PO-002',
    items: [
      { id: '3', productId: '2', brand: 'XFORGE', productName: 'Mango Tango', category: 'flavor', quantity: 300, unitPrice: 180 },
    ],
    subtotal: 54000,
    tax: 6480,
    discount: 2000,
    totalAmount: 58480,
    supplier: {
      name: 'B1G Corporation',
      address: '12 Lopez Building Street, Poblacion A 2306 Camiling, Tarlac, Philippines',
      tin: '620-898-155-00000',
    },
    buyer: {
      name: 'Jane Smith',
      email: 'admin@acme.com',
      role: 'Admin',
    },
    orderDate: '2024-01-16',
    status: 'pending',
  },
];

export default function PurchaseOrders() {
  const { toast } = useToast();
  const [orders] = useState<PurchaseOrder[]>(DEMO_PURCHASE_ORDERS);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [itemType, setItemType] = useState<'existing' | 'new'>('existing');
  const [items, setItems] = useState<POItem[]>([]);
  const [tax, setTax] = useState(12);
  const [discount, setDiscount] = useState(0);

  const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
  const taxAmount = subtotal * (tax / 100);
  const totalAmount = subtotal + taxAmount - discount;

  const handleAddItem = (item: POItem) => {
    setItems([...items, { ...item, id: Date.now().toString() }]);
  };

  const handleRemoveItem = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };

  const handleCreateOrder = () => {
    toast({
      title: 'Purchase order created',
      description: 'The purchase order has been created successfully.',
    });
    setIsDialogOpen(false);
    setItems([]);
    setTax(12);
    setDiscount(0);
  };

  const getStatusBadge = (status: string) => {
    const colors: Record<string, any> = {
      pending: 'secondary',
      completed: 'default',
      cancelled: 'destructive',
    };
    return <Badge variant={colors[status]}>{status}</Badge>;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary">
              <ClipboardList className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Purchase Orders</h1>
              <p className="text-muted-foreground">
                Create and manage purchase orders for inventory
              </p>
            </div>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                New Purchase Order
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create Purchase Order</DialogTitle>
                <DialogDescription>
                  Create a new purchase order to buy stock
                </DialogDescription>
              </DialogHeader>
              <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); handleCreateOrder(); }}>
                {/* Supplier Details */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-lg">Supplier Details</h3>
                  <div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
                    <div>
                      <Label className="text-sm text-muted-foreground">Company Name</Label>
                      <p className="font-medium">B1G Corporation</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">TIN #</Label>
                      <p className="font-medium">620-898-155-00000</p>
                    </div>
                    <div className="col-span-2">
                      <Label className="text-sm text-muted-foreground">Address</Label>
                      <p className="font-medium">12 Lopez Building Street, Poblacion A 2306 Camiling, Tarlac, Philippines</p>
                    </div>
                  </div>
                </div>

                {/* Buyer Details */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-lg">Buyer Details</h3>
                  <div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
                    <div>
                      <Label className="text-sm text-muted-foreground">Name</Label>
                      <p className="font-medium">John Doe</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Email</Label>
                      <p className="font-medium">superadmin@acme.com</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Role</Label>
                      <p className="font-medium">Super Admin</p>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Items Section */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">Items</h3>
                  
                  <Tabs value={itemType} onValueChange={(v) => setItemType(v as 'existing' | 'new')}>
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="existing">Add Existing Product</TabsTrigger>
                      <TabsTrigger value="new">Add New Product</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="existing" className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Select Product</Label>
                          <Select>
                            <SelectTrigger>
                              <SelectValue placeholder="Select from inventory" />
                            </SelectTrigger>
                            <SelectContent>
                              {DEMO_INVENTORY.map(prod => (
                                <SelectItem key={prod.id} value={prod.id}>
                                  {prod.brand} - {prod.name} ({prod.category})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Quantity</Label>
                          <Input type="number" placeholder="500" />
                        </div>
                        <div className="space-y-2">
                          <Label>Unit Price (₱)</Label>
                          <Input type="number" placeholder="180" />
                        </div>
                        <div className="flex items-end">
                          <Button type="button" className="w-full">Add Item</Button>
                        </div>
                      </div>
                    </TabsContent>
                    
                    <TabsContent value="new" className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Brand</Label>
                          <Select>
                            <SelectTrigger>
                              <SelectValue placeholder="Select brand" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="xforge">XFORGE</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Product Name</Label>
                          <Input placeholder="Cool Mint" />
                        </div>
                        <div className="space-y-2">
                          <Label>Category</Label>
                          <Select>
                            <SelectTrigger>
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="flavor">Flavor</SelectItem>
                              <SelectItem value="battery">Battery</SelectItem>
                              <SelectItem value="other">Others (Custom)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Custom Category (if Others)</Label>
                          <Input placeholder="e.g., Charger" />
                        </div>
                        <div className="space-y-2">
                          <Label>Quantity</Label>
                          <Input type="number" placeholder="500" />
                        </div>
                        <div className="space-y-2">
                          <Label>Unit Price (₱)</Label>
                          <Input type="number" placeholder="180" />
                        </div>
                      </div>
                      <Button type="button" className="w-full">Add Item</Button>
                    </TabsContent>
                  </Tabs>

                  {/* Items List */}
                  {items.length > 0 && (
                    <div className="space-y-2 mt-4">
                      <Label>Added Items</Label>
                      <div className="border rounded-lg divide-y">
                        {items.map((item) => (
                          <div key={item.id} className="flex items-center justify-between p-3">
                            <div className="flex-1">
                              <p className="font-medium">{item.brand} - {item.productName}</p>
                              <p className="text-sm text-muted-foreground">
                                {item.category} • Qty: {item.quantity} • ₱{item.unitPrice}/unit
                              </p>
                            </div>
                            <div className="flex items-center gap-4">
                              <p className="font-bold">₱{(item.quantity * item.unitPrice).toLocaleString()}</p>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRemoveItem(item.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <Separator />

                {/* Pricing Details */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">Pricing Details</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Tax (%)</Label>
                      <Input
                        type="number"
                        value={tax}
                        onChange={(e) => setTax(Number(e.target.value))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Discount (₱)</Label>
                      <Input
                        type="number"
                        value={discount}
                        onChange={(e) => setDiscount(Number(e.target.value))}
                      />
                    </div>
                  </div>
                  <div className="space-y-2 p-4 bg-muted/50 rounded-lg">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="font-medium">₱{subtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Tax ({tax}%)</span>
                      <span className="font-medium">₱{taxAmount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Discount</span>
                      <span className="font-medium text-destructive">-₱{discount.toLocaleString()}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between">
                      <span className="font-bold text-lg">Total Amount</span>
                      <span className="font-bold text-lg">₱{totalAmount.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={items.length === 0}>Create Order</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4">
          {orders.map((order) => (
            <Card key={order.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{order.id}</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Supplier: {order.supplier.name}
                    </p>
                  </div>
                  {getStatusBadge(order.status)}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Supplier & Buyer Info */}
                <div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg text-sm">
                  <div>
                    <p className="font-semibold mb-2">Supplier</p>
                    <p>{order.supplier.name}</p>
                    <p className="text-muted-foreground text-xs">{order.supplier.address}</p>
                    <p className="text-muted-foreground text-xs">TIN: {order.supplier.tin}</p>
                  </div>
                  <div>
                    <p className="font-semibold mb-2">Buyer</p>
                    <p>{order.buyer.name}</p>
                    <p className="text-muted-foreground text-xs">{order.buyer.email}</p>
                    <p className="text-muted-foreground text-xs">{order.buyer.role}</p>
                  </div>
                </div>

                {/* Items */}
                <div>
                  <p className="font-semibold mb-2">Items</p>
                  <div className="border rounded-lg divide-y">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center justify-between p-3">
                        <div>
                          <p className="font-medium">{item.brand} - {item.productName}</p>
                          <p className="text-sm text-muted-foreground">
                            {item.category} • Qty: {item.quantity} • ₱{item.unitPrice}/unit
                          </p>
                        </div>
                        <p className="font-bold">₱{(item.quantity * item.unitPrice).toLocaleString()}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Pricing */}
                <div className="space-y-2 p-4 bg-muted/50 rounded-lg">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>₱{order.subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Tax</span>
                    <span>₱{order.tax.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Discount</span>
                    <span className="text-destructive">-₱{order.discount.toLocaleString()}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total Amount</span>
                    <span>₱{order.totalAmount.toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-muted-foreground">Order Date</p>
                    <p className="font-medium">{order.orderDate}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
