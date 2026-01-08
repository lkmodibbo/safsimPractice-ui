import {
  Box,
  Button,
  Checkbox,
  Modal,
  ModalBody,
  ModalClose,
  RadioButton,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import usePdfDownload from 'general-hooks/usePdfDownload';
import { TranscriptDto } from 'generated';
import { useEffect, useMemo, useState } from 'react';
import useExcelGenerateTranscript from '../hooks/useExcelGenerateTranscript';
import StudentTranscript from '../studentTranscript';

interface IDownloadModal {
  close: () => void;
  open: boolean;
  groupedData?: {
    session;
    terms;
    class_level;
  }[];
  student;
  schoolInfo;
  subjectDataMap;
  transcript: TranscriptDto[];
}

const DownloadModal = ({
  close,
  open,
  groupedData,
  student,
  schoolInfo,
  subjectDataMap,
  transcript,
}: IDownloadModal) => {
  const [selectedSessions, setSelectedSessions] = useState<string[]>([]);

  // const [selectAll, setSelectAll] = useState(true);

  const selectAll = useMemo(
    () => selectedSessions?.length === groupedData?.length,
    [groupedData?.length, selectedSessions.length],
  );

  const [downloadType, setDownloadType] = useState('pdf');

  const sortedGroupData = useMemo(
    () =>
      groupedData?.sort((a, b) => {
        const startYearA = parseInt(a.session.split('-')[0], 10);
        const startYearB = parseInt(b.session.split('-')[0], 10);
        return startYearA - startYearB;
      }),
    [groupedData],
  );

  useEffect(() => {
    if (open && sortedGroupData && sortedGroupData.length > 0) {
      // Set all sessions as selected by default when modal opens and data is available
      setSelectedSessions(sortedGroupData.map((session) => session.session));
    }
  }, [open, sortedGroupData]);

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e?.target?.checked;
    if (checked && sortedGroupData) {
      setSelectedSessions(sortedGroupData?.map((session) => session.session));
    } else {
      setSelectedSessions([]);
    }
  };

  const handleSessionChange = (sessionName: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e?.target?.checked;
    setSelectedSessions((prevSelected) => {
      if (checked) {
        // Add session only if it's not already present
        if (!prevSelected.includes(sessionName)) {
          return [...prevSelected, sessionName];
        }
        return prevSelected; // Return current state if already included
      } else {
        // Remove session if unchecked
        return prevSelected.filter((session) => session !== sessionName);
      }
    });
  };

  const transcriptFileName = `${student?.surname || ''}_${student?.first_name || ''}_${
    selectedSessions?.join('-') || 'Transcript'
  }`
    .replace(/[^a-zA-Z0-9\-]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '');
  const { componentRef, downloadPdf } = usePdfDownload(transcriptFileName);

  const handlePdfDownload = () => {
    downloadPdf();
  };

  const filteredAndSortedGroupData = useMemo(
    () =>
      sortedGroupData
        ?.filter((sessionData) => selectedSessions?.includes(sessionData.session))
        ?.sort((a, b) => {
          const startYearA = parseInt(a.session.split('-')[0], 10);
          const startYearB = parseInt(b.session.split('-')[0], 10);
          return startYearA - startYearB;
        }),
    [sortedGroupData, selectedSessions],
  );

  const { downloadExcelTranscript } = useExcelGenerateTranscript({
    student,
    transcript,
    filteredAndSortedGroupData,
  });

  const handleExcelDownload = () => {
    downloadExcelTranscript();
  };

  const handleClose = () => {
    close();
  };

  const handleDownload = () => {
    if (downloadType === 'pdf') {
      handlePdfDownload();
    } else if (downloadType === 'excel') {
      handleExcelDownload();
    }

    close();
  };

  return (
    <>
      <Modal onClose={handleClose} open={open}>
        <ModalBody width="444px" height="100%" style={{ backgroundColor: '#fff' }}>
          <ModalClose onClick={handleClose}>&times;</ModalClose>
          <Box pad="24px">
            <Text bold size="18px">
              Download Transcript
            </Text>
            <Box style={{ display: 'flex', flexDirection: 'column' }}>
              ,
              <Text bold size="14px">
                Select Session
              </Text>
              <Text style={{ width: '70%', marginTop: '8px' }}>
                Pick the session(s) you want to appear on the transcript when downloaded
              </Text>
            </Box>
            <Box style={{ margin: '8px 0px' }}>
              <Checkbox
                label={
                  <Box>
                    <Text>All sessions</Text>
                  </Box>
                }
                checked={selectAll}
                onChange={handleSelectAll}
              />
              {sortedGroupData?.map((session, index) => {
                return (
                  <Checkbox
                    label={
                      <Box>
                        <Text>{session?.session}</Text>
                      </Box>
                    }
                    checked={selectedSessions?.includes(session?.session)}
                    onChange={(e) => handleSessionChange(session?.session, e)}
                  />
                );
              })}
            </Box>
            <Box pad="22px 0">
              <Text block bold uppercase size="0.9em">
                Select a download method <span style={{ color: Theme.PrimaryRed }}>*</span>{' '}
              </Text>
              <RadioButton
                onClick={() => setDownloadType('pdf')}
                checked={downloadType === 'pdf' ? true : false}
                label="PDF"
                elevate="high"
                name="pdf"
              />
              <RadioButton
                onClick={() => setDownloadType('excel')}
                checked={downloadType === 'excel' ? true : false}
                label="Excel"
                elevate="high"
                name="excel"
              />
            </Box>
            <Box
              pad="0 20px 0 0"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
            >
              <Button onClick={handleClose} fontColor="black" color="#D8D8E3">
                Cancel
              </Button>

              <Button
                color={Theme.PrimaryFontColor}
                disabled={selectedSessions.length === 0 || !downloadType}
                onClick={handleDownload}
              >
                Download Transcript
              </Button>
            </Box>
          </Box>
        </ModalBody>
      </Modal>
      <div ref={componentRef}>
        <StudentTranscript
          student={student}
          schoolInfo={schoolInfo}
          groupedData={groupedData}
          subjectDataMap={subjectDataMap}
          selectedSessions={selectedSessions}
          transcript={transcript}
        />
      </div>
    </>
  );
};

export default DownloadModal;
