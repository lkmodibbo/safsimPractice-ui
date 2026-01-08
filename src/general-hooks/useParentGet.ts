import { ParentDto, ParentRestControllerService } from 'generated';
import { useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  id?: string;
}

const useParentGet = ({ id }: IProps) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [parent, setParent] = useState<ParentDto>({});
  const [fetch, setFetch] = useState(0);
  const refetch = () => setFetch((prev) => prev + 1);

  const fetchParent = async (id: string) => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        ParentRestControllerService.getParentUsingGet({
          parentId: id,
        }),
      );
      setParent(data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  };

  useEffect(() => {
    if (id) {
      fetchParent(id);
    }
  }, [id, fetch]);

  return {
    parent,
    loadingParent: loading,
    refetchParent: refetch,
  };
};

export default useParentGet;
