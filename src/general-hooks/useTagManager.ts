import { useSelector } from 'react-redux';
import { selectSchoolInfo } from 'redux/configuration/selector';
import { selectCurrentUser } from 'redux/users/selectors';
import { pushEvent } from 'utils/utils';

const useTagManager = () => {
  const schoolInfo = useSelector(selectSchoolInfo);
  const info = schoolInfo?.basic_school_information_dto;
  const user = useSelector(selectCurrentUser);

  const submitPushEvent = (event, role) => {
    pushEvent(event, {
      user_id: role === 'PARENT' ? user?.parent_id : user?.id,
      organisation: info?.school_id,
      user_role: role,
    });
  };

  return {
    submitPushEvent,
  };
};

export default useTagManager;
