import currencyToSymbolMap from 'currency-symbol-map/map';
import LocaleCurrency from 'locale-currency';
import { useEffect, useState } from 'react';
import countryList from 'react-select-country-list';
import { useAppSelector } from 'redux/hooks/useAppSelector';

const useCountryList = () => {
  const list = useAppSelector((state) => state.config.countryList);
  const [countries, setCountries] = useState(list || []);

  const fetchCountries = () => {
    if (!countries.length) {
      const data = countryList()
        .getData()
        .map((item) => ({
          ...item,
          currency: currencyToSymbolMap[LocaleCurrency.getCurrency(item.value) || 'NGN'],
        }));
      setCountries(data);
    }
  };

  useEffect(() => {
    fetchCountries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    countries,
  };
};

export default useCountryList;
