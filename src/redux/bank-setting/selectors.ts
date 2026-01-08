import { AppState } from 'redux/root-reducer';
import { createSelector } from 'reselect';

const selectBank = (state: AppState) => state.bank;

export const selectLoading = createSelector([selectBank], (bank) => bank.loading);

export const selectButtonLoading = createSelector([selectBank], (bank) => bank.buttonLoading);

export const selectBanksAccounts = createSelector([selectBank], (bank) => bank.banksAccounts);

export const selectBanks = createSelector([selectBank], (bank) => bank.banks);

export const selectModal = createSelector([selectBank], (bank) => bank.modal);

export const selectDeleteModal = createSelector([selectBank], (bank) => bank.deleteModal);
export const selectEditing = createSelector([selectBank], (bank) => bank.editing);
export const selectDefaultAccountModal = createSelector(
  [selectBank],
  (bank) => bank.defaultAccountModal,
);

export const selectBankData = createSelector([selectBank], (bank) => bank.bankData);
