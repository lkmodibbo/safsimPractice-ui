import { Box, Button, Spacer, Text } from '@flexisaf/flexibull2';
import BGPattern from 'assets/bg-pattern.svg';
import ExpiredCalendar from 'assets/expired-calendar.svg';
import { Theme } from 'config/theme';
import useSubscriptionDetail from 'general-hooks/useSubscriptionDetail';
import { lighten } from 'polished';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { select_school_admin, select_super_admin } from 'redux/privileges/selectors';
import styled from 'styled-components';

const LayoverImg = styled.img`
  position: absolute;
  margin: auto 10%;
  z-index: -1;
`;

const PlanIndicator = styled.div`
  width: 25px;
  height: 25px;
  background-color: ${(props) =>
    props.color ? lighten(0.3, props.color) : lighten(0.3, props.theme.PrimaryMint)};
  position: relative;
  border-radius: 100px;
  overflow: visible;

  & .miniBubble {
    width: 12px;
    height: 12px;
    background-color: ${(props) =>
      props.color ? lighten(0.4, props.color) : lighten(0.4, props.theme.PrimaryMint)};
    position: absolute;
    top: 14px;
    right: -4px;
    border-radius: 100px;
  }
`;

const ExpiredPlan = () => {
  const history = useNavigate();

  const schooAdmin = useSelector(select_school_admin);
  const superAdmin = useSelector(select_super_admin);

  const { currentSubscription, subscriptionDetail, initResponse, activeStudentCount } =
    useSubscriptionDetail();

  useEffect(() => {
    if (currentSubscription?.id && subscriptionDetail?.isSubscriptionActive) {
      history('/');
    }
  }, [currentSubscription?.id, history, subscriptionDetail?.isSubscriptionActive]);

  let bodyMessage = `Since payment wasn't completed during the grace period, access is now paused. Please settle the invoice to reactivate your account.`;

  if ((initResponse?.balance || 0) > 0 && (initResponse?.total_amount_paid || 0) > 0) {
    bodyMessage = `After your last payment, new users were added, and an updated invoice was generated. Since the new invoice wasn't settled and the grace period has passed, access is now paused. Please complete payment to restore service.`;
  }

  if (currentSubscription?.subscription_plan?.id === 'FREE' && activeStudentCount > 50) {
    bodyMessage = `You have reached the limit for active student count on this plan. Access is now paused. Please purchase a new plan to restore service. `;
  }

  return (
    <Box>
      <LayoverImg src={BGPattern} />

      <Box align="center" margin="50px 0 30px" style={{ zIndex: 10 }}>
        <Spacer space={20} />
        <Box display="flex">
          <Box align="center" margin="auto" pad="20px" style={{ maxWidth: '550px' }}>
            <Box align="center">
              <img src={ExpiredCalendar} />
            </Box>
            <Spacer space={20} />
            <Text
              uppercase
              color={Theme.PrimaryRed}
              size={Theme.Small}
              style={{
                letterSpacing: '3px',
                fontWeight: '600',
                padding: '5px',
                background: lighten(0.45, Theme.PrimaryRed),
                borderRadius: Theme.PrimaryRadius,
              }}
            >
              {' '}
              Expired{' '}
            </Text>
            <Spacer space={15} />
            <Text block bold size={Theme.H5}>
              Subscription expired
            </Text>
            <Spacer space={10} />
            {schooAdmin || superAdmin ? (
              <Box align="center">
                <Text size={Theme.Paragraph} style={{ lineHeight: '25px' }} block>
                  Sorry, your subscription to the{' '}
                  <b>{currentSubscription?.subscription_plan?.id} PLAN</b> has expired.
                  <br />
                  <br />
                  {bodyMessage}
                  <br />
                  <br />
                  We're here to help if you need any assistance!.
                </Text>
                <br />
                <Button
                  pale
                  color="#0066F5"
                  iconRight={<span className="saf-send-sqaure-2" style={{ fontSize: Theme.H5 }} />}
                  onClick={() => {
                    history(currentSubscription?.id === 'FREE' ? '/select-plan' : '/subscription');
                  }}
                >
                  {' '}
                  <Text size={Theme.Paragraph}>View plan</Text>{' '}
                </Button>
              </Box>
            ) : (
              <Text size={Theme.Paragraph} style={{ lineHeight: '25px' }}>
                Sorry, your subscription has expired. <br />
                Please contact your administrator to resolve this issue.
              </Text>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default ExpiredPlan;
