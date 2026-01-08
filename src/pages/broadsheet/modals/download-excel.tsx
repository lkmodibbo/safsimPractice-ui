import {
  Box,
  Button,
  Grid,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Select,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { AssessmentConfigurationDto, ClassLevelDto } from 'generated';
import qs from 'query-string';
import { useMemo, useState } from 'react';
import { SelectOptionType } from 'utils/types';
import { nameOrder, postion } from 'utils/utils';
import useBroadsheetExcelGenerator from '../broadsheets/hooks/useBroadsheetExcelGenerator';
import useClassArmBroadsheetGet from '../broadsheets/hooks/useClassArmBroadsheetGet';
import { sortSubjectArray } from '../utils';

type Props = {
  open: boolean;
  close: () => any;
  column: any[];
  tableData: any[];
  classLevel?: ClassLevelDto;
  assessmentFormat: AssessmentConfigurationDto;
  term: any;
  resultConfigId: string | undefined;
  subjectsOffered: any[] | undefined;
};

const DownloadExcelModal = ({
  open,
  close,
  column,
  tableData,
  classLevel,
  assessmentFormat,
  term,
  resultConfigId,
  subjectsOffered,
}: Props) => {
  const [downloadingExcel, setDownloading] = useState(false);
  const { downloadExcel } = useBroadsheetExcelGenerator();
  const [selectedAssessment, setSelectedAssessment] = useState<SelectOptionType>({
    label: 'ALL',
    value: null,
  });

  const { armId, armName, level, levelId, earlyYears: earlyYearsParam } = qs.parse(location.search);

  const { armBroadSheet, loading, fetchClassArmAssessmentBroadsheet } = useClassArmBroadsheetGet();

  const onFetchResult = async (assessmentId) => {
    setDownloading(true);
    const payload = {
      armId: armId as string,
      classLevelId: levelId as string,
      termId: term?.value as string,
      resultConfigId,
      assessmentId: assessmentId as string,
    };
    const { success, response } = await fetchClassArmAssessmentBroadsheet(payload);
    if (success) {
      const newTableList = response?.student_results?.map((elem, index) => {
        const subjects = elem.subject_results;
        const subjectsObj = {};
        const studentName = nameOrder({ data: elem?.student });

        const validScores: number[] = [];

        if (subjectsOffered && subjects) {
          sortSubjectArray(subjectsOffered, subjects)?.forEach((item, ind) => {
            const score = Number(item?.result?.final_average);
            if (score !== -1 && !isNaN(score)) {
              validScores.push(score);
              subjectsObj[`subject_${ind + 1}`] = score;
            } else {
              subjectsObj[`subject_${ind + 1}`] = undefined;
            }
          });
        }

        const totalScore = validScores.reduce((acc, val) => acc + val, 0);
        const averageScore = validScores.length
          ? parseFloat((totalScore / validScores.length).toFixed(2))
          : undefined;

        return {
          serial_no: ++index,
          admission_no: elem?.student?.student_id,
          full_name: studentName,
          ...subjectsObj,
          total: totalScore,
          average: averageScore,
          position: postion(elem?.result?.position as number),
          grade: elem?.result?.grade,
        };
      });

      // Remove the last column when assessment is not 'ALL'
      const modifiedColumns = column.slice(0, -1);

      downloadExcel({
        fileName: `${safeString(level)} ${safeString(armName)} ${safeString(
          term?.label,
        )} - ${safeString(selectedAssessment?.label)}`,
        column: modifiedColumns,
        tableData: newTableList ?? [],
        classLevel: safeString(level),
        armName: safeString(armName),
        termSession: safeString(term?.label),
        numberOfStudents: newTableList?.length ?? 0,
        classAverage: newTableList?.[0]?.average,
        highestAverage:
          response && 'highest_score' in response
            ? (response.highest_score as string | number)
            : undefined,
        lowestAverage:
          response && 'lowest_score' in response
            ? (response.lowest_score as string | number)
            : undefined,
        broadsheetTitle: `${safeString(level)} ${safeString(armName)} Broadsheet${
          selectedAssessment?.label && selectedAssessment.label !== 'ALL'
            ? ' - ' + selectedAssessment.label
            : ' - ALL Assessments'
        }`,
      });
    }
    setDownloading(false);
  };

  const onDownload = () => {
    switch (selectedAssessment?.label) {
      case 'ALL':
        downloadExcel({
          fileName: `${safeString(level)} ${safeString(armName)} ${safeString(term?.label)}`,
          column,
          tableData,
          classLevel: safeString(level),
          armName: safeString(armName),
          termSession: safeString(term?.label),
          numberOfStudents: tableData?.length ?? 0,
          classAverage: tableData?.[0]?.average,
          broadsheetTitle: `${safeString(level)} ${safeString(armName)} Broadsheet${
            selectedAssessment?.label && selectedAssessment.label !== 'ALL'
              ? ' - ' + selectedAssessment.label
              : ' - ALL Assessments'
          }`,
        });
        break;
      default:
        onFetchResult(selectedAssessment?.value);
        break;
    }
  };

  const assessmentOption = useMemo(() => {
    const list: any[] = [{ label: 'ALL', value: null }];

    assessmentFormat?.assessments_and_breakdowns?.forEach((item) =>
      list.push({ label: item?.assessment?.assessment_name, value: item?.assessment?.id }),
    );

    return list;
  }, [assessmentFormat]);

  const safeString = (val: any) =>
    Array.isArray(val) ? val.filter(Boolean).join(' ') : val ?? undefined;

  return (
    <Modal onClose={close} open={open}>
      <ModalBody width="35vw">
        <ModalClose onClick={close}>×</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <h1>Download Broadsheet Excel</h1>
        </Box>
        <Box pad="10px 30px 20px 30px">
          <p>Please select the Assessment you want to download the broadsheet for:</p>

          <Grid default="repeat()">
            <Select
              placeholder="Select term"
              value={selectedAssessment}
              options={assessmentOption}
              onChange={(e) => setSelectedAssessment(e)}
              width={300}
            />
          </Grid>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button pale onClick={close} color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
            <Button
              color={Theme.PrimaryRed}
              onClick={() => onDownload()}
              progress={downloadingExcel}
              disabled={downloadingExcel}
            >
              Download
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default DownloadExcelModal;
