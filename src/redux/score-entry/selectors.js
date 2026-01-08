import { createSelector } from 'reselect';

const selectScoreEntry = (state) => state.scoreEntries;

export const selectIsLoading = createSelector(
  [selectScoreEntry],
  (scoreEntry) => scoreEntry.isLoading,
);

export const SelectButtonLoading = createSelector(
  [selectScoreEntry],
  (scoreEntry) => scoreEntry.buttonLoading,
);

export const SelectScoreList = createSelector(
  [selectScoreEntry],
  (scoreEntry) => scoreEntry.scoreList,
);

export const SelectActiveClassInfo = createSelector(
  [selectScoreEntry],
  (scoreEntry) => scoreEntry.activeClassInfo,
);

export const SelectRefetchScores = createSelector(
  [selectScoreEntry],
  (scoreEntry) => scoreEntry.refetchScores,
);
