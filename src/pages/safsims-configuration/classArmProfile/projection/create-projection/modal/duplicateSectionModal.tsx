import {
  Box,
  Button,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import {
  CreateWeeklyAssessmentAnswerOptionRequest,
  CreateWeeklyAssessmentRequest,
  SubjectDto,
  WeeklyAssessmentDto,
  WeeklyAssessmentQuestionDto,
  WeeklyAssessmentQuestionRequest,
} from 'generated';
import { useAssessmentQuestion } from 'pages/safsims-configuration/classArmProfile/hooks/useAssessmentQuestion';
import { useAssessmentSection } from 'pages/safsims-configuration/classArmProfile/hooks/useAssessmentSection';
import { useCallback } from 'react';

interface IProps {
  open: string | boolean;
  close: () => void;
  subject: SubjectDto;
  callback?: any;
  classLevelId: string;
  activeSection: WeeklyAssessmentDto | null;
  count: number;
  assessmentQuestions: WeeklyAssessmentQuestionDto[];
}

const DuplicateSectionModal = ({
  open,
  close,
  subject,
  callback,
  activeSection,
  classLevelId,
  count,
  assessmentQuestions,
}: IProps) => {
  const { loadingSave: loadingAssessmentSection, postAssessmentSection } = useAssessmentSection();
  const { loadingSave: loadingSaveQuestion, postAssessmentQuestion } = useAssessmentQuestion();

  const onSubmit = async () => {
    const createSectionPayload = {
      title: `${activeSection?.title} Copy`,
      subject_id: subject?.id,
      class_level_id: classLevelId,
      order: count,
    } as CreateWeeklyAssessmentRequest;

    const sectionResponse = await postAssessmentSection(createSectionPayload);

    if (sectionResponse?.success) {
      if (sectionResponse?.response?.id) {
        const createQuestionPayload = {
          subject_id: subject?.id,
          weekly_assessment_id: sectionResponse?.response?.id,
          weekly_assessment_question_requests: [] as WeeklyAssessmentQuestionRequest[],
        };

        assessmentQuestions?.forEach((item) => {
          let options: CreateWeeklyAssessmentAnswerOptionRequest[] = [];

          if (
            item?.weekly_assessment_answer_option_type === 'DROP_DOWN' ||
            item?.weekly_assessment_answer_option_type === 'CHECKLIST'
          ) {
            options =
              item?.weekly_assessment_answer_options?.map((op) => ({
                text: op?.text ?? '',
                weekly_assessment_answer_option_order:
                  op?.weekly_assessment_answer_option_order ?? 0,
                color: op?.color ?? '',
              })) ?? [];
          }

          const questionPayload = {
            text: item?.text,
            weekly_assessment_answer_option_type: item?.weekly_assessment_answer_option_type,
            weekly_assessment_question_order: item?.weekly_assessment_question_order,
            visible_in_reports: item?.visible_in_reports ?? false,
            visible_in_report_header: item?.visible_in_report_header ? true : false,
          };

          if (
            item?.weekly_assessment_answer_option_type === 'BOOK' ||
            item?.weekly_assessment_answer_option_type === 'BOOK_RANGE'
          ) {
            questionPayload['book_id'] = item?.book_id;
          }

          questionPayload['answer_option_text'] = options;
          createQuestionPayload.weekly_assessment_question_requests?.push(questionPayload);
        });

        if (createQuestionPayload?.weekly_assessment_question_requests?.length > 0) {
          const { success } = await postAssessmentQuestion(createQuestionPayload);
          if (success) {
            callback();
            onClose();
          }
        } else {
          callback();
          onClose();
        }
      }
    }
  };

  const onClose = useCallback(() => {
    close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [close]);

  return (
    <Modal open={open} onClose={onClose}>
      <ModalBody width="30vw">
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box round pad="28px" background="#fff">
          <Text size="18px"> Duplicate Section</Text>

          <Box pad="30px 0 0 0">
            You are about to duplicate the assessment section <b>{activeSection?.title}</b> which
            contains <b>{assessmentQuestions?.length ?? 0}</b> questions.
            <Spacer />
            Click on the button below to create a copy.
          </Box>
        </Box>
        <ModalFooter>
          <Box align="right" margin="0px 0 0" pad="20px 30px" background="#fff">
            <Button
              pale
              onClick={onClose}
              color={Theme.PrimaryGrey}
              fontColor={Theme.PrimaryGrey}
              spaceRight
            >
              Cancel
            </Button>
            <Button
              disabled={loadingAssessmentSection || loadingSaveQuestion}
              loading={loadingAssessmentSection || loadingSaveQuestion}
              onClick={onSubmit}
            >
              Make a Copy
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default DuplicateSectionModal;
