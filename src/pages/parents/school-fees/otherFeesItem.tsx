import { Checkbox, Input, Text } from '@flexisaf/flexibull2';
import Currency from 'components/Currency';
import { Theme } from 'config/theme';
import { useCallback, useEffect, useState } from 'react';
import { FIX_ANY } from 'utils/types';
import { onlyNumbers } from 'utils/utils';

type OtherFeesItemProps = {
  item: FIX_ANY;
  handleItem: (data: FIX_ANY) => void;
};

const OtherFeesItem = ({ item, handleItem }: OtherFeesItemProps) => {
  const [quantity, setQuantity] = useState(
    item.quantity && item.quantity > 0 ? parseInt(item.quantity) : 1,
  );

  const handleSubmit = useCallback(() => {
    const data = {
      ...item,
      quantity,
    };
    handleItem(data);
  }, [quantity, handleItem, item]);

  useEffect(() => {
    handleSubmit();
  }, [quantity, handleSubmit]);

  return (
    <tr>
      <td>
        <Checkbox disabled />
      </td>
      <td>{item.item_name}</td>
      <td>
        <Input
          type="number"
          width="100px"
          min="0"
          value={quantity}
          onKeyUp={(e) => onlyNumbers(e)}
          onChange={(e) => setQuantity(parseInt(e.target.value))}
        />
      </td>
      <td>
        <Currency amount={item.amount} />
      </td>
      <td>
        <Text color={Theme.PrimaryColor}>
          <Currency amount={parseInt(item.amount) * parseInt(`${quantity}`)} />
        </Text>
      </td>
    </tr>
  );
};

export default OtherFeesItem;
