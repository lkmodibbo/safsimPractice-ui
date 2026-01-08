import { Avatar, Box, Button, Grid, Loader, PageTitle, Spacer, Text } from '@flexisaf/flexibull2';
import Currency from 'components/Currency';
import { Theme } from 'config/theme';
import {
  CreateStudentInvoiceItemRequest,
  InvoiceItemDto,
  SchoolFeesCheckoutResponse,
} from 'generated';
import { lighten } from 'polished';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { selectSchoolFeesConfig } from 'redux/configuration/selector';
import styled from 'styled-components';
import { MonthType } from 'utils/types';
import { getUrlParam, nameOrder } from 'utils/utils';
import CompulsoryItemMobile from '../../components/CompulsoryItemMobile';
import OptionalItemMobile from '../../components/OptionalItemMobile';
import PaymentMethod from './modals/payment-method';
import RecordBankPaymentMobile from './modals/recordBankPaymentMobile';

const InforBubble = styled.div`
  border-radius: ${Theme.SecondaryRadius};
  background-color: ${(props) => props.bgColor};
  padding: 22px 20px;
  display: block;
  justify-content: space-between;
  margin: ${(props) => props.margin};
`;
interface IProps {
  checkout: SchoolFeesCheckoutResponse | undefined;
  optionalItems: InvoiceItemDto[] | undefined;
  addItemLoading?: boolean;
  deletingItem?: boolean;
  addToInvoice: (request: CreateStudentInvoiceItemRequest) => void;
  deleteItemFromInvoice: (payableItemId: string, onFail?: () => void) => void;
  charges: number;
  total: number;
  paymentAmount: number;
  handleAmount: (e: any) => void;
  setPaymentMethod: (e: string) => void;
  onStartPayment: () => void;
  checkHasPaidForItem: (payableItemId: string) => boolean;
  monthYear: {
    year: number;
    month: MonthType;
  };
  loadingInvoiceTemplate: boolean;
}

const SingleStudentView = ({
  checkout,
  optionalItems,
  addToInvoice,
  addItemLoading,
  deleteItemFromInvoice,
  deletingItem,
  charges,
  total,
  paymentAmount,
  handleAmount,
  setPaymentMethod,
  onStartPayment,
  checkHasPaidForItem,
  monthYear,
  loadingInvoiceTemplate,
}: IProps) => {
  const [paymentMethodModal, sePaymentMethodModal] = useState(false);

  const { id: studentId } = useParams();
  const urlTerm = getUrlParam('term');
  const urlSession = getUrlParam('session');

  const history = useNavigate();
  const [recordPaymentModal, setRecordPaymentModal] = useState(false);
  const schoolFeesConfig = useSelector(selectSchoolFeesConfig);

  return (
    <Box pad="0 0 80px 0">
      <PageTitle>
        <Text bold size={Theme.H6}>
          School Fees
        </Text>
      </PageTitle>
      {schoolFeesConfig?.enable_manual_payment ? (
        <InforBubble bgColor="#EEDEFE" margin="0 0 20px 0">
          <Box display="flex" style={{ alignItems: 'start' }}>
            <Box>
              <Text size={Theme.H3}>
                {' '}
                <i className="saf-bank" />{' '}
              </Text>
            </Box>
            <Box margin="0 0 0 15px">
              <Text uppercase block size={Theme.Paragraph} style={{ fontWeight: '700' }}>
                {' '}
                Record Payments Made Outside the Portal{' '}
              </Text>
              <Spacer space={5} />
              <Text>
                If you made payment outside SAFSIMS e.g. direct transfer, POS or at the bank, you
                can upload your evidence of payment by clicking the <b>“Record Payment”</b> button.
              </Text>
              <Box margin="15px 0 0">
                <Button
                  color={Theme.PrimaryFontColor}
                  onClick={() => setRecordPaymentModal(!recordPaymentModal)}
                >
                  Record Payment
                </Button>
              </Box>
            </Box>
          </Box>
        </InforBubble>
      ) : null}
      <Box background="#ECECEC" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
        <Box pad="20px 10px">
          <Grid sm=" max-content auto" alignItems="center">
            <Box
              pad="0 10px 0 0"
              align="center"
              style={{ borderRight: `1px solid ${Theme.PrimaryBorderColor}`, cursor: 'pointer' }}
              onClick={() => history(-1)}
            >
              <i className="saf-arrow-left-2" /> Back
            </Box>
            <Box style={{ display: 'flex', alignItems: 'center' }}>
              <Avatar
                round
                size="30px"
                src={checkout?.student_info?.profile_picture}
                name={nameOrder({ data: checkout?.student_info })}
              />
              <Text style={{ marginLeft: '5px' }}>
                {nameOrder({ data: checkout?.student_info })}
              </Text>
            </Box>
          </Grid>
        </Box>
      </Box>
      <Box
        pad="20px"
        display="flex"
        style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
      >
        <Box
          pad="0 20px 0 0"
          width="50%"
          style={{ borderRight: `1px solid ${Theme.PrimaryBorderColor}` }}
          align="right"
        >
          <Text uppercase block size="10px">
            discount
          </Text>
          <Text size="16px" color={Theme.PrimaryFontColor}>
            <Currency
              amount={checkout?.total_discount || 0}
              color={Theme.PrimaryFontColor}
              // nairaColor={lighten(0.3, Theme.PrimaryFontColor)}
            />
            {/* <Text size="12px">.00</Text> */}
          </Text>
        </Box>
        <Box width="50%" align="right">
          <Text uppercase block size="10px">
            paid
          </Text>
          <Text bold size="16px" color="#0066F5">
            <Currency
              amount={checkout?.total_amount_paid || 0}
              color={'#0066F5'}
              // nairaColor={lighten(0.3, '#0066F5')}
            />
            {/* <Text size="12px">.00</Text> */}
          </Text>
        </Box>
      </Box>
      <Box
        pad="20px"
        align="right"
        style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
      >
        <Text uppercase block size="10px">
          outstanding
        </Text>
        <Text bold size="16px" color={Theme.PrimaryRed}>
          <Currency
            amount={checkout?.total_balance || 0}
            color={Theme.PrimaryRed}
            // nairaColor={lighten(0.3, Theme.PrimaryRed)}
          />
          {/* <Text size="12px">.00</Text> */}
        </Text>
      </Box>
      <Box className="invoice-items">
        {/* complusory items list */}
        <Box className="complusory-list">
          <Box
            pad="10px 20px"
            background={lighten(0.25, Theme.PrimaryGrey)}
            style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
          >
            <Text>Invoice Items</Text>
          </Box>
          {checkout?.compulsory_items?.map((item) => (
            <CompulsoryItemMobile
              item={item}
              optionalItems={optionalItems || []}
              deleteItemFromInvoice={deleteItemFromInvoice}
              deletingItem={deletingItem}
              checkHasPaidForItem={checkHasPaidForItem}
            />
          ))}
        </Box>
        {/* optional items list */}
        <Box className="complusory-list">
          <Box
            pad="10px 20px"
            background={lighten(0.25, Theme.PrimaryGrey)}
            style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
          >
            <Text>Optional Items</Text>
          </Box>

          {loadingInvoiceTemplate ? (
            <Box pad="20px" style={{ display: 'flex' }}>
              <Loader style={{ margin: 'auto' }} />
            </Box>
          ) : (
            <>
              {optionalItems
                ?.filter(
                  (item) =>
                    !checkout?.compulsory_items?.find((x) => x.item_id === item.payable_item?.id),
                )
                .map((item) => (
                  <OptionalItemMobile
                    key={item.id}
                    item={item}
                    addToInvoice={addToInvoice}
                    loading={addItemLoading}
                  />
                ))}
            </>
          )}
        </Box>
        <Box align="center" pad="20px">
          {(checkout?.total_balance || 0) > 0 && (
            <Button
              style={{ width: '100%' }}
              onClick={() => sePaymentMethodModal(!paymentMethodModal)}
            >
              Make payment
            </Button>
          )}
        </Box>
      </Box>

      <PaymentMethod
        open={paymentMethodModal}
        close={() => sePaymentMethodModal(!paymentMethodModal)}
        charges={charges}
        paymentAmount={paymentAmount}
        handleAmount={handleAmount}
        setPaymentMethod={setPaymentMethod}
        onStartPayment={onStartPayment}
        total={total}
        checkout={checkout}
      />
      <RecordBankPaymentMobile
        termId={urlTerm || ''}
        open={recordPaymentModal}
        close={() => setRecordPaymentModal(!recordPaymentModal)}
        students={
          checkout?.student_info
            ? [
                {
                  ...checkout?.student_info,
                  amount: checkout.total_balance || 0,
                  amountToPay: checkout.total_balance || 0,
                  term: checkout?.term,
                  year: checkout?.year,
                  month: checkout?.month,
                },
              ]
            : []
        }
        monthYear={monthYear}
        totalAmount={checkout?.total_balance || 0}
      />
    </Box>
  );
};

export default SingleStudentView;
