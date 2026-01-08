import { Notify } from '@flexisaf/flexibull2';
import { SubjectRestControllerService } from 'generated';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { getLevelSubjectsStart } from 'redux/subjects/actions';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useAssignMultiSubjectsHook = () => {
  const [loading, setLoading] = useState(false);
  const [closeModal, setCloseModal] = useState(false);
  const [error, setError] = useState('');

  const dispatch = useDispatch();

  const assignMultipleSubjects = async (data, callback) => {
    setLoading(true);
    try {
      await apiWrapper(() =>
        SubjectRestControllerService.assignSubjectsToTeacherUsingPost({
          request: data,
        }),
      );
      Notify('Subjects Assigned succesfully', {
        position: 'top-right',
      });
      setLoading(false);
      callback?.();
      setCloseModal(true);
    } catch (err) {
      const error = handleError(err);
      setError(error?.message);
      setLoading(false);
    }
  };

  return {
    loading,
    assignMultipleSubjects,
    closeModal,
    error,
  };
};

export default useAssignMultiSubjectsHook;
