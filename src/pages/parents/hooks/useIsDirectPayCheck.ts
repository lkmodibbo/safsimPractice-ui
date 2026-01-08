import { useLocation } from 'react-router-dom';

const useIsDirectPayCheck = () => {
  const location = useLocation();
  const isDirectPay =
    location.pathname.split('').slice(0, 7).join('') === '/direct' ||
    location.pathname.split('').slice(0, 12)?.join('') === '/make-direct';
  return {
    isDirectPay,
  };
};

export default useIsDirectPayCheck;
