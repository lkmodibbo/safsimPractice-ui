import { Box, Button, Modal, ModalBody, ModalClose, ModalFooter, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { MonthlyProjectionNotificationRequest, SubjectDto } from 'generated';
import { MonthType } from 'utils/types';
import { useSendNotification } from '../hooks/useSendNotification';

type SendNotificationModalProps = {
  open: boolean;
  onClose: () => void;
  data: Record<string, string>;
  type: 'ACADEMIC_PROFILE' | 'MONTHLY_REPORT';
  templateId?: string;
  month?: MonthType;
  year?: number;
  subject?: SubjectDto;
};

const SendNotificationModal = ({
  open,
  onClose,
  data,
  templateId,
  type,
  month,
  year,
  subject,
}: SendNotificationModalProps) => {
  const { loadingSave, postAcademicProfileNotification, postMonthlyReportNotification } =
    useSendNotification();
  const onSubmit = async () => {
    if (type === 'ACADEMIC_PROFILE' && templateId) {
      const payload = {
        profile_template_id: templateId,
        student_ids: Object?.values(data).map((item) => item || '') ?? [],
      };
      const { success } = await postAcademicProfileNotification(payload);
      if (success) {
        onClose();
      }
    }

    if (type === 'MONTHLY_REPORT' && month && year && subject?.id) {
      const payload: MonthlyProjectionNotificationRequest = {
        subject_id: subject?.id,
        month: month,
        year: year,
        student_ids: Object?.values(data).map((item) => item || '') ?? [],
      };
      const { success } = await postMonthlyReportNotification(payload);
      if (success) {
        onClose();
      }
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <ModalBody width="45vw">
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box
          pad="40px 30px 30px 30px"
          style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}
        >
          <div>
            <h1>Send Notifcation</h1>
            <Text>
              You are about to send{' '}
              {type === 'ACADEMIC_PROFILE'
                ? `Academic Profile notification`
                : `notification for Monthly Report for ${month} ${year} on ${subject?.subject_name}`}{' '}
              to the parent(s) of <b>{Object.entries(data)?.length ?? 0}</b> students.
              <br />
              <br /> Please click on the 'Send Notifcation' button below to confirm.
            </Text>
          </div>
        </Box>

        <ModalFooter>
          <Box pad="20px" align="right">
            <Button
              pale
              color={Theme.PrimaryFontColor}
              fontColor={Theme.PrimaryFontColor}
              onClick={onClose}
              style={{ marginRight: '10px' }}
            >
              Cancel
            </Button>
            <Button onClick={onSubmit} progress={loadingSave}>
              Send Notification
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default SendNotificationModal;
