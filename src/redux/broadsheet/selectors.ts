import { AppState } from 'redux/root-reducer';
import { createSelector } from 'reselect';

const selectBroadsheet = (state: AppState) => state.broadsheet;

export const selectLoader = createSelector([selectBroadsheet], (broadsheet) => broadsheet.loader);

export const selectArmBroadSheet = createSelector(
  [selectBroadsheet],
  (broadsheet) => broadsheet.armBroadSheet,
);

export const selectLevelBroadsheet = createSelector(
  [selectBroadsheet],
  (broadsheet) => broadsheet.levelBroadsheet,
);

export const selectlevelSheetLoader = createSelector(
  [selectBroadsheet],
  (broadsheet) => broadsheet.levelSheetLoader,
);

export const selectButtonLoader = createSelector(
  [selectBroadsheet],
  (broadsheet) => broadsheet.buttonLoader,
);

export const selectCumulativeArmBroadsheet = createSelector(
  [selectBroadsheet],
  (broadsheet) => broadsheet.cumulativeArmBroadsheet,
);

export const selectCumulativeArmLoader = createSelector(
  [selectBroadsheet],
  (broadsheet) => broadsheet.cumulativeArmLoader,
);

export const selectCumulativeLevelBroadsheet = createSelector(
  [selectBroadsheet],
  (broadsheet) => broadsheet.cumulativeLevelBroadsheet,
);

export const selectCumulativeLevelLoader = createSelector(
  [selectBroadsheet],
  (broadsheet) => broadsheet.cumulativeLevelLoader,
);

export const selectReportTemplate = createSelector(
  [selectBroadsheet],
  (broadsheet) => broadsheet.reportTemplate,
);

export const selectStudentData = createSelector(
  [selectBroadsheet],
  (broadsheet) => broadsheet.studentData,
);

export const selectlistOfstudentsData = createSelector(
  [selectBroadsheet],
  (broadsheet) => broadsheet.listOfstudentsData,
);

export const selectReportError = createSelector(
  [selectBroadsheet],
  (broadsheet) => broadsheet.reportError,
);
