import { createSelector } from 'reselect';

const selectReportTemplate = (state) => state.reportTemplate;

export const selectIsLoading = createSelector(
  [selectReportTemplate],
  (reportTemplate) => reportTemplate.isLoading,
);

export const selectLoadingReportTemplate = createSelector(
  [selectReportTemplate],
  (reportTemplate) => reportTemplate.loadingReportTemplate,
);

export const selectListOfReportTemplates = createSelector(
  [selectReportTemplate],
  (reportTemplate) => reportTemplate.listOfReportTemplates,
);

export const selectButtonLoading = createSelector(
  [selectReportTemplate],
  (reportTemplate) => reportTemplate.buttonLoading,
);
