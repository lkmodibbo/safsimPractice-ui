import { createSelector } from 'reselect';
import { AppState } from 'redux/root-reducer';

const selectEarlyYears = (state: AppState) => state.earlyYears;

export const selectDataLoader = createSelector(
  [selectEarlyYears],
  (earlyYears) => earlyYears.dataLoader,
);

export const selectButtonLoader = createSelector(
  [selectEarlyYears],
  (earlyYears) => earlyYears.buttonLoader,
);

export const selectAddModal = createSelector(
  [selectEarlyYears],
  (earlyYears) => earlyYears.addModal,
);

export const selectGroupOfTraits = createSelector(
  [selectEarlyYears],
  (earlyYears) => earlyYears.groupOfTraits,
);

export const selectSaved = createSelector([selectEarlyYears], (earlyYears) => earlyYears.saved);
export const selectRatingModal = createSelector(
  [selectEarlyYears],
  (earlyYears) => earlyYears.ratingModal,
);

export const selectAllRatings = createSelector(
  [selectEarlyYears],
  (earlyYears) => earlyYears.allRatings,
);

export const selectDeleteRatingModal = createSelector(
  [selectEarlyYears],
  (earlyYears) => earlyYears.deleteRatingModal,
);

export const selectEdit = createSelector([selectEarlyYears], (earlyYears) => earlyYears.edit);

export const selectDeleteLoader = createSelector(
  [selectEarlyYears],
  (earlyYears) => earlyYears.deleteLoader,
);

export const selectEditButton = createSelector(
  [selectEarlyYears],
  (earlyYears) => earlyYears.editButton,
);
