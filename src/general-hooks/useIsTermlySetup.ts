import { useSelector } from 'react-redux';
import { selectSchoolInfo } from 'redux/configuration/selector';
import { BillingCycleEnum } from 'utils/types';

const useIsTermlySetup = () => {
  const { basic_school_information_dto } = useSelector(selectSchoolInfo);
  const billingCycle = basic_school_information_dto?.billing_cycle;
  const isTermly = billingCycle === BillingCycleEnum.TERMLY;
  return isTermly;
};

export default useIsTermlySetup;
