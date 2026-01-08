import { Notify } from '@flexisaf/flexibull2/build/notify';
import { ClassInformationRestControllerService } from 'generated';
import { useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export const AssignStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
};

const useClassAssign = ({ term_id }) => {
  const [loading, setLoading] = useState(false);

  const handleClassAssign = async (class_level_id, arm_id, status, callback) => {
    const payload = { class_level_id, arm_id, status, term_id };
    setLoading(true);
    try {
      await apiWrapper(() =>
        ClassInformationRestControllerService.updateClassInformationUsingPut({
          request: payload,
        }),
      );
      const msg = status === AssignStatus.ACTIVE ? 'assigned' : 'unassigned';
      Notify(`Class arm ${msg} successfully`, { status: 'success' });
      callback();
      setLoading(false);
    } catch (error) {
      handleError(error);
      setLoading(false);
    }
  };

  return {
    loading,
    handleClassAssign,
  };
};

export default useClassAssign;
