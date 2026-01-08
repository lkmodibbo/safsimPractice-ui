import { Notify } from '@flexisaf/flexibull2';
import {
  CreateEvaluatorRoleRequest,
  EvaluatorRoleDto,
  EvaluatorRoleRestControllerService,
} from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useEvaluator = () => {
  const [roles, setRoles] = useState<EvaluatorRoleDto[]>([]);
  const [isLoadingRoles, setIsLoadingRoles] = useState<boolean>(false);

  const fetchEvaluatorRoles = useCallback(() => {
    setIsLoadingRoles(true);
    try {
      apiWrapper(() =>
        EvaluatorRoleRestControllerService.getAllEvaluatorRolesUsingGet().then((response) => {
          setRoles(() => response);
          setIsLoadingRoles(false);
        }),
      ).catch((error) => {
        handleError(error);
        setIsLoadingRoles(false);
      });
    } catch (error) {
      setIsLoadingRoles(false);
      handleError(error);
    }
  }, []);

  const onCreateEvaluatorRole = (data: CreateEvaluatorRoleRequest, callback?: () => void) => {
    try {
      apiWrapper(() =>
        EvaluatorRoleRestControllerService.createEvaluatorRoleUsingPost({
          roleRequest: data,
        }),
      )
        .then((response) => {
          setRoles((prev) => [...prev, response]);
          Notify('Evaluator role created successfully.', { status: 'success' });
          callback?.();
        })
        .catch((error) => {
          handleError(error);
          callback?.();
        });
    } catch (error) {
      handleError(error);
      callback?.();
    }
  };

  const onEditEvaluatorRole = (data: EvaluatorRoleDto, callback?: () => void) => {
    try {
      apiWrapper(() =>
        EvaluatorRoleRestControllerService.updateEvaluatorRoleUsingPut({
          evaluatorRoleDto: data,
        }),
      )
        .then(() => {
          Notify('Evaluator role updated successfully.', { status: 'success' });
          callback?.();
          fetchEvaluatorRoles();
        })
        .catch((error) => {
          handleError(error);
          callback?.();
        });
    } catch (error) {
      handleError(error);
      callback?.();
    }
  };

  const onDeleteEvaluatorRole = (id: string, callback?: () => void) => {
    try {
      apiWrapper(() => EvaluatorRoleRestControllerService.deleteVocationalRoleUsingDelete({ id }))
        .then(() => {
          Notify('Evaluator role deleted successfully.', { status: 'success' });
          callback?.();
          fetchEvaluatorRoles();
        })
        .catch((error) => {
          handleError(error);
          callback?.();
        });
    } catch (error) {
      handleError(error);
    }
  };

  useEffect(() => {
    fetchEvaluatorRoles();
  }, [fetchEvaluatorRoles]);

  return {
    roles,
    isLoadingRoles,
    onCreateEvaluatorRole,
    fetchEvaluatorRoles,
    onEditEvaluatorRole,
    onDeleteEvaluatorRole,
  };
};

export default useEvaluator;
