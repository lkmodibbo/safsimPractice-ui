import { AppState } from 'redux/root-reducer';
import { createSelector } from 'reselect';

const selectPlan = (state: AppState) => state.plans;

export const selectModules = createSelector([selectPlan], (plans) => plans.modules);

export const selectIsLoading = createSelector([selectPlan], (plans) => plans.isLoading);

export const selectButtonLoading = createSelector([selectPlan], (plans) => plans.buttonLoading);
