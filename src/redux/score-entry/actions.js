import scoreEntryActionTypes from './types';

export const deleteStudentFromLocal = (id) => ({
  type: scoreEntryActionTypes.DELETE_LOCAL_STUDENT,
  payload: id,
});

export const updateLocalScores = (list) => {
  return {
    type: scoreEntryActionTypes.UPDATE_LOCAL_SCORES,
    payload: list,
  };
};

export const setMostRecentServerScores = (payload) => {
  return {
    type: scoreEntryActionTypes.UPDATE_LOCAL_SCORES,
    payload,
  };
};

export const refetchScores = () => {
  return {
    type: scoreEntryActionTypes.REFETCH_SCORES,
  };
};

export const setActiveClassInfo = (info) => ({
  type: scoreEntryActionTypes.SET_ACTIVE_CLASS_INFO,
  payload: info,
});
