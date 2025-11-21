import { useState } from 'react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Package, Plus, ChevronDown, ChevronRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';

interface InventoryItem {
  id: string;
  brand: string;
  productName: string;
  category: 'flavor' | 'battery' | 'other';
  battery?: string;
  totalStock: number;
  allocated: number;
  unitPrice: number;
  dsp: number;
  rsp: number;
  specialPrice: number;
  status: 'in-stock' | 'low-stock' | 'out-of-stock';
}

interface BrandGroup {
  brand: string;
  totalQuantity: number;
  status: 'in-stock' | 'low-stock' | 'out-of-stock';
  items: InventoryItem[];
}

const DEMO_INVENTORY: InventoryItem[] = [
  { id: '1', brand: 'XFORGE', productName: 'Blueberry Ice', category: 'flavor', battery: '850mAh', totalStock: 500, allocated: 200, unitPrice: 180, dsp: 220, rsp: 250, specialPrice: 200, status: 'in-stock' },
  { id: '2', brand: 'XFORGE', productName: 'Mango Tango', category: 'flavor', battery: '850mAh', totalStock: 450, allocated: 400, unitPrice: 180, dsp: 220, rsp: 250, specialPrice: 200, status: 'low-stock' },
  { id: '3', brand: 'XFORGE', productName: 'Cool Mint', category: 'flavor', battery: '1200mAh', totalStock: 300, allocated: 300, unitPrice: 220, dsp: 280, rsp: 320, specialPrice: 260, status: 'out-of-stock' },
  { id: '4', brand: 'XFORGE', productName: 'Grape Fusion', category: 'flavor', battery: '1200mAh', totalStock: 600, allocated: 150, unitPrice: 220, dsp: 280, rsp: 320, specialPrice: 260, status: 'in-stock' },
  { id: '5', brand: 'XFORGE', productName: '850mAh Battery', category: 'battery', totalStock: 1000, allocated: 500, unitPrice: 50, dsp: 80, rsp: 100, specialPrice: 70, status: 'in-stock' },
  { id: '6', brand: 'XFORGE', productName: '1200mAh Battery', category: 'battery', totalStock: 800, allocated: 600, unitPrice: 70, dsp: 100, rsp: 130, specialPrice: 90, status: 'low-stock' },
];

const groupByBrand = (items: InventoryItem[]): BrandGroup[] => {
  const grouped = items.reduce((acc, item) => {
    if (!acc[item.brand]) {
      acc[item.brand] = [];
    }
    acc[item.brand].push(item);
    return acc;
  }, {} as Record<string, InventoryItem[]>);

  return Object.entries(grouped).map(([brand, items]) => {
    const totalQuantity = items.reduce((sum, item) => sum + item.totalStock, 0);
    const hasOutOfStock = items.some(item => item.status === 'out-of-stock');
    const hasLowStock = items.some(item => item.status === 'low-stock');
    const status = hasOutOfStock ? 'out-of-stock' : hasLowStock ? 'low-stock' : 'in-stock';

    return { brand, totalQuantity, status, items };
  });
};

export default function Inventory() {
  const { toast } = useToast();
  const [inventory] = useState<InventoryItem[]>(DEMO_INVENTORY);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [expandedBrands, setExpandedBrands] = useState<string[]>(['XFORGE']);

  const brandGroups = groupByBrand(inventory);

  const toggleBrand = (brand: string) => {
    setExpandedBrands(prev =>
      prev.includes(brand) ? prev.filter(b => b !== brand) : [...prev, brand]
    );
  };

  const getStatusBadge = (status: string) => {
    const colors: Record<string, any> = { 
      'in-stock': 'default', 
      'low-stock': 'secondary', 
      'out-of-stock': 'destructive' 
    };
    return <Badge variant={colors[status]}>{status}</Badge>;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary">
              <Package className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Main Inventory</h1>
              <p className="text-muted-foreground">Manage XFORGE vape inventory</p>
            </div>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="mr-2 h-4 w-4" />Add Product</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Vape Product</DialogTitle>
              </DialogHeader>
              <form className="space-y-4">
                <div className="space-y-2"><Label>Brand</Label><Input value="XFORGE" disabled /></div>
                <div className="space-y-2"><Label>Product Name</Label><Input placeholder="Strawberry Blast" /></div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select>
                    <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="flavor">Flavor</SelectItem>
                      <SelectItem value="battery">Battery</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2"><Label>Battery (if flavor)</Label>
                    <Select><SelectTrigger><SelectValue placeholder="Select battery" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="850mAh">850mAh</SelectItem>
                        <SelectItem value="1200mAh">1200mAh</SelectItem>
                        <SelectItem value="1500mAh">1500mAh</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2"><Label>Unit Price (₱)</Label><Input type="number" placeholder="180" /></div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2"><Label>DSP (₱)</Label><Input type="number" placeholder="220" /></div>
                  <div className="space-y-2"><Label>RSP (₱)</Label><Input type="number" placeholder="250" /></div>
                  <div className="space-y-2"><Label>Special (₱)</Label><Input type="number" placeholder="200" /></div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                  <Button type="submit">Add</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
        <div className="grid gap-4">
          {brandGroups.map((group) => (
            <Card key={group.brand}>
              <Collapsible open={expandedBrands.includes(group.brand)} onOpenChange={() => toggleBrand(group.brand)}>
                <CardHeader>
                  <CollapsibleTrigger className="w-full">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        {expandedBrands.includes(group.brand) ? 
                          <ChevronDown className="h-5 w-5" /> : 
                          <ChevronRight className="h-5 w-5" />
                        }
                        <div className="text-left">
                          <CardTitle>{group.brand} Brand</CardTitle>
                          <p className="text-sm text-muted-foreground">Total Quantity: {group.totalQuantity}</p>
                        </div>
                      </div>
                      {getStatusBadge(group.status)}
                    </div>
                  </CollapsibleTrigger>
                </CardHeader>
                <CollapsibleContent>
                  <CardContent>
                    <div className="space-y-3">
                      {group.items.map((item) => (
                        <div key={item.id} className="border rounded-lg p-4 space-y-3">
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-semibold">{item.productName}</p>
                              <p className="text-sm text-muted-foreground">
                                {item.category === 'flavor' ? `${item.category} • ${item.battery}` : item.category}
                              </p>
                            </div>
                            {getStatusBadge(item.status)}
                          </div>
                          <div className="grid grid-cols-6 gap-4">
                            <div>
                              <p className="text-sm text-muted-foreground">Total Stock</p>
                              <p className="font-bold">{item.totalStock}</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Allocated</p>
                              <p className="font-bold text-secondary">{item.allocated}</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Available</p>
                              <p className="font-bold text-primary">{item.totalStock - item.allocated}</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Unit Price</p>
                              <p className="font-bold">₱{item.unitPrice}</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">DSP</p>
                              <p className="font-bold">₱{item.dsp}</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">RSP</p>
                              <p className="font-bold">₱{item.rsp}</p>
                            </div>
                          </div>
                          <div className="pt-2 border-t">
                            <div className="flex items-center gap-2">
                              <p className="text-sm text-muted-foreground">Special Price:</p>
                              <p className="font-bold text-lg">₱{item.specialPrice}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </CollapsibleContent>
              </Collapsible>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
