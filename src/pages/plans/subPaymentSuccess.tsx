import { Box, Button, Grid, PageTitle, Spacer, Text } from '@flexisaf/flexibull2';
// import SubSuccess from 'assets/sub-success.svg';
import SubSuc from 'assets/sub-success-2.svg';
import TickVerify from 'assets/tick-verify.svg';
import Currency from 'components/Currency';
import { Theme } from 'config/theme';
import { lighten } from 'polished';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { getCurrentTermStart } from 'redux/configuration/actions';
import { selectSchoolInfo } from 'redux/configuration/selector';
import styled from 'styled-components';
import { useSubscriptionPaymentVerifyGet } from './hooks/useSubscriptionPlan';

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

const SubscriptionSuccess = () => {
  const history = useNavigate();
  const dispatch = useDispatch();
  const { basic_school_information_dto } = useSelector(selectSchoolInfo);
  const currency = basic_school_information_dto?.currency ?? 'NGN';
  const { paymentStatus, verifyPayment, loadingVerify } = useSubscriptionPaymentVerifyGet();

  const { subscriptionPlanId, safsimsTransactionRef } = useParams();

  useEffect(() => {
    if (safsimsTransactionRef) {
      verifyPayment(safsimsTransactionRef);
    }
  }, [safsimsTransactionRef, subscriptionPlanId, verifyPayment]);

  let messageTitle = 'Verifying...';
  let messageDescription = ``;
  let statusColor = Theme.PrimaryRed;

  switch (paymentStatus?.payment_status) {
    case 'SUCCESSFUL':
      messageTitle = 'Successful';
      statusColor = Theme.PrimaryGreen;
      messageDescription = `Your have successfully subscribed for ${paymentStatus?.term?.term_name} (${paymentStatus?.term?.session_id}) to the ${paymentStatus?.subscription_plan?.name}, view
        the details of the plan below.`;
      dispatch(getCurrentTermStart());
      break;

    case 'PENDING':
      messageTitle = 'Pending';
      messageDescription = `Your payment transaction status is currently pending, Please click on the button bellow to retry payment verifcation.`;
      statusColor = Theme.PrimaryYellow;
      break;

    case 'FAILED':
      messageTitle = 'Failed';
      messageDescription = `Your payment transaction failed. Please initiate a new transaction.`;
      statusColor = Theme.PrimaryRed;
      break;

    default:
      messageTitle = 'Unable to verify payment';
      messageDescription = `We are unable to verify your payment with the transaction reference ${safsimsTransactionRef} at the momemnt. Please contact support via support@safsims.com.`;
      statusColor = Theme.PrimaryBlue;
      break;
  }

  return (
    <Box pad="30px 36px">
      <PageTitle>
        <Text size={Theme.H6}>Pricing & Subscription</Text>
      </PageTitle>
      <Box align="center" margin="50px 0 30px">
        <Box align="center">
          <img src={SubSuc} />
        </Box>
        <Spacer space={20} />
        <Text
          uppercase
          color="#FFFFFF"
          size={Theme.Small}
          style={{
            letterSpacing: '3px',
            fontWeight: '600',
            padding: '5px',
            background: statusColor,
            borderRadius: Theme.PrimaryRadius,
          }}
        >
          {' '}
          {loadingVerify ? 'Verifying Payment' : messageTitle}{' '}
        </Text>
        <Spacer space={15} />
        <Text block bold size={Theme.H5}>
          {loadingVerify ? 'Verifying...' : `Subscription ${messageTitle}`}
        </Text>
        <Spacer space={10} />
        <Text size={Theme.Paragraph} style={{ lineHeight: '25px' }}>
          {messageDescription}
        </Text>
        <Spacer space={20} />
        {/* {(messageTitle === 'Successful' || messageTitle === 'Unable to verify payment') && (
          <Button onClick={() => history('/')}>Proceed to Portal</Button>
        )}
        {messageTitle === 'Pending' && (
          <Button
            disabled={loadingVerify}
            progress={loadingVerify}
            onClick={safsimsTransactionRef ? () => verifyPayment(safsimsTransactionRef) : () => {}}
          >
            Try Again
          </Button>
        )}
        {messageTitle === 'Failed' && (
          <Button onClick={() => history('/select-plan')}>Select a plan</Button>
        )} */}
      </Box>

      {paymentStatus?.subscription_plan?.id && (
        <Box
          margin="auto"
          width="772px"
          round="high"
          background={Theme.PrimaryWhite}
          style={{ border: `1px solid ${Theme.PrimaryGrey}` }}
        >
          <Box pad="20px 20px 0px">
            <PlanIndicator color={Theme.PrimaryRed}>
              <div className="miniBubble"></div>
            </PlanIndicator>
          </Box>
          <Box pad="10px 20px 15px">
            <Text size={Theme.H6}> {paymentStatus?.subscription_plan?.name} </Text>
          </Box>
          <Box pad="15px 20px">
            <Grid default="auto max-content">
              <Box display="flex" style={{ alignItems: 'baseline' }}>
                <Text size={Theme.H4} style={{ fontFamily: 'Roboto Mono', fontWeight: '700' }}>
                  {' '}
                  <Currency amount={paymentStatus?.subscription_plan.amount[currency] ?? 0} />
                </Text>{' '}
                <Text size={Theme.Paragraph} style={{ margin: '0 0 0 5px' }}>
                  {' '}
                  /term
                </Text>
              </Box>
              <Box></Box>
            </Grid>
          </Box>
          <Box
            pad="15px 20px"
            background={Theme.PrimaryBackground}
            style={{
              borderBottomLeftRadius: Theme.SecondaryRadius,
              borderBottomRightRadius: Theme.SecondaryRadius,
            }}
          >
            <Text size="14px" style={{ fontWeight: '600' }}>
              {' '}
              Feature List{' '}
            </Text>
            <Box margin="25px 0 0">
              <Grid default="1fr 1fr 1fr" gap="20px">
                <Box display="flex" style={{ alignItems: 'center' }}>
                  <img src={TickVerify} />
                  <Text style={{ marginLeft: '5px' }} size={Theme.Paragraph}>
                    {' '}
                    Student enrolment ({paymentStatus?.subscription_plan?.max_student_count}){' '}
                  </Text>
                </Box>

                {paymentStatus?.subscription_plan?.features?.map((item, index) => {
                  return (
                    <Box display="flex" key={index} style={{ alignItems: 'center' }}>
                      <img src={TickVerify} />
                      <Text
                        style={{ marginLeft: '5px', textTransform: 'capitalize' }}
                        size={Theme.Paragraph}
                      >
                        {item?.replaceAll('_', ' ')?.toLocaleLowerCase()}
                      </Text>
                    </Box>
                  );
                })}
              </Grid>
            </Box>
          </Box>
        </Box>
      )}

      <Box align="center" margin="50px 0 30px">
        {(messageTitle === 'Pending' ||
          messageTitle === 'Successful' ||
          messageTitle === 'Unable to verify payment') && (
          <Button
            round
            pale
            elevate="mid"
            color={Theme.PrimaryFontColor}
            fontColor={Theme.PrimaryFontColor}
            onClick={() => history('/')}
            iconLeft={<span className="saf-arrow-left" />}
          >
            Back to Portal
          </Button>
        )}
        {messageTitle === 'Pending' && (
          <Button
            disabled={loadingVerify}
            progress={loadingVerify}
            onClick={safsimsTransactionRef ? () => verifyPayment(safsimsTransactionRef) : () => {}}
          >
            Try Again
          </Button>
        )}
        {messageTitle === 'Failed' && (
          <Button onClick={() => history('/select-plan')}>Select a plan</Button>
        )}
      </Box>
    </Box>
  );
};

export default SubscriptionSuccess;
