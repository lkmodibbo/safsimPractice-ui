import { SubscriptionDto } from 'generated';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentSubscription, selectSchoolInfo } from 'redux/configuration/selector';

export type SubscriptionPermission =
  | 'ATTENDANCE'
  | 'CBT'
  | 'EXPENSES'
  | 'FEES_MANAGEMENT'
  | 'LESSON_PLAN'
  | 'MESSAGING'
  | 'PARENT_MANAGEMENT'
  | 'RESULT_MANAGEMENT'
  | 'STAFF_MANAGEMENT'
  | 'PAYROLL'
  | 'STUDENT_MANAGEMENT';

export const useSubscriptionCheck = (featureName: SubscriptionPermission) => {
  const [allowAccess, setAllowedAccess] = useState<boolean | undefined>(undefined);
  const currentSubscription = useSelector(selectCurrentSubscription) as SubscriptionDto;
  const { basic_school_information_dto } = useSelector(selectSchoolInfo);
  // const isSubscriptionUser = schoolInformation?.basic_school_information_dto?.on_subscription_plan;
  const isSubscriptionUser = true;

  const now = moment();

  useEffect(() => {
    if (
      (currentSubscription?.is_trial ||
        currentSubscription?.subscription_plan?.features?.includes(featureName) ||
        !isSubscriptionUser) &&
      !currentSubscription?.is_blocked
    ) {
      setAllowedAccess(true);
    } else {
      setAllowedAccess(false);
    }
  }, [
    allowAccess,
    basic_school_information_dto,
    currentSubscription?.subscription_plan?.features,
    featureName,
    isSubscriptionUser,
    currentSubscription?.is_trial,
    currentSubscription?.is_blocked,
  ]);

  return {
    access: allowAccess,
  };
};
