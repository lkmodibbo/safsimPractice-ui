import { Box, Button, Checkbox, Grid, Text } from '@flexisaf/flexibull2';
import Currency from 'components/Currency';
import { Theme } from 'config/theme';
import { CreateStudentInvoiceItemRequest, InvoiceItemDto } from 'generated';
import { useRef, useState } from 'react';

interface IProps {
  item: InvoiceItemDto;
  addToInvoice: (request: CreateStudentInvoiceItemRequest) => void;
  loading?: boolean;
}

const OptionalItemMobile = ({ item, addToInvoice, loading }: IProps) => {
  const [quantity, setQuantity] = useState<any>(item.quantity || 1);
  const [checked, setChecked] = useState<boolean>(false);

  const inputId = `item_${item.payable_item?.id}`;

  const inputRef: any = useRef(null);

  const handleChange = (e) => {
    const val = e.target.value;
    if (val === '') {
      setQuantity(val);
    } else if (parseInt(val) && parseInt(val) > 0) {
      setQuantity(parseInt(val));
    }
  };

  const handleCheck = (e) => {
    e.stopPropagation();
    if (e.target.checked) {
      setChecked(true);
      inputRef?.current?.focus();
    } else {
      setChecked(false);
    }
  };

  const add = () => {
    setQuantity(quantity + 1);
  };

  const minus = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  return (
    <Box
      className="list-item"
      pad="15px 20px 15px 10px"
      style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
    >
      <Grid sm="auto max-content" alignItems="center">
        <Box>
          <Checkbox
            checked={checked}
            onChange={(e) => handleCheck(e)}
            label={<Text style={{ marginLeft: '-5px' }}>{item.payable_item?.name}</Text>}
            size="20px"
          />
        </Box>
        <Box align="right">
          <Text>
            <Currency amount={(item.unit_price || 0) * (quantity || 1)} />
          </Text>
        </Box>
      </Grid>
      <Grid sm="auto max-content" alignItems="center" style={{ marginTop: '5px' }}>
        <Box display="flex" margin="0 0 0 8px">
          <Button
            pale
            // color={Theme.PrimaryGrey}
            onClick={minus}
            disabled={!checked}
            style={{ padding: '10px', marginRight: '2px' }}
            height={40}
            width={40}
          >
            <Text size="18px" style={{ fontWeight: 'bold' }}>
              -
            </Text>
          </Button>
          <input
            style={{
              outline: 'none',
              border: `1px solid ${Theme.PrimaryBorderColor}`,
              width: '60px',
              height: '40px',
              padding: '5px',
              textAlign: 'center',
              fontSize: '12px',
              borderRadius: Theme.PrimaryRadius,
            }}
            id={inputId}
            type="number"
            disabled={!checked}
            value={quantity}
            // disabled
            min={1}
          />
          <Button
            pale
            onClick={add}
            disabled={!checked}
            style={{ padding: '10px', marginLeft: '2px' }}
            height={40}
            width={40}
            icon={<i className="saf-add" style={{ fontSize: '16px', marginLeft: '-2px' }} />}
          />
        </Box>
        <Box align="right">
          {checked && (
            <Button
              height={34}
              disabled={!quantity}
              progress={loading}
              onClick={() => {
                addToInvoice({
                  items: [
                    {
                      invoice_item_id: item.id || '',
                      quantity: quantity || 1,
                    },
                  ],
                });
              }}
            >
              <Text>Add item</Text>
            </Button>
          )}
        </Box>
      </Grid>
    </Box>
  );
};

export default OptionalItemMobile;
