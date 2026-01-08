import {
  Box,
  Button,
  DropDown,
  Grid,
  Loader,
  StatusIndicator,
  Switch,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import EmptyState from 'assets/academics.svg';
import Flutterwave from 'assets/flutterwave.svg';
import Paystack from 'assets/paystack.svg';
import { Badge } from 'components/Badge';
import BannerCard from 'components/BannerCard';
import { CustomEmptyState } from 'components/EmptyState';
import { SectionCard } from 'components/sectionCard';
import { Theme } from 'config/theme';
import { transparentize } from 'polished';
import { Fragment, useEffect, useState } from 'react';
import AssignbBankModal from '../modals/assignBankModal';
import DeleteBankAccount from '../modals/deleteBankAccount';
import ReassignBankModal from '../modals/reassignBankModal';

import { connect, useSelector } from 'react-redux';
import { createStructuredSelector } from 'reselect';

import {
  assignDefaultAccountStart,
  createBankAccountStart,
  deleteBankAccountStart,
  editBankAccountStart,
  fetchBankAccountsStart,
  fetchListOfBanksStart,
  handleDefaultAccountModal,
  handleDeleteModalAction,
  handleModalAction,
  retrySubAccountStart,
  saveBankData,
} from 'redux/bank-setting/actions';

import {
  selectBanks,
  selectBanksAccounts,
  selectButtonLoading,
  selectDefaultAccountModal,
  selectDeleteModal,
  selectEditing,
  selectLoading,
  selectModal,
} from 'redux/bank-setting/selectors';

import { OnboardingStepsEnum } from 'components/onboarding/StepsInfo';
import { useOnboarding } from 'components/onboarding/hooks/useOnboarding';
import useSingleCheck from 'components/onboarding/hooks/useSingleCheck';
import JoyrideComponent from 'components/onboarding/joyride';
import PermissionChecker from 'components/permissionChecker';
import usePermissions from 'general-hooks/usePermissions';
import { fetchClassLevelStart } from 'redux/configuration/actions';
import { selectClassLevelsList, selectSchoolInfo } from 'redux/configuration/selector';
import {
  select_safsims_bank_create,
  select_safsims_bank_delete,
  select_safsims_bank_edit,
  select_safsims_bank_view,
  select_safsims_part_payment_configure,
  select_safsims_sessional_payment_configure,
} from 'redux/privileges/selectors';
import { PRIVILEGES } from 'utils/privileges';
import AssignDefaultAccountModal from '../modals/assignDefaultAccountModal';
import { ComplianceWarning } from './complianceModal';

const columns = [
  {
    title: 'Bank Name',
    dataIndex: 'bank_name',
    key: 'bank_name',
  },
  {
    title: 'Account Name',
    dataIndex: 'account_name',
    key: 'account_name',
  },
  {
    title: 'Contact',
    dataIndex: 'phone_number',
    key: 'phone_number',
  },
  {
    title: 'Default Acct',
    dataIndex: 'default_acct',
    key: 'default_acct',
  },
  {
    title: 'Action',
    dataIndex: '',
    key: 'operations',
  },
];

const step1 = [
  {
    target: '.first_step',
    content: 'Click on this button to add a new bank account',
    disableBeacon: true,
  },
  {
    target: '.second_step',
    content:
      'Click on this action button to see options to make an account a default bank account or delete a bank account',
    disableBeacon: true,
  },
];

const step2 = [
  {
    target: '.first_step',
    content: 'Click on this button to add a new bank account',
    disableBeacon: true,
  },
  {
    target: '.third_step',
    content: 'You can also click on this button to add a new bank account',
    disableBeacon: true,
  },
];

const Banks = ({
  fetchListOfBanks,
  fetchBankAccounts,
  isLoading,
  listOfBanks,
  banksAccounts,
  classLevelsList,
  fetchClassLevel,
  modal,
  editing,
  handleModal,
  buttonLoading,
  createBankAccount,
  editBankAccount,
  handleDeleteModal,
  deleteModal,
  deleteBankAccount,
  bankView,
  bankCreate,
  bankEdit,
  bankDelete,
  sessionalPaymentConfigure,
  partPaymentConfigure,
  defaultAccountModal,
  handleDefaultAccountModal,
  assignDefaultAccount,
  retrySubAccount,
  saveBankData,
}) => {
  const [bankAccountData, setBankAccountData] = useState({});
  const [reassignModal, setReassignModal] = useState(false);

  useEffect(() => {
    fetchBankAccounts();
    fetchListOfBanks();
    fetchClassLevel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { basic_school_information_dto } = useSelector(selectSchoolInfo);
  const listOfBankAccounts = banksAccounts?.map((account) => {
    return {
      id: account?.id,
      class_level: account?.class_level?.short_name,
      bank_name: account?.bank?.name,
      account_name: account?.account_name,
      account_number: account?.account_number,
      phone_number: account?.phone_number,
      email: account?.email,
      default: account?.default_account,
      subaccounts: account?.subaccounts,
    };
  });

  const handleDelete = (id) => {
    const bankAccount = banksAccounts.filter((item) => {
      return item.id === id;
    })[0];

    setBankAccountData(bankAccount);
    handleDeleteModal(deleteModal);
  };

  const handleAssignDefault = (id) => {
    const bankAccount = banksAccounts.filter((item) => {
      return item.id === id;
    })[0];
    setBankAccountData(bankAccount);
    handleDefaultAccountModal(defaultAccountModal);
  };

  const handleRetrySubAccount = (id, subaccount_type) => {
    const bankAccount = banksAccounts.find((item) => {
      return item.id === id;
    });

    const data = {
      bank_account_id: bankAccount.id,
      subaccount_type: subaccount_type,
    };
    retrySubAccount(data);
  };

  const handleEdit = (id) => {
    const bankAccount = banksAccounts.filter((item) => {
      return item.account_id === id;
    })[0];

    const bankObj = listOfBanks.filter((bank) => bank.name === bankAccount.bank_name)[0];

    const data = {
      account_id: bankAccount.account_id,
      class_levels: bankAccount.class_levels.class_levels
        ? bankAccount.class_levels.class_levels
        : [],
      bankObj,
      account_name: bankAccount.account_name,
      account_number: bankAccount.account_number,
      phone_number: bankAccount.phone_number,
      email: bankAccount.email,
    };

    setBankAccountData(data);
    handleModal(!modal, true);
  };

  const handleReassign = (id) => {
    const bankAccount = banksAccounts.filter((item) => {
      return item.id === id;
    })[0];

    setBankAccountData(bankAccount);
    setReassignModal(true);
  };

  const handleMenu = (id) => {
    return [
      {
        onClick: () => {
          handleDelete(id);
        },
        label: 'Delete Bank Account',
        iconLeft: 'saf-trash',
        privilege: checkPermission(PRIVILEGES.BANK_DELETE),
        color: Theme.PrimaryRed,
      },
      {
        onClick: () => {
          handleAssignDefault(id);
        },
        label: 'Make Default Account',
        iconLeft: 'saf-star',
        privilege: checkPermission(PRIVILEGES.BANK_UPDATE),
      },
      {
        onClick: () => {
          handleReassign(id);
        },
        label: 'Reassign Bank Account',
        iconLeft: 'saf-refresh',
        privilege: checkPermission(PRIVILEGES.BANK_UPDATE),
      },
    ].filter(({ privilege }) => privilege === true);
  };

  const handleClose = () => {
    handleModal(false, false);
    if (deleteModal) handleDeleteModal(true);
    if (defaultAccountModal) handleDefaultAccountModal(true);
    setReassignModal(false);
    setBankAccountData({});
  };

  const handleCreateBankAccount = () => {
    setBankAccountData({});
    handleModal(true, false);
  };

  const defaultAccount = banksAccounts.find((acc) => acc.default_account === true);

  // State variable to keep track of all the expanded rows
  // By default, nothing expanded. Hence initialized with empty array.
  const [expandedRows, setExpandedRows] = useState([]);
  // State variable to keep track which row is currently expanded.
  const [expandState, setExpandState] = useState({});

  /**
   * This function gets called when show/hide link is clicked.
   */
  const handleEpandRow = (event, userId) => {
    const currentExpandedRows = expandedRows;
    const isRowExpanded = currentExpandedRows.includes(userId);

    let obj = {};
    isRowExpanded ? (obj[userId] = false) : (obj[userId] = true);
    setExpandState(obj);

    // If the row is expanded, we are here to hide it. Hence remove
    // it from the state variable. Otherwise add to it.
    const newExpandedRows = isRowExpanded
      ? currentExpandedRows.filter((id) => id !== userId)
      : currentExpandedRows.concat(userId);

    setExpandedRows(newExpandedRows);
  };

  const { CheckIfFromOnboarding } = useOnboarding();

  const { initialRun, callback } = useSingleCheck({
    step: OnboardingStepsEnum.BANK_ACCOUNT,
  });

  const { checkPermission } = usePermissions();

  return (
    <div>
      <JoyrideComponent
        initialRun={initialRun}
        callback={callback}
        steps={banksAccounts.length ? step1 : step2}
      />
      <Box padContent="35px 0 0 0" bgColor={Theme.PrimaryFade}>
        <PermissionChecker
          // permission={sessionalPaymentConfigure || partPaymentConfigure}
          permission={false}
        >
          <SectionCard
            title="Basic settings"
            width="50%"
            pad="30px"
            margin="0 0 30px 0"
            dashedBorder
          >
            <PermissionChecker permission={partPaymentConfigure}>
              <Box vAlign display="block">
                <Text>Allow parent make part payment</Text>
                <Switch label="Allow" elevate="high" />
              </Box>
            </PermissionChecker>
            <PermissionChecker permission={sessionalPaymentConfigure}>
              <Box vAlign display="block">
                <Text>Allow parent make Sessional payment</Text>
                <Switch label="Allow" elevate="high" />
              </Box>
            </PermissionChecker>
          </SectionCard>
        </PermissionChecker>
        {!basic_school_information_dto?.kyc_completed && defaultAccount?.id ? (
          <Box margin="10px 0px">
            <ComplianceWarning />
          </Box>
        ) : null}
        {defaultAccount && (
          <Box margin="30px 0px">
            <BannerCard bgColor={Theme.PrimaryOrange} pad="0">
              <Box pad="20px">
                <Text
                  uppercase
                  size={Theme.Paragraph}
                  color="#fff"
                  style={{
                    padding: '5px',
                    background: `${transparentize(0.8, Theme.PrimaryWhite)}`,
                    borderRadius: '3px',
                  }}
                >
                  Default Bank Account
                </Text>
                {/* <p
                                          style={{
                                            maxWidth: '150px',
                                            background: `${lighten(0.26, Theme.PrimaryGrey)}`,
                                            color: `${darken(0.26, Theme.PrimaryGrey)}`,
                                            borderRadius: '3px',
                                            marginRight: '10px',
                                            whiteSpace: 'nowrap',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            padding: '5px',
                                            fontSize: '11px',
                                          }}
                                        >
                                          {data.definition}
                                        </p> */}
              </Box>
              <Box pad="20px" background={transparentize(0.9, Theme.PrimaryFontColor)}>
                <Grid
                  default=" max-content max-content max-content auto"
                  alignItems="center"
                  gap="50px"
                >
                  <Box pad="10px 0">
                    <Text size="20px" bold block color="#fff">
                      {defaultAccount?.bank.name}
                    </Text>
                    <Text
                      uppercase
                      color={transparentize(0.2, '#fff')}
                      size={Theme.Paragraph}
                      style={{ margin: '20px 0' }}
                    >
                      Bank Name
                    </Text>
                  </Box>
                  <Box pad="10px 0">
                    <Text size="20px" bold block color="#fff">
                      {defaultAccount?.account_name}
                    </Text>
                    <Text
                      uppercase
                      color={transparentize(0.2, '#fff')}
                      size={Theme.Paragraph}
                      style={{ margin: '20px 0' }}
                    >
                      Account Name
                    </Text>
                  </Box>
                  <Box pad="10px 0">
                    <Text size="20px" bold block color="#fff">
                      {defaultAccount?.account_number}
                    </Text>
                    <Text
                      uppercase
                      color={transparentize(0.2, '#fff')}
                      size={Theme.Paragraph}
                      style={{ margin: '20px 0' }}
                    >
                      Account Number
                    </Text>
                  </Box>
                  <Box align="right"></Box>
                </Grid>
              </Box>
            </BannerCard>
          </Box>
        )}
        <Box margin="100px 0 18px 0">
          <Grid default="auto max-content" alignItems="center">
            <Box>
              <Text bold size="14px">
                Bank Account
              </Text>
            </Box>
            <PermissionChecker permission={checkPermission(PRIVILEGES.BANK_CREATE)}>
              <Button className="first_step" onClick={handleCreateBankAccount}>
                Create Bank Account
              </Button>
            </PermissionChecker>
          </Grid>
        </Box>
        {isLoading ? (
          <Box pad="150px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : (
          <Fragment>
            {banksAccounts.length ? (
              <Box>
                <Table naked striped cellPad="12px 15px">
                  <table>
                    <thead>
                      <tr>
                        <th></th>
                        {columns &&
                          columns.map((elem, index) => {
                            return <th key={elem.key ? elem.key : index}>{elem.title}</th>;
                          })}
                      </tr>
                    </thead>
                    <tbody>
                      {listOfBankAccounts.map((elem, index) => {
                        const id = elem.id;
                        const status = elem.default;
                        const subaccounts = elem.subaccounts;
                        const sub_flutterwave = 'FLUTTERWAVE';
                        const sub_paystack = 'PAYSTACK';
                        const flutterwave = subaccounts?.find(
                          (item) => item.subaccount_type === sub_flutterwave,
                        );
                        const paystack = subaccounts?.find(
                          (item) => item.subaccount_type === sub_paystack,
                        );

                        delete elem.default;
                        return (
                          <>
                            <tr key={index}>
                              {/* <td>
                                <small
                                  onClick={(event) => handleEpandRow(event, index)}
                                  style={{
                                    cursor: 'pointer',
                                    fontSize: '8px',
                                    marginRight: '10px',
                                    padding: '4px',
                                    borderRadius: `${Theme.PrimaryRadius}`,
                                    backgroundColor: Theme.PrimaryFade,
                                  }}
                                >
                                  {expandState[index] ? (
                                    <i
                                      className="saf-arrow-up-2"
                                      style={{ cursor: 'pointer', color: '#000' }}
                                    />
                                  ) : (
                                    <i
                                      className="saf-arrow-down-1"
                                      style={{ cursor: 'pointer', color: '#000' }}
                                    />
                                  )}
                                </small>
                              </td> */}
                              {/* <td key="id" data-label="id">
                                {index + 1}
                              </td> */}
                              <td key="class_level" data-label="class_level">
                                {elem.class_level}
                              </td>
                              <td key="bank_name" data-label="bank_name">
                                {elem.bank_name} <br />
                                <span style={{ color: Theme.PrimaryBlue }}>
                                  {elem.account_number}
                                </span>
                              </td>
                              <td key="account_name" data-label="account_name">
                                {elem.account_name}
                              </td>
                              {/* <td key="account_number" data-label="account_number"></td> */}
                              <td key="phone_number" data-label="phone_number">
                                {elem.email} <br />
                                <span style={{ color: Theme.PrimaryBlue }}>
                                  {elem.phone_number}
                                </span>
                              </td>
                              {/* <td key="email" data-label="email">
                                
                              </td> */}

                              <td>
                                {status ? (
                                  <Badge color={Theme.PrimaryOrange} label="Default" />
                                ) : null}
                              </td>

                              <td key="action" data-label="action">
                                {
                                  <DropDown
                                    label={
                                      <Box
                                        round
                                        background={Theme.PrimaryFade}
                                        fontColor={Theme.PrimaryGrey}
                                        pad="2px 5px"
                                      >
                                        <i className="saf-more" />
                                      </Box>
                                    }
                                    className="second_step"
                                    menuAlign="bottom right"
                                    trigger="click"
                                    menuList={handleMenu(id)}
                                  />
                                }
                              </td>
                            </tr>
                            <>
                              {expandedRows.includes(index) && (
                                <>
                                  <tr style={{ backgroundColor: Theme.PrimaryBackground }}>
                                    <td />
                                    <td
                                      style={{
                                        padding: '25px 18px',
                                      }}
                                    >
                                      <img src={Paystack} height="15px" />
                                    </td>
                                    <td colSpan="6" />
                                    <td>
                                      <StatusIndicator
                                        label={paystack ? 'Configured' : 'Not Configured'}
                                        color={paystack ? Theme.PrimaryGreen : Theme.PrimaryRed}
                                      />
                                    </td>
                                    {!paystack ? (
                                      <td>
                                        <Button
                                          color={Theme.PrimaryFontColor}
                                          fontColor="#fff"
                                          height={32}
                                          progress={buttonLoading}
                                          onClick={() => handleRetrySubAccount(id, sub_paystack)}
                                        >
                                          <Text size="10px">Retry</Text>
                                        </Button>
                                      </td>
                                    ) : (
                                      <td />
                                    )}
                                  </tr>
                                  <tr style={{ backgroundColor: Theme.PrimaryBackground }}>
                                    <td></td>
                                    <td style={{ padding: '25px 18px' }}>
                                      <img src={Flutterwave} height="20px" />
                                    </td>
                                    <td colSpan="6" />
                                    <td>
                                      <StatusIndicator
                                        label={flutterwave ? 'Configured' : 'Not Configured'}
                                        color={flutterwave ? Theme.PrimaryGreen : Theme.PrimaryRed}
                                      />
                                    </td>
                                    {!flutterwave ? (
                                      <td>
                                        <Button
                                          color={Theme.PrimaryFontColor}
                                          fontColor="#fff"
                                          height={32}
                                          progress={buttonLoading}
                                          onClick={() => handleRetrySubAccount(id, sub_flutterwave)}
                                        >
                                          <Text size="10px">Retry</Text>
                                        </Button>
                                      </td>
                                    ) : (
                                      <td />
                                    )}
                                  </tr>
                                </>
                              )}
                            </>
                          </>
                        );
                      })}
                    </tbody>
                  </table>
                </Table>
              </Box>
            ) : (
              <CustomEmptyState
                image={EmptyState}
                title="There are currently no records."
                action={
                  <PermissionChecker permission={checkPermission(PRIVILEGES.BANK_CREATE)}>
                    <Box align="center">
                      <Button className="third_step" onClick={handleCreateBankAccount}>
                        Create Bank Account
                      </Button>
                    </Box>
                  </PermissionChecker>
                }
              />
            )}
          </Fragment>
        )}
        {defaultAccountModal && (
          <AssignDefaultAccountModal
            open={defaultAccountModal}
            close={handleClose}
            bankAccountData={bankAccountData}
            isLoading={buttonLoading}
            assignDefaultAccount={() =>
              assignDefaultAccount({
                id: bankAccountData.id,
                callback: () => CheckIfFromOnboarding('BANK_ACCOUNT'),
              })
            }
          />
        )}
        {modal && (
          <AssignbBankModal
            open={modal}
            onClose={handleClose}
            listOfBanks={listOfBanks}
            classLevelsList={classLevelsList}
            createBankAccount={createBankAccount}
            buttonLoading={buttonLoading}
            bankAccountData={bankAccountData}
            editing={editing}
            editBankAccount={editBankAccount}
            banksAccounts={banksAccounts}
          />
        )}
        <DeleteBankAccount
          open={deleteModal}
          close={handleClose}
          bankAccountData={bankAccountData}
          isLoading={buttonLoading}
          deleteBankAccount={() => deleteBankAccount(bankAccountData.id)}
        />
        {reassignModal && (
          <ReassignBankModal
            open={reassignModal}
            onClose={() => setReassignModal(false)}
            classLevelsList={classLevelsList}
            bankAccountData={bankAccountData}
            fetchBankAccounts={fetchBankAccounts}
            listOfBanks={listOfBanks}
            banksAccounts={banksAccounts}
          />
        )}
        {/* <Tabs bgColor="#FAFAFA" mode='card'>
                    <div label='Manage Bank'>
                        <BankList />
                    </div>
                    <div label='Assign Bank' >
                        <AssignBank />
                    </div>
                </Tabs> */}
      </Box>
    </div>
  );
};

const mapStateToProps = createStructuredSelector({
  isLoading: selectLoading,
  listOfBanks: selectBanks,
  banksAccounts: selectBanksAccounts,
  classLevelsList: selectClassLevelsList,
  modal: selectModal,
  editing: selectEditing,
  buttonLoading: selectButtonLoading,
  deleteModal: selectDeleteModal,
  bankView: select_safsims_bank_view,
  bankCreate: select_safsims_bank_create,
  bankEdit: select_safsims_bank_edit,
  bankDelete: select_safsims_bank_delete,
  partPaymentConfigure: select_safsims_part_payment_configure,
  sessionalPaymentConfigure: select_safsims_sessional_payment_configure,
  defaultAccountModal: selectDefaultAccountModal,
});

const mapDispatchToProps = (dispatch) => ({
  fetchListOfBanks: () => dispatch(fetchListOfBanksStart()),
  fetchBankAccounts: () => dispatch(fetchBankAccountsStart()),
  handleModal: (modal, editing) => dispatch(handleModalAction(modal, editing)),
  handleDeleteModal: (deleteModal) => dispatch(handleDeleteModalAction(deleteModal)),
  createBankAccount: (data) => dispatch(createBankAccountStart(data)),
  editBankAccount: (data) => dispatch(editBankAccountStart(data)),
  deleteBankAccount: (id) => dispatch(deleteBankAccountStart(id)),
  handleDefaultAccountModal: (data) => dispatch(handleDefaultAccountModal(data)),
  assignDefaultAccount: (data) => dispatch(assignDefaultAccountStart(data)),
  fetchClassLevel: () => dispatch(fetchClassLevelStart()),
  retrySubAccount: (data) => dispatch(retrySubAccountStart(data)),
  saveBankData: (data) => dispatch(saveBankData(data)),
});

export default connect(mapStateToProps, mapDispatchToProps)(Banks);
