import { AppState } from 'redux/root-reducer';
import { createSelector } from 'reselect';

const selectStaff = (state: AppState) => state.staff;

export const selectCountries = createSelector([selectStaff], (staff) => staff.countries);

export const selectStates = createSelector([selectStaff], (staff) => staff.states);

export const selectLga = createSelector([selectStaff], (staff) => staff.lga);

export const selectStaffBio = createSelector([selectStaff], (staff) => staff.staffBio);
export const selectOtherInfo = createSelector([selectStaff], (staff) => staff.otherInfo);

export const selectButtonLoading = createSelector([selectStaff], (staff) => staff.buttonLoading);

export const selectWizard = createSelector([selectStaff], (staff) => staff.wizard);

export const selectListOfStaffs = createSelector([selectStaff], (staff) => staff.listOfStaffs);

export const selectProfileEditRequests = createSelector(
  [selectStaff],
  (staff) => staff.profileEditRequests,
);

export const selectEditRequest = createSelector([selectStaff], (staff) => staff.editRequest);

export const selectStaffProfileData = createSelector(
  [selectStaff],
  (staff) => staff.staffProfileData,
);

export const selectEdit = createSelector([selectStaff], (staff) => staff.edit);

export const selectEditUser = createSelector([selectStaff], (staff) => staff.editUser);

export const selectBulkModal = createSelector([selectStaff], (staff) => staff.bulkModal);

export const selectDeclineModal = createSelector([selectStaff], (staff) => staff.declineModal);

export const selectIsLoading = createSelector([selectStaff], (staff) => staff.isLoading);

export const selectResetLoading = createSelector([selectStaff], (staff) => staff.isLoading);

export const selectLoading = createSelector([selectStaff], (staff) => staff.loading);

export const selectTotal = createSelector([selectStaff], (staff) => staff.total);

export const selectTotalRequests = createSelector(
  [selectStaff],
  (staff) => staff.totalEditRequests,
);

export const selectSaveButtonLoading = createSelector(
  [selectStaff],
  (staff) => staff.saveButtonLoading,
);
export const selectStats = createSelector([selectStaff], (staff) => staff.stats);

export const selectProfilePictureEdit = createSelector(
  [selectStaff],
  (staff) => staff.profilePictureEdit,
);

export const selectDeleteModal = createSelector([selectStaff], (staff) => staff.deleteStaffModal);

export const selectDocumentModal = createSelector([selectStaff], (staff) => staff.documentModal);

export const selectDocumentLoading = createSelector(
  [selectStaff],
  (staff) => staff.documentLoading,
);
export const selectListOfDocuments = createSelector(
  [selectStaff],
  (staff) => staff.listOfDocuments,
);

export const selectDeleteDocumentModal = createSelector(
  [selectStaff],
  (staff) => staff.deleteDocumentModal,
);

export const selectResetModal = createSelector([selectStaff], (staff) => staff.resetModal);

export const selectDownloading = createSelector([selectStaff], (staff) => staff.downloading);
