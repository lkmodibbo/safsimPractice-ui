import { Avatar, Box, Button, Grid, SideSheet, Spacer, Text } from '@flexisaf/flexibull2';
import Currency from 'components/Currency';
import { Theme } from 'config/theme';
import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import { ParentOfflinePaymentDto } from 'generated';
import moment from 'moment';
import styled from 'styled-components';
import { nameOrder } from 'utils/utils';

type Props = {
  open: boolean;
  close: () => void;
  activePayment: ParentOfflinePaymentDto | undefined;
  onAccept: () => void;
  onDecline: () => void;
};

const SectionBubble = styled.div`
  height: 45px;
  width: 45px;
  background-color: ${Theme.PrimaryBorderColor};
  border-radius: 100px;
  color: ${Theme.PrimaryFontColor};
  font-size: 25px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const UploadedBankPaymentDetails = ({ open, close, activePayment, onDecline, onAccept }: Props) => {
  const isTermly = useIsTermlySetup();
  const parent = activePayment?.parent_lite_dto;
  const bank = activePayment?.bank;
  const tellerImg = activePayment?.teller_url;
  return (
    <SideSheet open={open} onClose={close}>
      <Box pad="30px">
        <Grid default="auto max-content max-content" alignItems="center">
          <Text size="18px">Record bank payment</Text>
          {activePayment?.status === 'PENDING' && (
            <>
              <Button
                onClick={onDecline}
                color={Theme.PrimaryRed}
                iconLeft={<i className="saf-dislike" />}
                spaceRight
              >
                Decline
              </Button>
              <Button onClick={onAccept} color="#0066F5" iconRight={<i className="saf-like-1" />}>
                Approve
              </Button>
            </>
          )}
        </Grid>
      </Box>

      <Box>
        <Box pad="30px" display="flex" style={{ alignItems: 'center' }}>
          <SectionBubble>
            <i className="saf-tag-user" />
          </SectionBubble>
          <Box margin="0 10px">
            <Text block size="15px">
              Payer's Information
            </Text>
            <Text color={Theme.PrimaryGrey}>
              Name of payer and the child(ren) they are paying for
            </Text>
          </Box>
        </Box>
        <Grid default="1fr 1fr 1fr" gap="0">
          <Box pad="20px" style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}>
            <Text block size="14px" style={{ fontWeight: '600' }}>
              {nameOrder({ data: parent })}
            </Text>
            <Spacer space={5} />
            <Text uppercase size="10px" style={{ fontWeight: '600' }}>
              Payer's Name
            </Text>
          </Box>
          <Box pad="20px" style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}>
            <Text block size="14px" style={{ fontWeight: '600' }}>
              {parent?.phone}
            </Text>
            <Spacer space={5} />
            <Text uppercase size="10px" style={{ fontWeight: '600' }}>
              Active WhatsApp Number
            </Text>
          </Box>
          <Box pad="20px" style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}>
            <Text block size="14px" style={{ fontWeight: '600' }}>
              {parent?.email}
            </Text>
            <Spacer space={5} />
            <Text uppercase size="10px" style={{ fontWeight: '600' }}>
              Email Address
            </Text>
          </Box>
        </Grid>
        <Grid default="1fr" gap="0">
          <Box
            pad="20px"
            style={{ border: `1px solid ${Theme.PrimaryBorderColor}`, borderTop: 'none' }}
          >
            <Text uppercase size="10px" style={{ fontWeight: '600' }}>
              Children
            </Text>
            <Spacer space={15} />
            <Box>
              {activePayment?.student_breakdown?.map((item) => {
                const student = item.student;
                const studentName = nameOrder({ data: student });

                return (
                  <Box
                    key={student?.id}
                    pad="5px"
                    display="flex"
                    margin="0 0 5px 0"
                    width="100%"
                    style={{
                      alignItems: 'center',
                      border: `0.5ps solid ${Theme.PrimaryBorderColor}`,
                      borderRadius: Theme.PrimaryRadius,
                    }}
                  >
                    <Box>
                      <Avatar
                        src={student?.profile_pic || ''}
                        round
                        size="30px"
                        name={studentName}
                      />
                    </Box>
                    <Box margin="0 0 0 10px" display="flex" style={{ width: '100%' }}>
                      <Box>
                        <Text bold block>
                          {studentName}
                        </Text>
                        <Spacer space={3} />
                        <Text>{student?.student_id}</Text>
                      </Box>
                      <Box margin="0 0 0 auto" align="right">
                        <Text bold color={Theme.PrimaryBlue} align="right">
                          <Currency amount={item.amount || 0} />
                        </Text>
                        <Spacer space={3} />
                        <Text>
                          {isTermly
                            ? item?.term?.school_term_definition?.name
                            : `${item?.month} ${item?.year}`}{' '}
                          $
                        </Text>
                      </Box>
                    </Box>
                  </Box>
                );
              })}
            </Box>
          </Box>
        </Grid>
      </Box>

      <Box pad="30px 30px 10px">
        <Box pad="30px 0" display="flex" style={{ alignItems: 'center' }}>
          <SectionBubble>
            <i className="saf-bank" />
          </SectionBubble>
          <Box margin="0 10px">
            <Text block size="15px">
              Bank Information
            </Text>
            <Text color={Theme.PrimaryGrey}>Details of the bank that payment was made into</Text>
          </Box>
        </Box>
      </Box>
      <Grid default="1fr 1fr 1fr" gap="0">
        <Box pad="20px" style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}>
          <Text block size="14px" style={{ fontWeight: '600' }}>
            {bank}
          </Text>
          <Spacer space={5} />
          <Text uppercase size="10px" style={{ fontWeight: '600' }}>
            Bank Name
          </Text>
        </Box>
        <Box pad="20px" style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}>
          <Text block size="14px" style={{ fontWeight: '600' }}>
            {activePayment?.account_name}
          </Text>
          <Spacer space={5} />
          <Text uppercase size="10px" style={{ fontWeight: '600' }}>
            Account Name
          </Text>
        </Box>
        <Box pad="20px" style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}>
          <Text block size="14px" style={{ fontWeight: '600' }}>
            {activePayment?.account_number}
          </Text>
          <Spacer space={5} />
          <Text uppercase size="10px" style={{ fontWeight: '600' }}>
            Account Number
          </Text>
        </Box>
        <Box pad="20px" style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}>
          <Text block size="14px" style={{ fontWeight: '600' }}>
            <Currency amount={activePayment?.amount_paid || 0} />
          </Text>
          <Spacer space={5} />
          <Text uppercase size="10px" style={{ fontWeight: '600' }}>
            Amount Paid
          </Text>
        </Box>
        <Box pad="20px" style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}>
          <Text block size="14px" style={{ fontWeight: '600' }}>
            #{activePayment?.teller_number}
          </Text>
          <Spacer space={5} />
          <Text uppercase size="10px" style={{ fontWeight: '600' }}>
            Referrence No.
          </Text>
        </Box>
        <Box pad="20px" style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}>
          <Text block size="14px" style={{ fontWeight: '600' }}>
            {moment(activePayment?.payment_date).format('Do MMM, YYYY')}
          </Text>
          <Spacer space={5} />
          <Text uppercase size="10px" style={{ fontWeight: '600' }}>
            Payment Date
          </Text>
        </Box>
      </Grid>
      <Box pad="20px" style={{ borderBottom: `2px solid ${Theme.PrimaryBorderColor}` }}>
        <Text uppercase size="10px" style={{ fontWeight: '600' }}>
          Teller Image
        </Text>
        <Box margin="10px 0">
          <img src={tellerImg} height="200px" />
        </Box>
      </Box>
    </SideSheet>
  );
};

export default UploadedBankPaymentDetails;
