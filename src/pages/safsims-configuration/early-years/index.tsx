import { Box, Loader, Spacer, Tabs } from '@flexisaf/flexibull2';
import Chat from 'assets/Chat.svg';
import InforBubble from 'components/alert/InforBubble';
import { Theme } from 'config/theme';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectEarlyYearsActiveTab } from 'redux/users/selectors';
import Rating from './tabs/ratings';
import Traits from './tabs/traits';

const EarlyYearsGradingFormat = () => {
  const earlyYearsActiveTab = useSelector(selectEarlyYearsActiveTab);
  const [activeTab, setActiveTab] = useState(earlyYearsActiveTab);
  const [reloadForOnboarding, setReload] = useState<boolean>(false);

  const handleReload = () => {
    setReload(true);
    setTimeout(() => {
      setReload(false);
    }, 1000);
  };

  useEffect(() => {
    setActiveTab(earlyYearsActiveTab);
    if (earlyYearsActiveTab >= 0) {
      handleReload();
    }
  }, [earlyYearsActiveTab]);

  return (
    <Box margin="20px 0" bgColor={Theme.PrimaryFade}>
      <InforBubble
        // icon="saf-information"
        img={Chat}
        header="Explainer"
        info="Early years assessment let teachers evaluate early years pupils based on various goals set at the beginning of the term. Here, you set specific targets or objectives for each subject, and teachers check how well pupils meet these goals."
      />
      <Spacer space={30} />
      {reloadForOnboarding ? (
        <Box pad="150px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : (
        <Tabs
          mode="segmented"
          highlightColor={Theme.PrimaryColor}
          color={Theme.PrimaryColor}
          labelColor={Theme.PrimaryColor}
          padContent="10px 0"
          activeTab={activeTab}
        >
          <div
            // @ts-ignore
            label="Assessments"
            persist={false}
          >
            <Traits />
          </div>
          <div
            // @ts-ignore
            label="Rating"
            persist={false}
          >
            <Rating />
          </div>
        </Tabs>
      )}
    </Box>
  );
};

export default EarlyYearsGradingFormat;
