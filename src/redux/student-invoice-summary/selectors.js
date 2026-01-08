import { createSelector } from 'reselect';

const selectInvoiceSummaries = (state) => state.invoiceSummaries;

export const selectIsLoading = createSelector(
  [selectInvoiceSummaries],
  (invoiceSummaries) => invoiceSummaries.isLoading,
);

export const selectListOfInvoicesSummaries = createSelector(
  [selectInvoiceSummaries],
  (invoiceSummaries) => invoiceSummaries.listOfInvoicesSummaries,
);

export const selectTotal = createSelector(
  [selectInvoiceSummaries],
  (invoiceSummaries) => invoiceSummaries.total,
);

export const selectActiveSummary = createSelector(
  [selectInvoiceSummaries],
  (invoiceSummaries) => invoiceSummaries.activeSummary,
);

export const SelectDefaultersModal = createSelector(
  [selectInvoiceSummaries],
  (invoiceSummaries) => invoiceSummaries.defaultersModal,
);

export const SelectSendButton = createSelector(
  [selectInvoiceSummaries],
  (invoiceSummaries) => invoiceSummaries.buttonLoading,
);
