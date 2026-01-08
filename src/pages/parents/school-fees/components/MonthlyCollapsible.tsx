import { Avatar, Box, Button, Text } from '@flexisaf/flexibull2';
import Currency from 'components/Currency';
import { Theme } from 'config/theme';

import { StudentTermInvoiceSummaryDto } from 'generated/models/StudentTermInvoiceSummaryDto';
import { useState } from 'react';
import { formatNumber, nameOrder } from 'utils/utils';

import { InvoiceItemsTable, Remove } from '../sessionPayment';

type MonthlyCollapsibleProps = {
  invoiceList: StudentTermInvoiceSummaryDto[];
  year?: string;
  month?: string;
  totalOutstanding: number;
  removeMonth: () => void;
};

const MonthlyCollapsible = ({
  invoiceList,
  month,
  year,
  totalOutstanding,
  removeMonth,
}: MonthlyCollapsibleProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Box
      style={{
        border: `1px solid ${Theme.PrimaryBorderColor}`,
        borderRadius: '5px',
        padding: '15px 15px 0',
        margin: '20px 0',
      }}
    >
      <Box style={{ display: 'flex', justifyContent: 'space-between' }}>
        <Box display="flex" vAlign pad="0 0 15px 0">
          <Text block bold>
            {month} - {year}
          </Text>
        </Box>
        <Box>
          <Remove onClick={() => removeMonth()} style={{ cursor: 'pointer' }}>
            <span>&times;</span>
          </Remove>
        </Box>
      </Box>

      <Box
        pad="15px 0"
        display="flex"
        style={{
          borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
          justifyContent: 'space-between',
        }}
      >
        <Box>
          <Text block>Total Amount to pay in this year</Text>
          <Box style={{ marginTop: '10px' }}>
            <Text bold size="16px">
              <Currency amount={formatNumber(totalOutstanding)} />
            </Text>
          </Box>
        </Box>
        <div className="header-button__toggle" onClick={() => setIsOpen(!isOpen)}>
          {!isOpen ? (
            <Button
              color={Theme.PrimaryFade}
              fontColor={Theme.PrimaryFontColor}
              iconRight={<i className="saf-arrow-down-1" />}
            >
              Expand
            </Button>
          ) : (
            <Button
              color={Theme.PrimaryFade}
              fontColor={Theme.PrimaryFontColor}
              iconRight={<i className="saf-arrow-up-2" />}
            >
              Collapse
            </Button>
          )}
        </div>
      </Box>

      {isOpen ? (
        <Box>
          <InvoiceItemsTable>
            <div
              style={{
                display: 'flex',
                backgroundColor: `${Theme.PrimaryFade}`,
              }}
            >
              <Box pad="5px 15px" className="item_name">
                <p>Student</p>
              </Box>

              <Box align="right" pad="5px 10px 5px 5px" className="price">
                <p>Bill</p>
              </Box>
              <Box align="right" pad="5px 10px 5px 5px" className="price">
                <p>Paid</p>
              </Box>
              <Box align="right" pad="5px 10px 5px 5px" className="price">
                <p>Sub Total</p>
              </Box>
            </div>
            {invoiceList?.map((item) => {
              return (
                <div
                  style={{
                    display: 'flex',
                    borderTop: `1px solid #d1d1d1`,
                  }}
                >
                  <div className="item_name">
                    <Box display="flex" vAlign pad="5px 15px">
                      <Box margin="0 10px 0 0">
                        {item?.invoice_summary?.student_info?.profile_picture && (
                          <Avatar
                            src={item?.invoice_summary?.student_info?.profile_picture}
                            round
                            name={item?.invoice_summary?.student_info?.full_name}
                          />
                        )}
                      </Box>
                      <Box>
                        <Text block>
                          {item?.invoice_summary?.student_info
                            ? nameOrder({ data: item.invoice_summary.student_info })
                            : ''}
                        </Text>
                        <Text>
                          {`${item?.invoice_summary?.student_info?.class_level_name} ${item?.invoice_summary?.student_info?.arm_name}`}
                        </Text>
                      </Box>
                    </Box>
                  </div>
                  <Box pad="15px 5px" align="right" className="price">
                    <Text style={{ fontFamily: 'monospace' }}>
                      {formatNumber(item?.invoice_summary?.total_bill)}
                    </Text>
                  </Box>
                  <Box pad="15px 5px" align="right" className="price">
                    <Text style={{ fontFamily: 'monospace' }}>
                      {item?.invoice_summary?.amount_paid}
                    </Text>
                  </Box>
                  <Box pad="15px 5px" align="right" className="price">
                    <Text style={{ fontFamily: 'monospace' }}>
                      {formatNumber(item?.invoice_summary?.balance)}
                    </Text>
                  </Box>
                </div>
              );
            })}

            <div
              style={{
                display: 'flex',
                borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
              }}
            >
              <div
                style={{
                  borderRight: `1px solid ${Theme.PrimaryBorderColor}`,
                  padding: '5px 15px',
                  fontWeight: 600,
                  width: '60%',
                }}
              >
                <p>TOTAL</p>
              </div>
              <div
                style={{
                  width: '40%',
                  padding: '5px 15px',
                  fontFamily: 'monospace',
                  textAlign: 'right',
                }}
              >
                <p>{formatNumber(totalOutstanding)}</p>
              </div>
            </div>
          </InvoiceItemsTable>
        </Box>
      ) : null}
    </Box>
  );
};

export default MonthlyCollapsible;
