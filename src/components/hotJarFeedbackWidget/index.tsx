import { useState, Fragment, useEffect, useCallback, useRef } from 'react';
import moment from 'moment';
import { Modal, Box, Text, ModalBody, ModalFooter, Button, ModalClose } from '@flexisaf/flexibull2';

import { Theme } from 'config/theme';
import { HOTJAR_SESSION } from 'utils/constants';
import useIsInViewport from 'utils/useIsInViewport';

let timer: NodeJS.Timeout;

type HotJarFeedBackWidgetProps = {
  id: string;
  time_ms?: number;
  stopAutoTimer?: boolean;
};

const FeedBackComponent = () => {};

const HotJarFeedBackWidget = ({ id, time_ms, stopAutoTimer }: HotJarFeedBackWidgetProps) => {
  const [openModal, setOpenModal] = useState<boolean>(false);

  const onClose = () => setOpenModal(false);
  const onOpen = useCallback(() => {
    // Logic to check if the same modal has been opened recently.
    const sessionData = sessionStorage.getItem(HOTJAR_SESSION);
    const parsedData = sessionData ? JSON.parse(sessionData) : {};
    if (parsedData[id]) {
      if (parsedData[id].date === moment().utc().format('L')) {
        return;
      }
    } else {
      parsedData[id] = { id: id, date: moment().utc().format('L') };
      sessionStorage.setItem(HOTJAR_SESSION, JSON.stringify(parsedData));
    }

    setOpenModal(true);
  }, [id]);

  useEffect(() => {
    if (time_ms && !stopAutoTimer) {
      timer = setTimeout(() => onOpen(), time_ms);
    }

    return () => {
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [time_ms, onOpen, stopAutoTimer]);

  const RenderModal = () => (
    <Fragment>
      <Modal onClose={onClose} open={openModal}>
        <ModalBody width="350px" align="center">
          {/* <ModalClose onClick={onClose}>&times;</ModalClose> */}
          <Box pad="20px 30px 20px">
            <Text block size="18px">
              Feedback Form
            </Text>
          </Box>

          <Box pad="20px">
            <div id="hotjar-feedback-form"></div>
          </Box>
          <ModalFooter>
            <Box pad="20px" align="right">
              <Button
                pale
                onClick={onClose}
                color="rgba(0,0,0,0)"
                fontColor={Theme.PrimaryGrey}
                spaceRight
              >
                Close
              </Button>
            </Box>
          </ModalFooter>
        </ModalBody>
      </Modal>
    </Fragment>
  );

  const RenderVisibleFeedback = () => {
    // Hotjar feedback modal to display when component is in view
    const componentRef = useRef<HTMLParagraphElement>(null);
    const [oneTime, setOneTime] = useState<boolean>(false);
    const isVisible = useIsInViewport(componentRef);

    useEffect(() => {
      if (!oneTime && isVisible) {
        setOneTime(true);
        timer = setTimeout(() => onOpen(), time_ms);
      }
    }, [isVisible, oneTime]);

    return (
      <div ref={componentRef}>
        <RenderModal />
      </div>
    );
  };

  return {
    onOpenFeedBack: onOpen,
    onCloseFeedBack: onClose,
    FeedBackModal: RenderModal,
    VisibleFeedBackModal: RenderVisibleFeedback,
  };
};

export default HotJarFeedBackWidget;
