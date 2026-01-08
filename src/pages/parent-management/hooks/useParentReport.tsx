import useCurrentTermGet from 'general-hooks/useCurrentTermGet';
import { ParentDto, ParentRestControllerService } from 'generated';
import { useCallback, useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export const useParentReport = () => {
  const [loadingParentReport, setLoadingParentReport] = useState<boolean>(false);
  const [allParent, setAllParent] = useState<ParentDto[]>([]);
  const [currentTermParents, setCurrentTermParents] = useState<ParentDto[]>([]);

  const parentListElementRef = useRef(null);
  const parentLinkChildrenRef = useRef(null);

  const { currentTerm } = useCurrentTermGet();

  const handleDowload = useReactToPrint({
    content: () => parentListElementRef.current || null,
  });

  const handleDownloadParentLinkChildren = useReactToPrint({
    content: () => parentLinkChildrenRef.current || null,
  });

  const getAllParent = useCallback(async (callback?: () => void) => {
    setLoadingParentReport(true);
    try {
      const parents = await apiWrapper(() =>
        ParentRestControllerService.getAllParentUsingGet({
          limit: -1,
          offset: 0,
        }),
      );
      setAllParent(parents?.content ?? []);
      callback?.();

      return { parents: parents?.content as ParentDto[] };
    } catch (error) {
      handleError(error);

      return { parents: [] };
    }
  }, []);

  const getAllParentsByTerm = useCallback(
    async (callback?: () => void) => {
      setLoadingParentReport(true);
      try {
        const parents = await apiWrapper(() =>
          ParentRestControllerService.getParentsByTermUsingGet({
            termId: currentTerm?.term_id as string,
          }),
        );

        const uniqueParentsMap = new Map<string, ParentDto>();
        (parents ?? []).forEach((parent) => {
          if (parent.parent_id && !uniqueParentsMap.has(parent.parent_id)) {
            uniqueParentsMap.set(parent.parent_id, parent);
          }
        });

        const uniqueParents = Array.from(uniqueParentsMap.values());

        setCurrentTermParents(uniqueParents);
        callback?.();

        return { parents: uniqueParents };
      } catch (error) {
        handleError(error);
        return { parents: [] };
      }
    },
    [currentTerm?.term_id],
  );

  return {
    loadingParentReport,
    allParent,
    parentListElementRef,
    parentLinkChildrenRef,
    setLoadingParentReport,
    getAllParent,
    handleDowload,
    handleDownloadParentLinkChildren,
    getAllParentsByTerm,
    currentTermParents,
  };
};
