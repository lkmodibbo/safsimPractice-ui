import { StaffDto, StaffRestControllerService } from 'generated';
import { useCallback, useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export const useStaffReport = ({ activeStatus, staffType }) => {
  const [loadingReport, setLoadingReport] = useState<boolean>(false);
  const [allStaff, setAllStaff] = useState<StaffDto[]>([]);

  const staffListElementRef = useRef(null);

  const handleDowload = useReactToPrint({
    content: () => staffListElementRef.current || null,
  });

  const getAllStaff = useCallback(
    async (callback?: () => void) => {
      setLoadingReport(true);
      try {
        const staffs = await apiWrapper(() =>
          StaffRestControllerService.getAllStaffUsingGet({
            limit: -1,
            offset: 0,
            search: ' ',
            activeStatus,
            staffType,
          }),
        );

        const staffList = staffs?.content || [];
        setAllStaff(staffList);

        callback?.();
        return { staffs: staffList };
      } catch (error) {
        handleError(error);
        setAllStaff([]);
        return { staffs: [] };
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [staffType, activeStatus],
  );

  return {
    loadingReport,
    allStaff,
    staffListElementRef,
    staffType,
    setLoadingReport,
    getAllStaff,
    handleDowload,
  };
};
