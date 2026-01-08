/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type InventoryItemStockCountAndValueResponse = {
  category?: string;
  id?: string;
  name?: string;
  quantity?: number;
  status?: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';
  total_value?: number;
};
