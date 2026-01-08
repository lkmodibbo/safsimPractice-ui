import { Avatar, Box, Spacer, Text } from '@flexisaf/flexibull2';
import Currency from 'components/Currency';
import { Theme } from 'config/theme';
import { StudentTermInvoiceSummaryDto } from 'generated';
import useIsDirectPayCheck from 'pages/parents/hooks/useIsDirectPayCheck';
import { useNavigate } from 'react-router-dom';
import { nameOrder } from 'utils/utils';

interface IProps {
  summary: StudentTermInvoiceSummaryDto;
  enableButton?: boolean;
  backgroundColor?: any;
}

const StudentSummaryItem = ({ summary, enableButton, backgroundColor }: IProps) => {
  const term = summary.term;
  const student = summary.invoice_summary?.student_info;
  const invoice = summary.invoice_summary;
  const { month, year } = summary;
  const history = useNavigate();

  const { isDirectPay } = useIsDirectPayCheck();

  return (
    <Box
      background={backgroundColor ? backgroundColor : '#fff'}
      pad="15px 0"
      style={{
        border: `1px solid ${Theme.PrimaryBorderColor}`,
        borderRadius: Theme.SecondaryRadius,
        margin: '10px 0 15px',
        cursor: 'pointer',
      }}
      onClick={() => {
        if (isDirectPay) {
          history(
            `/make-direct-pay/${student?.id}?session=${term?.session?.id}&term=${term?.term_id}&month=${month}&year=${year}`,
          );
        } else {
          history(
            `/school-fees/${student?.id}?session=${term?.session?.id}&term=${term?.term_id}&month=${month}&year=${year}`,
          );
        }
      }}
    >
      <Box
        pad="0 15px 15px 15px"
        display="flex"
        style={{ alignItems: 'center', justifyContent: 'space-between' }}
      >
        <Box display="flex" style={{ alignItems: 'center' }} width="80%">
          <Avatar src={student?.profile_picture} round name={nameOrder({ data: student })} />
          <Box>
            <Text block style={{ marginLeft: '10px' }}>
              {nameOrder({ data: student })}
            </Text>
            <Text
              style={{ marginLeft: '10px' }}
            >{`${student?.class_level_name} ${student?.arm_name}`}</Text>
          </Box>
        </Box>
        <i className="saf-export-3" style={{ fontSize: '16px' }} />
      </Box>
      <Box
        display="flex"
        style={{
          alignItems: 'center',
          borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
          padding: '10px 0',
        }}
      >
        <Box
          pad="0 15px"
          width="50%"
          style={{ borderRight: `1px solid ${Theme.PrimaryBorderColor}` }}
        >
          <Text block size="12px">
            Outstanding
          </Text>
          <Spacer space={8} />
          <Text bold color={Theme.PrimaryRed} size="14px">
            <Currency amount={invoice?.balance || 0} />
          </Text>
        </Box>
        <Box pad="0 15px" width="50%">
          <Text block size="12px">
            Paid
          </Text>
          <Spacer space={8} />
          <Text bold size="14px">
            <Currency amount={invoice?.amount_paid || 0} />
          </Text>
        </Box>
      </Box>
      <Box
        pad="15px 15px 0 15px"
        align="center"
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
        }}
      >
        <Text block size="12px">
          View invoice <i className="saf-receipt-2" />
        </Text>
      </Box>
    </Box>
  );
};

export default StudentSummaryItem;
