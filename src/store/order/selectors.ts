import { RootState } from "../store";

export const getCheckoutFormName = (state: RootState) => state["order"].name;
export const getCheckoutFormPhone = (state: RootState) => state["order"].phone;
export const getOrderStatus = (state: RootState) => state["order"].status;
export const getOrderError = (state: RootState) => state["order"].error;