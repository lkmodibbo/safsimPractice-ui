import { createSelector } from 'reselect';
import { AppState } from 'redux/root-reducer';

const selectGrades = (state: AppState) => state.grades;

export const selectIsLoading = createSelector([selectGrades], (grades) => grades.isLoading);

export const selectButtonLoading = createSelector([selectGrades], (grades) => grades.buttonLoading);

export const selectGradeFormats = createSelector([selectGrades], (grades) => grades.gradeFormats);

export const selectGradeFormatModal = createSelector(
  [selectGrades],
  (grades) => grades.gradeFormatModal,
);

export const selectDeleteGradeFormatModal = createSelector(
  [selectGrades],
  (grades) => grades.deleteGradeFormatModal,
);
