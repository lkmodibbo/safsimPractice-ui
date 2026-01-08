import {
  Box,
  Button,
  Checkbox,
  DropDown,
  Grid,
  Loader,
  Notify,
  Select,
  Spacer,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import EmptyState from 'assets/academics.svg';
import { Badge } from 'components/Badge';
import BannerCard from 'components/BannerCard';
import { CustomEmptyState } from 'components/EmptyState';
import { Wrapper } from 'components/filterWrapper/wrapper';
import PermissionChecker from 'components/permissionChecker';
import { Theme } from 'config/theme';
import useGroupTermsBySessions from 'general-hooks/term-hooks/useGroupTermsBySessions';
import useBankAccountFetch from 'general-hooks/useBankAccountFetch';
import useClassLevelsWithArmsFetch from 'general-hooks/useClassLevelsWithArmsFetch';
import { ClassLevelDto } from 'generated';
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useReactToPrint } from 'react-to-print';
import { fetchPayableItemsStart } from 'redux/configuration/actions';
import {
  selectCurrentSession,
  selectCurrentTerm,
  selectCurrentTermDescription,
  selectPayableItemsList,
} from 'redux/configuration/selector';
import {
  createInvoiceStart,
  editInvoiceStart,
  fetchAllTermsStart,
  fetchInvoicesClassLevelStart,
  fetchInvoicesSessionsStart,
  fetchInvoicesStart,
  fetchInvoicesTermsStart,
  handleCloseEditInvoiceModalAction,
  handleCreateInvoiceModalAction,
  handleDeleteModalAction,
  handleEditInvoiceModalAction,
} from 'redux/invoice/actions';
import {
  selectButtonLoading,
  selectCurrentInvoice,
  selectDeleteModal,
  selectEditModal,
  selectInvoiceModal,
  selectIsFetchingTerms,
  selectIsLoading,
  selectListOfSessions,
  selectListOfTerms,
  selectTotal,
} from 'redux/invoice/selectors';
import { handleFeedBackAction } from 'redux/parent/actions';
import { selectFeedbackModal } from 'redux/parent/selectors';
import {
  select_safsims_fees_invoice_template_apply,
  select_safsims_fees_invoice_template_create,
  select_safsims_fees_invoice_template_delete,
  select_safsims_fees_invoice_template_edit,
  select_safsims_fees_invoice_template_view,
} from 'redux/privileges/selectors';
import useDisclosure from 'utils/useDisclosure/useDisclosure';
import { getUrlParam } from 'utils/utils';
import useInvoiceNotification from './hooks/useInvoiceNotification';
import useInvoiceTemplatesFetch from './hooks/useInvoiceTemplatesFetch';
import ConfigureClassMembersModal from './modals/ConfigureClassMembersModal';
import ImportTemplateModal from './modals/ImportTemplateModal';
import CreateInvoiceTemplete from './modals/createInvoiceTemplete';
import DeleteInvoice from './modals/deleteInvoice';
import EditInvoiceTemplete from './modals/editInvoiceTemplete';
import InvoicePaymentLink from './modals/invoicePaymentLink';
import SendPaymentLinkModal from './modals/sendPaymentLinkModal';

import DatePicker from 'components/datepicker';
import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import useSendOutstandingBill from 'pages/fees-management/student-profile-page/hooks/useSendOutstandingBill';
import SendOutstandingBillModal from './modals/sendOutStandingBillModal';

import PosthogFeedbackWidget from 'components/posthogFeedbackWidget';
import useCurrency from 'general-hooks/useCurrency';
import usePermissions from 'general-hooks/usePermissions';
import moment from 'moment';
import Media from 'react-media';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { NPS_ID } from 'utils/constants';
import { PRIVILEGES } from 'utils/privileges';
import { MonthType } from 'utils/types';
import ClassInvoiceTemplate from '../invoiceTemplate';
import useDeleteInvoice from './hooks/useDeleteInvoice';
import ImportPrevDiscountModal from './modals/importPrevDiscountModal';
const step1 = [
  {
    target: '.first_step',
    content: 'Click on this button to add a new class invoice',
    disableBeacon: true,
  },
  {
    target: '.second_step',
    content:
      'Click on this action button to see options to apply, edit, view or delete a class invoice',
    disableBeacon: true,
  },
];

const step2 = [
  {
    target: '.first_step',
    content: 'Click on this button to add a new class invoice',
    disableBeacon: true,
  },
  {
    target: '.third_step',
    content: 'You can also click on this button to add a new class invoice',
    disableBeacon: true,
  },
];
const ProfileCard = styled.div`
  border-radius: ${Theme.SecondaryRadius};
  background-color: #fff;
  position: relative;
  border: 1px solid ${Theme.PrimaryBorderColor};
`;
const InvoiceTemplate = () => {
  const dispatch = useDispatch();

  const history = useNavigate();
  const isTermly = useIsTermlySetup();

  const columns = useMemo(
    () =>
      [
        {
          title: 'Assigned Level(s)',
          dataIndex: 'assigned_class',
          key: 'assigned_class',
          privilege: true,
        },
        {
          title: 'Session',
          dataIndex: 'session',
          key: 'session',
          privilege: isTermly,
        },
        {
          title: 'Term',
          dataIndex: 'term',
          key: 'term',
          privilege: isTermly,
        },
        {
          title: 'Month',
          dataIndex: 'month',
          key: 'month',
          privilege: !isTermly,
        },
        {
          title: 'Year',
          dataIndex: 'year',
          key: 'year',
          privilege: !isTermly,
        },
        {
          title: 'Status',
          dataIndex: 'status',
          key: 'status',
          privilege: true,
        },
        {
          title: 'Last Modified',
          dataIndex: 'last_modified',
          key: 'last_modified',
          privilege: true,
        },
        {
          title: 'Actions',
          dataIndex: '',
          key: 'operations',
          privilege: true,
        },
      ].filter((item) => item.privilege),
    [isTermly],
  );

  const isLoading = useSelector(selectIsLoading);
  const buttonLoading = useSelector(selectButtonLoading);
  const listOfSessions = useSelector(selectListOfSessions);
  const listOfItems = useSelector(selectPayableItemsList);
  const listOfTerms = useSelector(selectListOfTerms);
  const invoiceModal = useSelector(selectInvoiceModal);
  const isFetchingTerms = useSelector(selectIsFetchingTerms);
  const total = useSelector(selectTotal);
  const editModal = useSelector(selectEditModal);
  const currentInvoice = useSelector(selectCurrentInvoice);
  const deleteModal = useSelector(selectDeleteModal);
  const currentTerm = useSelector(selectCurrentTerm);
  const currentTermName = useSelector(selectCurrentTermDescription);
  const currentSession = useSelector(selectCurrentSession);
  const viewTemplate = useSelector(select_safsims_fees_invoice_template_view);
  const createTemplate = useSelector(select_safsims_fees_invoice_template_create);
  const applyTemplate = useSelector(select_safsims_fees_invoice_template_apply);
  const editTemplate = useSelector(select_safsims_fees_invoice_template_edit);
  const deleteTemplate = useSelector(select_safsims_fees_invoice_template_delete);
  const { bankAccounts } = useBankAccountFetch();

  const fetchInvoices = (data) => dispatch(fetchInvoicesStart(data));
  const createInvoice = (data, apply, callback) =>
    dispatch(createInvoiceStart(data, apply, callback));
  const editInvoice = (data, apply, callback?: any) =>
    dispatch(editInvoiceStart(data, apply, callback));
  const fetchInvoicesClassLevel = () => dispatch(fetchInvoicesClassLevelStart());
  const fetchAllTerms = () => dispatch(fetchAllTermsStart());
  const fetchInvoicesSessions = () => dispatch(fetchInvoicesSessionsStart());
  const fetchInvoicesItems = () => dispatch(fetchPayableItemsStart());
  const handleCreateInvoiceModal = (invoiceModal) =>
    dispatch(handleCreateInvoiceModalAction(invoiceModal));
  const fetchInvoicesTerms = (sessionId) => dispatch(fetchInvoicesTermsStart(sessionId));
  const handleCloseEditInvoiceModal = (editModal) =>
    dispatch(handleCloseEditInvoiceModalAction(editModal));
  const handleEditInvoiceModal = (editModal, data) =>
    dispatch(handleEditInvoiceModalAction(editModal, data));
  const handleDeleteModal = (deleteModal) => dispatch(handleDeleteModalAction(deleteModal));

  const [invoiceData, setInvoiceData] = useState({});
  const [multiInvoices, setMultiInvoices] = useState<any>([]);
  const [openInvoice, setOpenInvoice] = useState(false);
  const [sendPaymentLinkModal, setSendPaymentLinkModal] = useState(false);
  const [outStandingBillModal, setOutstandingBillModal] = useState(false);
  const [rerender, setRerenderModal] = useState(false);
  const componentRef = useRef<HTMLDivElement>(null);
  const handlePrint = useReactToPrint({
    content: () => componentRef.current || null,
  });
  const {
    selectTermOptions,
    selectedTerm,
    sessionValue,
    setSelectTermOptions,
    setSelectedTerm,
    setSessionValue,
    groupedTermsBySessions,
    allTerms,
    currentTermDTO,
  } = useGroupTermsBySessions({});

  const [selectedDate, setSelectedDate] = useState<string>(moment().toISOString());

  const { classLevelsWithArms: listOfClassLevel } = useClassLevelsWithArmsFetch({
    termId: selectedTerm?.value.term_id,
  });

  const urlLevel = getUrlParam('level');

  useEffect(() => {
    if (urlLevel) {
      history(`/invoice-configuration`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlLevel]);

  const isFutureTerm =
    selectedTerm?.value.session.id === currentTermDTO?.session?.id &&
    selectedTerm?.value.school_term_definition?.definition_order >
      (currentTermDTO?.school_term_definition?.definition_order || 0);

  const isNotFirstTerm = selectedTerm?.value.school_term_definition?.definition_order !== 1;

  const { isSendingNotification, sendInvoiceNotification } = useInvoiceNotification();
  // const defaultAccount = bankAccounts?.find((item) => item.default_account === true);
  // const isDefaultAccount = defaultAccount?.default_account;
  const currency = useCurrency();
  const defaultAccount =
    !!bankAccounts?.find((item) => item.default_account === true) ||
    currency !== 'NGN' ||
    currency !== null;

  const {
    invoiceTemplates: listOfInvoices,
    loading,
    refetchTemplates,
  } = useInvoiceTemplatesFetch({
    termId: selectedTerm?.value.term_id,
    month: moment(selectedDate).format('MMMM').toUpperCase() as MonthType,
    year: parseInt(moment(selectedDate).format('YYYY')),
  });

  const { deleteInvoice, isDeletingInvoice } = useDeleteInvoice();

  const showImportButton = !listOfInvoices.length;

  const invoices = listOfInvoices?.map((invoice) => {
    const classLevel = invoice?.class_level;
    const term = invoice?.term;
    return {
      ...invoice,
      class_level_id: classLevel?.class_level_id,
      term_id: term?.term_id,
      templete_name: 'Invoice Template',
      assigned_class: classLevel,
      session: invoice.term?.session_id,
      term,
      status: invoice.apply ? invoice.apply : 'none',
      hasPayment: invoice?.has_payment,
      month: invoice.month,
      year: invoice.year,
    };
  });

  const [lastCreatedLevel, setLastCreatedLevel] = useState<ClassLevelDto | undefined>(undefined);
  const { isOpen: isSuccessOpen, onOpen: onSuccessOpen, onClose: onSuccessClose } = useDisclosure();

  const onSuccessCallback = (level) => {
    setLastCreatedLevel(level);
    onSuccessOpen();
    refetchTemplates?.();
  };

  const handleEdit = (invoice) => {
    const data = {
      notes: invoice.notes,
      term_id: invoice.term.term_id,
      class_level_id: invoice.class_level,
      items: invoice.invoice_items,
      apply: invoice.apply,
      month: invoice.month,
      year: invoice.year,
    };
    handleEditInvoiceModal(editModal, data);
  };

  const handleDelete = (invoice) => {
    setInvoiceData(invoice);
    handleDeleteModal(deleteModal);
  };

  const handleApply = (invoice) => {
    if (invoice.apply === true) {
      Notify('This invoice template has already been applied', {
        status: 'error',
      });
      return;
    }

    const data = {
      notes: invoice.notes,
      month: invoice.month,
      year: invoice.year,
      term_id: invoice.term.term_id,
      class_level_id: invoice.class_level.class_level_id,
      items: invoice?.invoice_items?.map((x) => ({
        item_id: x.payable_item.id,
        quantity: x.quantity,
        unit_price: x.unit_price,
        item_type: x.item_type,
      })),
      apply: true,
    };
    editInvoice(data, true, refetchTemplates);
  };

  const { loading: sendingNotification, sendOutstandingBill } = useSendOutstandingBill();

  const onNotificationSuccess = () => {
    setOpenInvoice(false);
    setMultiInvoices([]);
  };

  const handleInvoiceNotification = (selectedMethods) => {
    const request = {
      class_level_ids: multiInvoices?.map((invoice) => invoice?.class_level_id),
      term_id: isTermly ? selectedTerm?.value.term_id : undefined,
      session_id: isTermly ? sessionValue?.label : undefined,
      selected_methods: selectedMethods,
      month: !isTermly
        ? (moment(selectedDate).format('MMMM').toUpperCase() as MonthType)
        : undefined,
      year: !isTermly ? parseInt(moment(selectedDate).format('YYYY')) : undefined,
    };

    sendOutstandingBill(request, onNotificationSuccess);
  };

  const handleSelectAll = (e) => {
    e.stopPropagation();

    if (e.target.checked) {
      const selectedAll = invoices?.map((invoice) => {
        return invoice;
      });
      setMultiInvoices(selectedAll);
    } else {
      setMultiInvoices([]);
    }
  };

  const handleSingleSelection = (e, id) => {
    e.stopPropagation();

    if (e.target.checked) {
      const invoiceData = invoices?.filter((invoice) => {
        return invoice?.class_level_id === id;
      })[0];

      multiInvoices.push(invoiceData);
      setMultiInvoices(multiInvoices);
      setRerenderModal(!rerender);
    } else {
      const removeId = multiInvoices?.filter((item) => {
        return item.class_level_id !== id;
      });
      setMultiInvoices(removeId);
      setRerenderModal(!rerender);
    }
  };

  const [selectedTemplate, setSelectedTemplate] = useState<any>();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { isOpen: isImportOpen, onOpen: onImportOpen, onClose: onImportClose } = useDisclosure();
  const {
    isOpen: isImportDiscountOpen,
    onOpen: onImportDiscountOpen,
    onClose: onImportDiscountClose,
  } = useDisclosure();

  const { checkPermission } = usePermissions();

  const handleMenu = (item) => {
    return [
      {
        onClick: () => {
          handleApply(item);
        },
        label: 'Apply Invoice',
        iconLeft: 'saf-send-2',
        privilege:
          checkPermission([
            PRIVILEGES.INVOICE_TEMPLATE_ASSIGN,
            PRIVILEGES.INVOICE_TEMPLATE_ASSIGN2,
          ]) &&
          !item.apply &&
          defaultAccount,
      },
      {
        onClick: () => {
          // Should use the session and the year
          const url = `/invoice-configuration/?term=${item?.term?.term_id}&level=${
            item?.class_level?.class_level_id
          }${isTermly ? '' : `&month=${item?.month}&year=${item?.year}`}`;

          history(url);

          //handleEdit(item);
          // Might revert to this later.
          // if (item.hasPayment) {
          //   Notify('Payment has already been made by one or more students', { status: 'error' });
          // } else {
          //   handleEdit(item);
          // }
        },
        label: 'Edit Invoice',
        iconLeft: 'saf-edit-2',
        privilege: checkPermission([
          PRIVILEGES.INVOICE_TEMPLATE_EDIT,
          PRIVILEGES.INVOICE_TEMPLATE_EDIT2,
        ]),
      },
      // {
      //   onClick: () => {
      //     setSelectedTemplate(item);
      //     onOpen();
      //   },
      //   label: 'Configure Class Members',
      //   iconLeft: 'saf-setting-2',
      //   privilege: isFutureTerm && isNotFirstTerm,
      // },
      {
        onClick: () => {
          handleDelete(item);
        },
        label: 'Delete Invoice',
        iconLeft: 'saf-trash',
        privilege: checkPermission(PRIVILEGES.INVOICE_TEMPLATE_DELETE),
        color: Theme.PrimaryRed,
      },
    ].filter(({ privilege }) => privilege === true);
  };

  const filterCallback = (data) => {
    const payload = { ...data };

    const newTerm_Id = payload.term_id.split(' ');
    payload.term_id = newTerm_Id[1];

    fetchInvoices(payload);
  };

  const feedbackToggle = useSelector(selectFeedbackModal);
  const handleFeedbackToggle = useCallback(
    (bool) => dispatch(handleFeedBackAction(bool)),
    [dispatch],
  );
  const { onOpenFeedback, FeedbackModal } = PosthogFeedbackWidget({
    id: NPS_ID,
    type: 'NPS',
    question: 'How likely are you to recommend SAFSIMS to other schools?',
  });
  useEffect(() => {
    if (feedbackToggle) {
      onOpenFeedback();
      handleFeedbackToggle(false);
    }
  }, [feedbackToggle, onOpenFeedback, handleFeedbackToggle]);

  return (
    <>
      {viewTemplate ? (
        <Wrapper
          render={(filter) => {
            return (
              <Box>
                <Box margin="20px 0">
                  <Grid
                    default="minmax(auto, 300px) auto max-content"
                    md="1fr"
                    sm="1fr"
                    alignItems="center"
                  >
                    <Box>
                      {!isTermly && (
                        <Box style={{ display: 'flex' }} margin="20px 0">
                          <DatePicker
                            label="month/year"
                            hideDay
                            value={selectedDate}
                            onDateChange={(date) =>
                              setSelectedDate(moment(date).startOf('month').toISOString())
                            }
                          />
                        </Box>
                      )}
                      {isTermly && (
                        <Box style={{ display: 'flex' }} margin="20px 0">
                          <Select
                            label="Session"
                            spaceTop
                            value={sessionValue}
                            spaceRight
                            options={Object.keys(groupedTermsBySessions).map((item) => ({
                              label: item,
                              value: groupedTermsBySessions[item],
                            }))}
                            onChange={(e) => {
                              setSessionValue(e);
                              setSelectedTerm(null);
                              setSelectTermOptions(e.value);
                            }}
                            style={{ width: '100%' }}
                          />
                          <Select
                            label="Term"
                            spaceTop
                            value={selectedTerm}
                            options={selectTermOptions.map((item) => ({
                              label: `${item.school_term_definition?.term_definition?.description}`,
                              value: item,
                            }))}
                            onChange={(e) => {
                              setSelectedTerm(e);
                            }}
                            style={{ width: '100%' }}
                          />
                        </Box>
                      )}
                    </Box>
                    <Box />
                    <Grid default="auto max-content max-content max-content max-content max-content">
                      <Box>
                        <Button
                          pale
                          color="rgba(0,0,0,0)"
                          onClick={() => setSendPaymentLinkModal(!sendPaymentLinkModal)}
                          iconLeft={
                            <i className="saf-sms-tracking" style={{ fontSize: '15px' }}></i>
                          }
                          style={{ border: 'none' }}
                          disabled={!multiInvoices.length}
                        >
                          {' '}
                          Send payment link
                        </Button>
                      </Box>
                      {listOfInvoices.length > 0 && (
                        <Button
                          className="first_step"
                          onClick={() => setOutstandingBillModal(true)}
                          color={Theme.PrimaryYellow}
                          disabled={!multiInvoices?.length}
                        >
                          Notify Defaulters
                        </Button>
                      )}
                      {showImportButton && (
                        <PermissionChecker
                          permission={checkPermission([
                            PRIVILEGES.INVOICE_TEMPLATE_CREATE,
                            PRIVILEGES.INVOICE_TEMPLATE_CREATE2,
                          ])}
                        >
                          <Button color={'#333'} onClick={() => onImportOpen()}>
                            Import Invoice From Previous {isTermly ? 'Term' : 'Month'}
                          </Button>
                        </PermissionChecker>
                      )}
                      {!showImportButton && (
                        <PermissionChecker
                          permission={checkPermission([
                            PRIVILEGES.INVOICE_TEMPLATE_CREATE,
                            PRIVILEGES.INVOICE_TEMPLATE_CREATE2,
                          ])}
                        >
                          <Button color={'#333'} onClick={() => onImportDiscountOpen()}>
                            Import Discount From Previous {isTermly ? 'Term' : 'Month'}
                          </Button>
                        </PermissionChecker>
                      )}
                      <Button
                        onClick={handlePrint}
                        pale
                        color={Theme.PrimaryBorderColor}
                        fontColor={Theme.PrimaryFontColor}
                        iconLeft={<i className="saf-document-download" />}
                      >
                        Download pdf
                      </Button>
                      <PermissionChecker
                        permission={checkPermission([
                          PRIVILEGES.INVOICE_TEMPLATE_CREATE,
                          PRIVILEGES.INVOICE_TEMPLATE_CREATE2,
                        ])}
                      >
                        <Button
                          className="first_step"
                          onClick={() =>
                            history(
                              `/invoice-configuration/?term=${selectedTerm?.value?.term_id}${
                                isTermly
                                  ? ''
                                  : `&month=${moment(selectedDate)
                                      .format('MMMM')
                                      .toUpperCase()}&year=${moment(selectedDate).format('YYYY')}`
                              }`,
                            )
                          }
                        >
                          Create Class Invoice
                        </Button>
                      </PermissionChecker>
                    </Grid>
                  </Grid>
                </Box>
                <Box>
                  {loading ? (
                    <Box pad="150px 0">
                      <Loader color={Theme.PrimaryColor} section />
                    </Box>
                  ) : (
                    <Fragment>
                      {!defaultAccount && (
                        <BannerCard bgColor={Theme.PrimaryYellow} pad="20px">
                          <Text block>
                            * Note: Please create a default bank account in order to apply invoices
                          </Text>
                        </BannerCard>
                      )}
                      {listOfInvoices.length ? (
                        <Media query="(max-width: 480px)">
                          {(matches) => {
                            return matches ? (
                              <Grid sm="1fr" style={{ marginTop: '20px' }}>
                                <Box
                                  pad="10px 0"
                                  style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                  }}
                                >
                                  <Text weight="500">Invoices</Text>
                                </Box>
                                {invoices.map((elem, index) => {
                                  return (
                                    <ProfileCard key={index}>
                                      <Box pad="15px">
                                        <Grid sm="max-content auto" gap="15px" alignItems="center">
                                          <Box
                                            style={{
                                              position: 'absolute',
                                              top: '15px',
                                              right: '15px',
                                            }}
                                          >
                                            <Checkbox
                                              size="15px"
                                              elevate="high"
                                              checked={multiInvoices?.find(
                                                (item) =>
                                                  item?.class_level_id === elem?.class_level_id,
                                              )}
                                              onClick={(e) =>
                                                handleSingleSelection(e, elem?.class_level_id)
                                              }
                                            />
                                          </Box>
                                          <Box>
                                            <Text
                                              block
                                              color={Theme.PrimaryColor}
                                              style={{ fontWeight: '500' }}
                                            >
                                              {elem.assigned_class?.short_name}
                                            </Text>
                                            <Spacer />
                                            <Text color={Theme.PrimaryGrey}>
                                              {isTermly ? elem.term?.session_id : elem.month}
                                            </Text>
                                          </Box>
                                        </Grid>
                                      </Box>
                                      <Box
                                        pad="10px 15px"
                                        style={{
                                          borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                                        }}
                                      >
                                        <Grid sm="1fr 1fr" gap="15px" alignItems="center">
                                          <Box>
                                            <Text block size={Theme.Small}>
                                              <b>{isTermly ? 'Term' : 'Year'}</b>
                                            </Text>
                                            <Text style={{ marginTop: '5px' }}>
                                              {isTermly ? elem.term?.term_name : elem.year}
                                            </Text>
                                          </Box>
                                          <Box>
                                            <Text block size={Theme.Small}>
                                              <b>Status</b>
                                            </Text>
                                            <div style={{ marginTop: '5px' }}>
                                              {elem.status === true ? (
                                                <Badge color={Theme.PrimaryGreen} label="Applied" />
                                              ) : (
                                                <Badge
                                                  color={Theme.PrimaryRed}
                                                  label="Not Applied"
                                                />
                                              )}
                                            </div>
                                          </Box>
                                          <Box sm="1fr">
                                            <Text block size={Theme.Small}>
                                              <b>Last Modified</b>
                                            </Text>
                                            <Text style={{ marginTop: '5px' }}>
                                              {`${
                                                moment(elem?.date_modified).format(
                                                  'DD/MM/YYYY - HH:MM',
                                                ) ?? '--/--'
                                              } by ${elem?.staff?.full_name ?? '--/--'} `}
                                            </Text>
                                          </Box>
                                          <Box
                                            style={{
                                              display: 'flex',
                                              justifyContent: 'flex-end',
                                            }}
                                          >
                                            <DropDown
                                              label={
                                                <Button
                                                  className="second_step"
                                                  color={Theme.PrimaryFade}
                                                  fontColor={Theme.PrimaryGrey}
                                                  pad="0 10px"
                                                  icon={<i className="saf-more" />}
                                                />
                                              }
                                              menuAlign="bottom right"
                                              menuList={handleMenu(elem)}
                                            />
                                          </Box>
                                        </Grid>
                                      </Box>
                                    </ProfileCard>
                                  );
                                })}
                              </Grid>
                            ) : (
                              <Fragment>
                                <Table striped cellPad="12px 15px">
                                  <table>
                                    <thead>
                                      <tr>
                                        <th style={{ width: '80px' }}>
                                          <Checkbox
                                            size="15px"
                                            elevate="high"
                                            onChange={handleSelectAll}
                                          />
                                        </th>
                                        {columns &&
                                          columns.map((elem, index) => {
                                            return (
                                              <th key={elem.key ? elem.key : index}>
                                                {elem.title}
                                              </th>
                                            );
                                          })}
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {invoices.map((elem, index) => {
                                        return (
                                          <tr key={index}>
                                            <td key="muliCheck" data-label="muliCheck">
                                              <Checkbox
                                                size="15px"
                                                elevate="high"
                                                checked={multiInvoices?.find(
                                                  (item) =>
                                                    item?.class_level_id === elem?.class_level_id,
                                                )}
                                                onClick={(e) =>
                                                  handleSingleSelection(e, elem?.class_level_id)
                                                }
                                              />
                                            </td>
                                            <td key="assigned_class" data-label="assigned_class">
                                              {elem.assigned_class?.short_name}
                                            </td>
                                            <td
                                              key={isTermly ? 'session' : 'month'}
                                              data-label={isTermly ? 'session' : 'month'}
                                            >
                                              {isTermly ? elem.term?.session_id : elem.month}
                                            </td>
                                            <td
                                              key={isTermly ? 'term' : 'year'}
                                              data-label={isTermly ? 'term' : 'year'}
                                            >
                                              {isTermly ? elem.term?.term_name : elem.year}
                                            </td>
                                            <td key="status" data-label="status">
                                              {elem.status === true ? (
                                                <Badge color={Theme.PrimaryGreen} label="Applied" />
                                              ) : (
                                                <Badge
                                                  color={Theme.PrimaryRed}
                                                  label="Not Applied"
                                                />
                                              )}
                                            </td>
                                            <td key="last_modified" data-label="last_modified">
                                              {`${
                                                moment(elem?.date_modified).format(
                                                  'DD/MM/YYYY - HH:MM',
                                                ) ?? '--/--'
                                              } by ${elem?.staff?.full_name ?? '--/--'} `}
                                            </td>
                                            <td key="action" data-label="action">
                                              <DropDown
                                                label={
                                                  <Button
                                                    className="second_step"
                                                    color={Theme.PrimaryFade}
                                                    fontColor={Theme.PrimaryGrey}
                                                    pad="0 10px"
                                                    icon={<i className="saf-more" />}
                                                  />
                                                }
                                                menuAlign="bottom right"
                                                menuList={handleMenu(elem)}
                                              />
                                            </td>
                                          </tr>
                                        );
                                      })}
                                    </tbody>
                                  </table>
                                </Table>
                              </Fragment>
                            );
                          }}
                        </Media>
                      ) : (
                        <CustomEmptyState
                          image={EmptyState}
                          title="There are currently no records."
                          action={
                            <Box align="center">
                              <Button
                                className="third_step"
                                onClick={() =>
                                  history(
                                    `/invoice-configuration/?term=${selectedTerm?.value?.term_id}${
                                      isTermly
                                        ? ''
                                        : `&month=${moment(selectedDate)
                                            .format('MMMM')
                                            .toUpperCase()}&year=${moment(selectedDate).format(
                                            'YYYY',
                                          )}`
                                    }`,
                                  )
                                }
                              >
                                Create Class Invoice
                              </Button>
                            </Box>
                          }
                        />
                      )}
                    </Fragment>
                  )}
                </Box>
                {invoiceModal ? (
                  <CreateInvoiceTemplete
                    open={invoiceModal}
                    close={() => handleCreateInvoiceModal(invoiceModal)}
                    listOfSessions={listOfSessions}
                    listOfItems={listOfItems}
                    listOfClassLevel={listOfClassLevel}
                    isFetchingTerms={isFetchingTerms}
                    listOfTerms={listOfTerms}
                    fetchInvoicesTerms={fetchInvoicesTerms}
                    createInvoice={createInvoice}
                    onSuccessCallback={onSuccessCallback}
                    buttonLoading={buttonLoading}
                    listOfInvoices={listOfInvoices}
                    applyTemplate={applyTemplate}
                    selectedTermProp={selectedTerm}
                    selectedDateProp={selectedDate}
                  />
                ) : null}

                {editModal ? (
                  <EditInvoiceTemplete
                    open={editModal}
                    allTerms={allTerms}
                    close={() => handleCloseEditInvoiceModal(editModal)}
                    listOfSessions={listOfSessions}
                    listOfItems={listOfItems}
                    listOfClassLevel={listOfClassLevel}
                    isFetchingTerms={isFetchingTerms}
                    listOfTerms={listOfTerms}
                    fetchInvoicesTerms={fetchInvoicesTerms}
                    editInvoice={editInvoice}
                    refetchTemplates={refetchTemplates}
                    buttonLoading={buttonLoading}
                    currentInvoice={currentInvoice}
                    currentTerm={currentTerm}
                    currentTermName={currentTermName}
                    currentSession={currentSession}
                    listOfInvoices={listOfInvoices}
                    applyTemplate={applyTemplate}
                    defaultAccount={defaultAccount}
                  />
                ) : null}
                <DeleteInvoice
                  open={deleteModal}
                  close={() => handleDeleteModal(deleteModal)}
                  invoiceData={invoiceData}
                  isLoading={isDeletingInvoice}
                  deleteInvoice={() =>
                    deleteInvoice(invoiceData, () => {
                      handleDeleteModal(deleteModal);
                      refetchTemplates?.();
                    })
                  }
                />

                <ConfigureClassMembersModal
                  classLevelId={selectedTemplate?.class_level_id}
                  term={selectedTemplate?.term}
                  isOpen={isOpen}
                  allTerms={allTerms}
                  onClose={() => {
                    setSelectedTemplate(null);
                    onClose();
                  }}
                />

                <ImportTemplateModal
                  term={selectedTerm?.value}
                  presentDate={selectedDate}
                  isOpen={isImportOpen}
                  callback={() => refetchTemplates?.()}
                  onClose={() => {
                    onImportClose();
                  }}
                />

                <ImportPrevDiscountModal
                  term={selectedTerm?.value}
                  presentDate={selectedDate}
                  isOpen={isImportDiscountOpen}
                  onClose={() => onImportDiscountClose()}
                />

                {selectedTerm && lastCreatedLevel && (
                  <InvoicePaymentLink
                    open={isSuccessOpen}
                    level={lastCreatedLevel}
                    term_id={selectedTerm?.value.term_id || ''}
                    close={() => {
                      setLastCreatedLevel(undefined);
                      onSuccessClose();
                    }}
                  />
                )}
              </Box>
            );
          }}
        />
      ) : (
        <EmptyState
          // @ts-ignore
          type="users"
          title="You are not permitted to view this page."
        />
      )}
      <SendOutstandingBillModal
        isLoading={sendingNotification}
        open={outStandingBillModal}
        close={() => setOutstandingBillModal(false)}
        sendEmail={handleInvoiceNotification}
        multiInvoices={multiInvoices}
        handleSingleSelection={handleSingleSelection}
      />
      {sendPaymentLinkModal ? (
        <SendPaymentLinkModal
          open={sendPaymentLinkModal}
          close={() => setSendPaymentLinkModal(!sendPaymentLinkModal)}
          termId={selectedTerm?.value.term_id}
          multiInvoices={multiInvoices}
          handleSingleSelection={handleSingleSelection}
          month={moment(selectedDate).format('MMMM').toUpperCase() as MonthType}
          year={parseInt(moment(selectedDate).format('YYYY'))}
        />
      ) : null}

      <FeedbackModal />
      {listOfInvoices?.length > 0 ? (
        <ClassInvoiceTemplate
          forwardedRef={componentRef}
          studentList={listOfInvoices}
          selectedTerm={selectedTerm}
          selectedDate={selectedDate}
        />
      ) : null}
    </>
  );
};

export default InvoiceTemplate;
