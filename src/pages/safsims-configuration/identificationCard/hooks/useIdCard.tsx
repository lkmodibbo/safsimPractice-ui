import { Notify } from '@flexisaf/flexibull2';
import {
  IdCardConfigDto,
  IdCardConfigRequest,
  IdCardConfigurationRestControllerService,
  UpdateIdCardConfigRequest,
} from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export const useIdCard = () => {
  const [loadingSave, setLoadingSave] = useState(false);
  const [loadingFetch, setLoadingFetch] = useState(false);
  const [list, setList] = useState<IdCardConfigDto[]>([]);

  const postIdCardTemplate = useCallback(async (payload: IdCardConfigRequest) => {
    setLoadingSave(true);
    try {
      const response = await apiWrapper(() =>
        IdCardConfigurationRestControllerService?.createUsingPost3({ request: payload }),
      );
      setLoadingSave(false);
      Notify('Successfully created an ID card template.');
      return {
        success: true,
        response,
      };
    } catch (error) {
      handleError(error);
      setLoadingSave(false);
      return {
        success: false,
      };
    }
  }, []);

  const putIdCardTemplate = useCallback(async (payload: UpdateIdCardConfigRequest) => {
    setLoadingSave(true);
    try {
      const response = await apiWrapper(() =>
        IdCardConfigurationRestControllerService.updateUsingPut2({ request: payload }),
      );
      setLoadingSave(false);
      Notify('Successfully updated an ID card template.');
      return {
        success: true,
        response,
      };
    } catch (error) {
      handleError(error);
      setLoadingSave(false);
      return {
        success: false,
      };
    }
  }, []);

  const fetchIdCardTemplate = useCallback(async ({ id }: { id: string }) => {
    setLoadingFetch(true);
    try {
      const response = await apiWrapper(() =>
        IdCardConfigurationRestControllerService.getByIdUsingGet({ id }),
      );
      setLoadingFetch(false);
      return {
        success: true,
        response,
      };
    } catch (error) {
      handleError(error);
      setLoadingFetch(false);
      return {
        success: false,
      };
    }
  }, []);

  const fetchAllIdCardTemplate = useCallback(
    async ({ cardType }: { cardType: 'STAFF' | 'STUDENT' }) => {
      setLoadingFetch(true);
      try {
        const response = await apiWrapper(() =>
          IdCardConfigurationRestControllerService.getAllUsingGet1({ cardType }),
        );
        setLoadingFetch(false);
        setList(response);
        return {
          success: true,
          response,
        };
      } catch (error) {
        if (error?.status !== 409) {
          handleError(error);
        }
        setLoadingFetch(false);
        setList([]);
        return {
          success: false,
        };
      }
    },
    [],
  );

  return {
    loadingSave,
    loadingFetch,
    fetchIdCardTemplate,
    postIdCardTemplate,
    putIdCardTemplate,
    fetchAllIdCardTemplate,
    allTemplates: list,
  };
};
