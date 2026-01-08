import { useSelector } from 'react-redux';
import { selectSchoolInfo } from 'redux/configuration/selector';

const useCurrency = () => {
  const { basic_school_information_dto } = useSelector(selectSchoolInfo);
  const currency: 'NGN' | 'USD' | 'AUD' | 'GBP' | 'PES' =
    basic_school_information_dto?.currency ?? 'NGN';
  return currency;
};

export default useCurrency;
