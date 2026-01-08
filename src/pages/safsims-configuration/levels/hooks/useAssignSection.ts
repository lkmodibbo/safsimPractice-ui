import { Notify } from '@flexisaf/flexibull2';
import { ClassLevelRestControllerService } from 'generated';
import { useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  classLevelId: string;
  sectionId: string;
}

const useAssignSection = () => {
  const [loading, setLoading] = useState<boolean>(false);

  const assignLeveltoSection = async (payload: IProps, callback?: () => void) => {
    setLoading(true);
    try {
      await apiWrapper(() =>
        ClassLevelRestControllerService.addClassLevelToSectionUsingPut(payload),
      );
      setLoading(false);
      callback?.();
      Notify('Class level successfully added to section.', { status: 'success' });
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  };

  return {
    assignLeveltoSection,
    loading,
  };
};

export default useAssignSection;
