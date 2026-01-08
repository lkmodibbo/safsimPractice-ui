import { Box, PageTitle, Tabs, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useActiveTab from 'general-hooks/useActiveTab';
import { useSelector } from 'react-redux';
import { select_school_admin, select_super_admin } from 'redux/privileges/selectors';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import ApprovedLessonPlans from './approved-lesson-plans';
import LessonPlanConfig from './lesson-plan-admin/lesson-plan-config';
import SavedTemplates from './lesson-plan-admin/saved-templates';
import MyLessonPlans from './my-lesson-plans';
import ReviewApprovals from './review-approvals';

import { SubscriptionCheckWrapper } from 'pages/plans/HigherPlanRequired';
import { subscriptionFeatures } from 'utils/utils';

const LessonPlanDashboard = () => {
  const padding = useBreakpointValue({ base: '30px 20px', md: '30px 36px' });
  const { activeTab, reloadTabs } = useActiveTab();

  const superAdmin = useSelector(select_super_admin);
  const schoolAdmin = useSelector(select_school_admin);

  return (
    <>
      <Box pad={padding}>
        <PageTitle>
          <Text bold size={Theme.H6}>
            {' '}
            Lesson Plan{' '}
          </Text>
        </PageTitle>
        <SubscriptionCheckWrapper code={subscriptionFeatures?.LESSON_PLAN?.code}>
          <>
            {!reloadTabs && (
              <Tabs padContent="35px 0 0 0" activeTab={activeTab}>
                {(superAdmin || schoolAdmin) && (
                  <Box label="Configuration" persist={false}>
                    <LessonPlanConfig />
                  </Box>
                )}
                {(superAdmin || schoolAdmin) && (
                  <Box label="Saved Templates" persist={false}>
                    <SavedTemplates />
                  </Box>
                )}
                <Box label="My Lesson Plans" persist={false}>
                  <MyLessonPlans />
                </Box>
                <Box label="Awaiting Approvals" persist={false}>
                  <ReviewApprovals />
                </Box>
                <Box label="Approved Lesson Plans" persist={false}>
                  <ApprovedLessonPlans />
                </Box>
              </Tabs>
            )}
          </>
        </SubscriptionCheckWrapper>
      </Box>
    </>
  );
};

export default LessonPlanDashboard;
