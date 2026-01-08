import { Box, Button, Modal, ModalBody, ModalFooter, Tag, Text } from '@flexisaf/flexibull2';
import '@zach.codes/react-calendar/dist/calendar-tailwind.css';
import { Theme } from 'config/theme';
import styled from 'styled-components';

import moment from 'moment';
import { CandidateBubble } from '../styles';

const getColor = (status: string) => {
  switch (status) {
    case 'PRESENT':
      return Theme.PrimaryGreen;
    case 'ABSENT':
      return Theme.PrimaryRed;
    case 'LATE':
      return Theme.PrimaryOrange;
    default:
      return Theme.PrimaryGrey;
  }
};

const DialogBoxFooterActionsWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 10px 10px;
`;

const DialogContentWarapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 40px;
`;

const DialogItemWarapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: ${(props) => (props.gap ? props.gap : '')};
`;

const HorizontalDottedLine = styled.div`
  height: 0;
  width: 100%;
  border: 1px dashed ${Theme.PrimaryGrey};
  margin: 10px 0;
`;

export const CommentModal = ({ open, onClose, attendanceDetail }) => {
  return (
    <Modal outerclick onClose={onClose} open={open}>
      <ModalBody width="50vw">
        <Box pad="20px 20px">
          <DialogContentWarapper>
            <DialogItemWarapper gap="2px">
              <Text style={{ fontSize: '16px', fontWeight: 600, lineHeight: '19.36px' }}>
                Attendance Report
              </Text>
              <Text style={{ fontSize: '16px', fontWeight: 300, lineHeight: '19.36px' }}>
                {moment(attendanceDetail.date).format('dddd Do MMMM YYYY')}
              </Text>
            </DialogItemWarapper>
            <Box
              style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'flex-start',
                gap: '100px',
                flexWrap: 'wrap',
              }}
            >
              <DialogItemWarapper>
                <Text style={{ fontSize: '12px', fontWeight: 600, lineHeight: '19.36px' }}>
                  TEACHER
                </Text>
                <CandidateBubble
                  color="transparent"
                  src={attendanceDetail?.staff_profile_pic}
                  label={attendanceDetail?.created_by}
                  size={30}
                  style={{ margin: 0 }}
                />
              </DialogItemWarapper>
              <DialogItemWarapper gap="10px">
                <Text style={{ fontSize: '12px', fontWeight: 600, lineHeight: '19.36px' }}>
                  Subject
                </Text>
                <Text>{attendanceDetail?.subject_name}</Text>
              </DialogItemWarapper>
              <DialogItemWarapper gap="10px">
                <Text style={{ fontSize: '12px', fontWeight: 600, lineHeight: '19.36px' }}>
                  ATTENDANCE STATUS
                </Text>
                <Tag
                  color={getColor(attendanceDetail?.attendance_status)}
                  style={{
                    border: 'none',
                    borderRadius: Theme.SecondaryRadius,
                    cursor: 'pointer',
                    margin: '0 10px 0 0',
                  }}
                >
                  <Text color={getColor(attendanceDetail?.attendance_status)}>
                    {attendanceDetail?.attendance_status}
                  </Text>
                </Tag>
              </DialogItemWarapper>
            </Box>
          </DialogContentWarapper>
        </Box>
        <HorizontalDottedLine />
        <Box pad="20px 20px" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <Text style={{ fontSize: '14px', fontWeight: 600, lineHeight: '19.36px' }}>COMMENT</Text>
          <Text style={{ fontSize: '14px', fontWeight: 400, lineHeight: '22px' }}>
            {attendanceDetail?.comment}
          </Text>
        </Box>

        <ModalFooter>
          <DialogBoxFooterActionsWrapper>
            <Button pale color={Theme.PrimaryGrey} fontColor={Theme.PrimaryGrey} onClick={onClose}>
              Close
            </Button>
          </DialogBoxFooterActionsWrapper>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};
