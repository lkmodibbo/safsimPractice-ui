import { Box, Grid, Input, Select, Text } from '@flexisaf/flexibull2';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { select_safsims_fees_view } from 'redux/privileges/selectors';
import { selectActiveUserType } from 'redux/users/selectors';
import { FIX_ANY, SelectOptionType } from 'utils/types';

type AddItemFormProps = {
  selectOptions: FIX_ANY[];
  addItemToList: (data: FIX_ANY) => void;
  removeItem: (data: FIX_ANY) => void;
  itemList: FIX_ANY[];
  setSelectOptions: (data: FIX_ANY) => void;
};

const AddItemForm = ({
  selectOptions,
  addItemToList,
  removeItem,
  itemList,
  setSelectOptions,
}: AddItemFormProps) => {
  const [selected, setSelected] = useState<SelectOptionType[]>([]);

  const accountDashboardView = useSelector(select_safsims_fees_view);
  const activeUserType = useSelector(selectActiveUserType);
  const parentView = activeUserType === 'parent';

  const addNew = (item) => {
    addItemToList(item);
  };

  const handleQuantity = (value, id) => {
    const newList = [...itemList];
    const index = newList?.findIndex((item) => item?.id === id);
    if (index > -1) {
      newList[index].quantity = value;
      addItemToList(newList);
    }
  };

  const handleSelectItem = (e) => {
    const value = e.map((item) => item.value);
    addNew(value);
  };

  return (
    <>
      <Box margin="0 0 10px 0">
        <Box>
          <Select
            placeholder="Select item"
            style={{ width: '100%' }}
            isMulti
            value={selected}
            options={
              selectOptions &&
              selectOptions.map((item) => {
                return {
                  label: item.name && item.name,
                  value: item,
                };
              })
            }
            onChange={(e) => {
              const val = e ? e : [];
              setSelected(val);
              handleSelectItem(val);
            }}
          />
        </Box>
      </Box>

      <Box>
        {itemList.length > 0 && (
          <Grid default="35% 15% 30% 15%">
            <Text uppercase bold size="11px" style={{ padding: '10px 0' }}>
              Item
            </Text>
            <Text uppercase bold size="11px" style={{ padding: '10px 0' }}>
              Qty
            </Text>
            <Text uppercase bold size="11px" style={{ padding: '10px 0' }}>
              Amount
            </Text>
            <Text uppercase bold size="11px" style={{ padding: '10px 0' }}>
              Total
            </Text>
          </Grid>
        )}

        {itemList.map((x) => (
          <Box key={x.id} margin="0 0 10px 0">
            <Grid default="33% 14% 20% 23%">
              <Box>
                <Input
                  placeholder="Name"
                  type="text"
                  disabled
                  value={x.name}
                  style={{ width: '100%' }}
                />
              </Box>
              <Box>
                <Input
                  placeholder="Quantity"
                  type="number"
                  disabled={parentView ? false : !accountDashboardView}
                  value={parseInt(x.quantity)}
                  onChange={(e) => handleQuantity(e?.target?.value, x?.id)}
                  style={{ width: '100%' }}
                />
              </Box>
              <Box>
                <Input
                  placeholder="Amount"
                  disabled
                  type="currency"
                  value={parseInt(x.unit_price)}
                  style={{ width: '100%' }}
                />
              </Box>
              <Box>
                <Input
                  placeholder="Total"
                  disabled
                  type="currency"
                  value={parseInt(x.amount)}
                  style={{ width: '100%' }}
                />
              </Box>
            </Grid>
          </Box>
        ))}
      </Box>
    </>
  );
};

export default AddItemForm;
