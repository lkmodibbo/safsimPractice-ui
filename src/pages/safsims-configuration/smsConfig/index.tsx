import { Box, Button, Input, Loader, Notify, ProgressBar, Text } from '@flexisaf/flexibull2';
import EmptyFees from 'assets/emptyFees.svg';
import BreadCrumbs from 'components/breadcrumb';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import useSchoolInfoGet from 'general-hooks/useSchoolInfoGet';
import { SmsConfigurationProjection } from 'generated';
import { useEffect, useState } from 'react';
import { useSmsConfiguration } from './hooks/useSmsConfig';

const SmsCard = ({ item }: { item: SmsConfigurationProjection }) => {
  const [userId, setUserId] = useState(item?.account_sid);
  const [userKey, setUserKey] = useState(item?.api_key);

  const { postSmsConfiguration, loadingSave, putSmsConfigActive } = useSmsConfiguration();

  const onSubmit = async () => {
    if (userId && userKey) {
      if (userKey !== item?.api_key) {
        const { success } = await postSmsConfiguration({
          account_sid: userId,
          api_key: userKey,
          sms_config_id: item?.id,
          sms_provider: item?.sms_provider_name,
        });
      }
    } else {
      Notify(
        `API USER ${item?.sms_provider_name === 'CLICK_SEND' ? 'NAME' : 'ID'} & KEY are required`,
        { status: 'info' },
      );
    }
  };

  return (
    <Box pad="">
      <Box
        pad="10px"
        style={{
          border: `0.5px solid ${Theme.PrimaryBorderColor}`,
          borderRadius: Theme.SecondaryRadius,
          boxShadow: item?.default ? `0 0 2px 4px ${Theme.PrimaryGreen}40` : 'none',
        }}
      >
        <Box
          pad="0 0 10px 0"
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
        >
          <Text size="18px">
            <i className="saf-message-text" /> {item?.sms_provider_name?.replace('_', ' ')}
          </Text>
          {item?.account_sid && (
            <>
              {item?.default ? (
                <span
                  style={{
                    border: `0.5px solid ${Theme.PrimaryBorderColor}`,
                    borderRadius: Theme.SecondaryRadius,
                    padding: '5px',
                  }}
                >
                  <i className="saf-shield-tick" style={{ color: Theme.PrimaryGreen }} /> Active
                </span>
              ) : (
                <Button pale onClick={() => item.id && putSmsConfigActive(item.id)}>
                  Set as default
                </Button>
              )}
            </>
          )}
        </Box>
        <Box
          pad="50px 10px 10px 10px"
          style={{
            border: `0.5px solid ${Theme.PrimaryBorderColor}`,
            borderRadius: Theme.SecondaryRadius,
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          <Text block> Remaining SMS Units</Text>
          <Text block size="24px">
            {item?.balance ?? 0}
          </Text>
          <ProgressBar
            height="5px"
            value={45}
            color={item?.default ? Theme.PrimaryGreen : Theme.PrimaryBorderColor}
            style={{ height: '5px', marginRight: '10px' }}
          />{' '}
        </Box>
        <Box pad="10px 0 0 0">
          <Box
            pad="0 0 2px 0"
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
          >
            <Text>API User {item?.sms_provider_name === 'CLICK_SEND' ? `Name` : `ID`}</Text>
            <Input
              type="text"
              value={userId}
              onChange={(e) => setUserId(e?.target?.value)}
              placeholder="Enter value here"
              style={{ border: 'none' }}
            />
          </Box>
          <Box
            pad="2px 0 0 0"
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
          >
            <Text>API User Key</Text>
            <Input
              type="text"
              value={userKey}
              onChange={(e) => setUserKey(e?.target?.value)}
              placeholder="Enter value here"
              style={{ border: 'none' }}
            />
          </Box>
        </Box>
      </Box>
      {item?.sms_provider_name === 'CLICK_SEND' ? (
        <Box
          pad="10px"
          margin="10px 0 0 0"
          style={{
            background: `${Theme.PrimaryBorderColor}30`,
            borderRadius: Theme.SecondaryRadius,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Text>Sign up to use {item?.sms_provider_name?.replace('_', ' ')}</Text>
          <a target="_blank" href="https://dashboard.clicksend.com/home">
            <Text
              style={{ textDecoration: 'underline', color: Theme.PrimaryBlue, cursor: 'pointer' }}
            >
              Sign up now
            </Text>
          </a>
        </Box>
      ) : null}
      <Box pad="10px 0 0 0">
        {item?.sms_provider_name === 'MULTITEXTER' ? (
          <Button onClick={() => window.open('https://paystack.shop/pay/5eag-cm3ka', '_blank')}>
            Top up
          </Button>
        ) : (
          <Button
            disabled={loadingSave || userKey === item?.api_key}
            loading={loadingSave}
            onClick={onSubmit}
          >
            Save changes
          </Button>
        )}
      </Box>
    </Box>
  );
};

const DUMMY_SMS = [
  {
    id: 'africa_talking',
    title: `Africa's Talking`,
    remaing_count: 3500,
    active: true,
    api_id: `FlexiSAF Academy`,
    api_key: `6c1e7b42-6c1e7b42-6c1e7b42-6c1e7b42`,
  },
  {
    id: 'click_send',
    title: `ClickSend`,
    remaing_count: 3500,
    active: false,
    api_id: `FlexiSAF Academy`,
    api_key: `6c1e7b42-6c1e7b42-6c1e7b42-6c1e7b42`,
  },
  {
    id: 'voodoo_sms',
    title: `VoodooSMS`,
    remaing_count: 3500,
    active: false,
    api_id: `FlexiSAF Academy`,
    api_key: `6c1e7b42-6c1e7b42-6c1e7b42-6c1e7b42`,
  },
];

const SmsConfiguration = () => {
  const { schoolInfo } = useSchoolInfoGet();

  const { loadingFetch, smsProviders, fetchSmsProviders } = useSmsConfiguration();
  useEffect(() => {
    fetchSmsProviders();
  }, [fetchSmsProviders]);

  return (
    <div>
      <Box pad="20px">
        <BreadCrumbs
          links={[{ path: `/configurations`, text: 'Configurations' }]}
          last={`Messaging`}
        />
        <Box pad="10px 0">
          <Box pad="10px">
            <Input
              label="School ID"
              type="text"
              disabled="true"
              value={schoolInfo?.basic_school_information_dto?.school_name}
            />
          </Box>

          {loadingFetch ? (
            <Box style={{ display: 'flex' }}>
              <Loader style={{ margin: 'auto' }} />
            </Box>
          ) : (
            <>
              {smsProviders?.length > 0 ? (
                <Box style={{ display: 'flex', flexWrap: 'wrap' }}>
                  {smsProviders?.map((item, index) => (
                    <Box key={index} pad="5px" style={{ maxWidth: '320px', width: '100%' }}>
                      <SmsCard item={item} />
                    </Box>
                  ))}
                </Box>
              ) : (
                <Box>
                  <CustomEmptyState
                    image={EmptyFees}
                    title="Your SMS Provider is empty."
                    info="No SMS provider is available at the moment. Please check again soon"
                  />
                </Box>
              )}
            </>
          )}
        </Box>
      </Box>
    </div>
  );
};

export default SmsConfiguration;
