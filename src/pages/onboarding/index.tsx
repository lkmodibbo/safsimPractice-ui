import { Box, Spacer, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { lighten } from 'polished';
import { useState } from 'react';

import MADRASA_LOGO from 'assets/logo-madrasa.png';
import LOGO from 'assets/safsims.svg';
import useSchoolType from 'general-hooks/useSchoolType';
import { DefaultClassLevelRequest, DefaultTermRequest } from 'generated';
import { Step1 } from './Step1';
import { Step2 } from './Step2';
import { Step3 } from './Step3';
import { useOnBoardingAuto } from './hooks/useOnBoardingAuto';

const TabTitle = ({
  active,
  index,
  title,
  onClick,
}: {
  active: boolean;
  index: number;
  title: string;
  onClick?: () => void;
}) => {
  return (
    <Text
      style={{ cursor: onClick ? 'pointer' : 'unset' }}
      bold={active}
      color={active ? Theme.PrimaryColor : Theme.PrimaryFontColor}
      onClick={onClick ? () => onClick() : () => {}}
    >
      <span
        style={{
          border: `0.5px solid ${active ? Theme.PrimaryColor : Theme.PrimaryBorderColor}`,
          margin: '0 10px 0  0',
          padding: '5px 8px',
          borderRadius: '50%',
          background: active ? 'unset' : lighten(0.1, Theme.PrimaryGrey),
        }}
      >
        {index}
      </span>{' '}
      {title}
    </Text>
  );
};

const OnBoarding = () => {
  const { isMadrasa } = useSchoolType();
  const [activeTab, setActiveTab] = useState(1);

  const [data, setData] = useState<any>({});

  const onNext = (formData) => {
    setData((prev) => ({ ...prev, ...formData }));
    setActiveTab((prev) => prev + 1);
  };

  const goBack = () => {
    setActiveTab((prev) => prev - 1);
  };

  const { loading, postOnboardingAuto } = useOnBoardingAuto();

  const onFinish = async (formData) => {
    const payload: {
      arm_names?: Array<string>;
      class_level_requests: Array<DefaultClassLevelRequest>;
      create_arms?: boolean;
      term_request: DefaultTermRequest;
    } = {
      arm_names: [],
      create_arms: Object.entries(data?.arms).length < 1 ? false : true,
      term_request: {
        end_date: formData?.rangeDate?.end,
        session_id: formData?.session?.id,
        start_date: formData?.rangeDate?.start,
        term_definition_id: formData?.term?.id,
      },
      class_level_requests: [],
    };

    let armList: string[] = [];
    Object.values(data?.arms ?? {})?.forEach((arms) => (armList = arms as string[]));
    payload['arm_names'] = armList;

    const classLevelList: DefaultClassLevelRequest[] = [];
    let orderCount = 0;
    const groupArray: any[] = Object.values(data?.classLevel) ?? [];
    groupArray
      ?.sort((a, b) => a.order - b?.order)
      ?.forEach((item) => {
        item?.levels
          ?.sort((a, b) => a?.order - b?.order)
          ?.map((level) => {
            orderCount = orderCount + 1;
            classLevelList.push({
              early_years: level?.early_years,
              name: level?.name,
              order: orderCount,
              short_name: level?.short_name,
            });
          });
      });
    payload['class_level_requests'] = classLevelList;

    await postOnboardingAuto(payload);
  };

  return (
    <Box
      pad="20px 0"
      style={{
        width: '100%',
        height: '100vh',
        position: 'fixed',
        top: '0',
        left: '0',
        zIndex: 1100,
        background: '#FFF',
        overflowY: 'scroll',
      }}
    >
      <Box display="flex">
        <img
          alt="logo"
          src={isMadrasa ? MADRASA_LOGO : LOGO}
          height="50px"
          style={{ margin: '0 auto' }}
        />
      </Box>

      <Box pad="15px 0" align="center">
        <Text size="24px" bold>
          Onboarding
        </Text>
        <Spacer />
        <Text>Help you setup what you need to get started in 3 simple steps.</Text>
      </Box>

      <Box pad="20px" align="center" background={'#f0f0f0'}>
        <TabTitle
          index={1}
          title="Set Class Level"
          active={activeTab === 1}
          onClick={activeTab > 1 ? () => setActiveTab(1) : () => {}}
        />
        <span>
          <i className="saf-arrow-right-3" style={{ padding: '0 10px' }} />
        </span>
        <TabTitle
          index={2}
          title="Set Class Arms"
          active={activeTab === 2}
          onClick={activeTab > 2 ? () => setActiveTab(2) : () => {}}
        />
        <span>
          <i className="saf-arrow-right-3" style={{ padding: '0 10px' }} />
        </span>
        <TabTitle index={3} title="Configure Session & Term" active={activeTab === 3} />
      </Box>

      <Box pad="20px" display="flex">
        {activeTab === 1 && (
          <Box margin="0 auto" style={{ maxWidth: '700px', width: '100%' }}>
            <Step1 onNext={onNext} data={data} />
          </Box>
        )}
        {activeTab === 2 && (
          <Box margin="0 auto" style={{ maxWidth: '700px', width: '100%' }}>
            <Step2 onNext={onNext} data={data} goBack={goBack} />
          </Box>
        )}
        {activeTab === 3 && (
          <Box margin="0 auto" style={{ maxWidth: '400px', width: '100%' }}>
            <Step3 onFinish={onFinish} loading={loading} goBack={goBack} />
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default OnBoarding;
