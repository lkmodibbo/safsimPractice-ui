import {
  Avatar,
  Box,
  Button,
  Grid,
  Loader,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Text,
} from '@flexisaf/flexibull2';
import { DatePicker } from 'components/datepicker/CustomDatepicker';
import { Theme } from 'config/theme';
import moment from 'moment';
import { lighten } from 'polished';
import { useEffect, useState } from 'react';
import { useWhatsAppReport } from '../hooks/useWhatsAppReport';

import ReactHtmlParser from 'react-html-parser';

import Empty_Paper from 'assets/emtyp_result.svg';
import { CustomEmptyState } from 'components/EmptyState';

type WhatsAppReportModalProps = {
  open: string | boolean;
  close: () => void;
  subjectId: string;
  classLevelId: string;
  termId: string;
  armId: string;
};

const dateFormat = 'YYYY-MM-DD';

export const WhatsAppReportModal = ({
  open,
  close,
  subjectId,
  classLevelId,
  termId,
  armId,
}: WhatsAppReportModalProps) => {
  const [selectedDate, setSelectedDate] = useState(moment());

  // ######   S T A R T  :  W H A T S A P P    R E P O R T   L O G I C
  const {
    loadingFetch,
    studentWhatsAppReport,
    fetchStudentWhatsAppReport,
    loadingSave,
    postStudentWhatsAppReportToParent,
  } = useWhatsAppReport();
  useEffect(() => {
    if (armId && classLevelId && selectedDate && subjectId && termId && open) {
      const payload = {
        classLevelId: classLevelId,
        date: selectedDate?.format(dateFormat),
        subjectId: subjectId,
        termId: termId,
        armId: armId,
      };
      fetchStudentWhatsAppReport(payload);
    }
  }, [armId, classLevelId, fetchStudentWhatsAppReport, open, selectedDate, subjectId, termId]);

  const onSendReport = async () => {
    const payload = {
      classLevelId: classLevelId,
      date: selectedDate?.format(dateFormat),
      subjectId: subjectId,
      termId: termId,
      armId: armId,
    };

    const { success } = await postStudentWhatsAppReportToParent(payload);
    if (success) {
      close();
    }
  };

  // ######   E N D  :  W H A T S A P P    R E P O R T   L O G I C

  return (
    <Modal open={open} onClose={close}>
      <ModalBody width="880px">
        <ModalClose onClick={close} style={{ color: '#fff', top: '4px', right: '5px' }}>
          &times;
        </ModalClose>
        <Box pad="30px">
          <Box>
            <DatePicker
              label="Date in Review"
              value={selectedDate}
              onChange={(value) => setSelectedDate(value)}
            />
          </Box>
        </Box>
        <Box pad="35px 10px 20px 10px" style={{ background: '#FFF' }}>
          {loadingFetch ? (
            <Box align="center">
              <Loader />
            </Box>
          ) : (
            <>
              {studentWhatsAppReport?.map((item) => {
                return (
                  <Grid
                    default="40px auto"
                    md="40px auto"
                    sm="40px auto"
                    key={item?.student?.id}
                    style={{ margin: '10px 0' }}
                  >
                    <Box>
                      <Avatar src={item?.student?.profile_pic} name={''} size="30px" round />
                    </Box>
                    <Box
                      pad="10px"
                      style={{
                        border: `0.5px solid ${lighten(0.05, Theme.PrimaryBlue)}`,
                        background: lighten(0.2, Theme.PrimaryBlue),
                        width: 'max-content',
                        maxWidth: '350px',
                        borderRadius: Theme.PrimaryRadius,
                      }}
                    >
                      <Text block>{item?.message ? ReactHtmlParser(item?.message) : null}</Text>
                    </Box>
                  </Grid>
                );
              })}

              {studentWhatsAppReport?.length < 1 && (
                <Box>
                  <CustomEmptyState
                    image={Empty_Paper}
                    title="No record to view"
                    info="Please select the date from the input field above to preview records of the selected date."
                  />
                </Box>
              )}
            </>
          )}
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button pale color="rgba(0,0,0,0)" onClick={close} fontColor={Theme.PrimaryGrey}>
              Close
            </Button>
            <Button
              color={Theme.PrimaryGreen}
              disabled={loadingSave || studentWhatsAppReport?.length < 1}
              loading={loadingSave}
              onClick={() => onSendReport()}
            >
              <i className="saf-whatsapp" />
              Send Report
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};
