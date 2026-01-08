import { AppState } from 'redux/root-reducer';
import { createSelector } from 'reselect';

const selectInvoice = (state: AppState) => state.invoice;

export const selectIsLoading = createSelector([selectInvoice], (invoice) => invoice.isLoading);

export const selectButtonLoading = createSelector(
  [selectInvoice],
  (invoice) => invoice.buttonLoading,
);

export const selectDeleteButtonLoading = createSelector(
  [selectInvoice],
  (invoice) => invoice.deleteButtonLoading,
);

export const selectListOfInvoices = createSelector(
  [selectInvoice],
  (invoice) => invoice.listOfInvoices,
);

export const selectListOfClassLevel = createSelector(
  [selectInvoice],
  (invoice) => invoice.listOfClassLevel,
);

export const selectListOfSessions = createSelector(
  [selectInvoice],
  (invoice) => invoice.listOfSessions,
);

export const selectListOfItems = createSelector([selectInvoice], (invoice) => invoice.listOfItems);

export const selectInvoiceModal = createSelector(
  [selectInvoice],
  (invoice) => invoice.invoiceModal,
);

export const selectIsFetchingTerms = createSelector(
  [selectInvoice],
  (invoice) => invoice.isFetchingTerms,
);

export const selectListOfTerms = createSelector([selectInvoice], (invoice) => invoice.listOfTerms);

export const selectAllTerms = createSelector([selectInvoice], (invoice) => invoice.allTerms);

export const selectTotal = createSelector([selectInvoice], (invoice) => invoice.total);

export const selectEditModal = createSelector([selectInvoice], (invoice) => invoice.editModal);

export const selectCurrentInvoice = createSelector(
  [selectInvoice],
  (invoice) => invoice.currentInvoice,
);

export const selectDeleteModal = createSelector([selectInvoice], (invoice) => invoice.deleteModal);

export const selectStudentInvoices = createSelector(
  [selectInvoice],
  (invoice) => invoice.studentInvoices,
);

export const selectAddInvoiceItemModal = createSelector(
  [selectInvoice],
  (invoice) => invoice.addInvoiceItemModal,
);

export const selectEditDiscountModal = createSelector(
  [selectInvoice],
  (invoice) => invoice.editDiscountModal,
);

export const selectInvoiceDiscount = createSelector(
  [selectInvoice],
  (invoice) => invoice.invoiceDiscount,
);

export const selectInvoiceDiscountModal = createSelector(
  [selectInvoice],
  (invoice) => invoice.invoiceDiscountModal,
);

export const selectEditDiscountItem = createSelector(
  [selectInvoice],
  (invoice) => invoice.editDiscountItem,
);

export const selectDeleteItemModal = createSelector(
  [selectInvoice],
  (invoice) => invoice.deleteItemModal,
);

export const selectPaymentRegistrationModal = createSelector(
  [selectInvoice],
  (invoice) => invoice.paymentRegistrationModal,
);

export const selectMakePaymentModal = createSelector(
  [selectInvoice],
  (invoice) => invoice.makePaymentModal,
);

export const selectReceiptModal = createSelector(
  [selectInvoice],
  (invoice) => invoice.receiptModal,
);

export const selectOutstandingBillModal = createSelector(
  [selectInvoice],
  (invoice) => invoice.outstandingBillModal,
);

export const selectCheckout = createSelector([selectInvoice], (invoice) => invoice.checkout);

export const selectInvoiceSummary = createSelector(
  [selectInvoice],
  (invoice) => invoice.invoiceSummary,
);

export const selectReceipts = createSelector([selectInvoice], (invoice) => invoice.receipts);

export const selectActiveReceipt = createSelector(
  [selectInvoice],
  (invoice) => invoice.activeReceipt,
);

export const selectPaymentLink = createSelector([selectInvoice], (invoice) => invoice.paymentLink);

export const selectPaymentStatus = createSelector(
  [selectInvoice],
  (invoice) => invoice.paymentStatus,
);

export const selectTransactionLogDetails = createSelector(
  [selectInvoice],
  (invoice) => invoice.transactionLogDetails,
);

export const selectLogLoader = createSelector([selectInvoice], (invoice) => invoice.logLoader);

export const selectEditItemQuantities = createSelector(
  [selectInvoice],
  (invoice) => invoice.editItemQuantities,
);

export const selectRevenueSummary = createSelector(
  [selectInvoice],
  (invoice) => invoice.revenueSummary,
);

export const selectRevenueStatistics = createSelector(
  [selectInvoice],
  (invoice) => invoice.revenueStatistics,
);

export const selectTotalLog = createSelector([selectInvoice], (invoice) => invoice.total_logs);

export const selectSinglePageCheckout = createSelector(
  [selectInvoice],
  (invoice) => invoice.singlePageCheckout,
);

export const selectDirectPayLink = createSelector(
  [selectInvoice],
  (invoice) => invoice.directPayLink,
);

export const selectDirectPayModal = createSelector(
  [selectInvoice],
  (invoice) => invoice.directPayModal,
);

export const selectBulkCheckoutInfo = createSelector(
  [selectInvoice],
  (invoice) => invoice.bulkCheckoutInfo,
);

export const selectMakeBulkPaymentModal = createSelector(
  [selectInvoice],
  (invoice) => invoice.makeBulkPaymentModal,
);
