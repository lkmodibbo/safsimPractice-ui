import { SectionDto, SectionRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useGetSections = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [sections, setSections] = useState<SectionDto[]>([]);
  const [fetch, setFetch] = useState<number>(0);
  const refetch = () => setFetch(fetch + 1);

  const fetchClassSections = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() => SectionRestControllerService.getAllSectionsUsingGet());
      setSections(data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, []);

  useEffect(() => {
    fetchClassSections();
  }, [fetchClassSections, fetch]);

  return {
    sections,
    loadingSections: loading,
    refetchSections: refetch,
  };
};

export default useGetSections;
