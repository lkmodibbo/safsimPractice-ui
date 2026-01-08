import { SchoolDefaultSetupRequest, SignupRestControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { useDispatch } from 'react-redux';
import { fetchHomePageStart, getCurrentTermStart } from 'redux/configuration/actions';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

import { Notify } from '@flexisaf/flexibull2';
import { setOnboarded } from 'redux/users/actions';

export const useOnBoardingAuto = () => {
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();

  const postOnboardingAuto = useCallback(
    async (payload: SchoolDefaultSetupRequest) => {
      setLoading(true);
      try {
        await apiWrapper(() =>
          SignupRestControllerService.autoSchoolSetupUsingPost({
            request: payload,
          }),
        );
        dispatch(fetchHomePageStart());
        dispatch(setOnboarded(true));
        dispatch(getCurrentTermStart());
        setLoading(false);
        Notify('School onboarding is successfully completed. ');
      } catch (error) {
        setLoading(false);
        handleError(error);
      }
    },
    [dispatch],
  );
  return {
    loading,
    postOnboardingAuto,
  };
};
