import CurrencyFormat from 'react-currency-format';
import { useAppSelector } from 'redux/hooks/useAppSelector';
import { ToWords } from 'to-words';
import { currencySymbols } from 'utils/utils';

const toWords = new ToWords({
  localeCode: 'en-NG',
  converterOptions: {
    currency: true,
    ignoreDecimal: false,
    ignoreZeroCurrency: false,
    doNotAddOnly: false,
  },
});

interface IProps {
  amount?: number | string;
  showRoundedOnMobile?: boolean;
  color?: string;
  showInWords?: boolean;
}

const Currency = ({ amount, showRoundedOnMobile, showInWords }: IProps) => {
  // const { countries } = useCountryList();
  const schoolInfo = useAppSelector((state) => state.config.schoolInfo);
  const currency = schoolInfo?.basic_school_information_dto?.currency ?? 'NGN';
  const symbol = currencySymbols[currency]?.symbol ?? '₦';
  // const currency =
  //   countries.find((item) => item.label.toLowerCase() === country?.toLowerCase())?.currency || '₦';

  const amountInWords =
    amount !== undefined && amount !== null && !isNaN(Number(amount))
      ? toWords?.convert(Number(amount))
      : '';

  const val =
    currency +
    new Intl.NumberFormat('en-GB', {
      notation: 'compact',
      compactDisplay: 'short',
    }).format(parseFloat(`${amount}`));
  return (
    <>
      {showInWords && amountInWords ? (
        <span>{amountInWords}</span>
      ) : !showRoundedOnMobile ? (
        <CurrencyFormat
          value={amount}
          displayType={'text'}
          thousandSeparator={true}
          prefix={`${symbol} `}
        />
      ) : (
        val
      )}
    </>
  );
};

export default Currency;
