import {
  Box,
  Button,
  CardSelector,
  Grid,
  Modal,
  ModalBody,
  Notify,
  PageTitle,
  Spacer,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import Currency from 'components/Currency';
import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import { lighten } from 'polished';
import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

import { usePaystackPayment } from 'react-paystack';
import {
  selectCurrentSubscription,
  selectCurrentTerm,
  selectSchoolInfo,
} from 'redux/configuration/selector';
import { selectCurrentUser } from 'redux/users/selectors';
import styled from 'styled-components';
import publicKey from 'utils/paymentKey';
import { getUrlParam, paymentOptions } from 'utils/utils';
import {
  useSubscriptionPaymentPost,
  useSubscriptionPlanDetailGet,
} from './hooks/useSubscriptionPlan';

import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import stripeKey from 'utils/stripeKey';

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

const CurrentCard = styled.div`
  width: 100%;
  position: relative;
  &::after {
    content: '→';
    border-radius: 100px;
    color: #fff;
    height: 28px;
    width: 28px;
    font-size: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: ${Theme.PrimaryFontColor};
    position: absolute;
    top: 40%;
    right: -14px;
    z-index: 10;
  }
`;

const stripePromise = loadStripe(stripeKey);

const StripePayment = ({ returnURL }) => {
  const stripe = useStripe();
  const elements = useElements();

  const handleSubmit = async (event) => {
    // We don't want to let default form submission happen here,
    // which would refresh the page.
    event.preventDefault();

    if (!stripe || !elements) {
      // Stripe.js hasn't yet loaded.
      // Make sure to disable form submission until Stripe.js has loaded.
      return;
    }

    const result = await stripe.confirmPayment({
      //`Elements` instance that was used to create the Payment Element
      elements,
      confirmParams: {
        return_url: returnURL,
      },
    });
    if (result.error) {
      // Show error to your customer (for example, payment details incomplete)
    } else {
      // Your customer will be redirected to your `return_url`. For some payment
      // methods like iDEAL, your customer will be redirected to an intermediate
      // site first to authorize the payment, then redirected to the `return_url`.
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <PaymentElement />
      <Button
        onClick={handleSubmit}
        height={42}
        style={{ width: '100%', margin: '10px 0' }}
        disabled={!stripe}
      >
        Pay
      </Button>
    </form>
  );
};

const MakePayment = (props) => {
  const [paymentMethod, setPaymentMethod] = useState('');
  const currentTerm = useSelector(selectCurrentTerm);
  const currentUser = useSelector(selectCurrentUser);

  const planId = getUrlParam('planId');
  const currentSubscription = useSelector(selectCurrentSubscription);
  const { basic_school_information_dto } = useSelector(selectSchoolInfo);
  const currency = basic_school_information_dto?.currency ?? 'NGN';

  const { planDetail, loadingPlan, fetchSubscriptionPlanDetail } = useSubscriptionPlanDetailGet();
  const { makePayment, upgradePayment, loadingPayment } = useSubscriptionPaymentPost();

  const [clientSecret, setClientSecret] = useState({ key: '', reference: '' });

  useEffect(() => {
    if (planId) {
      fetchSubscriptionPlanDetail(planId);
    }
  }, [fetchSubscriptionPlanDetail, planId]);

  const configObj = {
    reference: new Date().getTime().toString(),
    email: currentUser?.email,
    publicKey,
    transaction_charge: 100 * 100,
    amount: 0,
  };

  const [paystackConfig, setPaystackConfig] = useState({ ...configObj });
  const [startPayment, setStartPayment] = useState(false);
  const initializePayment = usePaystackPayment(paystackConfig);

  const onSuccess = useCallback(() => {
    window.location.href = `subscription/verify/plan/${paystackConfig?.reference}`;
  }, [paystackConfig?.reference]);

  const onFailed = useCallback(() => {
    window.location.href = `subscription/verify/plan/${paystackConfig?.reference}`;
  }, [paystackConfig?.reference]);

  const paystackCallback = ({ reference, subaccount, amount }) => {
    const obj = {
      ...paystackConfig,
      amount: amount * 100,
      reference,
      subaccount,
    };
    setPaystackConfig(obj);
    setStartPayment(true);
  };

  const stripeCallback = ({ clientSecret, transactionReference }) => {
    setClientSecret({ key: clientSecret, reference: transactionReference });
  };

  const stripeOptions = {
    clientSecret: clientSecret?.key ?? '',
  };

  useEffect(() => {
    if (startPayment) {
      initializePayment(onSuccess, onFailed);
    }
  }, [initializePayment, onFailed, onSuccess, startPayment]);

  const priceDifference =
    (planDetail?.amount[currency] ?? 0) -
    (currentSubscription?.subscription_plan?.amount[currency] ?? 0);
  const isUpgradable = currentSubscription?.subscription_plan && priceDifference > 0;
  const isDowngradable = currentSubscription?.subscription_plan && 0 > priceDifference;

  const handleCheckout = () => {
    // TODO: Handle Check out process
    if (!paymentMethod) {
      Notify('Please select a valid payment method.', { status: 'info' });
    } else {
      if (planDetail?.id) {
        if (isUpgradable) {
          const upgradePayload = {
            term_id: currentTerm,
            subscription_id: currentSubscription.id,
            payment_method: paymentMethod?.toUpperCase(),
            amount: priceDifference,
            email: currentUser?.email,
            new_subscription_plan_id: planDetail?.id,
            redirect_url: `${window?.location?.origin}/subscription/verify/plan`,
          };

          if (paymentMethod?.toUpperCase() === 'PAYSTACK') {
            upgradePayload['callback'] = paystackCallback;
          }

          if (paymentMethod?.toUpperCase() === 'STRIPE') {
            upgradePayload['callback'] = stripeCallback;
          }

          upgradePayment(upgradePayload);
        } else {
          const newPayload = {
            term_id: currentTerm,
            subscription_plan_id: planDetail.id,
            payment_method: paymentMethod?.toUpperCase(),
            amount: planDetail?.amount[currency],
            email: currentUser?.email,
            redirect_url: `${window?.location?.origin}/subscription/verify/plan`,
          };

          if (paymentMethod?.toUpperCase() === 'PAYSTACK') {
            newPayload['callback'] = paystackCallback;
          }
          if (paymentMethod?.toUpperCase() === 'STRIPE') {
            newPayload['callback'] = stripeCallback;
          }

          // makePayment(newPayload);
        }
      }
    }
  };

  const allowedPaymentGateway = paymentOptions.filter((elem) => elem.currency?.includes(currency));

  return (
    <Box pad="20px">
      <PageTitle>
        <Text size={Theme.H6}>Pricing & Subscription</Text>
      </PageTitle>
      <BreadCrumbs
        links={[{ path: `/select-plan`, text: 'Select Plan' }]}
        last={`${isUpgradable ? 'Upgrade' : ''} plan`}
      />

      <Box margin="10px 0 0">
        <Grid
          default="auto 500px"
          md="auto 500px"
          sm="1fr"
          gap="30px"
          style={{ marginRight: '50px' }}
        >
          <Box>
            <Box pad="10px 0">
              <Text block size={Theme.H6} style={{ fontWeight: '600' }}>
                {' '}
                Plan Details{' '}
              </Text>
              <Spacer space={5} />
              <Text size={Theme.Paragraph} color={Theme.PrimaryGrey}>
                {' '}
                The plan you wish to subscribe to{' '}
              </Text>
            </Box>

            <Box
              round="high"
              background={Theme.PrimaryWhite}
              style={{ border: `1px solid #0066F5` }}
              display="flex"
            >
              {currentSubscription?.subscription_plan && (
                <CurrentCard>
                  <Box
                    round="high"
                    background={Theme.PrimaryWhite}
                    style={{
                      border: `0 1px 0 0 solid ${Theme.PrimaryBorderColor}`,
                    }}
                  >
                    <Box pad="20px 20px 0px">
                      <PlanIndicator color={Theme.PrimaryRed}>
                        <div className="miniBubble"></div>
                      </PlanIndicator>
                    </Box>
                    <Box pad="10px 20px 15px">
                      <Text size={Theme.H6}> {currentSubscription?.subscription_plan?.name} </Text>
                      <Tag
                        solid
                        color={Theme.PrimaryBorderColor}
                        style={{ borderRadius: Theme.PrimaryRadius }}
                      >
                        {' '}
                        <Text color={Theme.PrimaryFontColor} size={Theme.Paragraph}>
                          {' '}
                          Current plan{' '}
                        </Text>{' '}
                      </Tag>
                    </Box>
                    <Box pad="15px 20px">
                      <Grid default="auto max-content">
                        <Box display="flex" style={{ alignItems: 'baseline' }}>
                          <Text
                            size={Theme.H4}
                            style={{ fontFamily: 'Roboto Mono', fontWeight: '700' }}
                          >
                            {' '}
                            <Currency
                              amount={currentSubscription?.subscription_plan?.amount[currency] ?? 0}
                            />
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
                        Total student count{' '}
                      </Text>
                      <Box margin="15px 0 0">
                        <Box display="flex" style={{ alignItems: 'center' }}>
                          <span className="saf-people" style={{ fontSize: Theme.H6 }} />{' '}
                          <Text>
                            Up to {currentSubscription?.subscription_plan?.max_student_count}{' '}
                            students
                          </Text>
                        </Box>
                      </Box>
                    </Box>
                  </Box>
                </CurrentCard>
              )}
              <Box width="100%">
                <Box pad="20px 20px 0px">
                  <PlanIndicator color={Theme.PrimaryRed}>
                    <div className="miniBubble"></div>
                  </PlanIndicator>
                </Box>
                <Box pad="10px 20px 15px">
                  <Text size={Theme.H6}> {planDetail?.name} </Text>
                  <Tag
                    solid
                    color={Theme.PrimaryFadedBlue}
                    style={{ borderRadius: Theme.PrimaryRadius }}
                  >
                    {' '}
                    <Text color="#0066F5" size={Theme.Paragraph}>
                      {' '}
                      Selected plan{' '}
                    </Text>{' '}
                  </Tag>
                </Box>
                <Box pad="15px 20px">
                  <Grid default="auto max-content">
                    <Box display="flex" style={{ alignItems: 'baseline' }}>
                      <Text
                        size={Theme.H4}
                        style={{ fontFamily: 'Roboto Mono', fontWeight: '700' }}
                      >
                        {' '}
                        <Currency amount={planDetail?.amount[currency] ?? 0} />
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
                  background={Theme.PrimaryFadedBlue}
                  style={{
                    borderBottomLeftRadius: Theme.SecondaryRadius,
                    borderBottomRightRadius: Theme.SecondaryRadius,
                  }}
                >
                  <Text size="14px" style={{ fontWeight: '600' }}>
                    {' '}
                    Total student count{' '}
                  </Text>
                  <Box margin="15px 0 0">
                    <Box display="flex" style={{ alignItems: 'center' }}>
                      <span className="saf-people" style={{ fontSize: Theme.H6 }} />{' '}
                      <Text>Up to {planDetail?.max_student_count} students</Text>
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Box>

            {/* <Box pad="50px 0 20px">
              <Text block size={Theme.H6} style={{ fontWeight: '600' }}>
                {' '}
                Payment Method{' '}
              </Text>
              <Spacer space={5} />
              <Text size={Theme.Paragraph} color={Theme.PrimaryGrey}>
                {' '}
                Enter your card details below to make payment{' '}
              </Text>
            </Box>

            <Box margin="30px 0">
              <Box>
                <Input
                  placeholder="e.g John Wilton Doe"
                  label={<Text size={Theme.Small}> Name on card </Text>}
                  width="500px"
                  height="53px"
                  spaceTop
                  spaceBottom="30px"
                />
              </Box>
              <Box>
                <Input
                  placeholder="e.g 1234 3454 3255"
                  label={<Text size={Theme.Small}> Card Number </Text>}
                  spaceTop
                  width="500px"
                  height="53px"
                />
              </Box>
              <Box margin="30px 0 0" display="flex" width="500px">
                <Box>
                  <Input
                    placeholder="MM/YY"
                    label={<Text size={Theme.Small}> Expiry date </Text>}
                    spaceTop
                    width="235px"
                    height="53px"
                  />
                </Box>
                <Box margin="0 0 0 30px">
                  <Input
                    placeholder="CVC"
                    label={<Text size={Theme.Small}> CVC/CVV </Text>}
                    iconRight="saf-password-check"
                    spaceTop
                    width="235px"
                    height="53px"
                    type=""
                  />
                </Box>
              </Box>
            </Box> */}
          </Box>

          {priceDifference > 0 && (
            <Box>
              <Box pad="20px 0 10px">
                <Text block size={Theme.H6} style={{ fontWeight: '600' }}>
                  {' '}
                  Price Total{' '}
                </Text>
                <Spacer space={5} />
                <Text size={Theme.Paragraph} color={Theme.PrimaryGrey}>
                  {' '}
                  Sum total of what you will be paying{' '}
                </Text>
              </Box>

              <Box
                round="high"
                background={Theme.PrimaryWhite}
                style={{ border: `1px solid ${Theme.PrimaryBorderColor}`, maxWidth: '100%' }}
              >
                {currentSubscription?.subscription_plan && (
                  <>
                    <Box style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
                      <Box pad="10px 20px">
                        <Text size={Theme.Paragraph}>New Plan</Text>
                      </Box>
                      <Box pad="0px 20px 10px">
                        <Text
                          size={Theme.H6}
                          style={{ fontFamily: 'Roboto Mono', fontWeight: '600' }}
                        >
                          <Currency amount={planDetail?.amount[currency] ?? 0} />
                        </Text>
                      </Box>
                    </Box>

                    <Box style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
                      <Box pad="10px 20px">
                        <Text size={Theme.Paragraph}>Current Plan</Text>
                      </Box>
                      <Box pad="0px 20px 10px">
                        <Text
                          size={Theme.H6}
                          style={{ fontFamily: 'Roboto Mono', fontWeight: '600' }}
                        >
                          <Currency
                            amount={
                              Number(currentSubscription?.subscription_plan?.amount[currency]) ?? 0
                            }
                          />
                        </Text>
                      </Box>
                    </Box>
                  </>
                )}

                <Box
                  background={Theme.PrimaryBackground}
                  style={{
                    border: `1px solid ${Theme.PrimaryBorderColor}`,
                    borderRadius: ` 0 0 ${Theme.PrimaryRadius} ${Theme.PrimaryRadius}`,
                  }}
                >
                  {currentSubscription?.subscription_plan ? (
                    <Box pad="20px">
                      <Text uppercase bold size={Theme.Paragraph}>
                        Total Balance
                      </Text>
                    </Box>
                  ) : null}
                  <Box pad="0px 20px 20px">
                    <Text size={Theme.H4} style={{ fontFamily: 'Roboto Mono', fontWeight: '700' }}>
                      <Currency
                        amount={
                          priceDifference > 0 ? priceDifference : planDetail?.amount[currency] ?? 0
                        }
                      />
                    </Text>
                  </Box>
                </Box>

                {/* <Box pad="10px 20px" background={Theme.PrimaryFadedBlue}>
                <span className="saf-information" />
                <Text> Do you have a coupon code, apply it below </Text>
              </Box>
              <Box
                background={Theme.PrimaryWhite}
                pad="10px 20px"
                style={{
                  borderBottomLeftRadius: Theme.SecondaryRadius,
                  borderBottomRightRadius: Theme.SecondaryRadius,
                }}
              >
                <Grid default="auto max-content" sm="1fr" alignItems="center">
                  <Input
                    placeholder="Enter coupon code"
                    width="100%"
                    borderColor={Theme.PrimaryWhite}
                    style={{ outline: 'none' }}
                  />
                  <Button color={Theme.PrimaryFontColor}>
                    <Text>Apply</Text>
                  </Button>
                </Grid>
              </Box> */}
              </Box>

              <Spacer space={25} />
              <Box pad="20px 0 10px">
                <Text block size={Theme.H6} style={{ fontWeight: '600' }}>
                  {' '}
                  Payment Method{' '}
                </Text>
                <Spacer space={5} />
                <Text size={Theme.Paragraph} color={Theme.PrimaryGrey}>
                  {' '}
                  Select a payment method{' '}
                </Text>
              </Box>
              <Grid default={allowedPaymentGateway?.length > 1 ? '1fr 1fr' : '1fr'} sm="1fr">
                {allowedPaymentGateway?.map((elem, index) => {
                  // if (!elem.currency?.includes(currency)) {
                  //   return null;
                  // }
                  return (
                    <CardSelector
                      key={index}
                      name="select"
                      value={elem?.name}
                      view="label"
                      label={<img src={elem.logo} />}
                      type="radio"
                      description="Online Payment"
                      onChange={(e) => {
                        if (e.target.checked) {
                          setPaymentMethod(elem?.name);
                        }
                      }}
                    />
                  );
                })}
              </Grid>
              {allowedPaymentGateway?.length > 0 ? (
                <Box margin="20px 0">
                  <Button
                    color="#0066F5"
                    height={42}
                    style={{ width: '100%' }}
                    progress={loadingPayment}
                    disabled={loadingPayment || !((planDetail?.amount[currency] ?? 0) > 0)}
                    onClick={handleCheckout}
                  >
                    <Text> Checkout </Text>
                  </Button>
                </Box>
              ) : (
                <Box margin="20px 0">
                  <Text>No Payment option is available for this currency.</Text>
                  <Spacer height={20} />
                  <a target="_blank" href="https://calendly.com/safsims/proplan">
                    <Button color="#0066F5" height={42} style={{ width: '100%' }}>
                      <Text> Contact Us </Text>
                    </Button>
                  </a>
                </Box>
              )}
            </Box>
          )}
        </Grid>
      </Box>
      {clientSecret?.key && (
        <Modal onClose={() => setClientSecret({ key: '', reference: '' })} open={clientSecret?.key}>
          <ModalBody>
            <Box pad="20px">
              <Box pad="10px 0">
                <Text>You are about to make payment for </Text>
                <br />
                <Text
                  size={Theme.H5}
                  style={{
                    fontFamily: 'Roboto Mono',
                    fontWeight: '700',
                  }}
                >
                  <Currency
                    amount={
                      priceDifference > 0 ? priceDifference : planDetail?.amount[currency] ?? 0
                    }
                  />
                </Text>
              </Box>
              <Elements stripe={stripePromise} options={stripeOptions}>
                <StripePayment
                  returnURL={`${window?.location?.origin}/subscription/verify/plan/${clientSecret?.reference}`}
                />
              </Elements>
            </Box>
          </ModalBody>
        </Modal>
      )}
    </Box>
  );
};

export default MakePayment;
