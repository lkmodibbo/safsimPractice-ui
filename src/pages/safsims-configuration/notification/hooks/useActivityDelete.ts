import { Notify } from '@flexisaf/flexibull2';
import { SchoolEventRestControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { useDispatch } from 'react-redux';
import { handleDeleteActivityModal } from 'redux/configuration/actions';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useActivityDelete = () => {
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const dispatch = useDispatch();

  const deleteActivity = useCallback(
    async (id, callback) => {
      setIsLoading(true);
      try {
        await apiWrapper(() =>
          SchoolEventRestControllerService.deleteSchoolEventUsingDelete({
            id,
          }),
        );
        setIsLoading(false);
        Notify('Activity deleted successfully.', { status: 'success' });
        dispatch(handleDeleteActivityModal(false));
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
    deleteActivity,
  };
};

export default useActivityDelete;
