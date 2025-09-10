

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  cost: number;
  stock: { [storeId: string]: number };
  supplier: string;
  sku: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
}

export interface Store {
  id: string;
  name: string;
  location: string;
  manager: string;
}

export interface SaleItem {
    sku: string;
    productName: string;
    quantity: number;
    sellPrice: number;
}

export interface Sale {
  id: string;
  items: SaleItem[];
  totalPrice: number;
  date: string;
  storeName: string;
}

export interface Transfer {
    id: string;
    fromStore: string;
    toStore: string;
    items: {
        sku: string;
        name: string;
        quantity: number;
    }[];
    date: string;
}
