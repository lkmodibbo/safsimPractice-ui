import { Notify } from '@flexisaf/flexibull2';
import { SchoolEventRestControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { useDispatch } from 'react-redux';
import { handleActivityData, handleActivityModal } from 'redux/configuration/actions';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useActivityPut = () => {
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const dispatch = useDispatch();

  const updateActivity = useCallback(
    async ({ id, payload, callback }: any) => {
      setIsLoading(true);
      try {
        await apiWrapper(() =>
          SchoolEventRestControllerService.updateSchoolEventUsingPut({
            id: id,
            request: payload,
          }),
        );
        setIsLoading(false);
        Notify('Activity updated successfully.', { status: 'success' });
        dispatch(handleActivityModal(false));
        dispatch(handleActivityData({}));
        callback?.();
      } catch (error) {
        setIsLoading(false);
        handleError(error);
      }
    },
    [dispatch],
  );

  return {
    isLoading,
    updateActivity,
  };
};

export default useActivityPut;
