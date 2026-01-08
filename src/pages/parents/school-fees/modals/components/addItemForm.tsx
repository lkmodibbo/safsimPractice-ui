import { Box, Button, Grid, Input, Select } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useState } from 'react';
import { FIX_ANY } from 'utils/types';

type AddItemProps = {
  selectOptions: FIX_ANY[];
  addItemToList: (data: FIX_ANY) => void;
  removeItem: (data: FIX_ANY) => void;
  item: FIX_ANY;
  itemList: FIX_ANY[];
  setSelectOptions: (data: FIX_ANY) => void;
};

const AddItemForm = ({
  selectOptions,
  addItemToList,
  removeItem,
  item,
  itemList,
  setSelectOptions,
}: AddItemProps) => {
  const [quantity, setQuantity] = useState(0);
  const [price, setPrice] = useState(0);
  const [payableItem, setPayableItem] = useState('');
  const [selected, setSelected] = useState({ label: '', value: '' });

  const addNew = () => {
    const obj = { ...item, quantity, price, payableItem };
    addItemToList(obj);
  };

  const handleSelectItem = (e) => {
    const value = e.value;
    setSelected(e);
    setPayableItem(value);
    const p = selectOptions?.find(({ invoice_item_id }) => invoice_item_id === value);
    setPrice(p.unit_price);
    setSelectOptions((prev) => {
      return prev.filter(({ id }) => id !== value);
    });
    addNew();
  };

  return (
    <Box margin="0 0 10px 0">
      <Grid default="35% 15% 30% 15%">
        <Box>
          <Select
            placeholder="Select item"
            style={{ width: '100%' }}
            defaultValue={selected}
            options={
              selectOptions &&
              selectOptions.map((item) => {
                return {
                  label: item.item_name && item.item_name,
                  value: item.invoice_item_id && item.invoice_item_id,
                };
              })
            }
            onChange={(e) => handleSelectItem(e)}
          />
        </Box>
        <Box>
          <Input
            placeholder="Enter quantity"
            type="number"
            value={quantity}
            style={{ width: '100%' }}
            onChange={(e) => setQuantity(e.target.value)}
            onBlur={addNew}
          />
        </Box>
        <Box>
          <Input
            placeholder="Price"
            type="number"
            value={!quantity ? price : price * quantity}
            style={{ width: '100%' }}
            disabled
          />
        </Box>
        {itemList.length > 1 && (
          <Box>
            <Button
              color={Theme.PrimaryRed}
              spaceRight
              icon={<i className="saf-trash" style={{ fontSize: '18px' }} />}
              onClick={() => removeItem(item)}
            />
          </Box>
        )}
      </Grid>
    </Box>
  );
};

export default AddItemForm;
