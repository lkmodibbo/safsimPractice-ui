import { Box, Button, Grid, Modal, ModalBody, ModalClose, ModalFooter } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { I } from 'pages/student-management/styles';
import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { handleFeedBackAction } from 'redux/parent/actions';
import { selectFeedbackModal } from 'redux/parent/selectors';
import PosthogFeedbackWidget from 'components/posthogFeedbackWidget';
import { CSAT_ID } from 'utils/constants';

type Props = {
  open: boolean;
  loading: boolean;
  close(): void;
  approveAllResults: any;
  term: string;
};

const ApprovalWarningModal = ({ open, close, approveAllResults, loading, term }: Props) => {
  const feedbackToggle = useSelector(selectFeedbackModal);
  const dispatch = useDispatch();
  const handleFeedbackToggle = useCallback(
    (bool) => dispatch(handleFeedBackAction(bool)),
    [dispatch],
  );

  const { onOpenFeedback, FeedbackModal } = PosthogFeedbackWidget({
    id: CSAT_ID,
    type: 'CSAT',
    question: 'How satisfied are you with using SAFSIMS?',
  });

  const [showOnce, setShowOnce] = useState<boolean>(false);

  useEffect(() => {
    if (!showOnce && feedbackToggle) {
      onOpenFeedback();
      handleFeedbackToggle(false);
      setShowOnce(true);
    }
  }, [feedbackToggle, onOpenFeedback, handleFeedbackToggle, showOnce]);

  return (
    <Modal onClose={close} open={open}>
      <ModalBody width="35vw">
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <h1>Approve All Results In School</h1>
        </Box>
        <Box pad="10px 30px 20px 30px">
          <Grid default="max-content auto">
            <I className="saf-flag"></I>
            <p>
              {`This action would approve all the results for ${term} in this school. Are you
              sure you want to carry on?`}
            </p>
          </Grid>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button pale onClick={close} color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
            <Button progress={loading} color={Theme.PrimaryRed} onClick={approveAllResults}>
              Yes, Approve all results
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>

      <FeedbackModal />
    </Modal>
  );
};

export default ApprovalWarningModal;
