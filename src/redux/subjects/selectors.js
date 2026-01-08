import { createSelector } from 'reselect';

const selectSubjects = (state) => state.subjects;

export const selectIsLoading = createSelector([selectSubjects], (subjects) => subjects.isLoading);

export const selectModal = createSelector([selectSubjects], (subjects) => subjects.modal);

export const selectEditing = createSelector([selectSubjects], (subjects) => subjects.editing);

export const selectDeleteModal = createSelector(
  [selectSubjects],
  (subjects) => subjects.deleteModal,
);

export const selectButtonLoading = createSelector(
  [selectSubjects],
  (subjects) => subjects.buttonLoading,
);

export const selectListOfSubjects = createSelector(
  [selectSubjects],
  (subjects) => subjects.listOfSubjects,
);

export const selectTotal = createSelector([selectSubjects], (subjects) => subjects.total);

export const selectLevelSubjects = createSelector(
  [selectSubjects],
  (subjects) => subjects.levelSubjects,
);

export const selectSubjectTeacherModal = createSelector(
  [selectSubjects],
  (subjects) => subjects.subjectTeacherModal,
);

export const selectResultLoading = createSelector(
  [selectSubjects],
  (subjects) => subjects.resultLoading,
);

export const selectSubjectResult = createSelector(
  [selectSubjects],
  (subjects) => subjects.subjectResult,
);

export const selectStudentSubjectModal = createSelector(
  [selectSubjects],
  (subjects) => subjects.studentSubjectModal,
);
