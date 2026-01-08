import { Box, Text } from '@flexisaf/flexibull2';
import { useAppSelector } from 'redux/hooks/useAppSelector';
import Currency from 'components/Currency';
import { Theme } from 'config/theme';
import { DownloadableArea, ReportTable } from 'pages/staff-management/reportStyled';
import ReportHeader from 'pages/staff-management/reportHeader';
import { currencySymbols } from 'utils/utils';
import { MonthType } from 'utils/types';
import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import moment from 'moment';

type ClassInvoiceTemplateProps = {
  studentList: any;
  selectedTerm: any;
  selectedDate: any;
  forwardedRef: React.RefObject<HTMLDivElement>;
} & React.AllHTMLAttributes<HTMLDivElement>;

const columns = [
  {
    title: 'S/N',
    dataIndex: 'serial_no',
    key: 'serial_no',
    type: 0,
  },
  {
    title: 'Item Name',
    dataIndex: 'Item_name',
    key: 'Item_name',
    type: 0,
  },
  {
    title: 'Unit Price ',
    dataIndex: 'unit_price',
    key: 'unit_price',
    type: 1,
  },
  {
    title: 'Qty',
    dataIndex: 'quantity',
    key: 'quantity',
    type: 0,
  },
  {
    title: 'Item Type',
    dataIndex: 'item_type',
    key: 'item_type',
    type: 0,
  },
  {
    title: 'Total ',
    dataIndex: 'total_cost',
    key: 'total_cost',
    type: 1,
  },
];

const ClassInvoiceTemplate: React.FC<ClassInvoiceTemplateProps> = ({
  studentList,
  selectedTerm,
  forwardedRef,
  selectedDate,
}) => {
  const schoolInfo = useAppSelector((state) => state.config.schoolInfo);
  const currency = schoolInfo?.basic_school_information_dto?.currency ?? 'NGN';
  const symbol = currencySymbols[currency]?.symbol ?? '₦';
  const classInvoiceItems = studentList?.map((item) => ({
    className: item?.class_level.name,
    invoiceItems: item?.invoice_items.map((i) => ({
      item_type: i?.item_type,
      name: i?.payable_item?.name,
      unit_price: i?.unit_price,
      quantity: i?.quantity,
    })),
  }));

  const isTermly = useIsTermlySetup();

  const year = moment(selectedDate).year();
  const month = moment(selectedDate).format('MMMM').toUpperCase() as MonthType;
  return (
    <div ref={forwardedRef}>
      {classInvoiceItems?.map((data, data_index) => {
        const { className, invoiceItems } = data;
        const total_bill = invoiceItems?.reduce(
          (acc, curr) => acc + curr.unit_price * curr.quantity,
          0,
        );
        return (
          <DownloadableArea key={data_index}>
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
                    CLASS INVOICE TEMPLATE
                  </Text>
                  {isTermly ? (
                    <Text style={{ textTransform: 'uppercase', fontSize: Theme.Paragraph }} bold>
                      {`${selectedTerm?.value?.school_term_definition?.name}`},{' '}
                      {`${selectedTerm?.value?.session?.id}`} Session
                    </Text>
                  ) : (
                    <Text>
                      {month}, {year}
                    </Text>
                  )}
                </Box>
              }
            />
            <Box style={{ display: 'flex', justifyContent: 'center' }} margin="30px 0 10px 0">
              <Text style={{ textTransform: 'uppercase', fontSize: Theme.Paragraph }} bold>
                {className}
              </Text>
            </Box>
            <ReportTable>
              <thead>
                <tr>
                  {columns &&
                    columns.map((elem, index) => {
                      const title =
                        elem?.type === 1 ? elem?.title + '(' + symbol + ')' : elem?.title;
                      return <th key={index}>{title}</th>;
                    })}
                </tr>
              </thead>
              <tbody>
                {invoiceItems?.map((item, itemIndex) => {
                  const { item_type, name, unit_price, quantity } = item;
                  const total_cost = (quantity as number) * (unit_price as number);
                  return (
                    <tr key={`${data_index}-${itemIndex}`}>
                      <td key="sn" data-label="serial_no">
                        {itemIndex + 1}
                      </td>
                      <td>{name}</td>
                      <td>
                        <Currency amount={unit_price} />
                      </td>
                      <td>{quantity}</td>
                      <td>{item_type}</td>
                      <td>
                        <Currency amount={total_cost} />
                      </td>
                    </tr>
                  );
                })}
                <tr>
                  <td colSpan={5} style={{ textAlign: 'end' }}>
                    <Text bold>Total</Text>
                  </td>
                  <td>
                    <Currency amount={total_bill} />
                  </td>
                </tr>
              </tbody>
            </ReportTable>
          </DownloadableArea>
        );
      })}
    </div>
  );
};

export default ClassInvoiceTemplate;
