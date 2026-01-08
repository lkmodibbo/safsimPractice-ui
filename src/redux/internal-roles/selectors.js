import { createSelector } from 'reselect';

const selectInternalRoles = (state) => state.internalRoles;

export const selectButtonLoading = createSelector(
  [selectInternalRoles],
  (internalRoles) => internalRoles.buttonLoading,
);

export const selectAssignRolesModal = createSelector(
  [selectInternalRoles],
  (internalRoles) => internalRoles.assignRolesModal,
);

export const selectRoles = createSelector(
  [selectInternalRoles],
  (internalRoles) => internalRoles.listOfInternalRoles,
);

export const selectUserRoles = createSelector(
  [selectInternalRoles],
  (internalRoles) => internalRoles.listOfUserRoles,
);
