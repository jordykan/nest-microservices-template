import { OrderStatus } from '../enums/order-status.enum';

export interface IOrder {
  id: string;
  userId: string;
  status: OrderStatus;
  total: number;
  shippingAddress: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IOrderItem {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  price: number;
  createdAt: Date;
}
