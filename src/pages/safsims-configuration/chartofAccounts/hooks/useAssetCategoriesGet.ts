import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import { AssetCategoryControllerService, AssetCategoryDto } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { school_id } from 'utils/constants';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  type?: 'CURRENT' | 'NON_CURRENT';
}

export const useAssetCategoriesGet = ({ type }: IProps) => {
  const [loading, setLoading] = useState(false);
  const [assetCategories, setAssetCategories] = useState<AssetCategoryDto[] | null>(null);
  const [fetch, setFetch] = useState<number>(0);
  const refetch = () => setFetch((prev) => prev + 1);

  const {
    limit,
    offset,
    setOffset,
    setLimit,
    totalElements,
    setPageable,
    page,
    pageOptions,
    searchText,
    debouncedSearchText,
    setSearchText,
  } = usePaginationWrapper();

  const fetchAssetCategories = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        AssetCategoryControllerService.getAssetCategoriesUsingGet({
          xTenantId: school_id,
          offset,
          limit,
          search: debouncedSearchText,
          type,
        }),
      );
      setAssetCategories(data?.content || []);
      setPageable(data);
      setLoading(false);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearchText, limit, offset, type, setPageable]);

  useEffect(() => {
    fetchAssetCategories();
  }, [fetchAssetCategories, fetch]);

  return {
    loading,
    fetchAssetCategories,
    assetCategories,
    refetch,
    limit,
    offset,
    setOffset,
    setLimit,
    totalElements,
    setPageable,
    page,
    pageOptions,
    searchText,
    debouncedSearchText,
    setSearchText,
  };
};

export const useAllAssetCategoriesGet = () => {
  const [loading, setLoading] = useState(false);
  const [assetCategories, setAssetCategories] = useState<AssetCategoryDto[] | null>(null);

  const fetchAssetCategories = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        AssetCategoryControllerService.getAssetCategoriesUsingGet({
          xTenantId: school_id,
          offset: 0,
          limit: -1,
        }),
      );
      setAssetCategories(data?.content || []);
      setLoading(false);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAssetCategories();
  }, [fetchAssetCategories]);

  return {
    loading,
    fetchAssetCategories,
    assetCategories,
  };
};
