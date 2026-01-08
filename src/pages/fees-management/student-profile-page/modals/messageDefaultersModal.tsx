import {
  Box,
  Button,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
  TextArea,
} from '@flexisaf/flexibull2';
import { SunTextEditor } from 'components/Editor/SunEditor';
import { PrimaryInput } from 'components/Input/PrimaryInput';
import { Theme } from 'config/theme';
import useTagManager from 'general-hooks/useTagManager';
import { createForm } from 'rc-form';
import { Fragment, useState } from 'react';
import styled from 'styled-components';
import { school_id } from 'utils/constants';
import { FIX_ANY } from 'utils/types';

export const NoticeDiv = styled.div`
  background-color: #e5effe;
  width: 90%;
  margin: 20px 30px;
  padding: 20px;
  color: #498df8;
  border-radius: 5px;
`;

type MessageDefaultersProps = {
  close(): void;
  open: boolean;
  isLoading: boolean;
  form;
  selected: number;
  recipients: FIX_ANY[];
  sendSMS: (data: FIX_ANY) => void;
  sendEmail: (data: FIX_ANY) => void;
};

const MessageDefaultersModal = ({
  close,
  open,
  isLoading,
  form,
  selected,
  recipients,
  sendSMS,
  sendEmail,
}: MessageDefaultersProps) => {
  enum NotificationTypeEnum {
    EMAIL = 'EMAIL',
    SMS = 'SMS',
  }

  const [type, setType] = useState(NotificationTypeEnum.EMAIL);

  const [email, setEmail] = useState<any>();

  const { getFieldProps, getFieldError, validateFields } = form;

  const { submitPushEvent } = useTagManager();

  const handleSendSMS = () => {
    validateFields((err, values) => {
      if (!err) {
        const data = {
          sender: school_id,
          message: values.message_content,
          recipients,
          units: values.message_content.length / 160 + 1,
        };

        sendSMS(data);
        submitPushEvent('adminNotifyDefaultersSMS', 'ADMIN');
      }
    });
  };

  const handleSendEmail = () => {
    validateFields((err, values) => {
      if (!err) {
        if (email) {
          const regex = /(<([^>]+)>)/gi;
          const data = {
            subject: values.subject,
            message: email.replace(regex, ''),
            recipients,
            isHtml: false,
          };
          sendEmail(data);
          submitPushEvent('adminNotifyDefaultersEmail', 'ADMIN');
        } else {
          Notify('You cannot send an email with an empty body!', { status: 'error' });
        }
      }
    });
  };
  let errors;
  return (
    <Modal onClose={close} open={open}>
      <ModalBody width="40vw">
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <h2>Message Defaulters</h2>
        </Box>
        <NoticeDiv>
          You have selected <b>{selected}</b> defaulter(s) to notify about defaulting on payments.
        </NoticeDiv>
        <Box pad="10px 30px 20px 30px">
          {/* <Text block bold uppercase size="0.9em">Notification Type</Text>
                        <RadioButton onClick={() => setType("SMS")} checked={type === "SMS" ? true : false} label="Sms" elevate="high" name="type" />
                        <RadioButton onClick={() => setType("EMAIL")} checked={type === "EMAIL" ? true : false} label="Email" elevate="high" name="type" /> */}

          <Box pad="40px 0">
            {type === 'SMS' ? (
              <TextArea
                name="sms message content"
                label="Message Content"
                width="100%"
                height="250px"
                placeholder="Type in your sms message here"
                required
                error={(errors = getFieldError('message_content') ? 'Message is required' : null)}
                {...getFieldProps('message_content', {
                  rules: [{ required: true }],
                })}
              />
            ) : (
              <Fragment>
                <Box pad="0 0 40px 0">
                  <PrimaryInput
                    width="100%"
                    placeholder="Enter subject"
                    label="Subject"
                    required
                    error={(errors = getFieldError('subject') ? 'Subject is required' : null)}
                    {...getFieldProps('subject', {
                      rules: [{ required: true }],
                    })}
                  />
                </Box>
                {/* <Editor
                  apiKey={editorApiKey}
                  value={email}
                  init={{
                    branding: false,
                    height: 300,
                    menubar: false,
                    plugins: [
                      'advlist autolink lists link image charmap print preview anchor',
                      'searchreplace visualblocks code fullscreen',
                      'insertdatetime media table paste code help wordcount',
                    ],
                    toolbar:
                      'undo redo | formatselect | bold italic backcolor | \
                                                 alignleft aligncenter alignright alignjustify | \
                                                 bullist numlist outdent indent | removeformat | help',
                  }}
                  onEditorChange={(e) => setEmail(e)}
                /> */}
                <SunTextEditor
                  value={email}
                  onChange={(newValue) => setEmail(newValue)}
                  height="300px"
                />
              </Fragment>
            )}
          </Box>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button pale onClick={close} color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
            <Button progress={isLoading} onClick={type === 'SMS' ? handleSendSMS : handleSendEmail}>
              Send
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default createForm()(MessageDefaultersModal);
