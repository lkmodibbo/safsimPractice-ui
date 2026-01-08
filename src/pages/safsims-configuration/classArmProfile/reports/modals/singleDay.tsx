import {
  Avatar,
  Box,
  Button,
  Grid,
  Loader,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Tabs,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { StudentAttendance } from 'generated';
import moment from 'moment';
import { nameOrder } from 'utils/utils';

interface IProps {
  open: boolean;
  close: () => void;
  totalAbsent: string | number;
  totalPresent: string | number;
  totalLate: string | number;
  loading: boolean;
  breakdown: StudentAttendance[];
  singleDayDate: string;
}

const SingleDaySummary = ({
  open,
  close,
  totalAbsent,
  totalPresent,
  totalLate,
  loading,
  breakdown,
  singleDayDate,
}: IProps) => {
  const presentStudents = breakdown?.filter(
    (x) =>
      x.attendance?.[0]?.morning_status === 'PRESENT' ||
      x.attendance?.[0]?.afternoon_status === 'PRESENT',
  );
  const absentStudents = breakdown?.filter(
    (x) =>
      x.attendance?.[0]?.morning_status === 'ABSENT' ||
      x.attendance?.[0]?.afternoon_status === 'ABSENT',
  );
  const lateStudents = breakdown?.filter((x) => x.attendance?.[0]?.late === true);

  return (
    <Modal open={open} onClose={close}>
      <ModalBody width="750px">
        <ModalClose onClick={close} style={{}}>
          &times;
        </ModalClose>
        <Box pad="32px 0">
          <Box pad="0 32px">
            <Text block size="20px">
              {' '}
              Daily Attendance Report{' '}
            </Text>
            <Text color={Theme.PrimaryGrey} style={{ marginTop: '5px' }}>
              {' '}
              {moment(singleDayDate).format('DD MMMM, YYYY')}{' '}
            </Text>
          </Box>
        </Box>
        {loading ? (
          <Box pad="50px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : (
          <Tabs justifyTabs padContent="30px 32px" bgColor={Theme.PrimaryWhite} activeTab={0}>
            <div
              // @ts-ignore
              label={
                <Text>
                  Present <Text color="#0066F5">{totalPresent}</Text>
                </Text>
              }
              persist={false}
            >
              <Box>
                <Grid default="repeat(3, 1fr)" sm="1fr">
                  {presentStudents?.length > 0
                    ? presentStudents.map((x, i) => (
                        <Box
                          display="inline-flex"
                          style={{ alignItems: 'center', position: 'relative' }}
                        >
                          <Avatar
                            src={x.student?.profile_picture}
                            name={nameOrder({ data: x.student })}
                            size="40px"
                            round
                          />
                          <Box style={{ marginLeft: '10px' }}>
                            <Text block>{nameOrder({ data: x.student })}</Text>
                            <Text size="10px" color={Theme.PrimaryGrey}>
                              {' '}
                              {x.student?.student_id}{' '}
                            </Text>
                          </Box>
                        </Box>
                      ))
                    : null}
                </Grid>
              </Box>
            </div>
            <div
              // @ts-ignore
              label={
                <Text>
                  Absent <Text color={Theme.PrimaryRed}>{totalAbsent}</Text>
                </Text>
              }
              persist={false}
            >
              <Box>
                <Grid default="repeat(3, 1fr)" sm="1fr">
                  {absentStudents?.length > 0
                    ? absentStudents.map((x, i) => (
                        <Box
                          display="inline-flex"
                          style={{ alignItems: 'center', position: 'relative' }}
                        >
                          <Avatar
                            src={x.student?.profile_picture}
                            name={nameOrder({ data: x.student })}
                            size="40px"
                            round
                          />
                          <Box style={{ marginLeft: '10px' }}>
                            <Text block>{nameOrder({ data: x.student })}</Text>
                            <Text size="10px" color={Theme.PrimaryGrey}>
                              {' '}
                              {x.student?.student_id}{' '}
                            </Text>
                          </Box>
                        </Box>
                      ))
                    : null}
                </Grid>
              </Box>
            </div>

            <div
              // @ts-ignore
              label={
                <Text>
                  late <Text color={Theme.PrimaryGrey}>{totalLate}</Text>
                </Text>
              }
              persist={false}
            >
              <Box>
                <Grid default="repeat(3, 1fr)" sm="1fr">
                  {lateStudents?.length > 0
                    ? lateStudents.map((x, i) => (
                        <Box
                          display="inline-flex"
                          style={{ alignItems: 'center', position: 'relative' }}
                        >
                          <Avatar
                            src={x.student?.profile_picture}
                            name={nameOrder({ data: x.student })}
                            size="40px"
                            round
                          />
                          <Box style={{ marginLeft: '10px' }}>
                            <Text block>{nameOrder({ data: x.student })}</Text>
                            <Text size="10px" color={Theme.PrimaryGrey}>
                              {' '}
                              {x.student?.student_id}{' '}
                            </Text>
                          </Box>
                        </Box>
                      ))
                    : null}
                </Grid>
              </Box>
            </div>
          </Tabs>
        )}
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button
              pale
              onClick={close}
              color={Theme.PrimaryGrey}
              fontColo={Theme.PrimaryGrey}
              height={37}
              spaceRight
            >
              <Text color={Theme.PrimaryGrey}>Cancel</Text>
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default SingleDaySummary;
