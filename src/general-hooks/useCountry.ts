import { useSelector } from 'react-redux';
import { selectSchoolInfo } from 'redux/configuration/selector';

const useCountry = () => {
  const { basic_school_information_dto } = useSelector(selectSchoolInfo);

  const country = basic_school_information_dto?.country;

  return country;
};

export default useCountry;
