import { Notify } from '@flexisaf/flexibull2';
import {
  AttendanceConfigDto,
  AttendanceConfigRestControllerService,
  UpdateAttendanceConfigRequest,
} from 'generated';
import { useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useAttendanceConfig = ({
  classLevelId,
  termId,
}: {
  classLevelId: string | undefined;
  termId: string | undefined;
}) => {
  const [refreshValue, setRefreshValue] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [updateLoading, setUpdateLoading] = useState<boolean>(false);
  const [attendanceConfig, setAttendanceConfig] = useState<AttendanceConfigDto | undefined>(
    undefined,
  );

  const refresh = () => setRefreshValue((val) => val + 1);

  useEffect(() => {
    const fetchConfiguration = async () => {
      setIsLoading(true);

      try {
        const respons = await apiWrapper(() =>
          AttendanceConfigRestControllerService.getAttendanceConfigForClassLevelUsingGet({
            classLevelId: classLevelId as string,
            termId: termId as string,
          }),
        );
        setIsLoading(false);
        setAttendanceConfig(respons);
      } catch (error) {
        setIsLoading(false);
        handleError(error);
      }
    };

    if (classLevelId && termId) {
      fetchConfiguration();
    }
  }, [classLevelId, termId, refreshValue]);

  const updateAttendanceConfigUsingPut = async ({
    payload,
  }: {
    payload: UpdateAttendanceConfigRequest;
  }) => {
    setUpdateLoading(true);

    try {
      const response = await apiWrapper(() =>
        AttendanceConfigRestControllerService.updateAttendanceConfigUsingPut({
          request: payload,
        }),
      );

      setUpdateLoading(false);
      refresh();

      Notify('Attendance Configuration Updated successfully', { status: 'success' });

      return { success: true, respons: response };
    } catch (error) {
      handleError(error);
    }

    return { success: false, respons: [] };
  };

  return {
    loadingConfig: isLoading,
    loadingUpdateConfig: updateLoading,
    attendanceConfig,
    updateAttendanceConfigUsingPut,
  };
};

export default useAttendanceConfig;
