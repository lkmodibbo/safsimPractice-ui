/* eslint-disable prettier/prettier */
import { Box, Button, DashCard, DropDown, Grid, Loader, Select, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { connect, useSelector } from 'react-redux';
import { fetchBankAccountsStart } from 'redux/bank-setting/actions';
import { selectBanksAccounts } from 'redux/bank-setting/selectors';
import {
  selectAllExistingTerms,
  selectCurrentSession,
  selectCurrentTerm,
  selectSchoolFeesConfig,
  selectSchoolInfo,
  selectSessionsInfo,
} from 'redux/configuration/selector';
import {
  adminEditInvoiceItemsStart,
  fetchInvoiceDiscountStart,
  fetchInvoicesSessionsStart,
  fetchInvoicesStart,
  fetchInvoicesTermsStart,
  fetchPaymentReceiptsStart,
  fetchStudentIncoiceSummaryStart,
  fetchStudentInvoicesStart,
  handleInvoiceDiscountModal,
  handleOutstandingBillModal,
  handlePaymentRegistrationModal,
  handleReceiptModal,
  receivePaymentStart,
  sendOutstandingBillEmailStart,
  setActiveReceipt,
} from 'redux/invoice/actions';
import {
  selectActiveReceipt,
  selectButtonLoading,
  selectInvoiceDiscount,
  selectInvoiceDiscountModal,
  selectInvoiceSummary,
  selectIsLoading,
  selectListOfSessions,
  selectListOfTerms,
  selectOutstandingBillModal,
  selectPaymentRegistrationModal,
  selectReceiptModal,
  selectReceipts,
  selectStudentInvoices,
} from 'redux/invoice/selectors';
import {
  select_safsims_student_discount_create,
  select_safsims_student_invoice_edit,
  select_safsims_student_invoice_notification,
  select_safsims_student_invoice_view,
  select_safsims_student_payment_receive,
} from 'redux/privileges/selectors';
import { fetchInvoicesSummariesStart } from 'redux/student-invoice-summary/actions';
import { selectListOfInvoicesSummaries } from 'redux/student-invoice-summary/selectors';
import { createStructuredSelector } from 'reselect';
import styled from 'styled-components';
import MangeDiscountModal from './modals/discountModal';
import NoOutstandingWarningModal from './modals/noOutstandingWarningModal';
import RecievePaymentModal from './modals/paymentModal';
import Invoice from './tabs/invoice';

import Currency from 'components/Currency';
import DatePicker from 'components/datepicker';
import PermissionChecker from 'components/permissionChecker';
import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import usePermissions from 'general-hooks/usePermissions';
import useStudentInfoByTermGet from 'general-hooks/useStudenInfoByTermGet';
import moment from 'moment';
import useInvoiceTemplatesFetch from 'pages/safsims-configuration/tabs/fees-tabs/invoice-templete/hooks/useInvoiceTemplatesFetch';
import { fetchAllExistingTermsStart, getSessionStart } from 'redux/configuration/actions';
import { PRIVILEGES } from 'utils/privileges';
import { FIX_ANY, MonthType } from 'utils/types';
import { MonthObject, getUrlParam, nameOrder } from 'utils/utils';
import InitiatePayment from './modals/InitiatePayment';
import SingleStudentOutstandingModal from './modals/singleStudentOutstandingModal';

const CardView = styled.div`
  color: #727272;
`;

type FetchStudentInvoiceRequest = {
  'student-id': string;
  'session-id'?: string;
  'term-id'?: string;
  month?: MonthType;
  year?: number;
};

type StudentProfileProps = {
  fetchInvoicesSessions(): void;
  fetchInvoicesTerms: (data: string) => void;
  fetchStudentInvoices: (data: FetchStudentInvoiceRequest) => void;
  studentInvoices: FIX_ANY[];
  isLoading: boolean;
  listOfSessions: FIX_ANY[];
  listOfTerms: FIX_ANY[];
  invoiceDiscountModal: boolean;
  handeDiscountModal: (val: boolean) => void;
  fetchInvoiceDiscount: (data: FIX_ANY) => void;
  invoiceDiscount: FIX_ANY[];
  handePaymentModal: (val: boolean) => void;
  paymentModal: boolean;
  receivePayment: (data: FIX_ANY) => void;
  outstandingBillModal: boolean;
  handleOutstandingBillModal: (val: boolean) => void;
  buttonLoading: boolean;
  sendOutstandingBill: (data: {
    student_ids: string[];
    session_id?: string;
    term_id?: string;
    month?: string;
    year?: number;
    selectedMethods?: string[];
  }) => void;
  studentDiscountCreate: boolean;
  studentPaymentReceive: boolean;
  fetchBankAccounts(): void;
  bankAccounts: FIX_ANY[];
  fetchPaymentReceipts: (data: {
    'student-id': string;
    'session-id': string;
    month?: MonthType;
    year?: number;
  }) => void;
  uuid: string;
  student: FIX_ANY;
  studentInvoiceEdit: boolean;
  currentSession: string;
  currentTerm: string;
  editInvoice: (data: FIX_ANY) => void;
  getStudentInvoiceSummary: (data: string) => void;
  invoiceSummary: FIX_ANY[];
  fetchInvoiceTemplates: (data: { term_id: string }) => void;
  parent: FIX_ANY;
  invoiceTemplates: FIX_ANY[];
  fetchAllExistingTerms(): void;
  allExistingTerms: FIX_ANY[];
  studentInvoiceView: boolean;
  studentInvNotify: boolean;
};

const AccountStudentProfile = ({
  fetchInvoicesSessions,
  fetchInvoicesTerms,
  fetchStudentInvoices,
  studentInvoices,
  isLoading,
  invoiceDiscountModal,
  handeDiscountModal,
  invoiceDiscount,
  handePaymentModal,
  paymentModal,
  receivePayment,
  outstandingBillModal,
  handleOutstandingBillModal,
  buttonLoading,
  sendOutstandingBill,
  studentDiscountCreate,
  studentPaymentReceive,
  fetchBankAccounts,
  bankAccounts,
  fetchPaymentReceipts,
  uuid,
  studentInvoiceEdit,
  currentSession,
  currentTerm,
  editInvoice,
  getStudentInvoiceSummary,
  invoiceSummary,
  parent,
  fetchAllExistingTerms,
  allExistingTerms,
  studentInvoiceView,
  studentInvNotify,
}: StudentProfileProps) => {
  const urlTerm = getUrlParam('term');
  const urlMonth = getUrlParam('month');
  const urlYear = getUrlParam('year');
  const [term, setTerm] = useState(urlTerm || currentTerm);
  const [session_id, setSessionId] = useState(currentSession);
  const [activeSummary, setActiveSummary] = useState<any>({});
  const [openModal, setOpenModal] = useState<boolean>(false);

  const currentMonth = useMemo(() => moment().format('MMMM').toUpperCase() as MonthType, []);

  const [selectedDate, setSelectedDate] = useState<string>(moment().toISOString());

  useEffect(() => {
    if (urlMonth && urlYear) {
      const date = new Date(parseInt(urlYear), MonthObject[urlMonth] - 1, 1);
      const dateISO = moment(date).toISOString();
      setSelectedDate(dateISO);
    }
  }, [urlMonth, urlYear]);

  const schoolFeesConfig = useSelector(selectSchoolFeesConfig);

  const isTermly = useIsTermlySetup();

  const year = isTermly ? undefined : parseInt(moment(selectedDate).format('YYYY'));
  const month = isTermly
    ? undefined
    : (moment(selectedDate).format('MMMM').toUpperCase() as MonthType);

  const { invoiceTemplates } = useInvoiceTemplatesFetch({
    termId: term,
    month,
    year,
  });

  useEffect(() => {
    fetchInvoicesSessions();
    fetchInvoicesTerms(session_id);
    fetchBankAccounts();
    fetchPaymentReceipts({
      'student-id': uuid,
      'session-id': session_id,
      month,
      year,
    });
    getStudentInvoiceSummary(uuid);
    fetchAllExistingTerms();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectTermOptions = useMemo(() => {
    return allExistingTerms.map((x) => ({
      term_id: x.term_id,
      name: x.school_term_definition.name,
      session: x.session.id,
      label: `${x.session.id} ${x.school_term_definition.name}`,
    }));
  }, [allExistingTerms]);

  const studentInvoiceSummaries = useMemo(
    () =>
      invoiceSummary?.map((invoice) => {
        const { student_info, total_bill, amount_paid, amount_expected, balance, discount } =
          invoice.invoice_summary;
        const { term_id, session, school_term_definition } = invoice.term;
        function getStatus() {
          return amount_paid === 0
            ? 'Awaiting Payment'
            : amount_paid === amount_expected
            ? 'Complete Payment'
            : amount_expected > amount_paid
            ? 'Incomplete Payment'
            : '';
        }
        return {
          fullname: nameOrder({ data: student_info }),
          profile_picture: student_info.profile_picture,
          student_id: student_info.student_id,
          session: session.id,
          term: term_id,
          termName: `${school_term_definition?.name}`,
          id: student_info?.id,
          cost: total_bill,
          paid: amount_paid,
          outstanding: balance,
          expected: amount_expected,
          discount: discount,
          status: getStatus(),
          month: invoice.month,
          year: invoice.year,
        };
      }),
    [invoiceSummary],
  );

  const getActiveSummary = useCallback(() => {
    const summaryItems = invoiceSummary?.map((invoice) => {
      const { student_info, total_bill, amount_paid, amount_expected, balance, discount } =
        invoice.invoice_summary;
      function getStatus() {
        return amount_paid === 0
          ? 'Awaiting Payment'
          : amount_paid === amount_expected
          ? 'Complete Payment'
          : amount_expected > amount_paid
          ? 'Incomplete Payment'
          : '';
      }
      return {
        fullname: nameOrder({ data: student_info }),
        profile_picture: student_info.profile_picture,
        student_id: student_info.student_id,
        session: invoice.session_id,
        term: invoice.term.term_id,
        id: student_info?.id,
        cost: total_bill,
        paid: amount_paid,
        outstanding: balance,
        expected: amount_expected,
        discount: discount,
        month: invoice.month,
        year: invoice.year,
        status: getStatus(),
      };
    });
    const recent = summaryItems.find((x) =>
      isTermly ? x.term === currentTerm : x.month === currentMonth,
    );
    setActiveSummary(recent);
  }, [invoiceSummary, currentTerm, currentMonth, isTermly]);

  const filterSummaries = useCallback(
    (value: string | string[]) => {
      const summaries = studentInvoiceSummaries.filter(({ term, month, year }) =>
        isTermly ? term === value : month === value[0] && String(year) === String(value[1]),
      );
      setActiveSummary(summaries[0]);
    },
    [studentInvoiceSummaries, isTermly],
  );

  useEffect(() => {
    getActiveSummary();
  }, [invoiceSummary, getActiveSummary]);

  useEffect(() => {
    const monthYear = moment(selectedDate).format('MMMM,YYYY').toUpperCase().split(',');
    const payload = isTermly ? term : monthYear;
    filterSummaries(payload);
  }, [term, selectedDate, isTermly, filterSummaries]);

  const details = useMemo(() => {
    const payload: FetchStudentInvoiceRequest = {
      'student-id': uuid,
    };

    if (isTermly) {
      payload['session-id'] = session_id;
      payload['term-id'] = term;
    } else {
      payload['year'] = parseInt(moment(selectedDate).format('YYYY'));
      payload['month'] = moment(selectedDate).format('MMMM').toUpperCase() as MonthType;
    }

    return payload;
  }, [session_id, term, uuid, isTermly, selectedDate]);

  useEffect(() => {
    if (
      details['student-id'] &&
      ((details['session-id'] && details['term-id']) || (details['year'] && details['month']))
    ) {
      fetchStudentInvoices(details);
    }
  }, [term, details, fetchStudentInvoices]);

  const sendEmailToParents = (selected_methods) => {
    const data = {
      student_ids: [uuid],
      session_id: isTermly ? session_id : undefined,
      term_id: isTermly ? term : undefined,
      selected_methods,
      year: !isTermly ? parseInt(moment(selectedDate).format('YYYY')) : undefined,
      month: !isTermly ? moment(selectedDate).format('MMMM').toUpperCase() : undefined,
    };

    sendOutstandingBill(data);
  };

  const [termValue, setTermValue] = useState<{
    label: string;
    name: string;
    session: string;
    term_id: string;
  }>();

  useEffect(() => {
    const initialTerm = selectTermOptions?.find((item) => item.term_id === term);
    setTermValue((initialTerm || null) as any);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { loadingStudent, studentInfo } = useStudentInfoByTermGet({
    termId: term,
    studentId: uuid,
  });

  const handleNoOutstandingModal = (val: boolean) => {
    setOpenModal(val);
  };

  const { checkPermission } = usePermissions();

  // ########### START : INITIATE PAYMENT MODAL
  const [openInitiatePaymentModal, setOpenInitiatePaymentModal] = useState(false);
  // ########### END : INITIATE PAYMENT MODAL

  return (
    <Box pad="10px 0">
      <Grid default="auto minmax(auto, 200px)  minmax(auto, 200px) max-content" alignItems="center">
        <Box />
        <Box />
        <Box>
          {isTermly ? (
            <Select
              block
              label="Term"
              placeholder="select Term"
              value={termValue}
              options={selectTermOptions.map((item) => {
                return {
                  label: item.label && item.label,
                  value: item,
                };
              })}
              onChange={(e) => {
                setTermValue(e);
                setTerm(e.value.term_id);
                filterSummaries(e.value.term_id);
                setSessionId(e.value.session);
              }}
            />
          ) : (
            <Box style={{ display: 'flex' }} margin="20px 0">
              <DatePicker
                label={<Text size="10px">Month/Year</Text>}
                hideDay
                value={selectedDate}
                onDateChange={(date) =>
                  setSelectedDate(moment(date).startOf('month').toISOString())
                }
              />
            </Box>
          )}
        </Box>
        <PermissionChecker
          permission={checkPermission([
            PRIVILEGES.STUDENT_PAYMENT_RECEIVE1,
            PRIVILEGES.STUDENT_PAYMENT_RECEIVE2,
            PRIVILEGES.STUDENT_DISCOUNT_CREATE,
            PRIVILEGES.STUDENT_INVOICE_UPDATE,
          ])}
        >
          {studentInvoices.length > 0 && (
            <DropDown
              label={
                <Button
                  color={Theme.PrimaryFontColor}
                  fontColor="#FFF"
                  iconRight={<i className="flexibull-angle-down" />}
                >
                  Action
                </Button>
              }
              menuAlign="bottom right"
            >
              {checkPermission([
                PRIVILEGES.STUDENT_PAYMENT_RECEIVE1,
                PRIVILEGES.STUDENT_PAYMENT_RECEIVE2,
              ]) ? (
                <li
                  key="text"
                  onClick={() =>
                    activeSummary?.outstanding === 0 || !activeSummary
                      ? handleNoOutstandingModal(true)
                      : setOpenInitiatePaymentModal(true)
                  }
                >
                  Initiate Online Payment
                </li>
              ) : (
                ''
              )}
              {checkPermission([
                PRIVILEGES.STUDENT_PAYMENT_RECEIVE1,
                PRIVILEGES.STUDENT_PAYMENT_RECEIVE2,
              ]) && schoolFeesConfig?.enable_manual_payment ? (
                <li
                  key="text"
                  onClick={() =>
                    activeSummary?.outstanding === 0 || !activeSummary
                      ? handleNoOutstandingModal(true)
                      : handePaymentModal(paymentModal)
                  }
                >
                  Receive Payment
                </li>
              ) : (
                ''
              )}
              {checkPermission([
                PRIVILEGES.STUDENT_DISCOUNT_CREATE,
                PRIVILEGES.STUDENT_DISCOUNT_MANAGE,
              ]) && (
                <li key="text">
                  <button
                    style={{
                      border: 'none',
                      backgroundColor: 'inherit',
                      margin: 'auto',
                      padding: '0',
                    }}
                    disabled={activeSummary && activeSummary.outstanding === 0}
                    onClick={() => handeDiscountModal(invoiceDiscountModal)}
                  >
                    Manage Discount
                  </button>
                </li>
              )}
              {checkPermission(PRIVILEGES.STUDENT_INVOICE_NOTIFICATION) && (
                <li key="text">
                  <Button
                    disabled={parent === null}
                    onClick={() => handleOutstandingBillModal(outstandingBillModal)}
                  >
                    Send Email Reminder
                  </Button>
                </li>
              )}
            </DropDown>
          )}
        </PermissionChecker>
      </Grid>
      <PermissionChecker permission={checkPermission(PRIVILEGES.STUDENT_PAYMENT_VIEW)}>
        <Box pad="20px 0">
          <Grid default="1fr 1fr 1fr 1fr 1fr" gap="20px">
            <DashCard icon iconColor={Theme.PrimaryColor}>
              <CardView>
                <Text block bold size="22px" color={Theme.PrimaryColor}>
                  {' '}
                  <Currency amount={activeSummary ? activeSummary.cost : 0} />{' '}
                </Text>
                <Text size="14px" block style={{ marginTop: '10px' }}>
                  Student Bill
                </Text>
              </CardView>
            </DashCard>
            <DashCard icon iconColor={Theme.PrimaryRed}>
              <CardView>
                <Text block bold size="22px" color={Theme.PrimaryRed}>
                  {' '}
                  <Currency amount={activeSummary ? activeSummary.discount : 0} />{' '}
                </Text>
                <Text size="14px" block style={{ marginTop: '10px' }}>
                  Discount
                </Text>
              </CardView>
            </DashCard>
            <DashCard icon iconColor={Theme.PrimaryGreen}>
              <CardView>
                <Text block bold size="22px" color={Theme.PrimaryGreen}>
                  {' '}
                  <Currency amount={activeSummary ? activeSummary.expected : 0} />{' '}
                </Text>
                <Text size="14px" block style={{ marginTop: '10px' }}>
                  Amount Expected
                </Text>
              </CardView>
            </DashCard>
            <DashCard icon iconColor={Theme.PrimaryGrey}>
              <CardView>
                <Text block bold size="22px" color={Theme.PrimaryGrey}>
                  {' '}
                  <Currency amount={activeSummary ? activeSummary.paid : 0} />{' '}
                </Text>
                <Text size="14px" block style={{ marginTop: '10px' }}>
                  Amount Paid
                </Text>
              </CardView>
            </DashCard>
            <DashCard icon iconColor={Theme.PrimaryOrange}>
              <CardView>
                <Text block bold size="22px" color={Theme.PrimaryOrange}>
                  {' '}
                  <Currency amount={activeSummary ? activeSummary.outstanding : 0} />{' '}
                </Text>
                <Text size="14px" block style={{ marginTop: '10px' }}>
                  Balance
                </Text>
              </CardView>
            </DashCard>
          </Grid>
        </Box>
      </PermissionChecker>
      <Box>
        {isLoading ? (
          <Box pad="150px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : checkPermission(PRIVILEGES.STUDENT_PAYMENT_VIEW) ? (
          <Invoice
            invoices={studentInvoices}
            invoiceDiscount={invoiceDiscount}
            student_id={uuid}
            session_id={session_id}
            term_id={term}
            fullName={activeSummary?.fullname}
            outstanding={activeSummary?.outstanding}
            editInvoice={editInvoice}
            callback={() => {
              if (!details['student-id']) {
                details['student-id'] = uuid;
              }
              fetchStudentInvoices(details);
              getStudentInvoiceSummary(uuid);
            }}
            invoiceTemplates={invoiceTemplates}
            class_level_id={studentInfo?.class_level_id ?? ''}
            month={month}
            year={year}
          />
        ) : (
          <></>
        )}
      </Box>

      <MangeDiscountModal
        open={invoiceDiscountModal}
        close={() => handeDiscountModal(invoiceDiscountModal)}
        student_id={uuid}
        session_id={session_id}
        term_id={term}
        month={month}
        year={year}
        isTermly={isTermly}
        callback={() => fetchStudentInvoices(details)}
      />
      <RecievePaymentModal
        open={paymentModal}
        close={() => handePaymentModal(paymentModal)}
        student_id={uuid}
        receivePayment={receivePayment}
        session_id={session_id}
        term_id={term}
        banks={bankAccounts}
        paymentModal={paymentModal}
        loading={buttonLoading}
        month={month}
        year={year}
        isTermly={isTermly}
        callback={() =>
          fetchPaymentReceipts({ 'student-id': uuid, 'session-id': session_id, month, year })
        }
      />

      <SingleStudentOutstandingModal
        open={outstandingBillModal}
        close={() => handleOutstandingBillModal(outstandingBillModal)}
        sendEmail={(selected_methods) => sendEmailToParents(selected_methods)}
        isLoading={buttonLoading}
      />

      <NoOutstandingWarningModal open={openModal} close={() => handleNoOutstandingModal(false)} />
      {openInitiatePaymentModal ? (
        <InitiatePayment
          open={openInitiatePaymentModal}
          onClose={() => setOpenInitiatePaymentModal(false)}
          studentInfo={studentInfo}
          termId={termValue?.term_id as string}
          sessionId={termValue?.session as string}
          month={month}
          year={year}
        />
      ) : null}
    </Box>
  );
};

const mapStateToProps = createStructuredSelector({
  isLoading: selectIsLoading,
  listOfSessions: selectListOfSessions,
  listOfTerms: selectListOfTerms,
  studentInvoices: selectStudentInvoices,
  invoiceDiscountModal: selectInvoiceDiscountModal,
  invoiceDiscount: selectInvoiceDiscount,
  paymentModal: selectPaymentRegistrationModal,
  outstandingBillModal: selectOutstandingBillModal,
  buttonLoading: selectButtonLoading,
  bankAccounts: selectBanksAccounts,
  listOfInvoicesSummaries: selectListOfInvoicesSummaries,
  listOfReceipts: selectReceipts,
  receiptModal: selectReceiptModal,
  activeReceipt: selectActiveReceipt,
  schoolInfo: selectSchoolInfo,
  sessionsInfo: selectSessionsInfo,
  currentSession: selectCurrentSession,
  currentTerm: selectCurrentTerm,
  invoiceSummary: selectInvoiceSummary,
  allExistingTerms: selectAllExistingTerms,
  studentDiscountCreate: select_safsims_student_discount_create,
  studentPaymentReceive: select_safsims_student_payment_receive,
  studentInvoiceEdit: select_safsims_student_invoice_edit,
  studentInvoiceView: select_safsims_student_invoice_view,
  studentInvNotify: select_safsims_student_invoice_notification,
});

const mapDispatchToProps = (dispatch) => ({
  fetchInvoicesSessions: () => dispatch(fetchInvoicesSessionsStart()),
  fetchInvoicesTerms: (sessionId) => dispatch(fetchInvoicesTermsStart(sessionId)),
  handeDiscountModal: (data) => dispatch(handleInvoiceDiscountModal(data)),
  handePaymentModal: (data) => dispatch(handlePaymentRegistrationModal(data)),
  handleOutstandingBillModal: (data) => dispatch(handleOutstandingBillModal(data)),
  fetchStudentInvoices: (data) => dispatch(fetchStudentInvoicesStart(data)),
  fetchInvoiceDiscount: (data) => dispatch(fetchInvoiceDiscountStart(data)),
  receivePayment: (data) => dispatch(receivePaymentStart(data)),
  sendOutstandingBill: (data) => dispatch(sendOutstandingBillEmailStart(data)),
  fetchBankAccounts: () => dispatch(fetchBankAccountsStart()),
  fetchPaymentReceipts: (data) => dispatch(fetchPaymentReceiptsStart(data)),
  getSessions: (data) => dispatch(getSessionStart(data)),
  handleReceiptModal: (data) => dispatch(handleReceiptModal(data)),
  setActiveReceipt: (data) => dispatch(setActiveReceipt(data)),
  fetchInvoicesSummaries: (data) => dispatch(fetchInvoicesSummariesStart(data)),
  editInvoice: (data) => dispatch(adminEditInvoiceItemsStart(data)),
  getStudentInvoiceSummary: (id) => dispatch(fetchStudentIncoiceSummaryStart(id)),
  fetchInvoiceTemplates: (data) => dispatch(fetchInvoicesStart(data)),
  fetchAllExistingTerms: () => dispatch(fetchAllExistingTermsStart()),
});

export default connect(mapStateToProps, mapDispatchToProps)(AccountStudentProfile);
