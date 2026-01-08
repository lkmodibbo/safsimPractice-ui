import { Notify } from '@flexisaf/flexibull2';
import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import { EvaluationDto } from 'generated/models/EvaluationDto';
import { EvaluationRestControllerService } from 'generated/services/EvaluationRestControllerService';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useEvaluation = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [evaluationList, setEvaluationList] = useState<EvaluationDto[] | undefined>([]);
  const [buttonLoading, setButtonLoading] = useState<boolean>(false);
  const [editLoading, setEditLoading] = useState<boolean>(false);
  const [singleEvaluation, setSingleEvaluation] = useState<EvaluationDto | []>([]);

  const {
    limit,
    offset,
    setOffset,
    setLimit,
    lastPage,
    firstPage,
    totalElements,
    totalPages,
    numberOfElements,
    setPageable,
    page,
    setPage,
    pageOptions,
    debouncedSearchText,
    searchText,
    setSearchText,
  } = usePaginationWrapper();

  const fetchAllEvaluation = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        EvaluationRestControllerService.getAllUsingGet({
          limit,
          offset,
          search: debouncedSearchText,
        }),
      );
      setEvaluationList(data.content);
      setPageable(data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearchText, limit, offset]);

  const createEvaluation = async (evalData, callback: () => void) => {
    setButtonLoading(true);
    try {
      await apiWrapper(() =>
        EvaluationRestControllerService.createUsingPost2({ request: evalData }),
      );

      setButtonLoading(false);
      Notify('Evaluation created successfully.', { status: 'success' });
      callback?.();
    } catch (error) {
      setButtonLoading(false);
      handleError(error);
    }
  };

  const editEvaluation = async (evalData, callback?: () => void) => {
    const { id, ...finalPayload } = evalData;
    setButtonLoading(true);
    try {
      await apiWrapper(() =>
        EvaluationRestControllerService.updateUsingPut1({
          id,
          request: finalPayload,
        }),
      );
      setButtonLoading(false);
      Notify('Evaluation edited successfully.', { status: 'success' });
      callback?.();
    } catch (error) {
      setButtonLoading(false);
      handleError(error);
    }
  };

  const getSingleEvaluation = async (id) => {
    setEditLoading(true);
    try {
      const data = await apiWrapper(() => EvaluationRestControllerService.getOneUsingGet({ id }));
      setSingleEvaluation(data);
      setEditLoading(false);
    } catch (error) {
      handleError(error);
      setEditLoading(false);
    }
  };

  const deleteEvaluationItem = async (id, callback: () => void) => {
    setButtonLoading(true);
    try {
      await apiWrapper(() => EvaluationRestControllerService.deleteUsingDelete1({ id }));
      setButtonLoading(false);
      callback?.();
    } catch (error) {
      handleError(error);
      setButtonLoading(false);
    }
  };

  return {
    fetchAllEvaluation,
    loading,
    evaluationList,
    buttonLoading,
    searchText,
    setSearchText,
    createEvaluation,
    editEvaluation,
    getSingleEvaluation,
    editLoading,
    singleEvaluation,
    deleteEvaluationItem,
    setOffset,
    limit,
    setLimit,
    lastPage,
    firstPage,
    totalElements,
    totalPages,
    numberOfElements,
    page,
    setPage,
    pageOptions,
    setSingleEvaluation,
  };
};

export default useEvaluation;
