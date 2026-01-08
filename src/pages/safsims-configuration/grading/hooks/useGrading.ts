import { Notify } from '@flexisaf/flexibull2';
import { GradeGroupDto, GradingRestControllerService } from 'generated';
import { useState } from 'react';
import { useDebounce } from 'use-debounce';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useGrading = () => {
  const [loading, setLoading] = useState<boolean>(true);
  const [buttonLoading, setButtonLoading] = useState<boolean>(false);
  const [searchText, setSearchText] = useState<string>('');
  const [debouncedSearchText] = useDebounce(searchText, 300);
  const [editData, setEditData] = useState<GradeGroupDto | null>(null);

  const createGradingFormat = async (data, callback: () => void) => {
    setButtonLoading(true);
    try {
      await apiWrapper(() =>
        GradingRestControllerService.createGradeGroupUsingPost({ request: data }),
      );
      setButtonLoading(false);
      Notify('Grading format created successfully.', { status: 'success' });
      callback?.();
    } catch (error) {
      setButtonLoading(false);
      handleError(error);
    }
  };

  const editGradingFormat = async (data, callback: () => void) => {
    setButtonLoading(true);
    try {
      await apiWrapper(() =>
        GradingRestControllerService.updateGradeGroupUsingPut1({ request: data }),
      );
      setButtonLoading(false);
      Notify('Grading format edited successfully.', { status: 'success' });
      callback?.();
    } catch (error) {
      setButtonLoading(false);
      handleError(error);
    }
  };

  const getSingleGroup = async (id: string) => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        GradingRestControllerService.getGradeGroupUsingGet({ gradeGroupId: id }),
      );
      setLoading(false);
      setEditData(data);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  };
  return {
    loading,
    buttonLoading,
    setSearchText,
    createGradingFormat,
    editGradingFormat,
    getSingleGroup,
    editData,
  };
};

export default useGrading;
