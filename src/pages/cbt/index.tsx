import { Box, Loader, PageTitle, Tabs, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useSubscriptionDetail from 'general-hooks/useSubscriptionDetail';
import { HigherPlanRequired } from 'pages/plans/HigherPlanRequired';
import { useEffect, useState } from 'react';
import { getUrlParam, subscriptionFeatures } from 'utils/utils';
import Exams from './tabs/exams';
import QuestionBank from './tabs/questionBank';
import CBTResults from './tabs/results';

const CBT = () => {
  const [activeTab, setActiveTab] = useState<number>(0);
  const [reloadTabs, setReload] = useState<boolean>(false);
  const tab = getUrlParam('activeTab');

  const { checkSubscriptionPermission } = useSubscriptionDetail();

  const handleReload = () => {
    setReload(true);
    setTimeout(() => {
      setReload(false);
    }, 1000);
  };

  useEffect(() => {
    if (tab) {
      setActiveTab(parseInt(tab));
      handleReload();
    }
  }, [tab]);

  if (!checkSubscriptionPermission('CBT')) {
    return (
      <HigherPlanRequired
        featureName={subscriptionFeatures?.CBT_EXAMS?.name}
        featureDescription={subscriptionFeatures?.CBT_EXAMS?.description}
      />
    );
  }

  return (
    <Box pad="30px 36px">
      <PageTitle>
        <Text bold title="CBT" size={Theme.H6}>
          CBT
        </Text>
      </PageTitle>
      {reloadTabs ? (
        <Box pad="150px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : (
        <Tabs activeTab={activeTab} padContent="35px 0 0 0">
          <Box label="Question bank" persist={false}>
            <QuestionBank />
          </Box>
          <Box label="Exams" persist={false}>
            <Exams />
          </Box>
          <Box label="Results" persist={false}>
            <CBTResults />
          </Box>
        </Tabs>
      )}
    </Box>
  );
};

export default CBT;
