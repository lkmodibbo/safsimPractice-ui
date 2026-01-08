import React, { useState } from 'react';
import {
  Modal,
  ModalBody,
  Box,
  Button,
  TextArea,
  ModalFooter,
  ModalClose,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';

interface IDeclineModal {
  open: boolean;
  onClose: () => void;
  rejectRequest: (request_id: string, message: string) => void;
  request_id: string;
  isLoading: boolean;
}

const DeclineModal = ({ open, onClose, rejectRequest, request_id, isLoading }: IDeclineModal) => {
  const [message, setMessage] = useState('');

  const handleMessage = (e) => {
    const value = e.target.value;
    setMessage(value);
  };

  return (
    <Modal onClose={onClose} open={open}>
      <ModalBody width="40vw">
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad="10px 30px">
          <h1>Reason for decline</h1>
        </Box>
        <Box pad="10px 30px">
          <TextArea
            placeholder="Enter Reason for declining profile edit"
            label="Decline Reason"
            width="100%"
            height="200px"
            onChange={handleMessage}
            value={message}
          />
        </Box>
        <ModalFooter>
          <Box pad="10px 30px" align="right">
            <Button
              pale
              iconLeft={<i className="flexibull-left" />}
              color="rgba(0,0,0,0)"
              fontColor={Theme.PrimaryGrey}
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              progress={isLoading}
              disabled={message.length === 0}
              onClick={() => {
                rejectRequest(request_id, message);
                onClose();
              }}
            >
              Save
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default DeclineModal;
