import { Button, Text } from '@flexisaf/flexibull2';
import Currency from 'components/Currency';
import { Theme } from 'config/theme';
import { CreateStudentInvoiceItemRequest, InvoiceItemDto } from 'generated';
import { useState } from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

interface IProps {
  item: InvoiceItemDto | undefined;
  loading?: boolean;
  addToInvoice: (request: CreateStudentInvoiceItemRequest) => void;
}

const OptionalItem = ({ item, loading, addToInvoice }: IProps) => {
  const [quantity, setQuantity] = useState<number>(item?.quantity || 1);

  const fontSize = useBreakpointValue({
    base: '16px',
    md: '12px',
  });

  const add = () => {
    setQuantity(quantity + 1);
  };

  const minus = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  return (
    <>
      <tr>
        <td>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <p>{item?.payable_item?.name}</p>
          </div>
        </td>
        <td>
          <Button
            color={Theme.PrimaryGrey}
            onClick={minus}
            style={{ padding: '10px', height: '30px', marginRight: '2px' }}
          >
            <Text size="18px" style={{ fontWeight: 'bold' }}>
              -
            </Text>
          </Button>
          <input
            style={{
              outline: 'none',
              border: '1px solid #999',
              width: '40px',
              height: '30px',
              padding: '5px',
              textAlign: 'center',
              fontSize,
            }}
            disabled
            min={1}
            value={quantity}
          />
          <Button onClick={add} style={{ padding: '10px', height: '30px', marginLeft: '2px' }}>
            <Text size="18px" style={{ fontWeight: 'bold' }}>
              +
            </Text>
          </Button>
        </td>
        <td>
          <Currency amount={item?.unit_price || 0} />
        </td>
        <td>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
            }}
          >
            <p style={{ marginRight: '5px' }}>
              <Currency amount={(item?.unit_price || 0) * quantity} />
            </p>
            <Button
              color={Theme.PrimaryColor}
              progress={loading}
              spaceLeft
              style={{
                height: '30px',
              }}
              onClick={() => {
                addToInvoice({
                  items: [
                    {
                      invoice_item_id: item?.id || '',
                      quantity,
                    },
                  ],
                });
              }}
            >
              Add
            </Button>
          </div>
        </td>
      </tr>
    </>
  );
};

export default OptionalItem;
