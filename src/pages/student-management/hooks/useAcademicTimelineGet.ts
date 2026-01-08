import { AcademicTimeLineProjection, AcademicTimelineRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  id: string;
}

const useAcademicTimelineGet = ({ id }: IProps) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [academicTimeline, setAcademicTimeline] = useState<AcademicTimeLineProjection[]>([]);

  const fetchAcademicTimeLine = useCallback(async (id) => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        AcademicTimelineRestControllerService.getAcademicTimelineUsingGet({
          studentId: id,
        }),
      );
      setAcademicTimeline(data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, []);

  useEffect(() => {
    if (id) {
      fetchAcademicTimeLine(id);
    }
  }, [id, fetchAcademicTimeLine]);

  return {
    academicTimeline,
    loadingAcademicTimeline: loading,
  };
};

export default useAcademicTimelineGet;
