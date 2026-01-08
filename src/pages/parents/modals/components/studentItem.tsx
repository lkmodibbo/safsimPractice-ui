import { Avatar, Box, Input, Spacer, Text } from '@flexisaf/flexibull2';
import Currency from 'components/Currency';
import { Theme } from 'config/theme';
import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import { BasicStudentInfo, TermDto } from 'generated';
import { lighten } from 'polished';
import { useState } from 'react';
import { MonthType } from 'utils/types';
import { nameOrder } from 'utils/utils';

interface IProps {
  student: BasicStudentInfo & {
    amount?: number;
    amountToPay?: number;
    month?: MonthType;
    year?: number;
    term?: TermDto;
  };
  editStudent: (student: any) => void;
  removeStudent: ({
    id,
    termId,
    month,
  }: {
    id?: string;
    termId?: string;
    month?: MonthType;
  }) => void;
  isMulti?: boolean;
  currency: string;
}

const StudentItem = ({ student, isMulti, removeStudent, editStudent, currency }: IProps) => {
  const [amount, setAmount] = useState<any>(student.amount);
  const isTermly = useIsTermlySetup();

  const handleAmountChange = (e) => {
    e?.stopPropagation();
    const value = e?.target?.value?.replace(/[^0-9.]/g, '');
    // Allow empty input
    if (value === '') {
      setAmount(value);
      editStudent({ ...student, amountToPay: value });
    }
    // Regex: only digits, optional decimal, max 2 decimal places.
    const currencyRegex = /^\d+(\.\d{0,2})?$/;
    if (currencyRegex.test(value)) {
      setAmount(value);
      editStudent({ ...student, amountToPay: value });
    }
  };

  return (
    <Box
      background="#fff"
      margin="5px 0"
      style={{
        border: `1px solid ${Theme.PrimaryBorderColor}`,
        boxShadow: '0 3px 15px rgba(56, 58, 63, .2)',
        position: 'relative',
        alignItems: 'center',
        borderRadius: Theme.SecondaryRadius,
      }}
    >
      <Box
        display="flex"
        style={{ justifyContent: 'space-between', borderRadius: Theme.SecondaryRadius }}
        pad="15px"
      >
        <Text bold>
          {isTermly
            ? student?.term?.school_term_definition?.name
            : `${student?.month} - ${student?.year}`}
        </Text>
      </Box>
      <Box display="flex" pad="0 15px" style={{ justifyContent: 'space-between' }}>
        <Box display="flex">
          <Box>
            <Avatar
              round
              size="50px"
              src={student?.profile_picture}
              name={nameOrder({ data: student })}
            />
          </Box>
          <Box margin="0 0 0 10px">
            <Text block size="13px" style={{ fontWeight: '500' }}>
              {' '}
              {nameOrder({ data: student })}{' '}
            </Text>
            <Spacer space={3} />
            <Text block color={Theme.PrimaryGrey}>
              {student?.student_id} | {student?.class_level_name} {student?.arm_name}
            </Text>
          </Box>
        </Box>

        <Box margin="0 30px 0 0">
          <Input
            spaceLeft
            placeholder="Enter amount"
            // width="100%"
            required
            block={false}
            type="currency"
            currency={currency}
            name="amount"
            value={amount}
            onChange={(e) => handleAmountChange(e)}
          />
        </Box>

        {!isMulti && (
          <Box
            onClick={() =>
              removeStudent({
                id: student.id,
                termId: student?.term?.term_id,
                month: student?.month,
              })
            }
            height="25px"
            width="25px"
            display="flex"
            background={Theme.PrimaryFade}
            style={{
              position: 'absolute',
              top: '8px',
              right: '10px',
              justifyContent: 'center',
              alignItems: 'center',
              borderRadius: '100px',
              cursor: 'pointer',
            }}
          >
            {' '}
            &times;{' '}
          </Box>
        )}
      </Box>
      <Box>
        {isMulti ? (
          <Box pad="15px" align="right">
            <Text uppercase style={{ marginRight: '5px' }} size="10px" color={Theme.PrimaryGrey}>
              amount to pay
            </Text>
            <Text bold size="16px">
              <Currency amount={student.amount || 0} />
            </Text>
          </Box>
        ) : (
          <>
            <Box
              display="flex"
              style={{ justifyContent: 'space-between' }}
              pad="15px"
              margin="10px 0 0 0"
              background={lighten('0.05', Theme.PrimaryFadedBlue)}
            >
              <Box>
                <Text block bold color={Theme.PrimaryRed} size="14px">
                  <Currency amount={student.amount || 0} />
                </Text>
                <Spacer space={2} />
                <Text>Outstanding Amount</Text>
              </Box>
            </Box>
          </>
        )}
      </Box>
    </Box>
  );
};

export default StudentItem;
