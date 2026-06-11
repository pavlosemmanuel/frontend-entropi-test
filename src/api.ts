import axios from "axios";

const api = axios.create({
  baseURL: "/api",
});

export type Order = {
  id: string;
  customerId: string;
  amount: string;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  version: number;
};

export type LedgerEntry = {
  id: string;
  orderId: string;
  account: string;
  debit: string | null;
  credit: string | null;
  timestamp: string;
};

export const getOrder = async (id: string): Promise<Order> => {
  const response = await api.get(`/orders/${id}`);
  return response.data.orderExist;
};

export const getOrderLedger = async (id: string): Promise<LedgerEntry[]> => {
  const response = await api.get(`/orders/${id}/ledger`);
  return response.data.data;
};
