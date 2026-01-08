import { Box, Checkbox, Grid, StatusIndicator, Tag, Text } from '@flexisaf/flexibull2';
import Currency from 'components/Currency';
import { Theme } from 'config/theme';
import { CheckoutItem, InvoiceItemDto } from 'generated';
import { lighten } from 'polished';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { getUrlParam } from 'utils/utils';

interface IProps {
  item: CheckoutItem;
  deleteItemFromInvoice: (payableItemId: string, onFail?: any) => void;
  deletingItem?: boolean;
  optionalItems: InvoiceItemDto[];
  checkHasPaidForItem: (payableItemId: string) => boolean;
}

const CompulsoryItemMobile = ({
  item,
  optionalItems,
  deleteItemFromInvoice,
  checkHasPaidForItem,
}: IProps) => {
  const { id: studentId } = useParams();
  const urlTerm = getUrlParam('term');
  const [checked, setChecked] = useState<boolean>(true);

  const handleCheck = (e) => {
    e.stopPropagation();
    setChecked(e.target.checked);
    if (!e.target.checked) {
      deleteItemFromInvoice(item.item_id || '', () => setChecked(true));
    }
  };

  const isOptional = !!optionalItems?.find((x) => x.payable_item?.id === item.item_id);
  const isDisabled = !isOptional || checkHasPaidForItem(item.item_id || '');

  return (
    <Box
      className="list-item"
      pad="15px 20px 15px 10px"
      style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
    >
      <Grid sm="auto max-content" alignItems="center">
        <Box>
          <Checkbox
            label={<Text style={{ marginLeft: '-5px' }}>{item.item_name}</Text>}
            checked={checked}
            disabled={isDisabled}
            color={isDisabled ? Theme.PrimaryGrey : Theme.PrimaryColor}
            onChange={(e) => handleCheck(e)}
            size="20px"
          />
        </Box>
        <Box align="right">
          <Text>
            <Currency amount={(item.unit_price || 0) * (item.quantity || 1)} />
          </Text>
        </Box>
      </Grid>
      <Grid sm="auto max-content" alignItems="center" style={{ marginTop: '5px' }}>
        <Box>
          <StatusIndicator
            compound
            label={<Text size="10px"> {!isOptional ? 'Complusory item' : 'Optional item'} </Text>}
            color={!isOptional ? '#1ee3cf' : '#FF9600'}
          />
        </Box>
        <Box align="right">
          <Tag
            color={Theme.PrimaryGrey}
            style={{ border: 'none', borderRadius: Theme.SecondaryRadius }}
          >
            <Text size="10px" color={lighten(0.2, Theme.PrimaryFontColor)}>
              Quantity: &nbsp;{' '}
            </Text>
            <Text bold size="10px" color={Theme.PrimaryFontColor}>
              {item.quantity}
            </Text>
          </Tag>
        </Box>
      </Grid>
    </Box>
  );
};

export default CompulsoryItemMobile;
