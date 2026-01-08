import {
  Badge,
  Box,
  Button,
  EmptyState,
  Loader,
  SideSheet,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import Currency from 'components/Currency';
import { Theme } from 'config/theme';
import { PaymentReceiptDto, SchoolFeesTransactionDto } from 'generated';
import moment from 'moment';
import useTransactionsFetch from 'pages/parents/hooks/useTransactionsFetch';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { selectSchoolInfo } from 'redux/configuration/selector';
import styled from 'styled-components';
import ReceiptModal from './receipt';
import RetryTransaction from './retryTransaction';

const BoldText = styled(Text)`
  font-size: 13px;
  font-weight: bold;
`;

const InvoiceHistory = ({ open, close, studentId, termId, refetchCheckout, receiptHandlers }) => {
  const schoolInfo = useSelector(selectSchoolInfo);
  const photo = schoolInfo?.basic_school_information_dto?.logo;
  const schoolName = schoolInfo?.basic_school_information_dto?.school_name;

  const { receipts, loadingReceipts, refetchReceipts } = receiptHandlers;

  const [activeReceipt, setActiveReceipt] = useState<PaymentReceiptDto | undefined>(undefined);
  const [activeTransaction, setActiveTransaction] = useState<SchoolFeesTransactionDto | undefined>(
    undefined,
  );

  const [showReceipt, setShowReceipt] = useState<boolean>(false);
  const [retry, setRetry] = useState<boolean>(false);

  const { transactionLogs, loadingTransactions, refetchTransactions } = useTransactionsFetch({
    studentId,
    termId,
  });

  const viewReceipt = (transaction_id: string) => {
    const receipt = receipts.find((item) => item.transaction_id === transaction_id);
    setActiveReceipt(receipt);
    setShowReceipt(true);
  };

  const handleRetry = (transaction: SchoolFeesTransactionDto) => {
    setActiveTransaction(transaction);
    setRetry(true);
  };

  return (
    <>
      <SideSheet open={open} onClose={close} width="55vw">
        <Box pad="20px 30px">
          <h1>Invoice History</h1>
        </Box>
        {loadingTransactions || loadingReceipts ? (
          <>
            <Box pad="150px 0">
              <Loader section color={Theme.PrimaryColor} />
            </Box>
          </>
        ) : (
          <Box pad="20px 30px">
            {!transactionLogs.length ? (
              <>
                <EmptyState type="documents" title="There are currently no transactions." />
              </>
            ) : (
              <Table striped cellPad="15px 20px">
                <table>
                  <thead>
                    <tr>
                      {/* <th>Referrence Number</th> */}
                      <th>S/N</th>
                      <th>Term - Session</th>
                      <th>Amount Paid (₦)</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactionLogs.map((item, index) => (
                      <tr key={item.id}>
                        {/* <td>12RDFR5664</td> */}
                        <td>{index + 1}</td>
                        <td>
                          {item.term?.term_name} - {item.term?.session_id}
                        </td>
                        <td>
                          <Currency amount={item.amount || 0} />
                        </td>
                        <td> {moment(item.payment_date).format('llll')}</td>
                        <td>
                          {item.payment_status === 'SUCCESSFUL' && (
                            <Badge color={Theme.PrimaryGreen} label="Successful" />
                          )}
                          {item.payment_status === 'FAILED' && (
                            <Badge color={Theme.PrimaryRed} label="Failed" />
                          )}
                          {item.payment_status === 'PENDING' && (
                            <Badge color={Theme.PrimaryOrange} label="Pending" />
                          )}
                        </td>
                        <td>
                          {item.payment_status === 'SUCCESSFUL' && (
                            <Button
                              height={30}
                              color={Theme.PrimaryFontColor}
                              fontColor={Theme.PrimaryFontColor}
                              pale
                              onClick={() => viewReceipt(item.id || '')}
                            >
                              <Text size="11px">View receipt</Text>
                            </Button>
                          )}
                          {item.payment_status === 'PENDING' && (
                            <Button
                              height={30}
                              color={Theme.PrimaryFontColor}
                              fontColor={Theme.PrimaryFontColor}
                              pale
                              onClick={() => handleRetry(item)}
                            >
                              <Text size="11px">Retry Payment</Text>
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Table>
            )}
          </Box>
        )}
      </SideSheet>
      {activeReceipt && (
        <ReceiptModal
          open={showReceipt}
          close={() => {
            setShowReceipt(false);
            setActiveReceipt(undefined);
          }}
          receipt={activeReceipt}
          photo={photo}
          schoolName={schoolName}
        />
      )}

      {activeTransaction && (
        <RetryTransaction
          open={retry}
          close={() => {
            setActiveTransaction(undefined);
            setRetry(!retry);
          }}
          item={activeTransaction}
          callback={() => {
            refetchCheckout();
            refetchTransactions();
            refetchReceipts();
          }}
        />
      )}
    </>
  );
};

export default InvoiceHistory;
