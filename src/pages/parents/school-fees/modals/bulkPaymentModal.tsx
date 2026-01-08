import {
  Box,
  Button,
  Grid,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Text,
} from '@flexisaf/flexibull2';
import { useMutateRequest } from 'api/useMutation/useMutation';
import Currency from 'components/Currency';
import StripeComponent from 'components/StripeComponent/StripeComponent';
import { Theme } from 'config/theme';
import useCurrency from 'general-hooks/useCurrency';
import { SchoolFeesPaymentsRestControllerService, YearlySchoolFeesPayment } from 'generated';
import useInitiateBulkTermPayments from 'pages/parents/hooks/useInitiateBulkTermPayments';
import useIsDirectPayCheck from 'pages/parents/hooks/useIsDirectPayCheck';
import { useCallback, useEffect, useState } from 'react';
import { usePaystackPayment } from 'react-paystack';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { makeBulkPaymentStart } from 'redux/invoice/actions';
import { selectButtonLoading } from 'redux/invoice/selectors';
import { selectCurrentUser } from 'redux/users/selectors';
import styled from 'styled-components';
import publicKey from 'utils/paymentKey';
import { FIX_ANY } from 'utils/types';

import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import { lighten } from 'polished';
import redirect_url from 'utils/paymentRedirectUrl';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

export const I = styled.i`
  font-size: 36px;
  color: #ea2a8a;
  text-align: left;
  align-self: left;
`;

type MakeBulkPaymentProps = {
  close: () => void;
  open: boolean;
  paymentData: FIX_ANY;
  children: FIX_ANY;
  total: number;
  isBulkTerm?: boolean;
};

type ConfigObjType = {
  reference: string;
  email: string;
  amount: number;
  publicKey: string;
  clientSecret?: string;
  connectId?: string;
  redirectUrl?: string;
};

const { API_BASE_URL } = redirect_url;

const MakeBulkPaymentModal = ({
  close,
  open,
  paymentData,
  children,
  total,
  isBulkTerm,
}: MakeBulkPaymentProps) => {
  const isLoading = useSelector(selectButtonLoading);
  const isTermly = useIsTermlySetup();

  const dispatch = useDispatch();
  const currentUser = useSelector(selectCurrentUser);
  const history = useNavigate();

  const currency = useCurrency();
  const handler = useMutateRequest({
    service: SchoolFeesPaymentsRestControllerService.initOnlineBulkPaymentUsingPost,
    tag: '',
  });

  const configObj = {
    reference: new Date().getTime().toString(),
    email: currentUser?.email,
    amount: total * 100,
    publicKey,
  };

  const [config, setConfig] = useState<ConfigObjType>(configObj);
  const { isDirectPay } = useIsDirectPayCheck();
  const url = isDirectPay ? '/direct-payment-verification' : '/payment-verification';

  const onSuccess = useCallback(() => {
    history(`${url}/${config.reference}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config, history]);

  const [startPayment, setStartPayment] = useState(false);

  const onClose = useCallback(() => {
    setStartPayment(false);
    history(`${url}/${config.reference}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [history, config]);

  useEffect(() => {
    setConfig((prev) => ({
      ...prev,
      amount: total * 100,
    }));
  }, [paymentData.total, total]);

  const callback = ({ reference, subaccounts, clientSecret, connectId }) => {
    const obj = {
      ...config,
      reference,
      split: {
        subaccounts,
        type: 'flat',
        bearer_type: 'account',
      },
      clientSecret,
      connectId,
      redirectUrl: `${API_BASE_URL}/payment-verification/${reference}`,
    };

    setConfig(obj);
    setStartPayment(true);
  };

  const {
    initiateBulkTermPayment,
    initiateBulkYearlyPayment,
    loading: sessionPaymentsLoading,
  } = useInitiateBulkTermPayments();

  const initializePayment = usePaystackPayment(config);

  useEffect(() => {
    if (startPayment && paymentData?.payment_method === 'PAYSTACK') {
      initializePayment(onSuccess, onClose);
      close();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startPayment]);

  const onMakePayment = () => {
    const payload = {
      ...paymentData,
      callback,
      web: true,
      latest_version: true,
      payment_channel: window?.innerWidth > 600 ? 'WEB_DESKTOP' : 'WEB_MOBILE',
    };
    if (isBulkTerm) {
      if (isTermly) {
        initiateBulkTermPayment(payload, callback);
      } else {
        const yearlyBulkPayload: YearlySchoolFeesPayment = {
          ...paymentData,
          breakdown: [],
          web: true,
          latest_version: true,
          payment_channel: window?.innerWidth > 600 ? 'WEB_DESKTOP' : 'WEB_MOBILE',
        };

        initiateBulkYearlyPayment({
          payload: yearlyBulkPayload,
          callback,
        });
      }
    } else {
      dispatch(makeBulkPaymentStart(payload));
    }
  };

  const onCloseModal = () => {
    setConfig(configObj);
    setStartPayment(false);
    close();
  };

  const width = useBreakpointValue({ base: '90%', md: '40vw' });

  return (
    <Modal onClose={onCloseModal} open={open}>
      <ModalBody width={width}>
        <ModalClose onClick={onCloseModal}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <h1>Proceed To Payment</h1>
        </Box>
        <Box pad="10px 30px 20px 30px" align="center">
          <Grid default="1fr">
            <Text size={Theme.H3}>
              <i className="saf-flag"></i>
            </Text>
            <Text>
              You are about to make a payment of{' '}
              <Text>
                <Currency amount={total} />
              </Text>{' '}
              for this invoice. Are you sure you want to carry on?
            </Text>
          </Grid>
        </Box>

        {!isBulkTerm && paymentData?.payment_method === 'STRIPE' ? (
          <Box
            margin="10px 20px"
            pad="20px"
            style={{
              background: lighten(0.2, Theme.PrimaryBlue),
              border: `0.5px solid ${lighten(0.05, Theme.PrimaryBlue)}`,
              borderRadius: Theme.PrimaryRadius,
            }}
          >
            <Text block>
              Please note that by completing this payment, you are also opting for automated
              recurring payments. Your payment information will be securely saved and you'll be
              automatically deducted for subsequent billing cycles.
            </Text>
          </Box>
        ) : null}
        {config?.clientSecret && paymentData?.payment_method === 'STRIPE' ? (
          <Box pad="20px">
            <StripeComponent
              clientSecret={config?.clientSecret}
              connectId={config?.connectId}
              redirectUrl={config?.redirectUrl}
              buttonText="Pay Now"
            />
          </Box>
        ) : (
          <ModalFooter>
            <Box pad="20px" align="right">
              <Button
                pale
                onClick={onCloseModal}
                color="rgba(0,0,0,0)"
                fontColor={Theme.PrimaryGrey}
              >
                Cancel
              </Button>

              <Button
                progress={isLoading || sessionPaymentsLoading}
                color={Theme.PrimaryGreen}
                onClick={() => onMakePayment()}
              >
                Yes, Proceed
              </Button>
            </Box>
          </ModalFooter>
        )}
      </ModalBody>
    </Modal>
  );
};

export default MakeBulkPaymentModal;
