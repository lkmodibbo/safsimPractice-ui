import { createSelector } from 'reselect';

const selectParent = (state) => state.parent;

export const selectLoading = createSelector([selectParent], (parent) => parent.loading);

export const selectParentList = createSelector([selectParent], (parent) => parent.parentList);

export const selectParentInfo = createSelector([selectParent], (parent) => parent.parentInfo);

export const selectCountries = createSelector([selectParent], (parent) => parent.countries);

export const selectStates = createSelector([selectParent], (parent) => parent.states);

export const selectLga = createSelector([selectParent], (parent) => parent.lga);

export const selectParentBio = createSelector([selectParent], (parent) => parent.parentBio);
export const selectOtherInfo = createSelector([selectParent], (parent) => parent.otherInfo);

export const selectButtonLoading = createSelector([selectParent], (parent) => parent.buttonLoading);

export const selectParentWizard = createSelector([selectParent], (parent) => parent.wizard);

export const selectParentProfileData = createSelector(
  [selectParent],
  (parent) => parent.parentProfileData,
);
export const selectEdit = createSelector([selectParent], (parent) => parent.edit);

export const selectEditUser = createSelector([selectParent], (parent) => parent.editUser);

export const selectBulkModal = createSelector([selectParent], (parent) => parent.bulkModal);

export const selectFeedbackModal = createSelector([selectParent], (parent) => parent.feedbackModal);

export const selectDeleteModal = createSelector([selectParent], (parent) => parent.deleteModal);

export const selectIsLoading = createSelector([selectParent], (parent) => parent.isLoading);

export const selectTotal = createSelector([selectParent], (parent) => parent.total);

export const selectSaveButtonLoading = createSelector(
  [selectParent],
  (parent) => parent.saveButtonLoading,
);

export const selectListOfStudents = createSelector(
  [selectParent],
  (parent) => parent.listOfStudents,
);

export const selectLinkedChildren = createSelector([selectParent], (parent) => parent.linkedChilds);

export const selectStats = createSelector([selectParent], (parent) => parent.stats);

export const selectProfilePictureEdit = createSelector(
  [selectParent],
  (parent) => parent.profilePictureEdit,
);
export const selectLinkModal = createSelector([selectParent], (parent) => parent.linkModal);

export const selectUnlinkModal = createSelector([selectParent], (parent) => parent.unlinkModal);

export const selectActiveParent = createSelector([selectParent], (parent) => parent.activeParent);

export const selectParentChildren = createSelector(
  [selectParent],
  (parent) => parent.parentChildren,
);

export const selectDownloading = createSelector([selectParent], (parent) => parent.downloading);

export const selectCurrentStudent = createSelector(
  [selectParent],
  (parent) => parent.currentStudent,
);
