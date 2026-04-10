module.exports = {
  inventory: [
    {
      id: 'INV-001',
      name: 'African Walnut Plank',
      type: 'Lumber',
      quality: 'Grade AAA',
      quantity: '450 Units',
      costPrice: '$1,250.00',
      supplier: 'Congo Forestries Ltd.'
    },
    {
      id: 'INV-002',
      name: 'Mahogany Dining Table',
      type: 'Furniture',
      quality: 'Premium',
      quantity: '12 Units',
      costPrice: '$4,800.00',
      supplier: 'In-House Production'
    },
    {
      id: 'INV-003',
      name: 'Teak Veneer Sheets',
      type: 'Lumber',
      quality: 'Grade A',
      quantity: '1,200 m²',
      costPrice: '$45.00/m²',
      supplier: 'Global Timber Sourcing'
    }
  ],
  sales: [
    {
      id: 'SALE-001',
      customerName: 'Legacy Cabinetry',
      product: 'Premium Oak',
      amount: '$7,450',
      status: 'Delivered'
    },
    {
      id: 'SALE-002',
      customerName: 'WoodShed Co.',
      product: 'Dark Walnut',
      amount: '$12,800',
      status: 'Pending'
    },
    {
      id: 'SALE-003',
      customerName: 'Highland Architects',
      product: 'Premium Oak',
      amount: '$4,200',
      status: 'Delivered'
    }
  ],
  reports: {
    monthlyRevenue: 142850,
    totalOrders: 84,
    inventoryValue: 1248500,
    stockVolume: 4280,
    efficiency: 94.2
  },
  orders: [
    {
      id: 'ORD-1001',
      customerName: 'Artisan Furnishings Ltd.',
      productId: 'INV-001',
      quantity: 25,
      deliveryDate: '2026-04-18',
      notes: 'Urgent workshop pickup',
      status: 'Processing',
      createdAt: '2026-04-07T09:00:00.000Z'
    }
  ],
  settings: {
    companyName: 'Mayondo Wood & Furniture',
    timezone: 'Africa/Kampala',
    currency: 'USD',
    locale: 'en-US'
  }
};
