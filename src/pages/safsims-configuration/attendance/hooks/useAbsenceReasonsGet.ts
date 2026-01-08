import { AbsenceReasonControllerService, AbsenceReasonDto } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useAbsenceReasonDataGet = () => {
  const [loading, setLoading] = useState(false);
  const [absenceData, setAbsenceData] = useState<AbsenceReasonDto[] | null>(null);
  const [fetch, setFetch] = useState<number>(0);
  const refetch = () => setFetch((prev) => prev + 1);

  const fetchAbsenceReasons = useCallback(async () => {
    setLoading(true);
    try {
      const response: AbsenceReasonDto[] = await apiWrapper(() =>
        AbsenceReasonControllerService.findAllUsingGet(),
      );
      setAbsenceData([...response]);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAbsenceReasons();
  }, [fetchAbsenceReasons, fetch]);

  return {
    loading,
    fetchAbsenceReasons,
    absenceData,
    refetch,
  };
};

export default useAbsenceReasonDataGet;
