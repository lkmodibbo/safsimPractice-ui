import {
  Avatar,
  Box,
  Button,
  CardSelector,
  Grid,
  Input,
  Loader,
  Notify,
  PageTitle,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import Currency from 'components/Currency';
import DeleteModal from 'components/DeleteModal/DeleteModal';
import BreadCrumbs from 'components/breadcrumb';
import { Invoice } from 'components/invoice';
import { Theme } from 'config/theme';
import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import useStudentGet from 'general-hooks/useStudentGet';
import { CreateStudentInvoiceItemRequest, InvoiceItemDto } from 'generated';
import useAddItemToInvoice from 'pages/fees-management/student-profile-page/hooks/useAddItemToInvoice';
import useDeleteItemFromInvoice from 'pages/fees-management/student-profile-page/hooks/useDeleteItemFromInvoice';
import { ComplianceInfo } from 'pages/safsims-configuration/tabs/complianceModal';
import useInvoiceTemplatesFetch from 'pages/safsims-configuration/tabs/fees-tabs/invoice-templete/hooks/useInvoiceTemplatesFetch';
import { useEffect, useMemo, useState } from 'react';
import Media from 'react-media';
import { connect, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import {
  selectAllExistingTerms,
  selectCurrentSession,
  selectCurrentTerm,
  selectSchoolFeesConfig,
  selectSchoolInfo,
} from 'redux/configuration/selector';
import {
  editInvoiceItemsStart,
  fetchInvoicesSessionsStart,
  fetchInvoicesStart,
  fetchInvoicesTermsStart,
  getBulkCheckoutInfoStart,
  getCheckoutStart,
  handleAddInvoiceItemModal,
  makePaymentStart,
  parentAddInvoiceItemStart,
} from 'redux/invoice/actions';
import {
  selectAddInvoiceItemModal,
  selectBulkCheckoutInfo,
  selectButtonLoading,
  selectCheckout,
  selectIsLoading,
  selectListOfInvoices,
  selectListOfSessions,
  selectListOfTerms,
  selectMakePaymentModal,
  selectPaymentLink,
} from 'redux/invoice/selectors';
import { selectParentInfo } from 'redux/parent/selectors';
import { setActiveChildPayment } from 'redux/users/actions';
import { selectCurrentUser } from 'redux/users/selectors';
import { createStructuredSelector } from 'reselect';
import styled from 'styled-components';
import { calcStripeFee } from 'utils/stripeKey';
import { FIX_ANY, MonthType } from 'utils/types';
import { getUrlParam, nameOrder, paymentOptions } from 'utils/utils';
import useCheckoutDetailsGet from '../hooks/useCheckoutDetailsGet';
import useIsDirectPayCheck from '../hooks/useIsDirectPayCheck';
import useReceiptsGet from '../hooks/useReceiptsGet';
import RecordBankPayment from '../modals/recordBankPayment';
import OptionalItem from './components/OptionalItem';
import SingleStudentView from './mobile-view/payment/single-student-view';
import AddInvoiceItemModal from './modals/addInvoiceItemModal';
import InvoiceHistory from './modals/invoice-history';
import MakePaymentModal from './modals/makePaymentModal';

type MakePaymentProps = {
  fetchInvoicesSessions(): void;
  fetchInvoicesTerms: (data: string) => void;
  isLoading: boolean;
  listOfSessions: FIX_ANY[];
  parent: FIX_ANY;
  listOfTerms: FIX_ANY[];
  handleItemModal: (val: boolean) => void;
  addItemModal: boolean;
  buttonLoading: boolean;
  initiatePayment: (data: FIX_ANY) => void;
  handleMakePaymentModal: (val: boolean) => void;
  makePaymentModal: boolean;
  editInvoice: (data: FIX_ANY) => void;
  getCheckoutDetails: (data: FIX_ANY) => void;
  checkout: FIX_ANY;
  paymentLink: string;
  currentTerm: string;
  currentSession: string;
  addToInvoice: (data: FIX_ANY) => void;
  setActiveChildPayment: (data: FIX_ANY) => void;
  allExistingTerms: FIX_ANY[];
  fetchInvoices: (data: { term_id: string }) => void;
  listOfInvoices: FIX_ANY;
  user: FIX_ANY;
};

export const InforBubble = styled.div`
  border-radius: ${Theme.SecondaryRadius};
  background-color: ${(props) => props.bgColor};
  padding: 26px 22px;
  display: flex;
  justify-content: space-between;
  margin: ${(props) => props.margin};
`;

const MakePayment = ({
  fetchInvoicesSessions,
  fetchInvoicesTerms,
  isLoading,
  listOfSessions,
  parent,
  listOfTerms,
  handleItemModal,
  addItemModal,
  buttonLoading,
  initiatePayment,
  editInvoice,
  getCheckoutDetails,
  paymentLink,
  currentTerm,
  currentSession,
  addToInvoice,
  setActiveChildPayment,
  allExistingTerms,
  fetchInvoices,
  listOfInvoices,
  user,
}: MakePaymentProps) => {
  const [openDeleteConfirmation, setOpenDeleteConfirmation] = useState<boolean>(false);
  const [makePaymentModal, handleMakePaymentModal] = useState<boolean>(false);
  const { id: url_id } = useParams();

  const isTermly = useIsTermlySetup();

  const urlTerm = getUrlParam('term');
  const urlMonth = getUrlParam('month') as MonthType;
  const urlYear = getUrlParam('year');
  const urlSession = getUrlParam('session');

  const schoolFeesConfig = useSelector(selectSchoolFeesConfig);

  const [session_id, setSessionId] = useState(urlSession || currentSession);
  const [term, setTerm] = useState(urlTerm || currentTerm);
  const [uuid, setUuid] = useState<any>(url_id);
  const [invoiceDeleteItem, setInvoiceDeleteItem] = useState<
    | {
        studentId: string;
        itemId: string;
        termId: string;
        sessionId: string;
        callback?: () => void;
      }
    | undefined
  >(undefined);

  const { checkout, loadingCheckout, refetchCheckout } = useCheckoutDetailsGet({
    studentId: uuid,
    termId: term,
    month: urlMonth,
    year: urlYear ? parseInt(urlYear || '') : undefined,
  });

  const { addItemToInvoice, loading: addingItem } = useAddItemToInvoice({
    callback: refetchCheckout,
  });

  const { deleteItemFromInvoice, loading: deletingItem } = useDeleteItemFromInvoice({
    callback: refetchCheckout,
    checkout,
  });

  const handleDeleteItemFromInvoice = () => {
    const onCallback = () => {
      setInvoiceDeleteItem(undefined);
      setOpenDeleteConfirmation(false);
    };

    deleteItemFromInvoice({
      studentId: invoiceDeleteItem?.studentId as string,
      payableItemId: invoiceDeleteItem?.itemId as string,
      termId: invoiceDeleteItem?.termId as string,
      sessionId: invoiceDeleteItem?.sessionId as string,
      onSuccess: onCallback,
      onFail: () => {
        onCallback();
        invoiceDeleteItem?.callback?.();
      },
    });
  };

  useEffect(() => {
    if (invoiceDeleteItem) {
      setOpenDeleteConfirmation(true);
    }
  }, [invoiceDeleteItem]);

  const [activeStudent, setActiveStudent] = useState<any>({});
  const [paymentAmount, setPaymentAmount] = useState(checkout?.total_balance || 0);
  const [payment_method, setPaymentMethod] = useState('');

  const [invoiceHistory, setInvoiceHistory] = useState(false);
  const [recordPaymentModal, setRecordPaymentModal] = useState(false);

  const { basic_school_information_dto } = useSelector(selectSchoolInfo);
  const currency = basic_school_information_dto?.currency ?? 'NGN';

  const history = useNavigate();

  useEffect(() => {
    if (urlTerm) {
      setTerm(urlTerm);
    }
  }, [urlTerm]);

  const { student: studentDetails } = useStudentGet({ id: uuid });

  //  S T A R T   :   O P T I O N A L   I T E M
  const { invoiceTemplates, loading: loadingInvoiceTemplate } = useInvoiceTemplatesFetch({
    termId: term,
    month: urlMonth as MonthType,
    year: urlYear ? parseInt(urlYear || '') : undefined,
  });

  const classInvoiceTemplate = useMemo(() => {
    return invoiceTemplates?.find(
      (template) => template.class_level?.class_level_id === studentDetails?.class_level_id,
    );
  }, [invoiceTemplates, studentDetails?.class_level_id]);

  const optionalItems = useMemo(() => {
    const list: InvoiceItemDto[] = [];
    classInvoiceTemplate?.invoice_items?.forEach((invoiceItem) => {
      if (invoiceItem?.item_type === 'OPTIONAL') {
        list.push(invoiceItem);
      }
    });
    return list;
  }, [classInvoiceTemplate?.invoice_items]);
  //  E N D  :   O P T I O N A L   I T E M

  // S T A R T   :  P A Y M E N T    L O G I C
  let providerCharges = checkout?.payment_provider_charges?.find(
    (item) => item?.payment_method?.toUpperCase() === payment_method?.toUpperCase(),
  );

  // TODO: MOVE STRIPE TRANSACTION CALC TO API
  if (payment_method?.toUpperCase() === 'STRIPE') {
    providerCharges = {
      other_charges: 0,
      payment_method: 'STRIPE',
      payment_provider_charge: calcStripeFee(paymentAmount || 0, currency).fee,
    };
  }

  const serviceCharge =
    schoolFeesConfig?.payment_provider_charge_bearer === 'SCHOOL'
      ? 0
      : (providerCharges?.payment_provider_charge ?? 0) + (providerCharges?.other_charges ?? 0);

  useEffect(() => {
    setPaymentAmount(
      checkout?.total_balance && checkout?.total_balance > 0 ? checkout?.total_balance : 0,
    );
  }, [checkout]);

  useEffect(() => {
    const stud = parent?.linked_students.find(({ student }) => student.id === uuid);
    setActiveStudent(stud.student);
  }, [parent?.linked_students, uuid]);

  const startPayment = () => {
    if (!payment_method) {
      Notify('Please select a valid payment method.', { status: 'error' });
    } else if (checkout?.compulsory_items?.length || checkout?.optional_items?.length) {
      if ((paymentAmount >= 500 || currency !== 'NGN') && paymentAmount >= 0) {
        handleMakePaymentModal(true);
      } else if (paymentAmount >= 0 && paymentAmount < 500) {
        Notify('Payment amount cannot be less than ₦500.', { status: 'error' });
      } else {
        Notify('Please enter a valid amount.', { status: 'error' });
      }
    } else {
      Notify('There is no item in this invoice.', { status: 'error' });
    }
  };

  const handleAmount = (e) => {
    e.stopPropagation();
    const value = Number(e?.target?.value?.replace(/[^0-9.]/g, ''));
    if (value > (checkout?.total_balance || 0)) {
      Notify("You can't pay more than the invoice balance.", { status: 'info' });
      setPaymentAmount(checkout?.total_balance || 0);
    } else {
      setPaymentAmount(value);
    }
  };

  const total = Number(((paymentAmount || 0) * 100).toFixed(0)) / 100 + serviceCharge;

  const { isDirectPay } = useIsDirectPayCheck();

  const { receipts, loadingReceipts, refetchReceipts } = useReceiptsGet({
    studentId: url_id,
    sessionId: urlSession,
  });

  const checkHasPaidForItem = (payableItemId: string) => {
    return !!(receipts || []).find((item) =>
      item.student_bill_data?.student_bill?.find((data) => data.payable_item?.id === payableItemId),
    );
  };

  const allowedPaymentGateway = paymentOptions.filter((elem) => elem.currency?.includes(currency));

  const isGreaterThanCheckout = paymentAmount > (checkout?.total_balance || 0);
  const minValue =
    schoolFeesConfig?.enable_minimum_part_payment && checkout?.total_balance
      ? schoolFeesConfig?.minimum_part_payment_percentage * checkout?.total_balance * 0.01
      : 0;
  const isLessThanMinimum = paymentAmount < minValue;

  return (
    <>
      <Media query="(max-width: 480px)">
        {(matches) => {
          return matches ? (
            <SingleStudentView
              checkout={checkout}
              checkHasPaidForItem={checkHasPaidForItem}
              charges={serviceCharge}
              paymentAmount={paymentAmount}
              handleAmount={handleAmount}
              setPaymentMethod={setPaymentMethod}
              total={total}
              optionalItems={optionalItems}
              loadingInvoiceTemplate={loadingInvoiceTemplate}
              addItemLoading={addingItem}
              addToInvoice={(request: CreateStudentInvoiceItemRequest) =>
                addItemToInvoice(uuid, request)
              }
              deleteItemFromInvoice={deleteItemFromInvoice}
              deletingItem={deletingItem}
              onStartPayment={() => {
                setActiveChildPayment({
                  ...activeStudent,
                  paymentAmount,
                  isBulk: false,
                });
                startPayment();
              }}
              monthYear={{ month: urlMonth, year: urlYear ? parseInt(urlYear) : 0 }}
            />
          ) : (
            <Box pad="30px 36px">
              <PageTitle>
                <Text size={Theme.H6}>School Fees</Text>
              </PageTitle>

              <BreadCrumbs
                links={[
                  isDirectPay
                    ? { text: 'School Fees', onClick: () => history(-1) }
                    : { path: `/school-fees`, text: 'School Fees' },
                ]}
                last={nameOrder({ data: activeStudent })}
              />

              {isLoading ? (
                <Box pad="50px 0">
                  <Loader color={Theme.PrimaryColor} section />
                </Box>
              ) : (
                <>
                  <Box margin="50px 0 30px">
                    <Grid default="max-content max-content auto" alignItems="center">
                      <Box pad="10px 0" display="flex">
                        <Text size="14px">
                          <i className="saf-receipt-discount" />
                        </Text>
                        <Box margin="0 0 0 5px">
                          <Text size="14px">Invoice For</Text>
                          <Spacer />
                          <Box display="flex" style={{ alignItems: 'center' }}>
                            <Avatar
                              round
                              src={activeStudent?.profile_pic}
                              size="40px"
                              name={nameOrder({ data: activeStudent })}
                            />
                            <Text size="16px" style={{ marginLeft: '10px' }}>
                              {nameOrder({ data: activeStudent })}
                            </Text>
                          </Box>
                        </Box>
                      </Box>
                      <Box />
                      {!isDirectPay && (
                        <Box align="right">
                          <Button
                            color={Theme.PrimaryFontColor}
                            onClick={() => setInvoiceHistory(!invoiceHistory)}
                          >
                            View Payment History
                          </Button>
                        </Box>
                      )}
                    </Grid>
                    {schoolFeesConfig?.enable_manual_payment ? (
                      <InforBubble bgColor="#EEDEFE" margin="0 0 20px 0">
                        <Box display="flex" style={{ alignItems: 'center' }}>
                          <Box>
                            <Text size={Theme.H3}>
                              {' '}
                              <i className="saf-bank" />{' '}
                            </Text>
                          </Box>
                          <Box margin="0 0 0 15px">
                            <Text uppercase block size={Theme.Small} style={{ fontWeight: '700' }}>
                              {' '}
                              Record Payments Made Outside the Portal{' '}
                            </Text>
                            <Spacer space={5} />
                            <Text>
                              By recording all payments (i.e., POS, Bank Transfer, USSD) made to the
                              bank, the school can easily track your payment without any
                              inconvenience. Upload evidence of payment by clicking the{' '}
                              <b>“Record Payment”</b> button.
                            </Text>
                          </Box>
                        </Box>
                        <Box>
                          <Button
                            pale
                            color={Theme.PrimaryFontColor}
                            fontColor={Theme.PrimaryFontColor}
                            onClick={() => setRecordPaymentModal(!recordPaymentModal)}
                          >
                            Record Payment
                          </Button>
                        </Box>
                      </InforBubble>
                    ) : null}
                  </Box>

                  <Box margin="30px 0">
                    <Grid default="2fr 1fr">
                      <Box>
                        <Invoice>
                          <div className="invoice_details">
                            <div className="flex" style={{ borderBottom: '1px solid #d1d1d1' }}>
                              <div className="invoice_for">
                                <small className="title"> invoice for </small>
                                <p className="detail_info">
                                  {`${nameOrder({ data: activeStudent })}'s class.`}
                                </p>
                              </div>
                              <div className="invoice_for">
                                <small className="title"> session </small>
                                <p className="detail_info"> {session_id} </p>
                              </div>
                              {isTermly ? (
                                <div className="invoice_for">
                                  <small className="title"> term </small>
                                  <p className="detail_info">
                                    {checkout?.term?.school_term_definition?.name}
                                  </p>
                                </div>
                              ) : (
                                <div className="invoice_for">
                                  <small className="title"> Year - Month </small>
                                  <p className="detail_info">
                                    {checkout?.year} - {checkout?.month}
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* invoice items */}
                          <div className="invoice_item_wrapper">
                            <table>
                              <tr>
                                <th>item</th>
                                <th>qty</th>
                                <th>unit price</th>
                                <th>amount</th>
                              </tr>
                              {checkout?.compulsory_items &&
                                checkout?.compulsory_items.length > 0 &&
                                checkout?.compulsory_items.map((item, index) => (
                                  <tr key={index}>
                                    <td>
                                      <div style={{ display: 'flex', alignItems: 'center' }}>
                                        {item.item_name}
                                      </div>
                                    </td>
                                    <td>{item.quantity}</td>
                                    <td>
                                      <Currency amount={item.unit_price || 0} />
                                    </td>
                                    <td>
                                      <div
                                        style={{
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'flex-end',
                                        }}
                                      >
                                        <Text>
                                          <Currency
                                            amount={(item.unit_price || 0) * (item.quantity || 1)}
                                          />
                                        </Text>
                                        {optionalItems?.find(
                                          (x) => x.payable_item?.id === item.item_id,
                                        ) &&
                                          !checkHasPaidForItem(item.item_id || '') &&
                                          (checkout?.total_balance || 0) > 0 && (
                                            <Button
                                              style={{ padding: '2px', height: '25px' }}
                                              color={Theme.PrimaryRed}
                                              spaceLeft
                                              icon={
                                                <i
                                                  className="saf-close-square"
                                                  style={{ fontSize: '15px' }}
                                                />
                                              }
                                              progress={deletingItem}
                                              onClick={() => deleteItemFromInvoice(item.item_id)}
                                            />
                                          )}
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                            </table>
                          </div>

                          {/* optional items */}
                          <div className="invoice_item_wrapper">
                            <p style={{ marginBottom: '20px', fontSize: '18px' }}>Optional Items</p>
                            {loadingInvoiceTemplate ? (
                              <Box pad="20px" style={{ display: 'flex' }}>
                                <Loader style={{ margin: 'auto' }} />
                              </Box>
                            ) : (
                              <table>
                                <tr>
                                  <th>item</th>
                                  <th>qty</th>
                                  <th>unit price</th>
                                  <th>amount</th>
                                </tr>
                                {optionalItems
                                  ?.filter(
                                    (item) =>
                                      !checkout?.compulsory_items?.find(
                                        (x) => x.item_id === item.payable_item?.id,
                                      ),
                                  )
                                  .map((item) => (
                                    <OptionalItem
                                      item={item}
                                      key={item.id}
                                      loading={addingItem}
                                      addToInvoice={(request: CreateStudentInvoiceItemRequest) => {
                                        // @ts-ignore
                                        request.parent_id = user?.parent_id;
                                        addItemToInvoice(uuid, request);
                                      }}
                                    />
                                  ))}
                              </table>
                            )}
                          </div>

                          {/* amount to pay section */}
                          <div className="invoice_amount">
                            <div className="invoice_desc">
                              <p className="desc_">{classInvoiceTemplate?.notes}</p>
                            </div>
                            <div className="inoice_pays">
                              <div className="amount_paid">
                                <div className="paid">
                                  <div style={{ margin: '10px 0 0' }}>
                                    <small className="title"> paid </small>
                                    <p className="detail_info blue_color">
                                      <Currency amount={checkout?.total_amount_paid || 0} />
                                    </p>
                                  </div>
                                </div>
                                <div className="discount">
                                  <div style={{ margin: '10px 0 0' }}>
                                    <small className="title"> discount </small>
                                    <p className="detail_info">
                                      <Currency amount={checkout?.total_discount || 0} />
                                    </p>
                                  </div>
                                </div>
                              </div>
                              <div className="amount_to_pay">
                                <div style={{ margin: '10px 0 0' }}>
                                  <small className="title"> outstanding </small>
                                  <p className="detail_info red_color">
                                    <Currency amount={checkout?.total_balance || 0} />
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </Invoice>
                      </Box>

                      {(checkout?.total_balance || 0) > 0 && (
                        <Box>
                          <Invoice>
                            <div className="invoice_details">
                              <div
                                style={{
                                  padding: '10px 20px',
                                  borderBottom: '1px solid #d1d1d1',
                                }}
                              >
                                <p className="detail_info"> Payment Summary </p>
                              </div>
                            </div>

                            {/* invoice items */}
                            <div className="invoice_item_wrapper">
                              <table>
                                <tr>
                                  <th>item</th>
                                  <th>qty</th>
                                  <th>amount</th>
                                </tr>
                                {checkout?.compulsory_items?.map((item, index) => (
                                  <tr key={index}>
                                    <td>{item.item_name}</td>
                                    <td>{item.quantity}</td>
                                    <td>
                                      <Currency
                                        amount={(item?.unit_price || 0) * (item?.quantity || 0)}
                                      />
                                    </td>
                                  </tr>
                                ))}
                              </table>
                            </div>

                            {/* amount to pay section */}
                            <div className="invoice_amount" style={{ display: 'block' }}>
                              <div
                                style={{
                                  padding: '20px',
                                  borderBottom: '1px solid #d1d1d1',
                                }}
                              >
                                <Box pad="2.5px 0">
                                  <Input
                                    placeholder="Enter Amount"
                                    currency={currency}
                                    type="currency"
                                    value={paymentAmount}
                                    onChange={(e) => handleAmount(e)}
                                    style={{ width: '100%' }}
                                    error={
                                      isLessThanMinimum
                                        ? 'Amount must be greater than the minimum amount.'
                                        : null
                                    }
                                    disabled={!schoolFeesConfig?.enable_part_payment}
                                  />
                                </Box>
                                {schoolFeesConfig?.enable_part_payment && (
                                  <Text block size="10px" style={{ textAlign: 'right' }}>
                                    Minimum: <Currency amount={minValue} />
                                  </Text>
                                )}
                              </div>
                              <div
                                style={{
                                  padding: '20px',
                                  borderBottom: '1px solid #d1d1d1',
                                }}
                              >
                                <Box align="right">
                                  <Text block uppercase size="10px" color={Theme.PrimaryGrey}>
                                    Transaction charge
                                  </Text>
                                  <Text size="20px" color={Theme.PrimaryYellow}>
                                    <Currency amount={serviceCharge} />
                                  </Text>
                                </Box>
                              </div>
                              <div
                                style={{
                                  padding: '20px',
                                  borderBottom: '1px solid #d1d1d1',
                                }}
                              >
                                <Box align="right">
                                  <Text block uppercase size="10px" color={Theme.PrimaryGrey}>
                                    Total Amount
                                  </Text>
                                  <Text size="20px" color={Theme.PrimaryColor}>
                                    <Currency amount={total} />
                                  </Text>
                                </Box>
                              </div>
                              <div style={{ padding: '20px' }}>
                                <Text color={Theme.PrimaryGrey}> Select payment method </Text>
                                <Spacer space={30} />
                                <Grid
                                  default={allowedPaymentGateway?.length > 1 ? '1fr 1fr' : '1fr'}
                                  tablet={allowedPaymentGateway?.length > 1 ? '1fr 1fr' : '1fr'}
                                  sm="1fr"
                                >
                                  {allowedPaymentGateway?.map((elem, index) => {
                                    return (
                                      <CardSelector
                                        key={index}
                                        name="select"
                                        value={elem?.name}
                                        view="label"
                                        label={<img src={elem.logo} />}
                                        type="radio"
                                        description="Online Payment"
                                        onChange={(e) => {
                                          if (e.target.checked) {
                                            setPaymentMethod(elem?.name);
                                          }
                                        }}
                                      />
                                    );
                                  })}
                                </Grid>
                                <Spacer space={30} />
                                {!basic_school_information_dto?.kyc_completed &&
                                currency === 'NGN' ? (
                                  <ComplianceInfo />
                                ) : (
                                  <Button
                                    progress={buttonLoading}
                                    disabled={
                                      parseInt(`${paymentAmount}`) === 0 ||
                                      isGreaterThanCheckout ||
                                      isLessThanMinimum
                                    }
                                    height={40}
                                    style={{ width: '100%' }}
                                    onClick={() => {
                                      setActiveChildPayment({
                                        ...activeStudent,
                                        paymentAmount,
                                        isBulk: false,
                                      });
                                      startPayment();
                                    }}
                                  >
                                    Make Payment
                                  </Button>
                                )}
                              </div>
                            </div>
                          </Invoice>
                        </Box>
                      )}
                    </Grid>
                  </Box>
                </>
              )}
            </Box>
          );
        }}
      </Media>
      <AddInvoiceItemModal
        open={addItemModal}
        addItemToInvoice={addToInvoice}
        student_id={uuid}
        session_id={session_id}
        term_id={term}
        close={() => handleItemModal(addItemModal)}
      />
      <MakePaymentModal
        open={makePaymentModal}
        amount={paymentAmount}
        student_id={uuid}
        session_id={session_id}
        term_id={term}
        makePayment={initiatePayment}
        close={() => handleMakePaymentModal(false)}
        isLoading={buttonLoading}
        email={parent?.email}
        payment_method={payment_method}
        total={total}
        serviceCharge={serviceCharge}
        month={urlMonth as MonthType}
        year={urlYear ? parseInt(urlYear) : undefined}
      />
      {!isDirectPay && (
        <InvoiceHistory
          open={invoiceHistory}
          close={() => setInvoiceHistory(!invoiceHistory)}
          studentId={url_id}
          termId={urlTerm}
          refetchCheckout={refetchCheckout}
          receiptHandlers={{ receipts, loadingReceipts, refetchReceipts }}
        />
      )}
      <RecordBankPayment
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
        monthYear={{ month: urlMonth, year: urlYear ? parseInt(urlYear) : undefined }}
        totalAmount={checkout?.total_balance || 0}
      />
      <DeleteModal
        isOpen={openDeleteConfirmation}
        onClose={() => setOpenDeleteConfirmation((prev) => !prev)}
        title="Delete invoice item"
        description={`This action will delete this item from the list. Are you sure you want to proceed?`}
        isLoading={deletingItem}
        onDelete={() => handleDeleteItemFromInvoice()}
      />
    </>
  );
};

const mapStateToProps = createStructuredSelector({
  isLoading: selectIsLoading,
  listOfSessions: selectListOfSessions,
  listOfTerms: selectListOfTerms,
  parentInfo: selectParentInfo,
  parent: selectCurrentUser,
  addItemModal: selectAddInvoiceItemModal,
  buttonLoading: selectButtonLoading,
  makePaymentModal: selectMakePaymentModal,
  checkout: selectCheckout,
  paymentLink: selectPaymentLink,
  currentTerm: selectCurrentTerm,
  currentSession: selectCurrentSession,
  allExistingTerms: selectAllExistingTerms,
  listOfInvoices: selectListOfInvoices,
  bulkPaymentInfo: selectBulkCheckoutInfo,
  user: selectCurrentUser,
});

const mapDispatchToProps = (dispatch) => ({
  fetchInvoicesSessions: () => dispatch(fetchInvoicesSessionsStart()),
  fetchInvoices: (data) => dispatch(fetchInvoicesStart(data)),
  fetchInvoicesTerms: (sessionId) => dispatch(fetchInvoicesTermsStart(sessionId)),
  handleItemModal: (data) => dispatch(handleAddInvoiceItemModal(data)),
  initiatePayment: (data) => dispatch(makePaymentStart(data)),
  editInvoice: (data) => dispatch(editInvoiceItemsStart(data)),
  getCheckoutDetails: (data) => dispatch(getCheckoutStart(data)),
  addToInvoice: (data) => dispatch(parentAddInvoiceItemStart(data)),
  setActiveChildPayment: (data) => dispatch(setActiveChildPayment(data)),
  getBulkPaymentInfo: (data) => dispatch(getBulkCheckoutInfoStart(data)),
});

export default connect(mapStateToProps, mapDispatchToProps)(MakePayment);
