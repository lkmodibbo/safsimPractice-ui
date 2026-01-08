import { Notify } from '@flexisaf/flexibull2';
import { ClassMemberRestControllerService, ManualPromotionRequest } from 'generated';
import { useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  callback?: () => void;
}

const usePromoteStudents = ({ callback }: IProps) => {
  const [loading, setLoading] = useState<boolean>(false);

  const promoteStudents = async (request: ManualPromotionRequest) => {
    try {
      setLoading(true);
      await apiWrapper(() =>
        ClassMemberRestControllerService.manuallyPromoteUsingPost({
          manualPromotionRequest: request,
        }),
      );
      setLoading(false);
      callback?.();
      Notify('Students promoted successfully.', { status: 'success' });
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  };

  return {
    promoteStudents,
    loading,
  };
};

export default usePromoteStudents;
