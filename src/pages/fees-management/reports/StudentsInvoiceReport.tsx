import { Box, Text } from '@flexisaf/flexibull2';
import Currency from 'components/Currency';
import { Theme } from 'config/theme';
import ReportHeader from 'pages/staff-management/reportHeader';
import { DownloadableArea, ReportTable } from 'pages/staff-management/reportStyled';
import { useAppSelector } from 'redux/hooks/useAppSelector';
import { SelectOptionType } from 'utils/types';
import { currencySymbols } from 'utils/utils';

const studentInvoiceColumns = [
  {
    title: 'S/N',
    dataIndex: 'serial_no',
    key: 'serial_no',
  },
  {
    title: 'Item Name',
    dataIndex: 'item_name',
    key: 'item_name',
  },
  {
    title: 'Cost',
    dataIndex: 'cost',
    key: 'cost',
  },
  {
    title: 'Discount',
    dataIndex: 'discount',
    key: 'discount',
  },
  {
    title: 'Expected Amount',
    dataIndex: 'expected_amount',
    key: 'expected_amount',
  },
];

type IProps = {
  forwardedRef: React.RefObject<HTMLDivElement>;
  printData: any;
  selectedTerm: SelectOptionType;
  selectedDate: any;
  isTermly: boolean;
};

const StudentsInvoiceReport: React.FC<IProps> = ({
  printData,
  forwardedRef,
  isTermly,
  selectedTerm,
  selectedDate,
}) => {
  const schoolInfo = useAppSelector((state) => state.config.schoolInfo);
  const currency = schoolInfo?.basic_school_information_dto?.currency ?? 'NGN';
  const symbol = currencySymbols[currency]?.symbol ?? '₦';

  return (
    <div ref={forwardedRef}>
      {printData?.map((data, dataIndex) => {
        const {
          items,
          student_info,
          term,
          amount_expected,
          amount_paid,
          balance,
          discount,
          total_bill,
        } = data;

        return (
          <DownloadableArea key={dataIndex}>
            <ReportHeader
              headerTitle={
                <Box
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    flexDirection: 'column',
                    gap: '5px',
                  }}
                >
                  <Text style={{ textTransform: 'uppercase', fontSize: Theme.Paragraph }} bold>
                    STUDENTS INVOICE
                  </Text>
                  {isTermly
                    ? `${selectedTerm?.value?.school_term_definition?.name}, ${selectedTerm?.value?.session?.id}`
                    : `${selectedDate?.month}, ${selectedDate?.year}`}
                  {``} Session
                </Box>
              }
            />
            <Box style={{ display: 'flex', justifyContent: 'center' }} margin="30px 0 10px 0">
              <Text style={{ textTransform: 'uppercase', fontSize: Theme.Paragraph }} bold>
                {`School Fees Bill For ${student_info?.full_name}`}
              </Text>
              <Text style={{ textTransform: 'uppercase', fontSize: Theme.Paragraph }} bold>
                {` ${term?.term_name}, ${term?.session_id} Session`}
              </Text>
            </Box>
            <ReportTable>
              <thead>
                <tr>
                  {studentInvoiceColumns &&
                    studentInvoiceColumns.map((elem, index) => {
                      return <th key={elem.key ? elem.key : index}>{elem.title}</th>;
                    })}
                </tr>
              </thead>
              <tbody>
                {Array.isArray(items) && items?.length ? (
                  items.map((elem, index) => {
                    const name = elem?.name;
                    const id = elem?.payable_item_id;
                    const quantity = elem?.quantity;
                    const discount = elem?.discount;
                    const cost = elem?.unit_price;
                    const amount = elem?.unit_price * quantity;

                    return (
                      <tr key={`${index}-${id}`}>
                        <td key="sn" data-label="serial_no">
                          {index + 1}
                        </td>
                        <td key="sn" data-label="item_name">
                          {name}
                        </td>
                        <td key="student Id" data-label="cost">
                          <Currency amount={cost} />
                        </td>
                        <td key="discount" data-label="discount">
                          <Currency amount={discount} />
                        </td>
                        <td key="last_name" data-label="expected_amount">
                          <Currency amount={amount} />
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'left' }}>
                      No record found. There is currently no payment records.
                    </td>
                  </tr>
                )}
                {Array.isArray(items) && items.length > 0 && (
                  <>
                    <tr>
                      <td colSpan={4} style={{ textAlign: 'left' }}>
                        <Text bold>Total Cost:</Text>
                      </td>
                      <td>
                        <Currency amount={total_bill} />
                      </td>
                    </tr>

                    <tr>
                      <td colSpan={4} style={{ textAlign: 'left' }}>
                        <Text bold>Total Discount:</Text>
                      </td>
                      <td>
                        <Currency amount={discount} />
                      </td>
                    </tr>

                    <tr>
                      <td colSpan={4} style={{ textAlign: 'left' }}>
                        <Text bold>Amount Expected (₦):</Text>
                      </td>
                      <td>
                        <Currency amount={amount_expected} />
                      </td>
                    </tr>
                  </>
                )}
              </tbody>
            </ReportTable>
          </DownloadableArea>
        );
      })}
    </div>
  );
};

export default StudentsInvoiceReport;
