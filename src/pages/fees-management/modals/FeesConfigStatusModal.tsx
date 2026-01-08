import {
  Box,
  Button,
  Grid,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Spacer,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { darken } from 'polished';
import { useNavigate } from 'react-router-dom';
import { LevelConfigType } from '../tabs/hooks/useInvoiceSettingsTrack';

interface IProps {
  open: boolean;
  close: () => void;
  levelConfigurations: LevelConfigType[];
  termId: string;
  disableClick?: boolean;
}

const FeesConfigStatus = ({ open, close, levelConfigurations, termId, disableClick }: IProps) => {
  const history = useNavigate();

  const mobileView = window?.screen.width < 480;
  return (
    <Modal open={open} onClose={close}>
      <ModalBody width={mobileView ? '90vw' : '40vw'}>
        <ModalClose onClick={close}> &times; </ModalClose>
        <Box round pad="28px" background="#fff">
          <Box margin="0 0 20px 0">
            <Text block size={Theme.H6}>
              Fees Configuration Status
            </Text>
            <Spacer />
            <Text color={Theme.PrimaryGrey} size={Theme.Paragraph}>
              Below are the list of class levels and their configuration status
            </Text>
          </Box>

          {levelConfigurations.map((level) => (
            <Box
              key={level.id}
              pad="15px 0"
              style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
            >
              <Grid default="1fr 1fr" sm="auto max-content" alignItems="center">
                <Box>
                  <Text block> {level.short_name} </Text>
                  <Text color={Theme.PrimaryGrey}>{level.name}</Text>
                </Box>
                <Box align="right">
                  <Tag
                    color={level.hasInvoice ? Theme.PrimaryGreen : Theme.PrimaryGrey}
                    style={{
                      border: 'none',
                      borderRadius: Theme.SecondaryRadius,
                      cursor: level.hasInvoice || disableClick ? undefined : 'pointer',
                    }}
                    onClick={() => {
                      if (!level.hasInvoice && !disableClick) {
                        history(`/fees-configuration?term=${termId}&level=${level.id}`);
                      }
                    }}
                  >
                    <Text
                      color={darken(0.2, level.hasInvoice ? Theme.PrimaryGreen : Theme.PrimaryGrey)}
                    >
                      {level.hasInvoice ? 'Configured' : 'Not Configured'}
                    </Text>
                  </Tag>
                </Box>
              </Grid>
            </Box>
          ))}
        </Box>
        <ModalFooter>
          <Box align="right" pad="28px">
            <Button
              pale
              spaceRight
              color={Theme.PrimaryFontColor}
              fontColor={Theme.PrimaryFontColor}
              onClick={close}
            >
              {disableClick ? 'Close' : 'Cancel'}
            </Button>
            {!disableClick && (
              <Button onClick={() => history(`/fees-configuration?term=${termId}`)}>
                Finish Configuration
              </Button>
            )}
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default FeesConfigStatus;
