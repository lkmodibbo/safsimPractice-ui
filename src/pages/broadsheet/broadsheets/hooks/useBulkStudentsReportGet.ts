import { StudentReportResponse, StudentResultRestControllerService } from 'generated';
import { useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

interface IProps {
  armId: string;
  classLevelId: string;
  termId: string;
  resultConfigId: string;
  includeUnapproved?: boolean;
}

const useBulkStudentsReportGet = () => {
  const { startLoading, stopLoading, loading } = useLoading();
  const [bulkStudentsData, setBroadsheetData] = useState<StudentReportResponse[]>([]);

  const fetchBulkStudentReport = async ({
    armId,
    classLevelId,
    termId,
    resultConfigId,
    includeUnapproved,
  }: IProps) => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        StudentResultRestControllerService.getStudentsResultReportsUsingGet({
          armId,
          classLevelId,
          termId,
          resultConfigId,
          includeUnapproved,
        }),
      );
      setBroadsheetData(data);
      stopLoading();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  return {
    fetchBulkStudentReport,
    loading,
    bulkStudentsData,
  };
};

export default useBulkStudentsReportGet;
