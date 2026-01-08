import {
  Box,
  Button,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
  Select,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useState } from 'react';
import { useShareResultViaEmailPost } from '../hooks/useShareResultViaEmail';

const EMAIL_REGEX = /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/g;

type IShareViaEmailProps = {
  parent_id?: string;
  term_id?: string;
  open: boolean;
  onClose: () => void;
  modalWidth?: string;
};

const ShareViaEmail = ({
  open,
  parent_id,
  term_id,
  onClose,
  modalWidth,
}: IShareViaEmailProps): JSX.Element => {
  const [recipientEmailInput, setRecipientEmailInput] = useState<string>('');
  const [recipientEmails, setRecipientEmails] = useState<string[]>([]);
  const { loadingShare, postResultViaEmail } = useShareResultViaEmailPost();

  // function to turn email to tags
  const handleKeyDown = (event, isBlur = false) => {
    const addEmail = () => {
      const isValidEmailFormat = EMAIL_REGEX.test(recipientEmailInput);
      if (isValidEmailFormat || !recipientEmailInput) {
        const recipientsCopy = [...recipientEmails];
        if (!recipientsCopy.includes(recipientEmailInput)) {
          recipientsCopy.push(recipientEmailInput);
          setRecipientEmails(recipientsCopy);
          setRecipientEmailInput('');
        }
        event.preventDefault();
      } else {
        if (isBlur) {
          setRecipientEmailInput('');
          return;
        }
      }
    };

    if (!recipientEmailInput) return;
    if (isBlur) {
      addEmail();
      return;
    }

    switch (event.key) {
      case 'Enter':
      case 'Tab':
      case ' ':
        addEmail();
        return;
      default:
        return;
    }
  };

  const onSubmit = async () => {
    if (parent_id) {
      if (recipientEmails.length > 0) {
        const payload = {
          emails: recipientEmails,
          parent_id: parent_id,
          result_link: `${window?.location?.origin}/direct-result/${parent_id}?term=${term_id}`,
        };
        const { success, error } = await postResultViaEmail(payload);
        if (success) {
          onClose();
        }
      } else {
        Notify(`Mininum of 1 Recipient is required field`, {
          status: 'info',
          position: 'top-right',
        });
      }
    }
  };

  return (
    <Modal outerclick onClose={onClose} open={open} center={true}>
      <ModalBody width={modalWidth ?? '50vw'}>
        <ModalClose className="hidden-print" onClick={onClose}>
          &times;
        </ModalClose>
        <Box pad="20px">
          <Text size="16px" bold>
            Share via E-mail
          </Text>
        </Box>

        <Box pad="20px">
          <Select
            creatable
            components={{
              DropdownIndicator: null,
            }}
            inputValue={recipientEmailInput}
            isClearable
            isMulti
            label={
              <Text size="12px" style={{ textTransform: 'capitalize', fontWeight: '500' }}>
                Recipient Emails
              </Text>
            }
            menuIsOpen={false}
            onChange={(_, action) => {
              if (action?.action === 'remove-value') {
                setRecipientEmails((e) => e.filter((a) => a !== action.removedValue.value));
              }
            }}
            onInputChange={setRecipientEmailInput}
            onKeyDown={handleKeyDown}
            onBlur={(ev) => handleKeyDown(ev, true)}
            value={recipientEmails.map((a) => ({ label: a, value: a }))}
            placeholder={'john.doe@flexisaf.com'}
            spaceTop="30px"
            style={{ width: '100%' }}
          />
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
              Cancel
            </Button>
            <Button progress={loadingShare} disabled={loadingShare} onClick={onSubmit}>
              {' '}
              Share Results
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default ShareViaEmail;
