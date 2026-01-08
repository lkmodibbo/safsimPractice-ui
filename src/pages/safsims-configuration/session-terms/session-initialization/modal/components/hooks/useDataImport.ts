import { TermDataImportRequest, TermDataImportRestControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentTerm } from 'redux/configuration/selector';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';
import { IAllExistingTerm } from '../../..';

const useDataImport = ({ newTerm }: { newTerm: IAllExistingTerm }) => {
  const [importLoading, setImportLoading] = useState<boolean>(false);

  const currentTerm = useSelector(selectCurrentTerm);

  const termDataImportStageZero = useCallback(async () => {
    setImportLoading(true);
    const payload: TermDataImportRequest = {
      current_term_id: currentTerm,
      new_term_id: newTerm.term_id,
    };
    try {
      const response = await apiWrapper(() =>
        TermDataImportRestControllerService.stageOneImportsUsingPost({
          request: payload,
        }),
      );
      setImportLoading(false);

      return { success: true, response };
    } catch (error) {
      handleError(error);
      setImportLoading(false);
    }

    return { success: false, response: null };
  }, [currentTerm, newTerm.term_id]);

  const termDataImportStageOne = useCallback(async () => {
    setImportLoading(true);
    const payload: TermDataImportRequest = {
      current_term_id: currentTerm,
      new_term_id: newTerm.term_id,
    };
    try {
      const response = await apiWrapper(() =>
        TermDataImportRestControllerService.stageTwoImportsUsingPost({
          request: payload,
        }),
      );
      setImportLoading(false);

      return { success: true, response };
    } catch (error) {
      handleError(error);
      setImportLoading(false);
    }

    return { success: false, response: null };
  }, [currentTerm, newTerm.term_id]);

  const termDataImportStageTwo = useCallback(async () => {
    setImportLoading(true);
    const payload: TermDataImportRequest = {
      current_term_id: currentTerm,
      new_term_id: newTerm.term_id,
    };
    try {
      const response = await apiWrapper(() =>
        TermDataImportRestControllerService.stageThreeImportsUsingPost({
          request: payload,
        }),
      );
      setImportLoading(false);

      return { success: true, response };
    } catch (error) {
      handleError(error);
      setImportLoading(false);
    }

    return { success: false, response: null };
  }, [currentTerm, newTerm.term_id]);

  const termDataImportStageThree = useCallback(async () => {
    setImportLoading(true);
    const payload: TermDataImportRequest = {
      current_term_id: currentTerm,
      new_term_id: newTerm.term_id,
    };
    try {
      const response = await apiWrapper(() =>
        TermDataImportRestControllerService.stageFourImportsUsingPost({
          request: payload,
        }),
      );
      setImportLoading(false);

      return { success: true, response };
    } catch (error) {
      handleError(error);
      setImportLoading(false);
    }

    return { success: false, response: null };
  }, [currentTerm, newTerm.term_id]);

  return {
    importLoading,
    termDataImportStageZero,
    termDataImportStageOne,
    termDataImportStageTwo,
    termDataImportStageThree,
  };
};

export default useDataImport;
