import { Button, Notify } from '@flexisaf/flexibull2';
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useMemo, useState } from 'react';
import stripeKey from 'utils/stripeKey';
import useLoading from 'utils/useLoading/useLoading';

// const stripePromise = loadStripe(stripeKey, {
//   stripeAccount: 'acct_1PAVUZJZioJSkmmh',
// });

interface Props {
  redirectUrl?: string;
  clientSecret?: string;
  buttonText?: string;
  loading?: boolean;
  connectId?: string;
  onInitPayment?: (
    callback: ({
      clientSecret,
      redirectUrl,
      connectId,
    }: {
      clientSecret: string;
      redirectUrl: string;
      connectId: string;
    }) => void,
  ) => void;
}

const StripePayment = ({ redirectUrl = '', clientSecret }: Props) => {
  const stripe = useStripe();
  const elements = useElements();
  const loader = useLoading();

  const options = useMemo(
    () => ({
      //`Elements` instance that was used to create the Payment Element
      elements,
      clientSecret: clientSecret || '',
      confirmParams: {
        return_url: redirectUrl,
      },
    }),
    [redirectUrl, elements, clientSecret],
  );

  const handleSubmit = async (event) => {
    // We don't want to let default form submission happen here,
    // which would refresh the page.
    event.preventDefault();
    loader.startLoading();

    if (!stripe || !elements) {
      // Stripe.js hasn't yet loaded.
      // Make sure to disable form submission until Stripe.js has loaded.
      return Notify('Stripe is still loading', { status: 'info', position: 'top-right' });
    }

    try {
      await elements.submit();
      // @ts-ignore
      const result = await stripe.confirmPayment(options);
    } catch (error) {
      Notify('An error occurred while making your payment', {
        status: 'error',
        position: 'top-right',
      });
    } finally {
      loader.stopLoading();
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <PaymentElement />
      <Button
        onClick={handleSubmit}
        progress={loader.loading}
        height={42}
        style={{ margin: '10px 0' }}
        disabled={!stripe}
      >
        Pay
      </Button>
    </form>
  );
};

const StripeComponent = ({ clientSecret, onInitPayment, redirectUrl, ...rest }: Props) => {
  const [secret, setSecret] = useState<string>(clientSecret || '');
  const [url, setUrl] = useState<string>(redirectUrl || '');
  const [connectId, setConnectId] = useState<string>('');

  useEffect(() => {
    if (clientSecret) {
      setSecret(clientSecret);
    }
  }, [clientSecret]);

  useEffect(() => {
    if (redirectUrl) {
      setUrl(redirectUrl);
    }
  }, [redirectUrl]);

  useEffect(() => {
    if (rest?.connectId) {
      setConnectId(rest?.connectId);
    }
  }, [rest?.connectId]);

  const stripePromise = loadStripe(stripeKey, {
    stripeAccount: connectId,
  });

  const showButton = onInitPayment && !secret;
  const options = useMemo(() => ({ clientSecret: secret }), [secret]);

  return (
    <>
      {showButton && (
        <Button
          onClick={() =>
            onInitPayment(({ clientSecret, redirectUrl, connectId }) => {
              setSecret(clientSecret);
              setUrl(redirectUrl);
              setConnectId(connectId);
            })
          }
          progress={rest.loading}
          height={42}
        >
          {rest.buttonText || 'Pay'}
        </Button>
      )}
      {secret && stripePromise && connectId && (
        <Elements stripe={stripePromise} options={options}>
          <StripePayment clientSecret={secret} redirectUrl={url} {...rest} />
        </Elements>
      )}
    </>
  );
};

export default StripeComponent;
