import { Box, Button, Modal, ModalBody, ModalClose, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import moment from 'moment';
import styled from 'styled-components';
import { FIX_ANY } from 'utils/types';

import Currency from 'components/Currency';
import { Invoice } from 'components/invoice';

import { PaymentReceiptDto } from 'generated';
import { formatNumber, nameOrder } from 'utils/utils';

import ReceiptSVG from 'assets/receipt.svg';
import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

const Receipt = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  margin: 30px auto;
  filter: drop-shadow(2px 5px 5px rgba(0, 0, 0, 0.15));

  & .header {
    position: relative;
    background-color: #fff;
    padding: 1rem;
    padding-bottom: 0;
    font-size: 1.2rem;
    font-weight: 600;
    border-radius: 5px 5px 0 0;

    &::after {
      position: absolute;
      content: '';
      height: 1px;
      border-top: 2px dashed #eee;
      left: 20px;
      right: 20px;
      bottom: -20px;
      z-index: 2;
    }
  }

  & .rip {
    position: relative;
    height: 20px;
    flex-shrink: 0;
    margin: 0 12px;
    background-color: #fff;

    &::before,
    &::after {
      position: absolute;
      content: '';
      width: 20px;
      height: 20px;
      border: 5px solid transparent;
      border-top-color: #fff;
      border-right-color: #fff;
      transform: translate(-50%, -50%) rotate(45deg);
      border-radius: 100%;
      top: 50%;
    }

    &::before {
      left: -11px;
    }

    &::after {
      right: -40px;
      transform: translate(-50%, -50%) rotate(225deg);
    }
  }

  & .body {
    background-color: #fff;
    padding: 2rem;
    border-radius: 0 0 5px 5px;

    & .class-tags {
      border: 1px solid #e5e5ec;
      padding: 20px;
      border-radius: 5px;
      margin-bottom: 30px;
    }
  }
`;

type ReceiptProps = {
  open: boolean;
  close: (val: boolean) => void;
  receipt: PaymentReceiptDto;
  photo: FIX_ANY;
  schoolName: string;
};

const ReceiptModal = ({ open, close, receipt, photo, schoolName }: ReceiptProps) => {
  const width = useBreakpointValue({ base: '90%', md: '35vw' });

  const total_discount = receipt?.student_bill_data?.student_bill?.reduce(
    (acc, item) => acc + (item.discount || 0),
    0,
  );

  const totalExpectedAmount = Number(receipt?.expected_amount) - Number(total_discount);
  const previouslyPaidAmount =
    Number(receipt?.cumulative_amount_paid) - Number(receipt?.amount_paid);

  const isTermly = useIsTermlySetup();

  const invoiceRef = useRef();

  const handlePrint = useReactToPrint({
    content: () => invoiceRef.current || null,
    documentTitle: `${receipt?.student_info?.first_name}_receipt`,
  });

  return (
    <Modal onClose={close} open={open} center={false}>
      <ModalBody width={width} style={{ backgroundColor: 'transparent' }}>
        <ModalClose className="hidden-print" onClick={close}>
          &times;
        </ModalClose>
        <Invoice ref={invoiceRef}>
          <Box
            pad="20px 30px"
            display="flex"
            style={{
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
            }}
          >
            <img src={ReceiptSVG} />
            <img
              src={photo}
              style={{ height: '50px', width: '50px', margin: '10px 0' }}
              alt={schoolName}
            />
            <Text size="16px" bold style={{ marginLeft: '10px' }}>
              {schoolName}
            </Text>
          </Box>

          <Box
            pad="15px"
            style={{
              margin: '0 20px',
              border: `1px solid ${Theme.PrimaryBorderColor}`,
              borderRadius: '10px',
              backgroundColor: Theme.PrimaryBackground,
            }}
          >
            <Box width="100%" align="right" className="hidden-print">
              <Button
                color={Theme.PrimaryWhite}
                fontColor={Theme.PrimaryFontColor}
                height={25}
                pad="5px 10px"
                style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}
                iconLeft={<i className="saf-document-download" style={{ fontSize: '14px' }} />}
                onClick={() => handlePrint()}
              >
                Download receipt
              </Button>
            </Box>

            <Text>
              {isTermly
                ? `${receipt?.session_id || '--/--'} / ${
                    receipt?.term?.school_term_definition?.name || '--/--'
                  }`
                : `${receipt?.month || '--/--'} ${receipt?.year || '--/--'}`}
            </Text>

            <Text block style={{ marginTop: '10px' }}>
              {nameOrder({ data: receipt?.student_info })}
            </Text>
            <Text block style={{ marginTop: '10px' }}>
              {receipt?.student_info?.class_level_name} {receipt?.student_info?.arm_name}
            </Text>
          </Box>

          <div className="invoice_item_wrapper">
            <table>
              <tr>
                <th>item</th>
                <th>unit price</th>
                <th>qty</th>
                <th>amount</th>
              </tr>
              {receipt.student_bill_data?.student_bill?.map((item) => (
                <tr key={item.payable_item?.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      {item.payable_item?.name}
                    </div>
                  </td>
                  <td>
                    <Currency amount={item.unit_price || 0} />{' '}
                  </td>
                  <td>{item.quantity}</td>
                  <td>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                      }}
                    >
                      <Text>
                        <Currency amount={(item.unit_price || 0) * (item.quantity || 1)} />
                      </Text>
                    </div>
                  </td>
                </tr>
              ))}
            </table>
          </div>

          <Box
            style={{
              margin: '0 20px 10px',
              border: `1px solid ${Theme.PrimaryBorderColor}`,
              borderRadius: '10px',
            }}
          >
            <Box display="flex">
              <Box
                pad="5px"
                style={{ borderRight: `1px solid ${Theme.PrimaryBorderColor}`, width: '60%' }}
              >
                <Text>Discount</Text>
              </Box>
              <Box pad="5px">
                <Text>
                  <Currency amount={formatNumber(total_discount || 0)} />{' '}
                </Text>
              </Box>
            </Box>
            <Box
              display="flex"
              style={{
                borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                backgroundColor: Theme.PrimaryFade,
              }}
            >
              <Box
                pad="5px"
                style={{
                  borderRight: `1px solid ${Theme.PrimaryBorderColor}`,
                  width: '60%',
                }}
              >
                <Text bold>TOTAL EXPECTED</Text>
              </Box>
              <Box pad="5px">
                <Text bold>
                  <Currency amount={formatNumber(totalExpectedAmount || 0)} />{' '}
                </Text>
              </Box>
            </Box>
            <Box display="flex" style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}>
              <Box
                pad="5px"
                style={{ borderRight: `1px solid ${Theme.PrimaryBorderColor}`, width: '60%' }}
              >
                <Text>Previously Paid Amount</Text>
              </Box>
              <Box pad="5px">
                <Text>
                  <Currency amount={formatNumber(previouslyPaidAmount || 0)} />{' '}
                </Text>
              </Box>
            </Box>
            <Box display="flex" style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}>
              <Box
                pad="5px"
                style={{ borderRight: `1px solid ${Theme.PrimaryBorderColor}`, width: '60%' }}
              >
                <Text>Amount Paid</Text>
              </Box>
              <Box pad="5px">
                <Text>
                  <Currency amount={formatNumber(receipt?.amount_paid || 0)} />{' '}
                </Text>
              </Box>
            </Box>
            <Box
              display="flex"
              style={{
                borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                backgroundColor: Theme.PrimaryFade,
              }}
            >
              <Box
                pad="5px"
                style={{ borderRight: `1px solid ${Theme.PrimaryBorderColor}`, width: '60%' }}
              >
                <Text>Amount Remaining</Text>
              </Box>
              <Box pad="5px">
                <Text style={{ color: Theme.PrimaryRed }}>
                  <Currency amount={formatNumber(receipt?.outstanding_balance || 0)} />{' '}
                </Text>
              </Box>
            </Box>
          </Box>

          <Box
            style={{
              margin: '0 20px',
              border: `1px solid ${Theme.PrimaryBorderColor}`,
              borderRadius: '10px',
            }}
          >
            <Box display="flex">
              <Box
                pad="5px"
                style={{ borderRight: `1px solid ${Theme.PrimaryBorderColor}`, width: '60%' }}
              >
                <Text>Payment Date</Text>
              </Box>
              <Box pad="5px">
                <Text>
                  {receipt?.payment_date
                    ? moment(receipt?.payment_date).format('Do MMMM, YYYY')
                    : '--/--'}{' '}
                </Text>
              </Box>
            </Box>
            <Box display="flex" style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}>
              <Box
                pad="5px"
                style={{ borderRight: `1px solid ${Theme.PrimaryBorderColor}`, width: '60%' }}
              >
                <Text>Payment Method</Text>
              </Box>
              <Box pad="5px">
                <Text>
                  {receipt?.payment_method
                    ? receipt?.payment_method?.split('_')?.join(' ')
                    : '--/--'}
                </Text>
              </Box>
            </Box>
            <Box display="flex" style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}>
              <Box
                pad="5px"
                style={{ borderRight: `1px solid ${Theme.PrimaryBorderColor}`, width: '60%' }}
              >
                <Text>Reference Number</Text>
              </Box>
              <Box pad="5px">
                <Text>{receipt?.reference_number ? receipt?.reference_number : '--/--'}</Text>
              </Box>
            </Box>
            {receipt?.payment_method === 'PAYSTACK' ||
            receipt?.payment_method === 'STRIPE' ? null : (
              <Box display="flex" style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}>
                <Box
                  pad="5px"
                  style={{
                    borderRight: `1px solid ${Theme.PrimaryBorderColor}`,
                    width: '60%',
                  }}
                >
                  <Text>Payment Recorded By</Text>
                </Box>
                <Box pad="5px">
                  <Text>
                    {' '}
                    {receipt?.created_by?.full_name ? receipt?.created_by?.full_name : '--/--'}
                  </Text>
                </Box>
              </Box>
            )}
          </Box>
        </Invoice>
      </ModalBody>
    </Modal>
  );
};

export default ReceiptModal;
