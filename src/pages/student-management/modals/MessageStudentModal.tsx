import {
  Avatar,
  Box,
  Button,
  Input,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
  RadioButton,
  Text,
  TextArea,
} from '@flexisaf/flexibull2';
import { SunTextEditor } from 'components/Editor/SunEditor';
import { Theme } from 'config/theme';
import { Fragment, useState } from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { nameOrder } from 'utils/utils';
import useMessageStudent from '../hooks/useMessageStudent';

type IMessageParentProps = {
  open: boolean;
  close: () => void;
  student: any;
};

const MessageStudentModal = (props: IMessageParentProps): JSX.Element => {
  const { close, open, student } = props;

  const [channel, setChannel] = useState<'EMAIL' | 'SMS'>();
  const [title, setTitle] = useState<string>('');
  const [textMessage, setTextMessage] = useState<string>('');
  const [emailMessage, setEmailMessage] = useState<string>('');

  const { messageStudent, loading } = useMessageStudent();

  const onSuccess = () => {
    setTextMessage('');
    setEmailMessage('');
    setTitle('');
    setChannel(undefined);
    close();
  };

  const handleSendMessage = () => {
    if (!channel) {
      return Notify('Please select message type', { status: 'info' });
    }
    if (
      (setEmailMessage?.length === 0 && channel === 'EMAIL') ||
      (textMessage?.length === 0 && channel === 'SMS')
    ) {
      return Notify('Please enter a message', { status: 'info' });
    }

    const data = {
      channel: channel,
      body: channel === 'EMAIL' ? emailMessage : textMessage,
      type: 'INSTANT',
    };

    if (channel === 'EMAIL') {
      data['template_id'] = 'FREEFORM';
    }
    if (channel === 'EMAIL') {
      data['title'] = title;
    }

    const payload = new FormData();

    payload.append('request-body', new Blob([JSON.stringify(data)], { type: 'application/json' }));

    messageStudent(student?.id as string, payload, onSuccess);
  };

  const width = useBreakpointValue({ base: '90%', md: '35vw' });
  return (
    <Fragment>
      <Modal onClose={close} open={open}>
        <ModalBody width={width} style={{ backgroundColor: '#fff', borderRadius: '10px' }}>
          <ModalClose onClick={close}>&times;</ModalClose>
          <Box pad="40px 20px 20px">
            <Text block bold size="16px">
              Send Message
            </Text>
            <Box margin="10px 0 0">
              <Text>
                {`This action will send a message to ${nameOrder({ data: student })}`}'s parents.
              </Text>
            </Box>
          </Box>

          <Box
            style={{
              padding: '0 20px 20px',
              display: 'flex',
              alignItems: 'center',
              borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
            }}
          >
            <Avatar
              src={
                student?.profile_pic
                  ? `${student?.profile_pic}?id=${Date.now()}`
                  : 'https://safsims.s3.us-east-2.amazonaws.com/default.svg'
              }
              alt={`${student?.first_name} photo`}
              name={nameOrder({ data: student })}
              style={{ borderRadius: '5px', marginRight: '10px' }}
            />
            <Box>
              <Text block>{nameOrder({ data: student })}</Text>
              <Text color={Theme.PrimaryGrey}>
                {student?.student_id} | {`${student?.class_level_name} ${student?.arm_name}`}
              </Text>
            </Box>
          </Box>

          <Box
            style={{
              padding: '0 20px',
            }}
          >
            <Box margin="20px 0">
              <Box>
                <Text block bold>
                  Message Type <span style={{ color: Theme.PrimaryRed }}>*</span>{' '}
                </Text>

                <RadioButton
                  onClick={() => setChannel('SMS')}
                  checked={channel === 'SMS' ? true : false}
                  label="SMS"
                  elevate="high"
                  name="status"
                  size="15px"
                  style={{ padding: 0, marginRight: '20px' }}
                />

                <RadioButton
                  onClick={() => setChannel('EMAIL')}
                  checked={channel === 'EMAIL' ? true : false}
                  label="Email"
                  elevate="high"
                  name="status"
                  size="15px"
                  style={{ padding: 0 }}
                />
              </Box>

              {channel === 'EMAIL' && (
                <Box margin="20px 0">
                  <Input
                    type="text"
                    width="100%"
                    spaceRight
                    placeholder="Enter title"
                    label="Title"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </Box>
              )}

              <Box>
                <Box margin="0 0 10px">
                  <Text block bold>
                    Message<span style={{ color: Theme.PrimaryRed }}>*</span>{' '}
                  </Text>
                </Box>
                {channel === 'EMAIL' ? (
                  <SunTextEditor
                    value={emailMessage}
                    onChange={(newValue) => setEmailMessage(newValue)}
                    height="200px"
                    placeholder="Type your message here..."
                  />
                ) : (
                  <TextArea
                    value={textMessage}
                    onChange={(e) => setTextMessage(e.target.value)}
                    height="150px"
                    placeholder="Type your message here..."
                  />
                )}
              </Box>
            </Box>
          </Box>

          <ModalFooter style={{ backgroundColor: '#fff' }}>
            <Box
              pad="20px"
              align="right"
              style={{ display: 'flex', justifyContent: 'space-between' }}
            >
              <Box>
                <Button
                  onClick={close}
                  color={Theme.PrimaryBackground}
                  fontColor={Theme.PrimaryGrey}
                  spaceRight
                >
                  Cancel
                </Button>
              </Box>
              <Box>
                <Button onClick={handleSendMessage} progress={loading} disabled={loading}>
                  Send Message
                </Button>
              </Box>
            </Box>
          </ModalFooter>
        </ModalBody>
      </Modal>
    </Fragment>
  );
};

export default MessageStudentModal;
