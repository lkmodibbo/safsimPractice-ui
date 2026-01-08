import { Fragment, useEffect, useState } from 'react';
import ReactHtmlParser from 'react-html-parser';

import {
  Badge,
  Box,
  Button,
  Grid,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import useEmailTemplateGet from 'general-hooks/useEmailTemplateGet';
import useWhatsappTemplateGet from 'general-hooks/useWhatsappTemplateGet';
import { MessageDto } from 'generated';

import { Theme } from 'config/theme';
import {
  renderChannelList,
  renderEmailList,
  renderNotificationStatus,
  SpeechBubble,
} from '../style';

type IViewNotificationModalProps = {
  open: boolean;
  item: MessageDto;
  onClose: () => void;
};

const ViewNotificationModal = (props: IViewNotificationModalProps): JSX.Element => {
  // state props recieved
  const { open, item } = props;

  // Dispatch props recieved
  const { onClose } = props;

  const { whatsAppTemplateList, loadingWhatsAppTemplate } = useWhatsappTemplateGet();
  const { emailTemplates, loadingEmailTemplate } = useEmailTemplateGet();
  const [isTemplate, setIsTemplate] = useState<any>({});

  useEffect(() => {
    let template: any = {};
    item?.channels?.forEach((channel) => {
      if (channel.name === 'WHATSAPP') {
        template = whatsAppTemplateList.find((elem) => elem.id === item?.template_id);
        setIsTemplate(template);
      }
      if (channel.name === 'EMAIL') {
        template = emailTemplates.find((elem) => elem.id === item?.template_id);
        setIsTemplate(template);
      }
    });
  }, [item, emailTemplates, whatsAppTemplateList]);

  const emailBody = item.body ? item.body : '';
  let emailTemplateBody =
    isTemplate?.value && isTemplate?.value_is_editable === 'EDITABLE'
      ? isTemplate.value?.replace(/{{body}}/i, emailBody)
      : isTemplate?.value;
  const isWHATSAPP = item?.channels && item?.channels[0]?.name === 'WHATSAPP';
  const isSMS = item?.channels && item?.channels[0]?.name === 'SMS';
  if (isWHATSAPP) {
    emailTemplateBody = isTemplate?.value ? isTemplate.value : '';
  }

  return (
    <Fragment>
      <Modal onClose={onClose} open={open}>
        <ModalBody width="70vw">
          <ModalClose onClick={onClose}>&times;</ModalClose>
          <Box pad="20px 30px 20px">
            <Text block size="18px">
              Schedule Detail {item.status && renderNotificationStatus(item.status)}
            </Text>
          </Box>
          <Box style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}>
            <Grid pad="10px" default="40% 60%" md="50% 50%" sm="1fr">
              <Box style={{ borderRight: `1px solid ${Theme.PrimaryBorderColor}` }}>
                {/* <Box pad="20px 30px">
                  <Text block size="16px">
                    Channels & Groups
                  </Text>
                </Box> */}
                <Box
                  pad="30px 30px 20px"
                  style={{ borderBottom: `1px dashed ${Theme.PrimaryBorderColor}` }}
                >
                  <Box margin="0 0 10px 0">
                    <Text size="12px" style={{ fontWeight: '600' }}>
                      Channels
                    </Text>
                  </Box>
                  <Box>
                    <Box display="flex">{item?.channels && renderChannelList(item.channels)}</Box>
                  </Box>
                  {item?.confirmation_number && (
                    <Box>
                      <Box margin="10px 0">
                        <Text size="12px" style={{ fontWeight: '600' }}>
                          Confirmation Number
                        </Text>
                      </Box>
                      <Box>
                        <Box display="flex">{item?.confirmation_number}</Box>
                      </Box>
                    </Box>
                  )}
                </Box>
                {item?.template_id && (
                  <Box
                    pad="30px 30px 20px"
                    style={{ borderBottom: `1px dashed ${Theme.PrimaryBorderColor}` }}
                  >
                    <Box margin="0 0 10px 0">
                      <Text size="12px" style={{ fontWeight: '600' }}>
                        Template
                      </Text>
                    </Box>
                    <Box>
                      <Box display="flex">{item?.template_id?.replace(/_/g, ' ')}</Box>
                    </Box>
                  </Box>
                )}
                <Box
                  pad="20px 30px"
                  style={{ borderBottom: `1px dashed ${Theme.PrimaryBorderColor}` }}
                >
                  <Box className="channels">
                    <Box margin="0 0 10px 0">
                      <Text size="12px" style={{ fontWeight: '600' }}>
                        Recipients
                      </Text>
                    </Box>
                    <Box>
                      {item?.recipients &&
                        renderEmailList(item.recipients, Number.POSITIVE_INFINITY)}
                    </Box>
                  </Box>
                  {item?.class_levels?.length ? (
                    <Box className="channels">
                      <Box margin="10px 0">
                        <Text size="12px" style={{ fontWeight: '600' }}>
                          Class Levels
                        </Text>
                      </Box>
                      <Box>
                        {item.class_levels?.map((level) => (
                          <Badge label={level?.short_name} style={{ marginRight: '10px' }} />
                        ))}
                      </Box>
                    </Box>
                  ) : null}
                </Box>
                <Box
                  pad="20px 30px"
                  style={{ borderBottom: `1px dashed ${Theme.PrimaryBorderColor}` }}
                >
                  <Box className="channels">
                    <Box margin="0 0 10px 0">
                      <Text size="12px" style={{ fontWeight: '600' }}>
                        Time
                      </Text>
                    </Box>
                    <Box>
                      <Grid default="1fr 1fr 1fr" alignItems="center">
                        <Box>
                          <Text>
                            <span>Start on:</span> {item?.start_date} {item?.time}
                          </Text>
                        </Box>
                        {item?.last_sent_date ? (
                          <Box>
                            <Text>
                              <span>Last Sent:</span> {item?.last_sent_date}
                            </Text>
                          </Box>
                        ) : null}
                        <Box>
                          <Text>
                            {item.type === 'RECURRING' ? (
                              <span>
                                <i className="saf-repeate-music" style={{ fontSize: '16px' }} />{' '}
                                Repeating ({item?.frequency?.toLocaleLowerCase()})
                              </span>
                            ) : (
                              <Text>One Off</Text>
                            )}
                          </Text>
                        </Box>
                      </Grid>
                    </Box>
                  </Box>
                </Box>
                <Box
                  pad="20px 30px"
                  style={{ borderBottom: `1px dashed ${Theme.PrimaryBorderColor}` }}
                >
                  <Text block size="12px" style={{ fontWeight: '600' }}>
                    Message Title
                  </Text>
                  <Spacer space={5} />
                  <Text size="14px">{item.title}</Text>
                </Box>
              </Box>

              <Box pad="10px">
                <Box pad="0px 20px 10px 10px">
                  {/* <Text block size="16px">
                    Notification Content
                  </Text> */}
                  <Box margin="15px 0 10px 0">
                    <Box pad="10px 0">
                      <Text block size="16px">
                        Message Preview
                      </Text>
                    </Box>
                    <Box
                      pad="5px"
                      margin="10px 0"
                      style={{ border: `0.5px dashed ${Theme.PrimaryBorderColor}` }}
                    >
                      {isWHATSAPP ? (
                        <SpeechBubble>{emailTemplateBody}</SpeechBubble>
                      ) : isSMS ? (
                        <SpeechBubble>{item?.body}</SpeechBubble>
                      ) : (
                        <Text>{ReactHtmlParser(emailTemplateBody ?? '')}</Text>
                      )}
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Grid>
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
};

export default ViewNotificationModal;
