import { ClassInformationDto, ClassInformationRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { viewClassProfile } from 'redux/configuration/actions';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

interface IProps {
  classLevelId?: string;
  armId?: string;
  termId?: string;
}

const useClassInformationGet = ({ classLevelId, armId, termId }: IProps) => {
  const dispatch = useDispatch();
  const { loading, startLoading, stopLoading } = useLoading();
  const [classInfo, setClassInfo] = useState<ClassInformationDto>({});
  const [classInformationList, setClassInformationList] = useState<ClassInformationDto[]>([]);

  const fetchClassInfo = useCallback(
    async ({
      classLevelId,
      armId,
      termId,
      callback = () => {},
    }: {
      armId?: string;
      classLevelId?: string;
      sectionId?: string;
      termId?: string;
      callback?: () => void;
    }) => {
      startLoading();
      try {
        const data = await apiWrapper(() =>
          ClassInformationRestControllerService.getClassInformationByParamsUsingGet({
            classLevelId,
            armId,
            termId,
          }),
        );
        if (classLevelId && armId && termId) {
          setClassInfo(data.length ? data[0] : {});
          dispatch(viewClassProfile(data.length ? data[0] : {}));
        }
        setClassInformationList(data);
        stopLoading();
        callback();
      } catch (error) {
        stopLoading();
        setClassInfo({});
        handleError(error);
      }
    },
    [dispatch, startLoading, stopLoading],
  );

  useEffect(() => {
    if (classLevelId && armId && termId) {
      fetchClassInfo({
        classLevelId,
        armId,
        termId,
      });
    }
  }, [classLevelId, armId, termId, fetchClassInfo]);

  return {
    loading,
    classInfo,
    fetchClassInfo,
    classInformationList,
    setClassInformationList,
  };
};

export default useClassInformationGet;
