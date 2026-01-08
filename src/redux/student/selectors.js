import { createSelector } from 'reselect';

const selectStudent = (state) => state.student;

export const selectLoading = createSelector([selectStudent], (student) => student.loading);

export const selectModal = createSelector([selectStudent], (student) => student.modal);
export const selectStudentList = createSelector([selectStudent], (student) => student.studentList);

export const selectStudentProfileData = createSelector(
  [selectStudent],
  (student) => student.studentProfileData,
);

export const selectEdit = createSelector([selectStudent], (student) => student.edit);

export const selectButtonProgress = createSelector(
  [selectStudent],
  (student) => student.buttonProgress,
);

export const selectStudentOtherInfo = createSelector(
  [selectStudent],
  (student) => student.studentOtherInfo,
);

export const selectCountries = createSelector([selectStudent], (student) => student.countries);

export const selectStates = createSelector([selectStudent], (student) => student.states);

export const selectLga = createSelector([selectStudent], (student) => student.lga);

export const selectStudentBio = createSelector([selectStudent], (student) => student.studentBio);

export const selectBulkModal = createSelector([selectStudent], (student) => student.bulkModal);

export const selectTotalStudents = createSelector(
  [selectStudent],
  (student) => student.totalStudents,
);

export const selectProfilePictureEdit = createSelector(
  [selectStudent],
  (student) => student.profilePictureEdit,
);

export const selectStats = createSelector([selectStudent], (student) => student.stats);

export const selectSaveButtonLoading = createSelector(
  [selectStudent],
  (student) => student.saveButtonLoading,
);

export const selectDeleteModal = createSelector([selectStudent], (student) => student.deleteModal);

export const selectLinkModal = createSelector([selectStudent], (student) => student.linkModal);

export const selectDocumentModal = createSelector(
  [selectStudent],
  (student) => student.documentModal,
);

export const selectStudentDocuments = createSelector(
  [selectStudent],
  (student) => student.studentDocuments,
);

export const selectDocumentLoading = createSelector(
  [selectStudent],
  (student) => student.documentLoading,
);

export const selectDeleteDocModal = createSelector(
  [selectStudent],
  (student) => student.deleteDocModal,
);

export const selectIsLoading = createSelector([selectStudent], (student) => student.isLoading);

export const selectCurrentStudent = createSelector(
  [selectStudent],
  (student) => student.currentStudent,
);

export const selectIsFetching = createSelector([selectStudent], (student) => student.isFetching);

export const selectStudentsWithoutClass = createSelector(
  [selectStudent],
  (student) => student.studentsWithoutClass,
);

export const selectTotalStudentsWithoutClass = createSelector(
  [selectStudent],
  (student) => student.totalStudentsWithoutClass,
);

export const selectParentUnlinkModal = createSelector(
  [selectStudent],
  (student) => student.parentUnlinkModal,
);

export const selectAllStudents = createSelector([selectStudent], (student) => student.allStudents);

export const selectStudentActiveTab = createSelector(
  [selectStudent],
  (student) => student.studentActiveTab,
);

export const selectDownloading = createSelector([selectStudent], (student) => student.downloading);

export const selectFile = createSelector([selectStudent], (student) => student.File);
