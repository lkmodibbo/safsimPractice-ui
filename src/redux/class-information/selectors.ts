import { AppState } from 'redux/root-reducer';
import { createSelector } from 'reselect';

const selectClassInformation = (state: AppState) => state.classInformation;

export const selectIsLoading = createSelector(
  [selectClassInformation],
  (classInformation) => classInformation.isLoading,
);

export const selectListOfClassInformation = createSelector(
  [selectClassInformation],
  (classInformation) => classInformation.listOfClassInformation,
);

export const selecttotal = createSelector(
  [selectClassInformation],
  (classInformation) => classInformation.total,
);

export const selectFormTeacherModal = createSelector(
  [selectClassInformation],
  (classInformation) => classInformation.formTeacherModal,
);

export const selectTeachers = createSelector(
  [selectClassInformation],
  (classInformation) => classInformation.teachers,
);

export const selectButtonLoading = createSelector(
  [selectClassInformation],
  (classInformation) => classInformation.buttonLoading,
);

export const selectSavedClasses = createSelector(
  [selectClassInformation],
  (classInformation) => classInformation.savedClasses,
);
