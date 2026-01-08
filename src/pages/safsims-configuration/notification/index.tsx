import { Box, PageTitle, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { SubscriptionCheckWrapper } from 'pages/plans/HigherPlanRequired';
import { subscriptionFeatures } from 'utils/utils';
import NotificationConfiguration from '../../notification-configuration';
// import HolidayEvents from './tabs/holidays-event';

const OtherConfig = () => {
  return (
    <Box pad="30px 36px">
      <PageTitle>
        <Text size={Theme.H6}>Messaging</Text>{' '}
      </PageTitle>

      <SubscriptionCheckWrapper code={subscriptionFeatures?.MESSAGING?.code}>
        <NotificationConfiguration />
      </SubscriptionCheckWrapper>
    </Box>
  );
};

export default OtherConfig;
