import React from 'react';

type NairaProp = {
  amount: number;
  color?: string;
  nairaColor?: string;
};

const Naira = React.memo(({ amount, nairaColor, color }: NairaProp) => {
  const formatter = new Intl.NumberFormat('en-US');

  const formatCurrency = (digits) => {
    const formarted = formatter.format(digits);
    return `${formarted}`;
  };
  return (
    <span style={{ color }}>
      <span style={{ color: nairaColor }}>&#8358;</span>
      {formatCurrency(amount)}
    </span>
  );
});

export default Naira;
