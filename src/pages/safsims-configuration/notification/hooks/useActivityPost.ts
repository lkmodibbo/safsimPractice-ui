import { Notify } from '@flexisaf/flexibull2';
import { SchoolEventDto, SchoolEventRestControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { useDispatch } from 'react-redux';
import { handleActivityModal } from 'redux/configuration/actions';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useCreateActivity = () => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [activities, setActivities] = useState<SchoolEventDto[]>([]);

  const dispatch = useDispatch();

  const createActivity = useCallback(
    async (payload, callback) => {
      setIsLoading(true);
      try {
        await apiWrapper(() =>
          SchoolEventRestControllerService.createSchoolEventUsingPost({
            request: payload,
          }),
        );
        setIsLoading(false);
        Notify('Activity created successfully.', { status: 'success' });
        dispatch(handleActivityModal(false));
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
    activities,
    createActivity,
  };
};

export default useCreateActivity;
