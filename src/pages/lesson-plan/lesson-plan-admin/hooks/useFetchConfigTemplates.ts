import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import { LessonPlanTemplateDto, LessonPlanTemplateRestControllerService } from 'generated';
import { useEffect, useState } from 'react';
import { useDebounce } from 'use-debounce';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  callback?: () => void;
}

const useFetchConfigTemplates = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [data, setData] = useState<LessonPlanTemplateDto[]>([]);
  const [search, setSearch] = useState<string>('');
  const [debouncedSearchText] = useDebounce(search, 300);

  const { limit, setOffset, setLimit, totalElements, page, pageOptions, offset, setPageable } =
    usePaginationWrapper();

  const fetchConfigTemplates = async () => {
    setLoading(true);
    try {
      const response = await apiWrapper(() =>
        LessonPlanTemplateRestControllerService.findAllUsingGet2({
          offset,
          limit,
          searchTerm: debouncedSearchText,
        }),
      );
      setLoading(false);
      setData(response?.content || []);
      setPageable(response);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  };

  useEffect(() => {
    fetchConfigTemplates();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offset, limit, debouncedSearchText]);

  return {
    fetchConfigTemplates,
    loading,
    ConfigTemplates: data,
    limit,
    setOffset,
    setLimit,
    totalElements,
    page,
    pageOptions,
    setPageable,
    setSearch,
  };
};

export default useFetchConfigTemplates;
