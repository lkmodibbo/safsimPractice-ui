const publicKey = {
  development:
    'pk_test_51MsIqYHiNbcpy2Q0KVqQ4Tnf6Cje7MxIkcqUrvKKUO3BB9EHj0EswkkAfHt7JYB7BdRko4kxTCMGEnPR9Lib1mUU008FTwrWom',
  staging:
    'pk_live_51MsIqYHiNbcpy2Q0OHsF9txIm7WF79R64ggGuHuOqi6U1G5U2PRuec0lOwPCi0s1FbmNziHd5t8kuTrPkF0NERIu008P2NBxrX',
  production:
    'pk_live_51MsIqYHiNbcpy2Q0OHsF9txIm7WF79R64ggGuHuOqi6U1G5U2PRuec0lOwPCi0s1FbmNziHd5t8kuTrPkF0NERIu008P2NBxrX',
};

const fees = {
  USD: { Percent: 2.9, Fixed: 0.3 },
  GBP: { Percent: 1.5, Fixed: 0.2 },
  EUR: { Percent: 1.5, Fixed: 0.2 },
  CAD: { Percent: 2.9, Fixed: 0.3 },
  AUD: { Percent: 1.75, Fixed: 0.3 },
  NOK: { Percent: 2.9, Fixed: 2 },
  DKK: { Percent: 2.9, Fixed: 1.8 },
  SEK: { Percent: 2.9, Fixed: 1.8 },
  JPY: { Percent: 3.6, Fixed: 0 },
  MXN: { Percent: 3.6, Fixed: 3 },
};

export function calcStripeFee(amount: number, currency: string) {
  const _fee = fees[currency];
  const total = (amount + parseFloat(_fee.Fixed)) / (1 - parseFloat(_fee.Percent) / 100);
  const fee = total - amount;

  return {
    amount: amount,
    fee: parseFloat(fee.toFixed(2)),
    total: parseFloat(total.toFixed(2)),
  };
}

export default publicKey[process.env.REACT_APP_ENV || process.env.NODE_ENV];
