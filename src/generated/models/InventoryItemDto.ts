/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type InventoryItemDto = {
  category_id?: string;
  category_name?: string;
  description?: string;
  id?: string;
  low_stock_threshold?: number;
  name?: string;
  status?: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';
  unit_of_measurement?: string;
};
