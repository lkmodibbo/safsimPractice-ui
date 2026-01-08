import {
  Avatar,
  Box,
  Button,
  FlexiPagination,
  Grid,
  Input,
  Loader,
  Select,
  Spacer,
  Table,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import Chat from 'assets/Chat.svg';
import EmptyRecord from 'assets/empty_exam.svg';
import Currency from 'components/Currency';
import DeleteModal from 'components/DeleteModal/DeleteModal';
import { CustomEmptyState } from 'components/EmptyState';
import { OverlappingUsers } from 'components/OverlappingImg';
import InforBubble from 'components/alert/InforBubble';
import { Theme } from 'config/theme';
import { ParentOfflinePaymentDto } from 'generated';
import moment from 'moment';
import { darken } from 'polished';
import { Fragment, useState } from 'react';
import useDisclosure from 'utils/useDisclosure/useDisclosure';
import { nameOrder } from 'utils/utils';
import UploadedBankPaymentDetails from '../modals/bankPaymentApproval';
import useOfflinePaymentGet from './hooks/useOfflinePaymentGet';
import useOfflinePaymentUpdate from './hooks/useOfflinePaymentUpdate';

const columns = [
  {
    title: 'Payer Name',
    dataIndex: 'payer',
    key: 'payer',
  },
  {
    title: 'Paid for',
    dataIndex: 'paid_for',
    key: 'paid_for',
  },
  {
    title: 'Amount Paid',
    dataIndex: 'amount',
    key: 'amount',
  },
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
    title: 'Account Number',
    dataIndex: 'acct_mo',
    key: 'acct_mo',
  },
  {
    title: 'Date Made',
    dataIndex: 'date',
    key: 'date',
  },
  {
    title: 'Status',
    dataIndex: 'payment_status',
    key: 'payment_status',
  },
  {
    title: 'Actions',
    dataIndex: '',
    key: 'operations',
  },
];
const ApprovBankPayment = () => {
  const {
    loading,
    setOffset,
    setLimit,
    totalElements,
    limit,
    page,
    pageOptions,
    searchText,
    setSearchText,
    offlinePayments,
    setStatus,
    updateOfflinePayments,
  } = useOfflinePaymentGet();

  const { handleApproval, loading: approving } = useOfflinePaymentUpdate();
  const { isOpen, onClose, onOpen } = useDisclosure();
  const { isOpen: isAcceptOpen, onClose: onAcceptClose, onOpen: onAcceptOpen } = useDisclosure();
  const { isOpen: isDeclineOpen, onClose: onDeclineClose, onOpen: onDeclineOpen } = useDisclosure();
  const [activePayment, setActivePayment] = useState<ParentOfflinePaymentDto | undefined>(
    undefined,
  );

  return (
    <Fragment>
      <InforBubble
        // icon="saf-information"
        img={Chat}
        header="Explainer"
        info={
          <Text>
            Lis of payments that were made offline, outside this application that a parent has
            recorded against their name with details and picture evidence to be approved or
            declined.
          </Text>
        }
      />
      <Spacer space={20} />
      <Grid
        default="minmax(auto, 400px)  minmax(auto, 200px) minmax(auto, 250px) auto max-content"
        sm="1fr"
      >
        <Input
          name="search"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="Search by name"
          spaceTop
        />
        <Select
          placeholder="select status"
          spaceTop
          style={{ width: '100%' }}
          isClearable
          options={[
            {
              label: 'APPROVED',
              value: 'APPROVED',
            },
            {
              label: 'DECLINED',
              value: 'DECLINED',
            },
            {
              label: 'PENDING',
              value: 'PENDING',
            },
          ]}
          onChange={(e) => {
            setStatus(e ? e.value : undefined);
          }}
        />
        <div />
      </Grid>

      {loading ? (
        <Box pad="150px 0">
          <Loader section color={Theme.PrimaryColor} />
        </Box>
      ) : !offlinePayments.length ? (
        <CustomEmptyState
          image={EmptyRecord}
          title="No pending payment"
          info="There are currently no unpaid invoices."
        />
      ) : (
        <>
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
                {offlinePayments.map((item) => {
                  return (
                    <tr key={item.id}>
                      <td key="child" data-label="child">
                        <Text block>{nameOrder({ data: item.parent_lite_dto })}</Text>
                      </td>
                      <td>
                        <OverlappingUsers>
                          {item.student_breakdown?.map((child) => (
                            <Avatar
                              data-title={nameOrder({ data: child?.student })}
                              className="member-overlap-item"
                              size="24px"
                              name={nameOrder({ data: child?.student })}
                              round
                              src={child.student?.profile_pic || ''}
                            />
                          ))}
                        </OverlappingUsers>
                      </td>
                      <td key="child" data-label="child">
                        <Text block>
                          <Currency amount={item.amount_paid || 0} />
                        </Text>
                      </td>
                      <td>{item.bank}</td>
                      <td>{item.account_name}</td>
                      <td>{item.account_number}</td>
                      <td>{moment(item.payment_date).format('Do MMM, YYYY')}</td>
                      <td>
                        <Tag
                          color={
                            item.status === 'PENDING'
                              ? '#BFD8FC'
                              : item.status === 'APPROVED'
                              ? Theme.PrimaryGreen
                              : Theme.PrimaryRed
                          }
                          style={{
                            border: 'none',
                            borderRadius: Theme.SecondaryRadius,
                            cursor: 'pointer',
                          }}
                        >
                          {item.status === 'APPROVED' ? (
                            <Text color={darken(0.2, Theme.PrimaryGreen)}>Approved</Text>
                          ) : item.status === 'PENDING' ? (
                            <Text color={darken(0.2, '#0066F5')}>Pending</Text>
                          ) : (
                            <Text color={darken(0.2, Theme.PrimaryRed)}>Declined</Text>
                          )}
                        </Tag>
                      </td>
                      <td>
                        <Button
                          color={Theme.PrimaryFontColor}
                          height={35}
                          onClick={() => {
                            setActivePayment(item);
                            onOpen();
                          }}
                        >
                          View Details
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Table>
          <FlexiPagination
            pageCounts={pageOptions}
            itemsDisplayed
            total={totalElements}
            pageSize={limit}
            onChange={(page) => setOffset(page - 1)}
            changePageSize={({ value }) => setLimit(value)}
            current={page}
          />
        </>
      )}

      <UploadedBankPaymentDetails
        open={isOpen}
        activePayment={activePayment}
        onAccept={onAcceptOpen}
        onDecline={onDeclineOpen}
        close={() => {
          setActivePayment(undefined);
          onClose();
        }}
      />

      <DeleteModal
        isOpen={isDeclineOpen}
        onClose={() => {
          onDeclineClose();
        }}
        title="Decline Payment"
        description="This action will decline this payment. Please confirm."
        deleteText="Decline"
        isLoading={approving}
        onDelete={() =>
          handleApproval({
            id: activePayment?.id || '',
            status: 'DECLINED',
            callback: () => {
              updateOfflinePayments({
                ...activePayment,
                status: 'DECLINED',
              });
              setActivePayment(undefined);
              onDeclineClose();
              onClose();
            },
          })
        }
      />

      <DeleteModal
        isOpen={isAcceptOpen}
        onClose={() => {
          onAcceptClose();
        }}
        title="Accept Payment"
        description="This action will accept this payment. Please confirm."
        deleteText="Accept"
        isLoading={approving}
        iconColor={Theme.PrimaryGreen}
        buttonColor={Theme.PrimaryGreen}
        onDelete={() =>
          handleApproval({
            id: activePayment?.id || '',
            status: 'APPROVED',
            callback: () => {
              updateOfflinePayments({
                ...activePayment,
                status: 'APPROVED',
              });
              setActivePayment(undefined);
              onAcceptClose();
              onClose();
            },
          })
        }
      />
    </Fragment>
  );
};

export default ApprovBankPayment;
