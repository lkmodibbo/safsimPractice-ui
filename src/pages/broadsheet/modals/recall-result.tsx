import {
  Avatar,
  Box,
  Button,
  Checkbox,
  Grid,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Text,
  TextArea,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { Student_, SubjectTraitSkillRatingDefinitionDto } from 'generated';
import { useState } from 'react';
import { nameOrder } from 'utils/utils';

type studentSubjectTraitsType = {
  student?: Student_;
  scores?: Array<SubjectTraitSkillRatingDefinitionDto>;
  comments?: string;
  form_teacher_comments?: string;
  principal_comments?: string;
};

type Props = {
  open: boolean;
  subjectTraitsModal: boolean;
  loading: boolean;
  close(): void;
  handleResultApproval(status: boolean, reason: string): void;
  results: studentSubjectTraitsType | undefined;
};

const RecallWarningModal = ({
  open,
  close,
  loading,
  handleResultApproval,
  results,
  subjectTraitsModal,
}: Props) => {
  const [reason, setReason] = useState<string>('');
  const [agree, setAgree] = useState<boolean>(false);
  const studentName = open ? nameOrder({ data: results?.student }) : '';
  return (
    <Modal onClose={close} open={open}>
      <ModalBody width="35vw">
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 15px 0 20px" margin="0 0 20px 0">
          <h1>Recall Results</h1>
        </Box>
        {subjectTraitsModal && (
          <>
            <Text size="10px" bold block style={{ margin: '5px 20px' }}>
              STUDENT
            </Text>
            <Grid
              default="max-content auto 1fr"
              style={{
                alignItems: 'center',
                padding: '0px 10px 10px 10px',
              }}
            >
              <Box>
                <Avatar src="" name={studentName} margin="0 10px" size="40px" round />
              </Box>
              <Box>
                <Text size="8px" bold block style={{ margin: '5px 0' }} color={Theme.PrimaryColor}>
                  {' '}
                  {results?.student?.student_id}{' '}
                </Text>
                <Text color={Theme.PrimaryFontColor} bold block size="12px">
                  {' '}
                  {studentName}{' '}
                </Text>
              </Box>
            </Grid>
            <hr />
          </>
        )}

        <Box pad="20px" margin="10px 0 0 0">
          <TextArea
            label="Reason for result recall"
            name="reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            width="100%"
            placeholder="Enter your reason"
            height="100px"
            required
          />
        </Box>
        <Box pad="20px" style={{ backgroundColor: '#F1F1F1' }}>
          <Text block size="14px" style={{ fontWeight: '600', marginBottom: '5px' }}>
            Are you sure you want to perform this action?
          </Text>
          <Text block>
            Performing this action would mean that{' '}
            {subjectTraitsModal ? 'this student results' : 'every result for this class'} will be
            recalled and made unavailable to parents
          </Text>
          <Checkbox
            label="Yes, I am sure"
            checked={agree}
            onChange={(e) => {
              e.stopPropagation();
              setAgree(e.target.checked);
            }}
            elevate="high"
          />
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button pale onClick={close} color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
            <Button
              // @ts-ignore
              onClick={() => handleResultApproval(results?.student?.status === 'APPROVED', reason)}
              disabled={!agree || !reason}
              progress={loading}
              color={Theme.PrimaryRed}
            >
              {subjectTraitsModal ? 'Yes, Recall student results ' : 'Yes, Recall results'}
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default RecallWarningModal;
