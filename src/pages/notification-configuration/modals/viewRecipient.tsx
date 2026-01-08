import {
  Box,
  FlexiPagination,
  Grid,
  Loader,
  Modal,
  ModalBody,
  ModalClose,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import moment from 'moment';
import { Fragment, useEffect, useState } from 'react';

import EmptyRecord from 'assets/empty_exam.svg';
import useEmailTemplateGet from 'general-hooks/useEmailTemplateGet';
import useWhatsappTemplateGet from 'general-hooks/useWhatsappTemplateGet';
import { MessageDto, MessageTemplateResponse } from 'generated';

import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import { useDeliveryReportGet } from '../hooks/useNotification.service';
import { renderChannelList, renderNotificationStatus } from '../style';

type IViewRecipientModalProps = {
  open: boolean;
  item: MessageDto;
  onClose: () => void;
};

const InfoText = ({ label, value }: { label: string; value: any | undefined }): JSX.Element => {
  return (
    <Box pad="10px">
      <Text>{label}</Text> <br />
      <Text>{value}</Text>
    </Box>
  );
};

const ViewRecipientModal = (props: IViewRecipientModalProps): JSX.Element => {
  // state props recieved
  const { open, item } = props;

  // Dispatch props recieved
  const { onClose } = props;

  const { whatsAppTemplateList, loadingWhatsAppTemplate } = useWhatsappTemplateGet();
  const { emailTemplates, loadingEmailTemplate } = useEmailTemplateGet();

  const {
    isLoading,
    deliveryContent,
    totalElements,
    page,
    limit,
    setOffset,
    setLimit,
    pageOptions,
  } = useDeliveryReportGet({
    messageId: item.id,
    batchId: item.batch_id,
  });

  const [isTemplate, setIsTemplate] = useState<MessageTemplateResponse>({});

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

  return (
    <Fragment>
      <Modal onClose={onClose} open={open} style={{ padding: '0' }}>
        <ModalBody
          width="70vw"
          height="100vh"
          style={{ height: '100vh', margin: '0 0 0 auto', borderRadius: '0' }}
        >
          <ModalClose onClick={onClose}>&times;</ModalClose>
          <Box pad="20px">
            <Text block size="18px">
              Delivery Report
            </Text>
          </Box>
          <Box style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }} pad="20px">
            <InfoText label="Message Title" value={item.title} />
            <Grid pad="10px" default="repeat(2, 1fr)" md="repeat(2, 1fr)" sm="1fr">
              <InfoText label="Type" value={item.type} />
              <InfoText label="Channel" value={item.channels && renderChannelList(item.channels)} />
              <InfoText label="Template" value={isTemplate?.id} />
            </Grid>
          </Box>
          <Box pad="10px 0">
            {isLoading ? (
              <Box>
                <Loader color={Theme.PrimaryColor} section />
              </Box>
            ) : (
              <>
                {deliveryContent.length ? (
                  <>
                    <Table
                      striped
                      cellPad="8px 10px"
                      style={{
                        paddingBottom: '100px',
                        marginBottom: '-150px',
                      }}
                    >
                      <table>
                        <thead>
                          <tr>
                            <th>Recipient Name</th>
                            <th>Recipient</th>
                            <th>Status</th>
                            <th>Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {deliveryContent.map((report, index) => {
                            return (
                              <tr key={index}>
                                <td>
                                  <Box>
                                    <Text>
                                      {' '}
                                      {report?.recipient?.full_name
                                        ? report?.recipient?.full_name
                                        : 'Unknown Recipient'}
                                    </Text>
                                    <br />
                                    {report?.recipient?.id && (
                                      <Text size="10px" color={Theme.PrimaryBlue}>
                                        {' '}
                                        #{report?.recipient?.id}{' '}
                                      </Text>
                                    )}
                                  </Box>
                                </td>
                                <td>
                                  <Text> {report?.to ? report?.to : '--'} </Text>
                                </td>
                                <td>
                                  <Text>
                                    {' '}
                                    {report?.status &&
                                      renderNotificationStatus(report?.status)}{' '}
                                  </Text>
                                </td>
                                <td>
                                  <Text> {moment(report?.date_sent).format('ll')} </Text>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </Table>
                    <Box pad="20px" margin="40px 0 0 0">
                      <FlexiPagination
                        pageCounts={pageOptions}
                        itemsDisplayed
                        total={totalElements}
                        pageSize={limit}
                        onChange={(page) => setOffset(page - 1)}
                        changePageSize={({ value }) => setLimit(value)}
                        current={page}
                      />
                    </Box>
                  </>
                ) : (
                  <CustomEmptyState
                    image={EmptyRecord}
                    title="No report found."
                    info={`There are currently no report for this notification.`}
                  />
                )}
              </>
            )}
          </Box>
        </ModalBody>
      </Modal>
    </Fragment>
  );
};

export default ViewRecipientModal;
