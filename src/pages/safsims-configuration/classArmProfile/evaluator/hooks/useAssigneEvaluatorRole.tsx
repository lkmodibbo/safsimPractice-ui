import { Notify } from '@flexisaf/flexibull2';
import {
  AssignClassEvaluatorRequest,
  ClassArmEvaluatorDto,
  EvaluatorRoleDto,
  EvaluatorRoleRestControllerService,
  StaffDto,
  StaffRestControllerService,
  UpdateRoleEvaluatorRequest,
} from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useAssigneEvaluatorRole = () => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [staffs, setStaffs] = useState<StaffDto[]>([]);
  const [roles, setRoles] = useState<EvaluatorRoleDto[]>([]);
  const [evaluators, setEvaluators] = useState<ClassArmEvaluatorDto[]>([]);

  const fetchAllStaff = useCallback(async () => {
    try {
      const allStaffs = await apiWrapper(() =>
        StaffRestControllerService.getAllStaffUsingGet({
          limit: -1,
          offset: 0,
          search: '',
        }),
      );
      setStaffs(() => allStaffs?.content || []);
    } catch (error) {
      handleError(error);
    }
  }, []);

  const fetchEvaluatorRoles = useCallback(async () => {
    try {
      const response = await apiWrapper(() =>
        EvaluatorRoleRestControllerService.getAllEvaluatorRolesUsingGet(),
      );
      setRoles(response);
    } catch (error) {
      handleError(error);
    }
  }, []);

  const getAllAssignedEvaluators = useCallback(
    async (payload: { armId: string; classLevelId: string; termId: string }) => {
      setIsLoading(true);
      try {
        const response = await apiWrapper(() =>
          EvaluatorRoleRestControllerService.getClassArmEvaluatorsUsingGet(payload),
        );
        setEvaluators(response);
        setIsLoading(false);
      } catch (error) {
        handleError(error);
        setIsLoading(false);
      }
    },
    [],
  );

  const onAssignEvaluatorRole = (
    selectedStaffs: AssignClassEvaluatorRequest[],
    callback?: () => void,
  ) => {
    try {
      apiWrapper(() =>
        EvaluatorRoleRestControllerService?.assignEvaluatorRolesToClassArmUsingPost({
          requests: selectedStaffs,
        }),
      )
        .then(() => {
          Notify('Evaluator role assigned successfully.', { status: 'success' });
          callback?.();
          // getAllAssignedEvaluators();
        })
        .catch((error) => {
          callback?.();
          handleError(error);
        });
    } catch (error) {
      callback?.();
      handleError(error);
    }
  };

  const onEditAssignEvaluatorRole = (
    updateData: UpdateRoleEvaluatorRequest,
    callback?: () => void,
  ) => {
    try {
      apiWrapper(() =>
        EvaluatorRoleRestControllerService.updateClassEvaluatorUsingPut({
          request: updateData,
        }),
      )
        .then(() => {
          Notify('Evaluator role updated successfully.', { status: 'success' });
          callback?.();
          // getAllAssignedEvaluators();
        })
        .catch((error) => {
          callback?.();
          handleError(error);
        });
    } catch (error) {
      callback?.();
      handleError(error);
    }
  };

  const onDeleteAssignedEvaluatorRole = (
    payload: {
      armId: string;
      classLevelId: string;
      evaluatorRoleId: string;
      staffId: string;
      termId: string;
    },
    callback?: () => void,
  ) => {
    try {
      apiWrapper(() =>
        EvaluatorRoleRestControllerService.deleteEvaluatorRoleFromClassArmUsingDelete(payload),
      )
        .then(() => {
          Notify('Evaluator role deleted successfully.', { status: 'success' });
          callback?.();
        })
        .catch((error) => {
          callback?.();
          handleError(error);
        });
    } catch (error) {
      callback?.();
      handleError(error);
    }
  };

  useEffect(() => {
    fetchAllStaff();
    fetchEvaluatorRoles();
  }, [fetchAllStaff, fetchEvaluatorRoles]);

  return {
    isLoading,
    staffs,
    roles,
    evaluators,
    fetchAllStaff,
    getAllAssignedEvaluators,
    onAssignEvaluatorRole,
    onEditAssignEvaluatorRole,
    onDeleteAssignedEvaluatorRole,
  };
};

export default useAssigneEvaluatorRole;
