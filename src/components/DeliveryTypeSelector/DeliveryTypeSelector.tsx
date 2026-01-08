import {
  Box,
  Button,
  CardSelector,
  Modal,
  ModalBody,
  ModalClose,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import Sendlink from 'assets/sendlink.svg';
import { Theme } from 'config/theme';
import { useEffect, useState } from 'react';

type DeliveryTypeSelectorModalProps = {
  close(): void;
  open: boolean;
  onChange: (val: any) => void;
};

export enum DeliveryMethodEnum {
  WHATSAPP = 'WHATSAPP',
  EMAIL = 'EMAIL',
  SMS = 'SMS',
}

interface IDeliveryTypeSelectorProps {
  onChange: (val: any) => void;
  sendSms?: boolean;
}

export const DeliveryTypeSelector = ({ onChange, sendSms }: IDeliveryTypeSelectorProps) => {
  const [selectedMethods, setSelectedMethods] = useState<DeliveryMethodEnum[]>([]);

  const handleChange = (val: DeliveryMethodEnum, e) => {
    if (e.target.checked) {
      setSelectedMethods((prev) => [...prev.filter((item) => item !== val), val]);
    } else {
      setSelectedMethods((prev) => prev.filter((item) => item !== val));
    }
  };

  useEffect(() => {
    onChange(selectedMethods);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMethods]);

  return (
    <>
      <Box
        style={{
          display: 'flex',
          justifyContent: 'center',
          marginBottom: '20px',
          width: '100%',
        }}
      >
        <CardSelector
          name="Email"
          value={DeliveryMethodEnum.EMAIL}
          view="icon"
          label="Email"
          icon={<i className="saf-sms-notification" />}
          type="checkbox"
          checked={selectedMethods.includes(DeliveryMethodEnum.EMAIL)}
          onChange={(e) => handleChange(DeliveryMethodEnum.EMAIL, e)}
        />
        {sendSms && (
          <CardSelector
            name="SMS"
            value={DeliveryMethodEnum.SMS}
            view="icon"
            label="SMS"
            icon={<i className="saf-message-notif" />}
            type="checkbox"
            checked={selectedMethods.includes(DeliveryMethodEnum.SMS)}
            onChange={(e) => handleChange(DeliveryMethodEnum.SMS, e)}
          />
        )}
        {/* <CardSelector
          name="Whatsapp"
          value={DeliveryMethodEnum.WHATSAPP}
          view="icon"
          label="Whatsapp"
          icon={<i className="saf-whatsapp-1" />}
          type="checkbox"
          checked={selectedMethods.includes(DeliveryMethodEnum.WHATSAPP)}
          onChange={(e) => handleChange(DeliveryMethodEnum.WHATSAPP, e)}
        /> */}
      </Box>
    </>
  );
};

export const DeliveryTypeSelectorModal = ({
  open,
  close,
  onChange,
}: DeliveryTypeSelectorModalProps) => {
  return (
    <Modal onClose={close} open={open}>
      <ModalBody width="50vw">
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="30px 30px">
          <Text size="16px">Choose Delivery Type</Text>
          <Box align="center" margin="40px auto" width="550px">
            <img src={Sendlink} />
            <Box margin="30px">
              <Text size="16px">Send payment link?</Text>
              <Spacer space={10} />
              <Text>What medium would you like to use for this notification?</Text>
            </Box>
            <Box>
              <DeliveryTypeSelector onChange={onChange} />
            </Box>
            <Box>
              <Button
                pale
                spaceRight
                color={Theme.PrimaryFontColor}
                fontColor={Theme.PrimaryFontColor}
                onClick={close}
              >
                Cancel
              </Button>
              <Button>Proceed</Button>
            </Box>
          </Box>
        </Box>
      </ModalBody>
    </Modal>
  );
};
