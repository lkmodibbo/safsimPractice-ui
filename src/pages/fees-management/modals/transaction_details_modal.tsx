import { Box, Grid, SideSheet, Table, Text } from '@flexisaf/flexibull2';
import Currency from 'components/Currency';
import { Theme } from 'config/theme';
import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import moment from 'moment';
import { Img } from 'pages/staff-management/styles';
import styled from 'styled-components';
import { FIX_ANY } from 'utils/types';

const BoldText = styled(Text)`
  font-size: 13px;
  font-weight: bold;
`;

const columns = [
  {
    title: 'Item',
    dataIndex: 'item_name',
    key: 'item_name',
  },
  {
    title: 'Quantity',
    dataIndex: 'quantity',
    key: 'quantity',
  },
  {
    title: 'Amount',
    dataIndex: 'amount',
    key: 'amount',
  },
];

type Props = {
  open: boolean;
  close: (val: boolean) => void;
  details: FIX_ANY;
};

const TransactionDetailsModal = ({ open, close, details = {} }: Props) => {
  const isTermly = useIsTermlySetup();

  return (
    <SideSheet open={open} onClose={close}>
      <Box pad="20px 30px">
        <h1>Transaction Details</h1>
      </Box>
      <Box display="inline-flex" style={{ alignItems: 'center' }} pad="10px 30px">
        <Img src={details?.profile_picture} bRadius="100%" height="80px" width="80px" />
        <Box style={{ marginLeft: '20px' }}>
          <Text size="15px" block>
            {details.child}
          </Text>
          <Text size="10px" color={Theme.PrimaryColor}>
            {details.student_id}
          </Text>
        </Box>
      </Box>
      <Grid default="repeat(3, 1fr)">
        <Box pad="20px 30px">
          <BoldText block>{details.class}</BoldText>
          <Text block size="11px" color={Theme.PrimaryGrey}>
            Class
          </Text>
        </Box>
        {isTermly ? (
          <Box pad="20px 30px">
            <BoldText>{details.session}</BoldText>
            <Text block size="11px" color={Theme.PrimaryGrey}>
              Session
            </Text>
          </Box>
        ) : (
          <Box pad="20px 30px">
            <BoldText>{moment(details.date_created).format('YYYY')}</BoldText>
            <Text block size="11px" color={Theme.PrimaryGrey}>
              Year
            </Text>
          </Box>
        )}
        {isTermly ? (
          <Box pad="20px 30px">
            <BoldText>{details.term}</BoldText>
            <Text block size="11px" color={Theme.PrimaryGrey}>
              Term
            </Text>
          </Box>
        ) : (
          <Box pad="20px 30px">
            <BoldText>{moment(details.date_created).format('MMMM')}</BoldText>
            <Text block size="11px" color={Theme.PrimaryGrey}>
              Month
            </Text>
          </Box>
        )}
      </Grid>
      <Grid default="repeat(3, 1fr)">
        <Box pad="20px 30px">
          <BoldText>
            <Currency amount={details.amount} />
          </BoldText>
          <Text block size="11px" color={Theme.PrimaryGrey}>
            Amount paid
          </Text>
        </Box>
        <Box pad="20px 30px">
          <BoldText>{moment(details.date_created).format('YYYY-MM-DD')}</BoldText>
          <Text block size="11px" color={Theme.PrimaryGrey}>
            Date Created
          </Text>
        </Box>
        <Box pad="20px 30px">
          <BoldText block>{details.payment_method}</BoldText>
          <Text block size="11px" color={Theme.PrimaryGrey}>
            Payment Method
          </Text>
        </Box>
        {details?.payment_method === 'PAYSTACK' || details?.payment_method === 'STRIPE' ? null : (
          <Box pad="20px 30px">
            <BoldText block>{details?.approved_by?.full_name || '--/--'}</BoldText>
            <Text block size="11px" color={Theme.PrimaryGrey}>
              Payment captured by
            </Text>
          </Box>
        )}
      </Grid>
      <Box pad="20px 30px">
        <Table naked hasShadow striped cellPad="12px 15px">
          <table>
            <thead>
              <tr>
                {columns &&
                  columns.map((elem, index) => {
                    return <th key={elem.key ? elem.key : index}>{elem.title}</th>;
                  })}
              </tr>
            </thead>
            <tbody>
              {details &&
                details.invoice_items?.map((elem, index) => {
                  return (
                    <tr key={index}>
                      <td key="item_name" data-label="item_name">
                        {elem.payable_item?.name}
                      </td>
                      <td key="quantity" data-label="quantity">
                        {elem.quantity}
                      </td>
                      <td key="amount" data-label="amount">
                        <Text>
                          <Currency amount={elem.unit_price} />
                        </Text>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </Table>
      </Box>
      <Box
        display="flex"
        style={{ flexDirection: 'column', alignItems: 'flex-end' }}
        pad="10px 30px"
      >
        <Text block bold size="18px">
          <Currency amount={details.amount} />
        </Text>
        <Text block size="11px" color={Theme.PrimaryGrey}>
          Amount paid
        </Text>
      </Box>
    </SideSheet>
  );
};

export default TransactionDetailsModal;
