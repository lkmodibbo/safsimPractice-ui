import {
  Box,
  Button,
  CardSelector,
  Grid,
  Loader,
  Modal,
  ModalBody,
  Notify,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import UpgradePlanIcon from 'assets/upgrade-plan.svg';
import Currency from 'components/Currency';
import { Theme } from 'config/theme';
import { MakeSubscriptionPaymentRequest, SubscriptionDto, SubscriptionPlanDto } from 'generated';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { usePaystackPayment } from 'react-paystack';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { selectCurrentTerm, selectSchoolInfo } from 'redux/configuration/selector';
import { selectCurrentUser } from 'redux/users/selectors';
import publicKey from 'utils/paymentKey';
import stripeKey from 'utils/stripeKey';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { paymentOptions } from 'utils/utils';
import { useSubscriptionPaymentPost } from '../hooks/useSubscriptionPlan';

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

type MakePaymentModalProps = {
  open: boolean;
  onClose: () => void;
  selectedPlan?: SubscriptionPlanDto;
  activeStudentCount: number;
  currentPlan?: SubscriptionDto;
  callback?: () => void;
};
const MakePaymentModal = ({
  open,
  onClose,
  selectedPlan,
  activeStudentCount,
  currentPlan,
  callback,
}: MakePaymentModalProps) => {
  const history = useNavigate();
  const width = useBreakpointValue({ base: '90%', md: '45vw' });

  const currentTerm = useSelector(selectCurrentTerm);
  const currentUser = useSelector(selectCurrentUser);
  const { basic_school_information_dto } = useSelector(selectSchoolInfo);
  const currency = basic_school_information_dto?.currency ?? 'NGN';

  // ######   S T A R T  : H A N D L E   A M O U N T   C A L C  L O G I C

  const { loadingPayment, initializePayment, initResponse, makePayment, putChangePlan } =
    useSubscriptionPaymentPost();

  useEffect(() => {
    if (
      open &&
      currentPlan?.term?.term_id &&
      currentPlan?.pricing_model !== 'SPLIT' &&
      !(selectedPlan?.id && currentPlan?.pricing_model !== 'STANDARD_PER_STUDENT')
    ) {
      initializePayment({
        termId: currentPlan?.term?.term_id,
        option: selectedPlan?.id as 'PREMIUM' | 'STANDARD' | 'STARTER',
      });
    }
  }, [
    currentPlan?.pricing_model,
    currentPlan?.term?.term_id,
    initializePayment,
    open,
    selectedPlan?.id,
  ]);

  const [studentCount, setStudentCount] = useState<number>(0);
  const amountOptions = useMemo(() => {
    return currency &&
      selectedPlan?.currency_student_count_amount_map &&
      selectedPlan?.currency_student_count_amount_map[currency]
      ? selectedPlan?.currency_student_count_amount_map[currency]
      : {};
  }, [currency, selectedPlan?.currency_student_count_amount_map]);

  const studentCountOption = useMemo(() => {
    const list = Object.entries(amountOptions).map(([key, value]) => ({
      label: `${key} Students`,
      value: value,
      extra: { key: Number(key), value },
    }));

    if (list[0]) {
      setStudentCount(activeStudentCount);
    }

    return list;
  }, [activeStudentCount, amountOptions]);

  const amountPerStudent = useMemo(() => {
    let amount = 0;
    let continueLoop = true;
    const listLength = studentCountOption?.length;

    studentCountOption.forEach((item, index) => {
      if ((continueLoop && item?.extra?.key > studentCount) || index + 1 === listLength) {
        amount = item?.extra?.value;
        continueLoop = false;
      }
    });

    return amount;
  }, [studentCount, studentCountOption]);

  const expectedAmount = amountPerStudent * studentCount;
  const totalOutstandingAmount = expectedAmount;
  // ######   E N D  : H A N D L E   A M O U N T   C A L C  L O G I C

  // ######   S T A R T  : P A Y M E N T   G A T E W A Y    L O G I C
  const [paymentMethod, setPaymentMethod] = useState('');
  const [clientSecret, setClientSecret] = useState({ key: '', reference: '' });

  const allowedPaymentGateway = paymentOptions.filter((elem) => elem.currency?.includes(currency));

  const configObj = {
    reference: new Date().getTime().toString(),
    email: currentUser?.email,
    publicKey,
    transaction_charge: 100 * 100,
    amount: 0,
  };

  const [paystackConfig, setPaystackConfig] = useState({ ...configObj });
  const [startPayment, setStartPayment] = useState(false);
  const initializePaystackPayment = usePaystackPayment(paystackConfig);

  const onSuccess = useCallback(() => {
    window.location.href = `subscription/verify/plan/${paystackConfig?.reference}`;
  }, [paystackConfig?.reference]);

  const onFailed = useCallback(() => {
    window.location.href = `subscription/verify/plan/${paystackConfig?.reference}`;
  }, [paystackConfig?.reference]);

  useEffect(() => {
    if (!startPayment) return;

    initializePaystackPayment(onSuccess, onFailed);

    // reset so it doesn’t keep re-firing on every render
    setStartPayment(false);
  }, [startPayment, initializePaystackPayment, onSuccess, onFailed]);

  const paystackCallback = ({ reference, subaccount, amount }) => {
    setPaystackConfig((prev) => ({
      ...prev,
      amount: amount * 100,
      reference,
      subaccount,
    }));
    setStartPayment(true);
  };

  const stripeCallback = ({ clientSecret, transactionReference }) => {
    setClientSecret({ key: clientSecret, reference: transactionReference });
  };

  const stripeOptions = {
    clientSecret: clientSecret?.key ?? '',
  };

  const handleCheckout = () => {
    // TODO: Handle Check out process
    if (!paymentMethod) {
      Notify('Please select a valid payment method.', { status: 'info' });
    } else {
      const newPayload = {
        request: {
          term_id: currentTerm,
          payment_method: paymentMethod?.toUpperCase(),
          amount_paid: initResponse?.balance,
          email: currentUser?.email,
          redirect_url: `${window?.location?.origin}/subscription/verify/plan`,
          option: selectedPlan?.id,
        } as MakeSubscriptionPaymentRequest,
      };

      if (paymentMethod?.toUpperCase() === 'PAYSTACK') {
        newPayload['callback'] = paystackCallback;
      }
      if (paymentMethod?.toUpperCase() === 'STRIPE') {
        newPayload['callback'] = stripeCallback;
      }

      makePayment(newPayload);
    }
  };

  const handleChangePlan = async () => {
    if (selectedPlan?.id && currentPlan?.term?.term_id) {
      const { success } = await putChangePlan({
        newPlan: selectedPlan?.id as 'PREMIUM' | 'STANDARD' | 'STARTER',
        termId: currentPlan?.term?.term_id,
      });

      if (success) {
        onClose();
        if (callback) {
          callback();
        }
      }
    }
  };

  return (
    <Modal onClose={onClose} open={open}>
      <ModalBody width={width} style={{ background: '#fff' }}>
        <Box pad="50px 30px 50px 30px" align="center">
          <Box align="center">
            <img src={UpgradePlanIcon} />
          </Box>
          <Spacer space={15} />
          <Text
            uppercase
            color={Theme.PrimaryOrange}
            size={Theme.Small}
            style={{
              letterSpacing: '3px',
              fontWeight: '600',
              padding: '5px',
              background: `#EEDEFE`,
              color: `#BE7EFC`,
              borderRadius: '5px',
            }}
          >
            {' '}
            {selectedPlan?.id ? `Upgrading Plan` : 'Subscription Bill'}{' '}
          </Text>
          <Spacer space={20} />
          {selectedPlan?.id ? (
            <Text block size={Theme.Paragraph} style={{ lineHeight: '20px' }}>
              Below is the breakdown of what you are to pay to complete the subscription upgrade
              from <b>{currentPlan?.subscription_plan?.id}</b> to <b>{selectedPlan?.id}</b>.
              <br />
            </Text>
          ) : (
            <Text block size={Theme.Paragraph} style={{ lineHeight: '20px' }}>
              Below is the breakdown of what you are to pay to complete the subscription bill for{' '}
              <b>{currentPlan?.subscription_plan?.id}</b>.
              <br />
            </Text>
          )}
          <Spacer space={20} />

          {currentPlan?.pricing_model !== 'STANDARD_PER_STUDENT' && selectedPlan?.id ? (
            <>
              <Box pad="20px 0">
                <Box margin="20px 0">
                  <Text>
                    As a special customer, We are happy you wish to change your current plan model.
                    Please contact our support{' '}
                    <a href="mailto:support@safsims.com">support@safsims.com</a> <br />
                    or contact us below.
                  </Text>
                  <Spacer height={20} />
                  <Box align="center">
                    <Button
                      fontColor={Theme.PrimaryFontColor}
                      pale
                      style={{ marginRight: '10px', borderColor: Theme.PrimaryFontColor }}
                      onClick={() => onClose()}
                    >
                      <Text>Cancel</Text>
                    </Button>
                    <a target="_blank" href="https://calendly.com/safsims/proplan">
                      <Button>
                        <Text> Contact Us </Text>
                      </Button>
                    </a>
                  </Box>
                </Box>
              </Box>
            </>
          ) : (
            <>
              <Box pad="20px 0">
                {loadingPayment || startPayment ? (
                  <Box display="flex">
                    <Loader style={{ margin: 'auto' }} />
                  </Box>
                ) : (
                  <Box style={{ display: 'grid', gridTemplateColumns: '140px auto', gap: '0' }}>
                    <Box
                      pad="8px"
                      style={{
                        border: `0.5px solid ${Theme.PrimaryBorderColor}`,
                        borderReadius: `${Theme.SecondaryRadius} ${Theme.SecondaryRadius}  0 0`,
                      }}
                    >
                      Expected Amount
                    </Box>
                    <Box
                      pad="8px"
                      style={{
                        border: `0.5px solid ${Theme.PrimaryBorderColor}`,
                        borderReadius: `${Theme.SecondaryRadius} ${Theme.SecondaryRadius}  0 0`,
                      }}
                    >
                      <Text block align="right">
                        <Currency amount={initResponse?.total_amount_expected || 0} />
                      </Text>
                    </Box>
                    <Box pad="8px" style={{ border: `0.5px solid ${Theme.PrimaryBorderColor}` }}>
                      Previously Paid
                    </Box>
                    <Box pad="8px" style={{ border: `0.5px solid ${Theme.PrimaryBorderColor}` }}>
                      <Text block align="right">
                        <Currency amount={initResponse?.total_amount_paid || 0} />
                      </Text>
                    </Box>
                    <Box
                      pad="8px"
                      style={{
                        border: `0.5px solid ${Theme.PrimaryBorderColor}`,
                        borderReadius: `0 0 ${Theme.SecondaryRadius} ${Theme.SecondaryRadius}`,
                      }}
                    >
                      <Text bold>Total Due</Text>
                    </Box>
                    <Box
                      pad="8px"
                      style={{
                        border: `0.5px solid ${Theme.PrimaryBorderColor}`,
                        borderReadius: `0 0 ${Theme.SecondaryRadius} ${Theme.SecondaryRadius}`,
                      }}
                    >
                      <Text block align="right" bold color={Theme.PrimaryRed}>
                        {' '}
                        <Currency amount={initResponse?.balance || 0} />
                      </Text>
                    </Box>
                  </Box>
                )}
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

              <Box>
                {allowedPaymentGateway?.length > 0 ? (
                  <Box pad="10px 0 30px" align="center">
                    <Button
                      fontColor={Theme.PrimaryFontColor}
                      pale
                      style={{ marginRight: '10px', borderColor: Theme.PrimaryFontColor }}
                      onClick={() => onClose()}
                    >
                      <Text>Cancel</Text>
                    </Button>

                    {initResponse?.balance !== 0 && (
                      <Button
                        progress={loadingPayment || startPayment}
                        disabled={
                          loadingPayment ||
                          !((initResponse?.balance ?? 0) > 0) ||
                          !paymentMethod ||
                          startPayment
                        }
                        onClick={handleCheckout}
                      >
                        Make Payment
                      </Button>
                    )}

                    {initResponse?.balance === 0 && (
                      <Button
                        progress={loadingPayment}
                        disabled={loadingPayment}
                        onClick={handleChangePlan}
                        color={Theme.PrimaryOrange}
                      >
                        Change Plan
                      </Button>
                    )}
                  </Box>
                ) : (
                  <Box margin="20px 0">
                    <Text>No Payment option is available for this currency.</Text>
                    <Spacer height={20} />
                    <Button
                      fontColor={Theme.PrimaryFontColor}
                      pale
                      style={{ marginRight: '10px', borderColor: Theme.PrimaryFontColor }}
                      onClick={() => onClose()}
                    >
                      <Text>Cancel</Text>
                    </Button>
                    <a target="_blank" href="https://calendly.com/safsims/proplan">
                      <Button color="#0066F5" height={42} style={{ width: '100%' }}>
                        <Text> Contact Us </Text>
                      </Button>
                    </a>
                  </Box>
                )}
              </Box>
            </>
          )}
        </Box>

        {clientSecret?.key && (
          <Modal
            onClose={() => setClientSecret({ key: '', reference: '' })}
            open={clientSecret?.key}
          >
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
                    <Currency amount={totalOutstandingAmount} />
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
      </ModalBody>
    </Modal>
  );
};

export default MakePaymentModal;
