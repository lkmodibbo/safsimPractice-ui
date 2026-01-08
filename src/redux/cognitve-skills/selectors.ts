import { AppState } from '../root-reducer';
import { createSelector } from 'reselect';

const selectCognitiveSkills = (state: AppState) => state.cognitiveSkills;

export const selectIsLoading = createSelector(
  [selectCognitiveSkills],
  (cognitiveSkills) => cognitiveSkills.isLoading,
);

export const selectButtonLoading = createSelector(
  [selectCognitiveSkills],
  (cognitiveSkills) => cognitiveSkills.buttonLoading,
);

export const selectAddSkillGroup = createSelector(
  [selectCognitiveSkills],
  (cognitiveSkills) => cognitiveSkills.addSkillGroup,
);

export const selectAddSkill = createSelector(
  [selectCognitiveSkills],
  (cognitiveSkills) => cognitiveSkills.addSkill,
);

export const selectSkillConfigurations = createSelector(
  [selectCognitiveSkills],
  (cognitiveSkills) => cognitiveSkills.skill_configurations,
);

export const selectSkillRatingConfigurations = createSelector(
  [selectCognitiveSkills],
  (cognitiveSkills) => cognitiveSkills.skill_rating_configurations,
);

export const selectAddingSkillLoading = createSelector(
  [selectCognitiveSkills],
  (cognitiveSkills) => cognitiveSkills.addingSkillLoading,
);

export const selectEditSkillGroup = createSelector(
  [selectCognitiveSkills],
  (cognitiveSkills) => cognitiveSkills.editSkillGroup,
);

export const selectEditSkill = createSelector(
  [selectCognitiveSkills],
  (cognitiveSkills) => cognitiveSkills.editSkill,
);

export const selectDeleteSkillGroupModal = createSelector(
  [selectCognitiveSkills],
  (cognitiveSkills) => cognitiveSkills.deleteSkillGroupModal,
);

export const selectDeletingLoading = createSelector(
  [selectCognitiveSkills],
  (cognitiveSkills) => cognitiveSkills.deletingLoading,
);

export const selectCreateRatingModal = createSelector(
  [selectCognitiveSkills],
  (cognitiveSkills) => cognitiveSkills.createRatingModal,
);

export const selectDeleteRatingModal = createSelector(
  [selectCognitiveSkills],
  (cognitiveSkills) => cognitiveSkills.deleteRatingModal,
);

export const selectEditRatingModal = createSelector(
  [selectCognitiveSkills],
  (cognitiveSkills) => cognitiveSkills.editRatingModal,
);

export const selectSkillGroups = createSelector(
  [selectCognitiveSkills],
  (cognitiveSkills) => cognitiveSkills.skillGroups,
);

export const selectSkillRatings = createSelector(
  [selectCognitiveSkills],
  (cognitiveSkills) => cognitiveSkills.skillRatings,
);

export const selectStudentSkills = createSelector(
  [selectCognitiveSkills],
  (cognitiveSkills) => cognitiveSkills.studentSkills,
);

export const selectIsFetching = createSelector(
  [selectCognitiveSkills],
  (cognitiveSkills) => cognitiveSkills.isFetching,
);
