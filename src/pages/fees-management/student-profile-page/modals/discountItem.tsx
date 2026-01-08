import { Input, Notify, Select } from '@flexisaf/flexibull2';
import Currency from 'components/Currency';
import { useCallback, useEffect, useMemo, useState } from 'react';
import styled from 'styled-components';
import { FIX_ANY } from 'utils/types';

const CustomInput = styled(Input)`
  border: none;
  background: transparent;
  outline: none;
  /* .flexi-input {
    
} */
`;

type DiscountItemProps = {
  item: FIX_ANY;
  handleItem: (data: FIX_ANY) => void;
  editMode: string;
};

const DiscountItem = ({ item, handleItem, editMode }: DiscountItemProps) => {
  const itemAmount = useMemo(
    () => (item && item.discount_type.toLowerCase() === 'fixed' ? item.amount : item.percentage),
    [item],
  );

  const [discountType, setDiscountType] = useState(
    item && item.discount_type ? item.discount_type : 'fixed',
  );
  const [amount, setAmount] = useState(itemAmount);
  const [comments, setComments] = useState(item && item.comments ? item.comments : '');

  useEffect(() => {
    if (discountType === 'percentage' && parseInt(amount) > 100) {
      setAmount(100);
    }
  }, [amount, discountType]);

  useEffect(() => {
    setDiscountType(item?.discount_type);
  }, [item?.discount_type]);

  useEffect(() => {
    setAmount(itemAmount);
    setDiscountType(item.discount_type);
    setComments(item.comments);
  }, [item, itemAmount]);

  const handleSubmit = useCallback(() => {
    const data = {
      ...item,
      discount_type: discountType?.toUpperCase(),
      amount: discountType?.toLowerCase() === 'fixed' ? amount : '0',
      percentage: discountType?.toLowerCase() === 'percentage' ? amount : '0',
      comments,
    };
    handleItem(data);
  }, [item, discountType, handleItem, amount, comments]);

  const checkDiscount = (e, item) => {
    e.stopPropagation();
    if (
      e?.target?.value > item?.invoice_item_total_amount &&
      discountType?.toLowerCase() !== 'percentage'
    ) {
      Notify(`Discount cannot be more than ${item?.invoice_item_total_amount}`, {
        status: 'warning',
      });
    } else {
      setAmount(e.target.value);
    }
  };

  useEffect(() => {
    handleSubmit();
  }, [discountType, amount, comments, handleSubmit]);

  return (
    <tr>
      <td>{item.payable_item_name}</td>
      <td>{item.item_type}</td>
      <td>
        {' '}
        <Currency amount={item.invoice_item_total_amount} />
      </td>
      <td>
        <Select
          disable={editMode === 'all_items'}
          placeholder="select discount type"
          defaultValue={
            item.discount_type.toLowerCase() === 'fixed'
              ? { label: 'Fixed', value: 'fixed' }
              : { label: 'Percentage', value: 'percentage' }
          }
          options={[
            { label: 'Percentage', value: 'percentage' },
            { label: 'Fixed', value: 'fixed' },
          ]}
          value={{ label: discountType?.toUpperCase(), value: discountType?.toLowerCase() }}
          onChange={(e) => setDiscountType(e.value)}
        />
      </td>
      <td style={{ minWidth: '100px' }}>
        {discountType?.toLowerCase() === 'percentage' ? '%' : ''}
        <CustomInput
          disabled={editMode === 'all_items'}
          placeholder="0"
          type="number"
          value={amount}
          onChange={(e) => {
            checkDiscount(e, item);
          }}
          style={{ width: '90%' }}
        />
      </td>
      <td>
        <CustomInput
          disabled={editMode === 'all_items'}
          placeholder="enter comment here"
          value={comments}
          width="100%"
          onChange={(e) => {
            setComments(e.target.value);
          }}
        />
      </td>
      <td></td>
    </tr>
  );
};

export default DiscountItem;
