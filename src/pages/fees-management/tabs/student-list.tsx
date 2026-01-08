import {
  Avatar,
  Box,
  Button,
  Checkbox,
  DashCard,
  DropDown,
  FlexiPagination,
  Grid,
  Input,
  Loader,
  Select,
  Switch,
  Table,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import EmptyFees from 'assets/emptyFees.svg';
import Expected from 'assets/expected-1.svg';
import Outstanding from 'assets/outstanding-1.svg';
import Paid from 'assets/paid-1.svg';
import Currency from 'components/Currency';
import DatePicker from 'components/datepicker';
import { CustomEmptyState } from 'components/EmptyState';
import { Wrapper } from 'components/filterWrapper/wrapper';
import { OverlappingUsers } from 'components/OverlappingImg';
import PermissionChecker from 'components/permissionChecker';
import TraitGroup from 'components/traitCollapsible';
import { Theme } from 'config/theme';
import useGroupTermsBySessions from 'general-hooks/term-hooks/useGroupTermsBySessions';
import usePermissions from 'general-hooks/usePermissions';
import { StudentInvoiceSummaryAndItemsDto } from 'generated';
import moment from 'moment';
import { ModInput, ModSelect } from 'pages/safsims-configuration/grading/styles';
import useGetSections from 'pages/safsims-configuration/levels/hooks/useGetSections';
import { lighten } from 'polished';
import { createForm } from 'rc-form';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { connect, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';
import { fetchClassInfoStart, fetchPayableItemsStart } from 'redux/configuration/actions';
import {
  selectClassArmList,
  selectCurrentSession,
  selectCurrentTerm,
  selectSchoolInfo,
} from 'redux/configuration/selector';
import {
  fetchAllTermsStart,
  fetchInvoicesClassLevelStart,
  fetchInvoicesSessionsStart,
  fetchInvoicesTermsStart,
  handleOutstandingBillModal,
  sendOutstandingBillEmailStart,
} from 'redux/invoice/actions';
import {
  selectAllTerms,
  selectButtonLoading,
  selectListOfClassLevel,
  selectListOfSessions,
  selectListOfTerms,
  selectOutstandingBillModal,
} from 'redux/invoice/selectors';
import { select_safsims_student_invoice_view } from 'redux/privileges/selectors';
import {
  fetchInvoicesSummariesStart,
  messageDefaultersSendEmailStart,
  messageDefaultersSendSMSStart,
  setActiveSummary,
  setDefaultersModalAction,
} from 'redux/student-invoice-summary/actions';
import {
  SelectDefaultersModal,
  SelectSendButton,
  selectIsLoading,
  selectListOfInvoicesSummaries,
  selectTotal,
} from 'redux/student-invoice-summary/selectors';
import { handleStudentProfileAction, setStudentActiveTab } from 'redux/student/action';
import { selectStudentProfileData } from 'redux/student/selectors';
import { createStructuredSelector } from 'reselect';
import styled from 'styled-components';
import { PRIVILEGES } from 'utils/privileges';
import { BillingCycleEnum, FIX_ANY, MonthType, SelectOptionType } from 'utils/types';
import { currencySymbols, nameOrder, onlyNumbers } from 'utils/utils';
import DiscountClassbyClassReport from '../reports/DiscountClassbyClassReport';
import InvoiceSummaryReport from '../reports/InvoiceSummaryReport';
import ItemsClassbyClassReport from '../reports/ItemsClassbyClassReport';
import PaymentStatusReport from '../reports/PaymentStatusReport';
import StudentsInvoiceReport from '../reports/StudentsInvoiceReport';
import useRevenueStatisticsGet from '../student-profile-page/hooks/useRevenueStatisticsGet';
import useSendOutstandingBill from '../student-profile-page/hooks/useSendOutstandingBill';
import MessageDefaultersModal from '../student-profile-page/modals/messageDefaultersModal';
import OutstandingBillModal from '../student-profile-page/modals/outstandingBillModal';
import SendPaymentLinkModal from '../student-profile-page/modals/sendPaymentLinkModal';
import useDiscount from './hooks/useDiscount';
import usePrintInvoicesSummaries from './hooks/usePrintInvoicesSummaries';
import YearlyPaymentFeeModal from './YearlyPaymentFeeModal';

const InfoIcon = styled.div`
  height: 50px;
  width: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: ${Theme.SecondaryRadius};
  background-color: ${(props) => lighten(0.45, props.color)};
  color: ${(props) => props.color};
  font-size: 18px;
`;
const StyledBox = styled(Box)`
  border-top: 1px solid #d8d8e3;
  border-bottom: 1px solid #d8d8e3;
`;

const Collapsible = styled(TraitGroup)`
  .body {
    border-top: 1px solid ${Theme.PrimaryBorderColor};
    background-color: ${Theme.PrimaryFade};
  }

  & .header-button__toggle {
    background-color: ${Theme.PrimaryFade};
  }
`;

const StyledSelect = styled(ModSelect)`
  & .flexi__control {
    background: transparent;
  }
`;

const StyledInput = styled(ModInput)`
  & input {
    background: transparent;
    width: 100%;
    border: none;
  }
`;

const StyledDiv = styled.div`
  text-align: right;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-right: 10px;
  /* padding: 10px 5px; */
  border-right: 1px solid ${Theme.PrimaryBorderColor};
`;

const PrintInvoiceSummaries = styled.div`
  display: none;

  @media print {
    display: block;
    width: 80%;
    & table {
      font-size: 8px;

      & thead {
        & tr {
          & th {
            padding-top: 3px;
            padding-bottom: 3px;
          }
        }
      }

      & tbody {
        & tr {
          & td {
            padding-top: 3px;
            padding-bottom: 3px;
          }
        }
      }
    }

    margin: 10px auto;
    & .school-info {
      display: grid;
      grid-template-columns: auto max-content;
      align-items: flex-end;
      padding: 20px;
      & .school-info-left img {
        max-height: 80px;
        display: block;
        margin-bottom: 10px;
      }
      & .school-info-right {
        text-align: right;
      }
    }
    @page {
      margin: 0.5cm;
    }
  }
`;

const columns = [
  {
    title: 'Student',
    dataIndex: 'student',
    key: 'student',
  },
  {
    title: 'Level',
    dataIndex: 'level',
    key: 'level',
  },
  {
    title: 'Class',
    dataIndex: 'class',
    key: 'class',
  },
  {
    title: 'Amount',
    dataIndex: 'cost',
    key: 'cost',
  },
  {
    title: 'Discount',
    dataIndex: 'discount',
    key: 'discount',
  },
  {
    title: 'Expected',
    dataIndex: 'expected',
    key: 'expected',
  },
  {
    title: 'Paid',
    dataIndex: 'paid',
    key: 'paid',
  },
  {
    title: 'Outstanding',
    dataIndex: 'outstanding',
    key: 'outstanding',
  },
  {
    title: 'Actions',
    dataIndex: '',
    key: 'operations',
  },
];

export enum DiscountTypeEnum {
  FIXED = 'FIXED',
  PERCENTAGE = 'PERCENTAGE',
}

const paymentOptions = [
  { label: 'Full', value: 'FULL' },
  { label: 'Over Paid', value: 'OVER_PAID' },
  { label: 'Part', value: 'PART' },
  { label: 'Unpaid', value: 'UNPAID' },
];

const pageOptions = [
  { value: 10, label: '10 Rows' },
  { value: 20, label: '20 Rows' },
  { value: 50, label: '50 Rows' },
];

type DataProp = {
  'session-id': string;
  'term-id': string;
  offset: number;
  limit: number;
};

type RevenueStatisticsProp = {
  arm: FIX_ANY;
  class_level: FIX_ANY;
  session_id: string;
  term_id: string;
  total_expected_revenue: number;
  total_generated_revenue: number;
  total_outstanding: number;
};

type StudentListParentCardViewProps = {
  form: any;
  selectedTerm: SelectOptionType;
  handleSummary: (any, string) => void;
  selectedDate: { date: string; month: MonthType; year: number };
  printData: StudentInvoiceSummaryAndItemsDto[];
  refetchPrintSummaries: () => void;
  parent?: string;
};

const StudentListParentCardView = ({
  form,
  selectedTerm,
  handleSummary,
  selectedDate,
  printData,
  refetchPrintSummaries,
  parent,
}: StudentListParentCardViewProps) => {
  const { basic_school_information_dto } = useSelector(selectSchoolInfo);
  const isTermly = basic_school_information_dto?.billing_cycle === BillingCycleEnum.TERMLY;
  const currency = basic_school_information_dto?.currency ?? 'NGN';
  const currencySymbol = currencySymbols[currency]?.symbol ?? '₦';

  const { getFieldProps, getFieldError, validateFields } = form;

  const groupedParentsByChildren = printData?.reduce((acc, item) => {
    const parentIds = item?.parents?.map((parent) => parent?.id);
    const parentKey = parentIds?.sort().join('-');
    const totalOutstandingAmount = item?.balance || 0;

    if (parentKey) {
      if (!acc[parentKey]) {
        acc[parentKey] = {
          children: [
            {
              student_info: item.student_info,
              total_amount: item.total_bill,
              discount: item.discount,
              amount_expected: item.amount_expected,
              amount_paid: item.amount_paid,
              outstanding_amount: item.balance,
              items: item?.items,
            },
          ],
          total_outstanding_amount: totalOutstandingAmount,
          parents: item?.parents,
        };
      } else {
        acc[parentKey].children.push({
          student_info: item.student_info,
          total_amount: item.total_bill,
          discount: item.discount,
          amount_expected: item.amount_expected,
          amount_paid: item.amount_paid,
          outstanding_amount: item.balance,
          items: item?.items,
        });
        acc[parentKey].total_outstanding_amount += totalOutstandingAmount;
      }
    }
    return acc;
  }, {});

  const groupedParentsArray: any = Object.values(groupedParentsByChildren)
    ?.filter((item: any) => item?.parents?.length)
    ?.sort((a: any, b: any) => b?.children?.length - a?.children?.length);

  const { loading: applyingDiscount, applyDiscount } = useDiscount();
  const [selectedStudentId, setSelectedStudentId] = useState<string | undefined>(undefined);

  const handleApplyDiscount = (childData) => {
    const { student_info, items } = childData;
    const id = student_info?.id;
    setSelectedStudentId(id);

    validateFields([`discount${id}`, `discount_type${id}`], (err, values) => {
      if (!err) {
        const discountedItems = applyDiscountToItems(items, values[`discount${id}`]);

        const data = {
          create_discount_item_requests: discountedItems?.map((item) => ({
            ...item,
            payable_item_id: item.payable_item_id,
            discount_type: values[`discount_type${id}`]?.value,
            amount:
              values[`discount_type${id}`]?.value === DiscountTypeEnum.FIXED
                ? Number(item.discount)
                : 0,
            percentage:
              values[`discount_type${id}`]?.value === DiscountTypeEnum.PERCENTAGE
                ? Number(values[`discount${id}`])
                : 0,
            comments: '',
            invoice_item_total_amount: item.unit_price * item.quantity,
          })),
          student_id: id,
          term_id: isTermly ? selectedTerm?.value?.term_id : undefined,
          month: isTermly ? undefined : selectedDate?.month,
          year: isTermly ? undefined : selectedDate?.year,
        };

        applyDiscount(data, refetchPrintSummaries);
      }
    });
  };

  const applyDiscountToItems = (items, discountAmount) => {
    let remainingDiscount = discountAmount;

    items?.sort((a, b) => b.unit_price - a.unit_price);

    items?.forEach((item) => {
      const discountedPrice = item.unit_price - remainingDiscount;

      if (discountedPrice >= 0) {
        item.discount = remainingDiscount;
        remainingDiscount = 0;
      } else {
        item.discount = item.unit_price;
        remainingDiscount -= item.unit_price;
      }
    });

    return items;
  };

  const filteredGroupedParents = useMemo(() => {
    if (!parent) {
      return groupedParentsArray;
    }

    const lowerCaseSearchString = parent.toLowerCase();

    return groupedParentsArray?.filter((item) => {
      // 1. Search in parent names
      const parentNames = item?.parents.map((parent) => parent?.full_name).join(', ');
      if (parentNames.toLowerCase().includes(lowerCaseSearchString)) {
        return true;
      }
    });
  }, [groupedParentsArray, parent]);

  return (
    <>
      {filteredGroupedParents?.length ? (
        filteredGroupedParents?.map((item, index) => {
          const parentNames = item?.parents.map((parent) => parent?.full_name).join(', ');

          const sortedChildren = item?.children?.sort((a, b) => {
            const nameA = a.student_info.full_name.toLowerCase();
            const nameB = b.student_info.full_name.toLowerCase();
            if (nameA < nameB) {
              return -1;
            }
            if (nameA > nameB) {
              return 1;
            }
            return 0;
          });

          return (
            <Collapsible
              key={index}
              headerPad="0 10px"
              extras={
                <Box align="right" style={{ marginRight: '25px' }}>
                  <Text size="8px" style={{ marginRight: '10px' }}>
                    TOTAL
                  </Text>
                  <Text bold style={{ fontFamily: 'Monaco' }}>
                    <Currency amount={item?.total_outstanding_amount ?? 0} />
                  </Text>
                </Box>
              }
              title={
                <div
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <Box display="flex" pad="10px 0" style={{ alignItems: 'center' }}>
                    <OverlappingUsers style={{ backgroundColor: 'transparent' }}>
                      {item?.parents?.map((parent) => (
                        <Avatar
                          round
                          size="30px"
                          src={parent?.picture_url || ''}
                          name={nameOrder({ data: parent })}
                          className="member-overlap-item"
                        />
                      ))}
                    </OverlappingUsers>
                    <Box style={{ marginLeft: '10px' }}>
                      <Text>{parentNames}</Text>
                    </Box>
                  </Box>
                </div>
              }
            >
              <Box>
                <Grid default="2.5fr 1fr 1fr 1fr 1fr 1fr 1fr 1fr">
                  <StyledDiv style={{ justifyContent: 'flex-start' }}>
                    <p>Child Name</p>
                  </StyledDiv>
                  <StyledDiv>
                    <p>Total Amount [{currencySymbol}]</p>
                  </StyledDiv>
                  <StyledDiv>
                    <p>Discount Type</p>
                  </StyledDiv>
                  <StyledDiv>
                    <p>Discount [{currencySymbol}]</p>
                  </StyledDiv>
                  <StyledDiv>
                    <p>Expected [{currencySymbol}]</p>
                  </StyledDiv>
                  <StyledDiv>
                    <p>Paid [{currencySymbol}]</p>
                  </StyledDiv>
                  <StyledDiv style={{ border: 'none' }}>
                    <p>Outstanding [{currencySymbol}]</p>
                  </StyledDiv>
                </Grid>
                {sortedChildren?.map((child) => {
                  const studentId = child?.student_info?.id;
                  const fullname = nameOrder({ data: child?.student_info });
                  const profile_picture = child?.student_info?.profile_picture;
                  const stud_id = child?.student_info?.student_id;

                  return (
                    <Grid
                      key={studentId}
                      default="2.5fr 1fr 1fr 1fr 1fr 1fr 1fr 1fr"
                      style={{
                        borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                      }}
                    >
                      <StyledDiv
                        onClick={() => {
                          handleSummary(
                            { ...child, fullname, stud_id, profile_picture },
                            studentId,
                          );
                        }}
                        style={{
                          justifyContent: 'flex-start',
                          cursor: 'pointer',
                        }}
                      >
                        <Avatar
                          size="30px"
                          src={child?.student_info?.profile_picture || ''}
                          name={nameOrder({ data: child?.student_info })}
                          round
                          style={{
                            marginRight: '10px',
                          }}
                        />

                        <Text style={{ textAlign: 'left' }}>
                          {`${child?.student_info?.first_name} ${child?.student_info?.last_name}`}
                          <span
                            style={{
                              fontSize: '20px',
                              fontWeight: 'bold',
                              color: Theme.PrimaryGrey,
                            }}
                          >
                            {' '}
                            &#183;
                          </span>{' '}
                          {`${child?.student_info?.class_level_name} ${child?.student_info?.arm_name}`}
                        </Text>
                      </StyledDiv>
                      <StyledDiv>
                        <p style={{ fontFamily: 'monospace' }}>
                          <Currency amount={child?.total_amount ?? 0} />
                        </p>
                      </StyledDiv>
                      <StyledDiv
                        style={{
                          padding: '0px',
                          margin: '0px',
                          textAlign: 'left',
                          display: 'flex',
                          alignItems: 'center',
                        }}
                      >
                        <StyledSelect
                          style={{
                            width: '100%',
                            minHeight: '10px',
                          }}
                          name={`discount_type${studentId}`}
                          options={[
                            {
                              label: 'Fixed amount',
                              value: DiscountTypeEnum.FIXED,
                            },
                            {
                              label: 'Percentage',
                              value: DiscountTypeEnum.PERCENTAGE,
                            },
                          ]}
                          error={
                            getFieldError(`discount_type${studentId}`)
                              ? 'Discount type is required'
                              : null
                          }
                          {...getFieldProps(`discount_type${studentId}`, {
                            name: `discount_type${studentId}`,
                            rules: [{ required: true }],
                          })}
                        />
                      </StyledDiv>
                      <StyledDiv>
                        <StyledInput
                          width="100%"
                          key={studentId}
                          type="number"
                          onKeyUp={(e) => onlyNumbers(e)}
                          style={{ border: 'none', textAlign: 'right' }}
                          max={100}
                          name={`discount${studentId}`}
                          error={
                            getFieldError(`discount${studentId}`)
                              ? 'Discount amount is required'
                              : null
                          }
                          {...getFieldProps(`discount${studentId}`, {
                            name: `discount${studentId}`,
                            initialValue: child?.discount || '',
                            rules: [{ required: true }],
                          })}
                        />
                      </StyledDiv>
                      <StyledDiv>
                        <p style={{ fontFamily: 'monospace' }}>
                          <Currency amount={child?.amount_expected ?? 0} />
                        </p>
                      </StyledDiv>
                      <StyledDiv>
                        <p
                          style={{
                            fontFamily: 'monospace',
                            color: Theme.PrimaryGrey,
                          }}
                        >
                          <Currency amount={child?.amount_paid ?? 0} />
                        </p>
                      </StyledDiv>
                      <StyledDiv style={{ border: 'none' }}>
                        <p
                          style={{
                            fontFamily: 'monospace',
                            color: Theme.PrimaryRed,
                          }}
                        >
                          <Currency amount={child?.outstanding_amount ?? 0} />
                        </p>
                      </StyledDiv>
                      <StyledDiv style={{ border: 'none' }}>
                        <Button
                          key={studentId}
                          height={25}
                          color="black"
                          pad="0 5px"
                          progress={applyingDiscount && selectedStudentId === studentId}
                          disabled={applyingDiscount && selectedStudentId === studentId}
                          onClick={() => handleApplyDiscount(child)}
                        >
                          Apply discount
                        </Button>
                      </StyledDiv>
                    </Grid>
                  );
                })}
              </Box>
            </Collapsible>
          );
        })
      ) : (
        <CustomEmptyState
          image={EmptyFees}
          title="No records found"
          info="There are currently no records."
        />
      )}
    </>
  );
};

type StudentListProp = {
  listOfInvoicesSummaries: FIX_ANY[];
  isLoading: boolean;
  fetchInvoicesSummaries: (data: DataProp) => void;
  total: number;
  fetchInvoicesClassLevel(): void;
  fetchInvoicesSessions(): void;
  fetchInvoicesTerms: (data: string) => void;
  listOfClassLevel: FIX_ANY[];
  listOfSessions: FIX_ANY[];
  listOfTerms: FIX_ANY[];
  fetchClassInfo: (term: string, session_id: string) => void;
  classArmList: FIX_ANY[];
  allTerms: FIX_ANY[];
  fetchAllTerms(): void;
  setActiveSummary: (data: FIX_ANY) => void;
  handleOutstandingBillModal: (val: boolean) => void;
  outstandingBillModal: boolean;
  sendOutstandingBill: (data: FIX_ANY) => void;
  buttonLoading: boolean;
  studentInvoiceProfileView: boolean;
  setStudentActiveTab: (val: string) => void;
  currentTerm: string;
  currentSession: string;
  fetchRevenueStatistics: (data: {
    session_id: string;
    term_id: string;
    class_level_id: string;
    arm_id: string;
  }) => void;
  revenueStatistics: RevenueStatisticsProp;
  defaultersModal: boolean;
  setDefaultersModal: (val: boolean) => void;
  sendButtonLoading: boolean;
  sendSMS: (data: FIX_ANY) => void;
  sendEmail: (data: FIX_ANY) => void;
  form;
};

const StudentList = ({
  listOfInvoicesSummaries,
  isLoading,
  fetchInvoicesSummaries,
  total,
  fetchInvoicesClassLevel,
  fetchInvoicesSessions,
  fetchInvoicesTerms,
  listOfClassLevel,
  listOfSessions,
  listOfTerms,
  fetchClassInfo,
  classArmList,
  allTerms,
  fetchPayableItems,
  fetchAllTerms,
  setActiveSummary,
  handleOutstandingBillModal,
  outstandingBillModal,
  buttonLoading,
  studentInvoiceProfileView,
  setStudentActiveTab,
  currentTerm,
  currentSession,

  defaultersModal,
  setDefaultersModal,
  sendButtonLoading,
  sendSMS,
  sendEmail,
  form,
}) => {
  const { basic_school_information_dto } = useSelector(selectSchoolInfo);
  const isTermly = basic_school_information_dto?.billing_cycle === BillingCycleEnum.TERMLY;
  const [selectedDate, setSelectedDate] = useState(() => ({
    date: moment().toISOString(),
    month: moment().format('MMMM').toUpperCase() as MonthType,
    year: parseInt(moment().format('YYYY')),
  }));

  // const { getFieldProps, getFieldError, validateFields, getFieldValue, setFieldProps } = form;

  const {
    selectTermOptions,
    selectedTerm,
    sessionValue,
    setSelectTermOptions,
    setSelectedTerm,
    setSessionValue,
    groupedTermsBySessions,
  } = useGroupTermsBySessions({});

  const session_id = sessionValue?.label || '';
  const term = selectedTerm?.value?.term_id;

  const [armId, setArmId] = useState('');
  const [classLevelId, setClassLevelId] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const [parentView, setParentView] = useState(false);

  // ######   S T A R T  : R E V E N U E   S T A T I S T I C   L O G I C
  const { revenueStatistics } = useRevenueStatisticsGet({
    sessionId: session_id,
    termId: !isTermly ? undefined : term,
    classLevelId: classLevelId,
    armId: armId,
    month: selectedDate.month,
    year: selectedDate.year,
  });
  const { total_expected_revenue, total_generated_revenue, total_outstanding, class_level, arm } =
    revenueStatistics;
  // ######   S T A R T  : R E V E N U E   S T A T I S T I C   L O G I C

  const [sendPaymentLinkModal, setSendPaymentLinkModal] = useState(false);

  useEffect(() => {
    const data = {
      offset: 0,
      limit: 10,
    };
    if (!isTermly) {
      data['month'] = selectedDate?.month;
      data['year'] = selectedDate?.year;
    } else {
      data['session-id'] = sessionValue?.label;
      data['term-id'] = selectedTerm?.value?.term_id;
    }
    fetchInvoicesSummaries(data);
    fetchInvoicesClassLevel();
    fetchInvoicesSessions();
    fetchInvoicesTerms(sessionValue?.label);
    fetchClassInfo(selectedTerm?.value?.term_id, sessionValue?.label);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const history = useNavigate();

  const handleSummary = (elem, student_id) => {
    setActiveSummary(elem);
    setStudentActiveTab('fees');
    history(
      `/student-profile/${student_id}?from=fees&fromActiveTab=1&term=${term}${
        !isTermly && selectedDate?.month ? `&month=${selectedDate?.month}` : ''
      }${!isTermly && selectedDate?.year ? `&year=${selectedDate?.year}` : ''}`,
    );
  };

  const [levelTagValue, setLevelTagValue] = useState({ label: 'Select Level', value: '' });
  const [armTagValue, setArmTagValue] = useState({ label: 'Select Arm', value: '' });
  const [paymentTypeValue, setPaymentTypeValue] = useState<SelectOptionType | undefined>(undefined);
  const [sectionTagValue, setSectionTagValue] = useState<SelectOptionType | undefined>({
    label: 'Select class section',
    value: '',
  });

  const {
    yearlyData,
    printData,
    printLoading,
    fetchPrintSummaries,
    refetchPrintSummaries,
    fetchYearlyPrintSummaries,
  } = usePrintInvoicesSummaries({
    termId: isTermly ? selectedTerm?.value?.term_id : undefined,
    paymentType: 'ALL', // paymentTypeValue.value
    classLevelId: levelTagValue?.value ? levelTagValue.value : undefined,
    armId: armTagValue?.value ? armTagValue.value : undefined,
    month: selectedDate?.month,
    year: selectedDate?.year,
    search: searchTerm,
    parentView,
  });

  // ######   S T A R T  : I N V O I C E   S U M M A R I E S    L O G I C
  const invoicesSummaries =
    listOfInvoicesSummaries?.map((invoice) => ({
      fullname: invoice?.student_info?.first_name && nameOrder({ data: invoice.student_info }),
      id: invoice?.student_info?.id,
      student_id: invoice?.student_info?.student_id,
      level: invoice?.student_info?.class_level_name ?? '--/--',
      class: invoice?.student_info?.arm_name ?? '--/--',
      cost: invoice?.total_bill,
      discount: invoice?.discount,
      expected: invoice?.amount_expected,
      paid: invoice?.amount_paid,
      outstanding: invoice?.balance,
      profile_pic: invoice?.student_info?.profile_picture ?? '',
    })) ?? [];
  // ######   E N D  : I N V O I C E   S U M M A R I E S    L O G I C

  // ######   S T A R T  : B U L K   S T U D E N T   S E L E C T I O N   L O G I C
  const [bulkStudents, setBulkStudents] = useState<any[]>([]);
  const [seletctedStudents, setSeletctedStudents] = useState<any[]>([]);
  const [selected, setSelected] = useState(0);
  const handleSelectAll = (e) => {
    e.stopPropagation();

    if (e.target.checked) {
      const selectedAll = listOfInvoicesSummaries.map((invoice) => {
        return invoice.student_info.id;
      });
      const listStudents = listOfInvoicesSummaries.map((invoice) => {
        return invoice.student_info;
      });
      setBulkStudents(selectedAll);
      setSelected(selectedAll.length);
      setSeletctedStudents(listStudents);
    } else {
      setBulkStudents([]);
      setSeletctedStudents([]);
      setSelected(0);
    }
  };
  const handleSingleSelection = (e, id) => {
    e.stopPropagation();

    if (e.target.checked) {
      const student = listOfInvoicesSummaries.filter((invoice) => {
        return invoice.student_info.id === id;
      })[0];
      bulkStudents.push(id);
      seletctedStudents.push(student?.student_info);
      setBulkStudents(bulkStudents);
      setSeletctedStudents(seletctedStudents);
      setSelected((selected) => ++selected);
    } else {
      const removeId = bulkStudents.filter((item) => {
        return item !== id;
      });
      const removeStudent = seletctedStudents.filter((student) => {
        return student.id !== id;
      });
      setBulkStudents(removeId);
      setSeletctedStudents(removeStudent);
      setSelected((selected) => --selected);
    }
  };
  // ######   E N D  : B U L K   S T U D E N T   S E L E C T I O N   L O G I C

  const searchCallback = (data) => {
    setSearchTerm(data?.search);

    const payload = { ...data };
    if (!isTermly) {
      payload['month'] = selectedDate?.month;
      payload['year'] = selectedDate?.year;
      delete payload['term-id'];
      delete payload['session-id'];
    } else {
      payload['term-id'] = selectedTerm?.value?.term_id;
      payload['session-id'] = sessionValue?.label;
    }

    fetchInvoicesSummaries(payload);
  };

  const filterCallback = (data?: any) => {
    const payload = { ...(data || {}) };

    if (!isTermly) {
      payload['month'] = payload['month'] || selectedDate?.month;
      payload['year'] = payload['year'] || selectedDate?.year;
      delete payload['term-id'];
      delete payload['session-id'];
      delete payload['session_id'];
    } else {
      payload['term-id'] = data['term-id']?.term_id
        ? data['term-id']?.term_id
        : selectedTerm?.value?.term_id;
      payload['session-id'] = sessionValue?.label;
    }

    fetchClassInfo(payload['term-id'], payload['session-id']);
    fetchInvoicesSummaries(payload);
  };

  const aimCallback = (data) => {
    const payload = { ...data };

    if (!isTermly) {
      payload['month'] = payload['month'] || selectedDate?.month;
      payload['year'] = payload['year'] || selectedDate?.year;
      delete payload['term-id'];
      delete payload['session-id'];
      delete payload['session_id'];
    } else {
      payload['term-id'] = selectedTerm?.value?.term_id;
      payload['session-id'] = sessionValue?.label;
    }

    if (!payload['class-level-id']) payload['class-level-id'] = listOfClassLevel[0].id;

    fetchInvoicesSummaries(payload);
  };

  const removeCallback = (data) => {
    const payload = { ...data };

    if (!isTermly) {
      payload['month'] = payload['month'] || selectedDate?.month;
      payload['year'] = payload['year'] || selectedDate?.year;
      delete payload['term-id'];
      delete payload['session-id'];
      delete payload['session_id'];
    } else {
      payload['term-id'] = selectedTerm?.value?.term_id;
      payload['session-id'] = sessionValue?.label;
    }
    if (!payload['class-level-id'] && payload['arm-id'])
      payload['class-level-id'] = listOfClassLevel[0].id;

    fetchClassInfo(payload['term-id'], payload['session-id']);
    fetchInvoicesSummaries(payload);
  };

  // ######   S T A R T  : O U T S T A N D I N G   B I L L   L O G I C
  const { loading: sendingNotification, sendOutstandingBill } = useSendOutstandingBill();
  const onNotificationSuccess = () => {
    handleOutstandingBillModal(outstandingBillModal);
    setBulkStudents([]);
    setSeletctedStudents([]);
    setSelected(0);
  };

  const sendEmailToParents = (selected_methods) => {
    const data = {
      student_ids: seletctedStudents?.map((item) => item?.id),
      session_id: isTermly ? session_id : undefined,
      term_id: isTermly ? term : undefined,
      selected_methods,
      month: !isTermly ? selectedDate.month : undefined,
      year: !isTermly ? selectedDate.year : undefined,
    };
    sendOutstandingBill(data, onNotificationSuccess);
  };
  // ######   E N D  :  O U T S T A N D I N G   B I L L   L O G I C

  // ######   S T A R T  :  H A N D L E   R  E P O R T   S H E E T  P R I N T   L O G I C
  const [openYearlyPaymentFeeModal, setOpenYearlyPaymentFeeModal] = useState(false);
  const handleFetchYearlyPrint = useCallback(() => {
    fetchYearlyPrintSummaries({
      paymentType: 'ALL', // paymentTypeValue.value
      classLevelId: levelTagValue?.value ? levelTagValue.value : undefined,
      armId: armTagValue?.value ? armTagValue.value : undefined,
      year: selectedDate?.year,
      search: searchTerm,
    });
  }, [
    armTagValue.value,
    fetchYearlyPrintSummaries,
    levelTagValue.value,
    searchTerm,
    selectedDate?.year,
  ]);

  const handleDownload = async (printFn) => {
    await fetchPrintSummaries();
    printFn?.();
  };

  const componentRef = useRef<HTMLDivElement>(null);
  const handlePrint = useReactToPrint({
    content: () => componentRef.current || null,
  });
  const paymentStatusRef = useRef<HTMLDivElement>(null);
  const handlePrintPaymentStatus = useReactToPrint({
    content: () => paymentStatusRef.current || null,
  });
  const itemReportComponentRef = useRef<HTMLDivElement>(null);
  const handlePrintItemReport = useReactToPrint({
    content: () => itemReportComponentRef.current || null,
  });
  const discountReportComponentRef = useRef<HTMLDivElement>(null);
  const handlePrintDiscountReport = useReactToPrint({
    content: () => discountReportComponentRef.current || null,
  });
  const studentInvoiceComponentRef = useRef<HTMLDivElement>(null);
  const handlePrintStudentInvoice = useReactToPrint({
    content: () => studentInvoiceComponentRef.current || null,
  });
  // ######   E N D  : H A N D L E   R  E P O R T   S H E E T  P R I N T   L O G I C

  const { sections } = useGetSections();

  const [searchParent, setSearchParent] = useState('');

  const { checkPermission } = usePermissions();
  const feeDashboardView_P = useMemo(
    () => checkPermission(PRIVILEGES.DASHBOARD_FEES),
    [checkPermission],
  );

  return (
    <>
      <Wrapper
        render={(
          handlePagination,
          changePageSize,
          search,
          currentPage,
          pageSize,
          filter,
          allFilters,
          removeTag,
        ) => {
          const fitersKeys: any[] = [];
          const Tags: any[] = [];
          for (const key in allFilters) {
            fitersKeys.push(key);
            Tags.push({ key, value: allFilters[key] });
          }

          const tags = Tags.filter(
            (item) => item.key !== 'limit' && item.key !== 'offset' && item.key !== 'search',
          );

          const classTag = (arr) => {
            const classItem = arr.filter((item) => item.key === 'class-level-id')[0];
            const filteredClass = listOfClassLevel?.filter(
              (item) => item.id === classItem.value,
            )[0];
            return (
              <Tag
                onClose={(e) => {
                  removeTag(classItem, removeCallback);
                  setClassLevelId('');
                  setLevelTagValue({ label: 'Select Level', value: '' });
                }}
                round
                spaceRight
              >
                {filteredClass?.short_name}
              </Tag>
            );
          };

          const sectionTag = (arr) => {
            const sectionItem = arr?.find((item) => item.key === 'section-id');
            const filteredSection = sections?.find((item) => item.id === sectionItem.value);
            return (
              <Tag
                onClose={(e) => {
                  removeTag(sectionItem, removeCallback);
                  setSectionTagValue({ label: 'Select class section', value: '' });
                }}
                round
                spaceRight
              >
                {filteredSection?.title}
              </Tag>
            );
          };

          const aimTag = (arr) => {
            const aimItem = arr.filter((item) => item.key === 'arm-id')[0];
            const filteredAim =
              classArmList?.length &&
              classArmList?.filter((item) => item.id && item.id === aimItem.value)[0];
            return (
              <Tag
                onClose={(e) => {
                  removeTag(aimItem, removeCallback);
                  setArmId('');
                  setArmTagValue({ label: 'Select Arm', value: '' });
                }}
                round
                spaceRight
              >
                {(filteredAim.name && filteredAim.name) || 'Arm'}
              </Tag>
            );
          };

          const paymentTypeTag = (arr, isTag) => {
            const paymentItem = arr.filter((item) => item.key === 'payment-type')[0];

            const filteredOption = paymentOptions.filter(
              (item) => item.value === paymentItem?.value,
            )[0];

            if (isTag) {
              return (
                <Tag
                  onClose={(e) => {
                    removeTag(paymentItem, removeCallback);
                    setPaymentTypeValue(undefined);
                  }}
                  round
                  spaceRight
                >
                  Payment Type: {filteredOption.label}
                </Tag>
              );
            } else {
              return filteredOption?.label;
            }
          };

          return (
            <Box>
              <Box
                margin="10px 0 18px 0"
                style={{ display: 'flex', justifyContent: 'space-between' }}
              >
                <Grid
                  default="max-content max-content max-content max-content max-content max-content"
                  md="max-content max-content max-content"
                  sm="1fr"
                >
                  {isTermly ? (
                    <>
                      <Box>
                        <Select
                          placeholder="Select session"
                          label={<Text size="9px">Session</Text>}
                          style={{ width: '150px' }}
                          value={sessionValue}
                          options={Object.keys(groupedTermsBySessions).map((item) => ({
                            label: item,
                            value: groupedTermsBySessions[item],
                          }))}
                          onChange={(e) => {
                            setSessionValue(e);
                            setSelectedTerm(null);
                            setSelectTermOptions(e.value);
                          }}
                        />
                      </Box>
                      <Box>
                        <Select
                          placeholder="Select term"
                          label={<Text size="9px">Term</Text>}
                          style={{ width: '150px' }}
                          value={selectedTerm}
                          options={selectTermOptions?.map((item) => ({
                            label: item?.school_term_definition?.name,
                            value: item,
                          }))}
                          onChange={(e) => {
                            setSelectedTerm(e);
                            filter(e, 'term-id', filterCallback);
                          }}
                        />
                      </Box>
                    </>
                  ) : (
                    <Box style={{ display: 'flex' }} margin="0px 0">
                      <DatePicker
                        label={<Text size="10px">Month/Year</Text>}
                        hideDay
                        value={selectedDate?.date}
                        onDateChange={(date) => {
                          const value = moment(date).startOf('month');
                          setSelectedDate({
                            date: value.toISOString(),
                            month: value.format('MMMM').toUpperCase() as MonthType,
                            year: parseInt(value.format('YYYY')),
                          });
                          filter('', '', (data) => {
                            const payload = { ...(data || {}) };
                            payload['month'] = value.format('MMMM').toUpperCase();
                            payload['year'] = value.format('YYYY');
                            filterCallback(payload);
                          });
                        }}
                      />
                    </Box>
                  )}
                  {!parentView && (
                    <Box>
                      <Select
                        block
                        label={<Text size="9px">Section</Text>}
                        style={{ width: '150px' }}
                        placeholder="select section"
                        value={sectionTagValue}
                        options={sections?.map((item) => {
                          return {
                            label: item?.title,
                            value: item?.id,
                          };
                        })}
                        onChange={(e) => {
                          filter(e, 'section-id', filterCallback);
                          setSectionTagValue(e);
                        }}
                      />
                    </Box>
                  )}
                  {!parentView && (
                    <Box>
                      <Select
                        block
                        label={<Text size="9px">Level</Text>}
                        style={{ width: '150px' }}
                        placeholder="select level"
                        value={levelTagValue}
                        options={listOfClassLevel?.map((item) => {
                          return {
                            label: item?.short_name,
                            value: item?.id,
                          };
                        })}
                        onChange={(e) => {
                          setClassLevelId(e.value);
                          filter(e, 'class-level-id', filterCallback);
                          setLevelTagValue(e);
                        }}
                      />
                    </Box>
                  )}

                  {classLevelId && !parentView && (
                    <Box>
                      <Select
                        block
                        label={<Text size="9px">Arm</Text>}
                        style={{ width: '150px' }}
                        placeholder="select arm"
                        value={armTagValue}
                        options={classArmList?.map((item) => {
                          return {
                            label: item.name && item.name,
                            value: item.id && item.id,
                          };
                        })}
                        onChange={(e) => {
                          setArmId(e.value);
                          filter(e, 'arm-id', aimCallback);
                          setArmTagValue(e);
                        }}
                      />
                    </Box>
                  )}

                  <Box />

                  {!parentView && (
                    <Box>
                      <Select
                        block
                        label={<Text size="9px">Payment Type</Text>}
                        style={{ width: '180px' }}
                        placeholder="select Type"
                        value={
                          paymentTypeValue || {
                            label: 'Select Payment Type',
                            value: '',
                          }
                        }
                        options={paymentOptions}
                        onChange={(e) => {
                          setPaymentTypeValue(e);
                          filter(e, 'payment-type', filterCallback);
                        }}
                      />
                    </Box>
                  )}
                </Grid>
                <Box>
                  <Switch
                    label="Switch to parent view"
                    onChange={() => setParentView(parentView ? false : true)}
                    block
                    size={10}
                    checked={parentView === true}
                  />
                </Box>
              </Box>

              {feeDashboardView_P ? (
                <Box pad="30px 0">
                  <Grid default="repeat(4, 1fr)" sm="1fr" gap="20px">
                    {class_level && (
                      <Box display="flex" vAlign>
                        <Box margin="0 10px 0 0">
                          <InfoIcon color="#373737">
                            <i className="saf-home-hashtag" />
                          </InfoIcon>
                        </Box>
                        <Box>
                          <Text bold block size="20px">
                            {class_level?.short_name} {arm?.name ?? ''}
                          </Text>
                          <Text>
                            {class_level?.name} {arm?.name ?? ''}
                          </Text>
                        </Box>
                      </Box>
                    )}
                    <DashCard>
                      <Box display="flex" vAlign>
                        <Box margin="0 10px 0 0">
                          <img src={Expected} height="50px" />
                        </Box>
                        <Box>
                          <Text bold block color={Theme.PrimaryFontColor} size="20px">
                            {' '}
                            <Currency amount={total_expected_revenue ?? 0} />{' '}
                          </Text>
                          <Text uppercase size="10px" color={Theme.PrimaryGrey}>
                            Expected Fees
                          </Text>
                        </Box>
                      </Box>
                    </DashCard>
                    <DashCard>
                      <Box display="flex" vAlign>
                        <Box margin="0 10px 0 0">
                          <img src={Paid} height="50px" />
                        </Box>
                        <Box>
                          <Text bold block color={Theme.PrimaryFontColor} size="20px">
                            {' '}
                            <Currency amount={total_generated_revenue ?? 0} />
                          </Text>
                          <Text uppercase size="10px" color={Theme.PrimaryGrey}>
                            Paid Fees
                          </Text>
                        </Box>
                      </Box>
                    </DashCard>
                    <DashCard>
                      <Box display="flex" vAlign>
                        <Box margin="0 10px 0 0">
                          <img src={Outstanding} height="50px" />
                        </Box>
                        <Box>
                          <Text bold block color={Theme.PrimaryFontColor} size="20px">
                            {' '}
                            <Currency amount={total_outstanding ?? 0} />
                          </Text>
                          <Text uppercase size="10px" color={Theme.PrimaryGrey}>
                            Outstanding Fees
                          </Text>
                        </Box>
                      </Box>
                    </DashCard>
                  </Grid>
                </Box>
              ) : null}

              <StyledBox margin="25px 0 18px 0" pad="13px 0">
                <Box>
                  <Grid
                    default="max-content auto max-content max-content max-content max-content"
                    alignItems="center"
                  >
                    {!parentView && (
                      <Input
                        name="search"
                        placeholder="Search Student"
                        onKeyUp={(e) => search(e, searchCallback)}
                        style={{ width: '300px' }}
                      />
                    )}

                    {parentView && (
                      <Input
                        name="search"
                        placeholder="Search Parent"
                        onKeyUp={(e) => setSearchParent(e?.target?.value)}
                        style={{ width: '300px' }}
                      />
                    )}

                    <Box />

                    <Box pad="10px 0" align="right">
                      {selected ? (
                        <Text size="12px" block>
                          No. of selected Students: <Text bold>{selected}</Text>
                        </Text>
                      ) : null}
                    </Box>

                    <PermissionChecker
                      permission={checkPermission(PRIVILEGES.FEES_SEND_NOTIFICATION)}
                    >
                      <Box>
                        <Button
                          pale
                          color="rgba(0, 0, 0, 0)"
                          onClick={() => setSendPaymentLinkModal(!sendPaymentLinkModal)}
                          iconLeft={
                            <i className="saf-sms-tracking" style={{ fontSize: '15px' }}></i>
                          }
                          style={{ border: 'none' }}
                          disabled={selected ? false : true}
                        >
                          {' '}
                          Send payment link
                        </Button>
                      </Box>
                    </PermissionChecker>

                    <Box>
                      <DropDown
                        progress={printLoading}
                        disabled={printLoading}
                        label={
                          <Button
                            pale
                            color={Theme.PrimaryBorderColor}
                            fontColor={Theme.PrimaryFontColor}
                            iconRight={<i className="flexibull-angle-down" />}
                          >
                            Download {paymentTypeTag(Tags, false)}
                          </Button>
                        }
                        menuAlign="bottom right"
                      >
                        <li onClick={() => handleDownload(handlePrint)} key="text">
                          Students Payment
                        </li>
                        <li
                          onClick={() => handleDownload(handlePrintPaymentStatus)}
                          key="paymentStatus"
                        >
                          Students Payment Status
                        </li>
                        {!isTermly ? (
                          <li onClick={() => setOpenYearlyPaymentFeeModal(true)} key="yearly">
                            Students Yearly Payment Status
                          </li>
                        ) : (
                          ''
                        )}
                        <li onClick={() => handleDownload(handlePrintItemReport)} key="text">
                          Student Items Report
                        </li>
                        <li onClick={() => handleDownload(handlePrintDiscountReport)} key="text">
                          Student Discount Report
                        </li>
                        <li onClick={() => handleDownload(handlePrintStudentInvoice)} key="text">
                          Students Invoice Report
                        </li>
                      </DropDown>
                    </Box>

                    <PermissionChecker
                      permission={checkPermission(PRIVILEGES.FEES_SEND_NOTIFICATION)}
                    >
                      <Box align="right">
                        <Button
                          onClick={() => handleOutstandingBillModal(outstandingBillModal)}
                          color={Theme.PrimaryYellow}
                          fontColor={Theme.PrimaryFontColor}
                          bold
                          disabled={selected ? false : true}
                        >
                          {' '}
                          Notify Defaulters{' '}
                        </Button>
                      </Box>
                    </PermissionChecker>
                  </Grid>
                </Box>
              </StyledBox>
              <Box>
                {tags.length ? (
                  <Box pad="30px 0px 10px 0px">
                    {fitersKeys.includes('class-level-id') ? classTag(Tags) : null}
                    {fitersKeys.includes('arm-id') ? aimTag(Tags) : null}
                    {fitersKeys.includes('payment-type') ? paymentTypeTag(Tags, true) : null}
                    {fitersKeys.includes('section-id') ? sectionTag(Tags) : null}
                  </Box>
                ) : null}

                {isLoading ? (
                  <Box pad="150px 0">
                    <Loader color={Theme.PrimaryColor} section />
                  </Box>
                ) : (
                  <>
                    {!parentView ? (
                      invoicesSummaries.length ? (
                        <>
                          <Table
                            naked
                            striped
                            cellPad="12px 15px"
                            style={{ paddingBottom: '100px', marginBottom: '-150px' }}
                          >
                            <table>
                              <thead>
                                <tr>
                                  <th key="checkbox">
                                    <Checkbox onChange={handleSelectAll} size="15px" />
                                  </th>
                                  {columns &&
                                    columns.map((elem, index) => {
                                      return (
                                        <th key={elem.key ? elem.key : `column_${index}`}>
                                          {elem.title}
                                        </th>
                                      );
                                    })}
                                </tr>
                              </thead>
                              <tbody>
                                {invoicesSummaries?.map((elem, index) => {
                                  const fullname = elem.fullname;
                                  const id = elem.id;
                                  const student_id = elem.student_id;
                                  const profile_picture = elem.profile_pic;

                                  delete elem.fullname;
                                  delete elem.student_id;
                                  delete elem.id;
                                  delete elem.profile_pic;

                                  return (
                                    <tr key={`row_${index}`}>
                                      <td
                                        key="checkbox"
                                        data-label="checkbox"
                                        style={{ width: '80px' }}
                                      >
                                        <Checkbox
                                          checked={bulkStudents.includes(id)}
                                          onChange={(e) => handleSingleSelection(e, id)}
                                          size="15px"
                                        />
                                      </td>
                                      <td key="student" data-label="student">
                                        <Box
                                          onClick={() =>
                                            handleSummary(
                                              { ...elem, fullname, student_id, profile_picture },
                                              id,
                                            )
                                          }
                                          display="inline-flex"
                                          style={{ alignItems: 'center', cursor: 'pointer' }}
                                        >
                                          <Avatar
                                            round
                                            src={profile_picture}
                                            name={fullname || ''}
                                            size="24px"
                                          />
                                          <Box style={{ marginLeft: '10px' }}>
                                            <Text block>{fullname}</Text>
                                            <Text color={Theme.PrimaryColor}>{student_id}</Text>
                                          </Box>
                                        </Box>
                                      </td>
                                      {Object.keys(elem).map((entry, index) => {
                                        return (
                                          <td
                                            style={
                                              entry === 'outstanding'
                                                ? { color: Theme.PrimaryRed }
                                                : null!
                                            }
                                            scope="row"
                                            key={index}
                                            data-label={entry}
                                          >
                                            <Text>
                                              {' '}
                                              {isNaN(elem[entry]) ? (
                                                elem[entry]
                                              ) : (
                                                <Currency amount={elem[entry]} />
                                              )}{' '}
                                            </Text>
                                          </td>
                                        );
                                      })}

                                      <td key="action" data-label="action">
                                        <PermissionChecker
                                          permission={checkPermission([
                                            PRIVILEGES.STUDENT_INVOICE_VIEW,
                                            PRIVILEGES.STUDENT_INVOICE_VIEW2,
                                          ])}
                                        >
                                          <Button
                                            color={Theme.PrimaryFontColor}
                                            onClick={() =>
                                              handleSummary(
                                                { ...elem, fullname, student_id, profile_picture },
                                                id,
                                              )
                                            }
                                          >
                                            View
                                          </Button>
                                        </PermissionChecker>
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </Table>
                          <Box pad="20px" margin="40px 0 0 0">
                            <FlexiPagination
                              pageCounts={pageOptions}
                              itemsDisplayed
                              total={total}
                              pageSize={pageSize}
                              onChange={(page) => handlePagination(page, filterCallback)}
                              changePageSize={(pageSize) =>
                                changePageSize(pageSize, filterCallback)
                              }
                              current={currentPage}
                            />
                          </Box>
                        </>
                      ) : (
                        <CustomEmptyState
                          image={EmptyFees}
                          title="No records found"
                          info="There are currently no records."
                        />
                      )
                    ) : (
                      <StudentListParentCardView
                        form={form}
                        handleSummary={handleSummary}
                        selectedTerm={selectedTerm}
                        selectedDate={selectedDate}
                        printData={printData}
                        refetchPrintSummaries={refetchPrintSummaries}
                        parent={searchParent}
                      />
                    )}
                  </>
                )}
              </Box>
            </Box>
          );
        }}
      />

      <YearlyPaymentFeeModal
        open={openYearlyPaymentFeeModal}
        onClose={() => setOpenYearlyPaymentFeeModal(false)}
        isTermly={isTermly}
        selectedTerm={selectedTerm}
        selectedDate={selectedDate}
        paymentType={paymentTypeValue}
        handleFetch={handleFetchYearlyPrint}
        allInvoiceList={yearlyData}
        loading={printLoading}
      />
      {printData?.length > 0 ? (
        <InvoiceSummaryReport
          forwardedRef={componentRef}
          allInvoiceList={printData}
          paymentType={paymentTypeValue}
          selectedTerm={selectedTerm}
          selectedDate={selectedDate}
          isTermly={isTermly}
          revenueStatistics={revenueStatistics}
        />
      ) : null}
      {printData?.length > 0 ? (
        <PaymentStatusReport
          forwardedRef={paymentStatusRef}
          allInvoiceList={printData}
          paymentType={paymentTypeValue}
          selectedTerm={selectedTerm}
          selectedDate={selectedDate}
          isTermly={isTermly}
        />
      ) : null}
      {printData?.length > 0 ? (
        <ItemsClassbyClassReport
          forwardedRef={itemReportComponentRef}
          studentList={printData}
          selectedTerm={selectedTerm}
          selectedDate={selectedDate}
          isTermly={isTermly}
        />
      ) : null}
      {printData?.length > 0 ? (
        <DiscountClassbyClassReport
          forwardedRef={discountReportComponentRef}
          studentList={printData}
          selectedTerm={selectedTerm}
          selectedDate={selectedDate}
          isTermly={isTermly}
        />
      ) : null}
      {printData?.length > 0 ? (
        <StudentsInvoiceReport
          forwardedRef={studentInvoiceComponentRef}
          printData={printData}
          selectedTerm={selectedTerm}
          selectedDate={selectedDate}
          isTermly={isTermly}
        />
      ) : null}

      <OutstandingBillModal
        open={outstandingBillModal}
        close={() => handleOutstandingBillModal(outstandingBillModal)}
        sendEmail={(selectedMethods) => sendEmailToParents(selectedMethods)}
        isLoading={sendingNotification}
        handleSingleSelection={handleSingleSelection}
        seletctedStudents={seletctedStudents}
        termId={term}
        setBulkStudents={setBulkStudents}
        setSelected={setSelected}
        setSeletctedStudents={setSeletctedStudents}
      />
      {defaultersModal ? (
        <MessageDefaultersModal
          open={defaultersModal}
          selected={selected}
          recipients={bulkStudents}
          close={() => setDefaultersModal(!defaultersModal)}
          isLoading={sendButtonLoading}
          sendEmail={sendEmail}
          sendSMS={sendSMS}
        />
      ) : null}
      {sendPaymentLinkModal ? (
        <SendPaymentLinkModal
          open={sendPaymentLinkModal}
          selected={selected}
          seletctedStudents={seletctedStudents}
          close={() => setSendPaymentLinkModal(!sendPaymentLinkModal)}
          isLoading={sendButtonLoading}
          termId={term}
          setBulkStudents={setBulkStudents}
          setSelected={setSelected}
          setSeletctedStudents={setSeletctedStudents}
          handleSingleSelection={handleSingleSelection}
          bulkStudents={bulkStudents}
          month={selectedDate?.month}
          year={selectedDate?.year}
        />
      ) : null}
    </>
  );
};

const mapStateToProps = createStructuredSelector({
  isLoading: selectIsLoading,
  listOfInvoicesSummaries: selectListOfInvoicesSummaries,
  total: selectTotal,
  listOfClassLevel: selectListOfClassLevel,
  listOfSessions: selectListOfSessions,
  listOfTerms: selectListOfTerms,
  classArmList: selectClassArmList,
  allTerms: selectAllTerms,
  outstandingBillModal: selectOutstandingBillModal,
  buttonLoading: selectButtonLoading,
  studentInvoiceProfileView: select_safsims_student_invoice_view,
  studentProfileData: selectStudentProfileData,
  currentTerm: selectCurrentTerm,
  currentSession: selectCurrentSession,
  defaultersModal: SelectDefaultersModal,
  sendButtonLoading: SelectSendButton,
});

const mapDispatchToProps = (dispatch) => ({
  fetchPayableItems: (data?: any) => dispatch(fetchPayableItemsStart(data)),
  fetchInvoicesSummaries: (data) => dispatch(fetchInvoicesSummariesStart(data)),
  sendSMS: (data) => dispatch(messageDefaultersSendSMSStart(data)),
  sendEmail: (data) => dispatch(messageDefaultersSendEmailStart(data)),
  setDefaultersModal: (defaultersModal) => dispatch(setDefaultersModalAction(defaultersModal)),
  fetchInvoicesClassLevel: () => dispatch(fetchInvoicesClassLevelStart()),
  fetchAllTerms: () => dispatch(fetchAllTermsStart()),
  fetchInvoicesSessions: () => dispatch(fetchInvoicesSessionsStart()),
  fetchInvoicesTerms: (sessionId) => dispatch(fetchInvoicesTermsStart(sessionId)),
  fetchClassInfo: (termId, sessionId) => dispatch(fetchClassInfoStart(termId, sessionId)),
  setActiveSummary: (data) => dispatch(setActiveSummary(data)),
  handleOutstandingBillModal: (data) => dispatch(handleOutstandingBillModal(data)),
  sendOutstandingBill: (data) => dispatch(sendOutstandingBillEmailStart(data)),
  handleStudentProfileData: (studentProfileData) =>
    dispatch(handleStudentProfileAction(studentProfileData)),
  setStudentActiveTab: (data) => dispatch(setStudentActiveTab(data)),
});

export default connect(mapStateToProps, mapDispatchToProps)(createForm()(StudentList));
