import { Notify } from '@flexisaf/flexibull2';
import { BasicSchoolInformationDto, BasicSchoolInformationRestControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export const useSchoolInfoPut = () => {
  const [loading, setLoading] = useState<boolean>(false);

  const updateSchool = useCallback(async (payload: BasicSchoolInformationDto) => {
    setLoading(true);
    try {
      const response = await apiWrapper(() =>
        BasicSchoolInformationRestControllerService.updateSchoolInformationUsingPut({
          schoolInformationDto: payload,
        }),
      );

      Notify(`Currency is successfully saved`, {
        status: 'success',
        position: 'top-right',
      });
      setLoading(false);
      return { success: true, response };
    } catch (error) {
      setLoading(false);
      handleError(error);
      return { success: false, error };
    }
  }, []);

  return {
    loadingUpdate: loading,
    updateSchool,
  };
};
