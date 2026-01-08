import { TermDto, TermRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { getCurrentTermSuccess } from 'redux/configuration/actions';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useCurrentTermGet = () => {
  const { loading, startLoading, stopLoading } = useLoading();
  const [currentTerm, setCurrentTerm] = useState<TermDto | undefined>(undefined);
  const dispatch = useDispatch();

  const fetchCurrentTerm = useCallback(async () => {
    startLoading();
    try {
      const data = await apiWrapper(() => TermRestControllerService.getCurrentTermUsingGet());
      stopLoading();
      setCurrentTerm(data);
      dispatch(getCurrentTermSuccess(data));
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  }, [dispatch, startLoading, stopLoading]);

  useEffect(() => {
    fetchCurrentTerm();
  }, [fetchCurrentTerm]);

  return {
    loading,
    currentTerm,
  };
};

export default useCurrentTermGet;
