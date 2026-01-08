import { Notify } from '@flexisaf/flexibull2';
import { AttendanceConfigRestControllerService, UpdateAttendanceConfigRequest } from 'generated';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export const updateAttendanceConfig = async (payload: UpdateAttendanceConfigRequest) => {
  try {
    const response = await apiWrapper(() =>
      AttendanceConfigRestControllerService.updateAttendanceConfigUsingPut({
        request: payload,
      }),
    );

    Notify('Attendance Configuration Updated successfully', { status: 'success' });

    return { success: true, response };
  } catch (error) {
    handleError(error);
    return { success: false, response: null };
  }
};
