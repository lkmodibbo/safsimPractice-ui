import {
  AssignStudentToSubCollaboratorRequest,
  CollaboratorDto,
  CollaboratorRestControllerService,
  CreateSubCollaboratorRequest,
  SubCollaboratorDto,
  UpdateSubCollaboratorRequest,
} from 'generated';
import { useCallback, useState } from 'react';
import { handleError } from 'utils/utils';

import { Notify } from '@flexisaf/flexibull2';
import { apiWrapper } from 'utils/http-client';

export const useCollaborator = () => {
  const [loadingFetch, setLoadingFetch] = useState(false);
  const [loadingSave, setLoadingSave] = useState(false);
  const [content, setContent] = useState<CollaboratorDto[]>([]);

  const fetchCollaboratorGet = useCallback(async () => {
    setLoadingFetch(true);
    try {
      // #TODO : await API call to fetch list of collaborator
      const response = await apiWrapper(() =>
        CollaboratorRestControllerService.getAllCollaboratorsUsingGet(),
      );
      setContent(response);
      setLoadingFetch(false);
    } catch (error) {
      setContent([]);
      setLoadingFetch(false);
      handleError(error);
    }
  }, []);

  const saveCollaboratorPost = useCallback(async (payload: CollaboratorDto) => {
    setLoadingSave(true);
    try {
      const response = await apiWrapper(() =>
        CollaboratorRestControllerService.createCollaboratorUsingPost({
          dto: payload,
        }),
      );
      Notify(`Successfully created a new Sub Collaborator.`, {
        status: 'success',
        position: 'top-right',
      });
      setLoadingSave(false);
      return { success: true };
    } catch (error) {
      setContent([]);
      setLoadingSave(false);
      handleError(error);
      return { success: false };
    }
  }, []);

  return {
    loadingFetch,
    fetchCollaboratorGet,
    collaboratorList: content,
    loadingSave,
    saveCollaboratorPost,
  };
};

export const useSubCollaborator = () => {
  const [loadingFetch, setLoadingFetch] = useState(false);
  const [loadingSave, setLoadingSave] = useState(false);
  const [loadingDelete, setLoadingDelete] = useState(false);
  const [content, setContent] = useState<SubCollaboratorDto[]>([]);
  const [singleContent, setSingleContent] = useState<SubCollaboratorDto>({});

  const fetchSubCollaboratorGet = useCallback(async () => {
    setLoadingFetch(true);
    try {
      // #TODO : await API call to fetch list of collaborator
      const response = await apiWrapper(() =>
        CollaboratorRestControllerService.getSubCollaboratorsUsingGet(),
      );
      setContent(response);
      setLoadingFetch(false);
    } catch (error) {
      setContent([]);
      setLoadingFetch(false);
      handleError(error);
    }
  }, []);

  const fetchSingleSubCollaboratorGet = useCallback(
    async (payload: { subCollaboratorId: string; termId: string }) => {
      setLoadingFetch(true);
      try {
        const response = await apiWrapper(() =>
          CollaboratorRestControllerService.getSubCollaboratorUsingGet(payload),
        );
        setSingleContent(response);
        setLoadingFetch(false);
      } catch (error) {
        setSingleContent({});
        setLoadingFetch(false);
        handleError(error);
      }
    },
    [],
  );

  const saveSubCollaboratorPost = useCallback(
    async (payload: CreateSubCollaboratorRequest) => {
      setLoadingSave(true);
      try {
        const response = (await apiWrapper(() =>
          CollaboratorRestControllerService.createSubCollaboratorsUsingPost({
            request: payload,
          }),
        )) as SubCollaboratorDto;
        setLoadingSave(false);
        setContent([response, ...content]);
        Notify(`Successfully created a new Sub Collaborator.`, {
          status: 'success',
          position: 'top-right',
        });
        return { success: true };
      } catch (error) {
        setContent([]);
        setLoadingSave(false);
        handleError(error);
        return { success: false };
      }
    },
    [content],
  );

  const editSubCollaboratorPost = useCallback(
    async (payload: UpdateSubCollaboratorRequest) => {
      setLoadingSave(true);
      try {
        const response = (await apiWrapper(() =>
          CollaboratorRestControllerService.updateSubCollaboratorsUsingPut({
            request: payload,
          }),
        )) as SubCollaboratorDto;
        setLoadingSave(false);
        setContent([response, ...content]);
        Notify(`Successfully edited a Sub Collaborator.`, {
          status: 'success',
          position: 'top-right',
        });
        return { success: true };
      } catch (error) {
        setContent([]);
        setLoadingSave(false);
        handleError(error);
        return { success: false };
      }
    },
    [content],
  );
  const assignSubCollaboratorPut = useCallback(
    async (payload: AssignStudentToSubCollaboratorRequest) => {
      setLoadingSave(true);
      try {
        const response = (await apiWrapper(() =>
          CollaboratorRestControllerService.assignSubCollaboratorUsingPost({
            request: payload,
          }),
        )) as SubCollaboratorDto;
        setLoadingSave(false);

        Notify(`Successfully updated the student list.`, {
          status: 'success',
          position: 'top-right',
        });
        return { success: true };
      } catch (error) {
        // setContent([]);
        setLoadingSave(false);
        handleError(error);
        return { success: false };
      }
    },
    [],
  );

  const deleteSubCollaborator = ({ id, callback }: { id: string; callback?: () => void }) => {
    setLoadingDelete(true);
    try {
      apiWrapper(() =>
        CollaboratorRestControllerService.deleteSubCollaboratorsUsingDelete({
          id: id,
        }),
      ).then(() => {
        Notify(`Successfully deleted the sub collaborator item.`, {
          status: 'success',
          position: 'top-right',
        });
        setLoadingDelete(false);
        callback?.();
      });
    } catch (error) {
      setLoadingDelete(false);
      handleError(error);
    }
  };

  return {
    loadingFetch,
    fetchSubCollaboratorGet,
    subCollaboratorList: content,
    loadingSave,
    saveSubCollaboratorPost,
    editSubCollaboratorPost,
    fetchSingleSubCollaboratorGet,
    singleSubCollaborator: singleContent,
    assignSubCollaboratorPut,
    loadingDelete,
    deleteSubCollaborator,
  };
};
