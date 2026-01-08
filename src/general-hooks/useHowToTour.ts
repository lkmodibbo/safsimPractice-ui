import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { selectSavedClasses } from 'redux/class-information/selectors';
import { fetchClassInformationByArmIDStart } from 'redux/configuration/actions';

interface IInformation {
  termId: string;
  armId: string;
  classLevelId: string;
  arm_name: string;
  level_name: string;
  level_short_name: string;
  levelOrder: number;
  frontendId: string;
  teacher_id: string;
  teacher_staff_id: string;
  photo: string;
  name: string;
  assistant_teacher_id: string;
  assistant_teacher_staff_id: string;
  assistant_photo: string;
  assistant_name: string;
  sessionId?: string;
}

const useHowToTour = () => {
  const [listOfClasses, setListOfClasses] = useState<IInformation[]>([]);
  const dispatch = useDispatch();
  const history = useNavigate();
  const savedClasses = useSelector(selectSavedClasses);

  const handleRedirect = () => {
    const data = {
      offset: 0,
      limit: 10,
      termId: savedClasses[0].termId,
      classLevelId: savedClasses[0].classLevelId,
      armId: savedClasses[0].armId,
    };

    dispatch(fetchClassInformationByArmIDStart(data, 'classes'));
    history(
      `/class-arm?arm=${savedClasses[0].armId}&level=${savedClasses[0].classLevelId}&term=${savedClasses[0].termId}&session=${savedClasses[0]?.sessionId}&activeTab=4`,
    );
  };

  return {
    handleRedirect,
    setListOfClasses,
  };
};

export default useHowToTour;
