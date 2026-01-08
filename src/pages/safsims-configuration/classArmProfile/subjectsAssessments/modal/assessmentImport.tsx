import {
  Box,
  Button,
  Grid,
  Modal,
  ModalBody,
  ModalFooter,
  Notify,
  Select,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import InforBubble from 'components/alert/InforBubble';
import StatusIndicator from 'components/statusIndicator';
import { Theme } from 'config/theme';
import ExcelJS from 'exceljs';
import { AssessmentBreakdownDto, AssessmentConfigurationDto } from 'generated';
import { FC, useEffect, useMemo, useState } from 'react';
import { SelectOptionType } from 'utils/types';
import { CsvFile } from '../components/csvFile';
import useUploadScore from '../hooks/useScoreUpload';
import ConfirmModal from './confirmModal';

type statusMap = {
  null: string;
  true: string;
  false: string;
};

type MProps = {
  open: boolean;
  assessmentConfig: AssessmentConfigurationDto;
  students: any[];
  classInfo: any;
  selectedSubject: any;
  close: () => void;
  scoreSaveCallback: () => void;
};

const statusColorMap: statusMap = {
  null: Theme.PrimaryGrey,
  true: Theme.PrimaryRed,
  false: Theme.PrimaryGreen,
};

const TargetFiled = ({
  breakdownConfig,
  itemIndex,
  setTargetFiled,
}: {
  breakdownConfig: AssessmentBreakdownDto[];
  itemIndex: number;
  setTargetFiled: (value: SelectOptionType, itemIndex: number) => void;
}) => {
  const [selectedField, setSelectedField] = useState<SelectOptionType | undefined>(undefined);
  return (
    <Select
      style={{ width: '100%' }}
      placeholder="Select Target Filed"
      value={selectedField}
      options={breakdownConfig?.map((item: AssessmentBreakdownDto) => {
        return {
          label: `${item?.assessment_breakdown_name}`,
          value: item,
        };
      })}
      isClearable
      onChange={(e) => {
        setSelectedField(e);
        setTargetFiled(e, itemIndex);
      }}
    />
  );
};

const AssessmentImport: FC<MProps> = ({
  open,
  assessmentConfig,
  students,
  classInfo,
  selectedSubject,
  close,
  scoreSaveCallback,
}) => {
  const [scoreSheetFile, setScoreSheetFile] = useState<any>(null);
  const [assessmentHeaders, setAssessmentHeaders] = useState<
    {
      columnName: string;
      targetField: AssessmentBreakdownDto | undefined;
      hasScore: boolean | null;
    }[]
  >([]);
  const [assessment, setAssessment] = useState<any>(null);
  const [assessmentBreakdown, setAssessmentBreakdown] = useState<any>(undefined);
  const [breakdownConfig, setBreakdownConfig] = useState<AssessmentBreakdownDto[]>([]);
  const [assessmentWithScores, setAssessmentWithScore] = useState<string[]>([]);
  const [confirmModal, setOpenConfirmModal] = useState<boolean>(false);

  const { arm, class_level: classLevel, term } = classInfo;

  const { loading, response, uploadScores } = useUploadScore();

  const filteredBreakdownConfig = useMemo(() => {
    return breakdownConfig?.filter((item) => {
      const itemId = item?.id ?? '';
      return !assessmentHeaders?.some((header) => header?.targetField?.id === itemId);
    });
  }, [assessmentHeaders, breakdownConfig]);

  useEffect(() => {
    const selectedSubjectAssessment = students
      ?.map((x) => x?.subjects?.filter(({ id }) => id === selectedSubject.id))
      ?.map((a) => [...a?.map((b) => b.assessments)]);

    const groupAssess = selectedSubjectAssessment
      .reduce((acc, arr) => {
        acc.push(...arr);

        return acc;
      }, [])
      .reduce((acc, arr) => {
        arr?.forEach((elem) => {
          const assessmentId = elem?.id;
          if (!acc[assessmentId]) {
            acc[assessmentId] = [...elem?.breakdown];
          } else {
            acc[assessmentId].push(...elem?.breakdown);
          }
        });
        return acc;
      }, {});

    const groupBreakdown = Object.values(groupAssess)
      .flat()
      .reduce((acc: any, arr: any) => {
        const breakdownId = arr?.id;
        if (!acc[breakdownId]) {
          acc[breakdownId] = [arr];
        } else {
          acc[breakdownId].push(arr);
        }
        return acc;
      }, {});

    setAssessment(groupAssess);
    setAssessmentBreakdown(groupBreakdown);
  }, [selectedSubject.id, students]);

  useEffect(() => {
    const breakdownConfig =
      assessmentConfig?.assessments_and_breakdowns?.reduce((acc: AssessmentBreakdownDto[], arr) => {
        arr?.breakdowns?.forEach((elem) => {
          acc.push(elem);
        });
        return acc;
      }, []) ?? [];

    setBreakdownConfig(breakdownConfig);
  }, [assessmentConfig]);

  const handleConfirmModal = () => {
    setOpenConfirmModal((open) => !open);
  };

  const handleUpload = () => {
    const isValidTargetFiled = !!assessmentHeaders.find(
      (item) => typeof item.targetField === 'undefined',
    );

    if (isValidTargetFiled === true) {
      Notify('All target field are required', { status: 'error' });
      return;
    }

    if (assessmentHeaders.length < 1) {
      Notify('Failed to import file with empty scores', { status: 'error' });
      return;
    }

    const fieldWithScore: string[] = assessmentHeaders
      ?.filter((item) => item?.hasScore === true)
      .map((item) => item?.targetField?.assessment_breakdown_name as string);

    if (fieldWithScore.length > 0) {
      setAssessmentWithScore(fieldWithScore);
      handleConfirmModal();
    } else {
      onSumbmit();
    }
  };

  const handleCallbacks = () => {
    scoreSaveCallback();
    handleConfirmModal();
    close();
  };

  const onSumbmit = async () => {
    const assessmentList = assessmentHeaders?.map((item) => item?.targetField);

    const groupBreakdown = assessmentList?.reduce<{ [key: string]: AssessmentBreakdownDto[] }>(
      (acc, arr) => {
        const assessmentId = arr?.assessment_id;
        if (assessmentId && !acc[assessmentId]) {
          acc[assessmentId] = [arr];
        } else if (assessmentId) {
          acc[assessmentId].push(arr);
        }
        return acc;
      },
      {},
    );

    const assessment_list = Object.values(groupBreakdown).map((item) => {
      return {
        assessment_breakdown_list: item?.map((item) => {
          return {
            id: item?.id,
            sub_breakdown_scores:
              item?.sub_assessment_breakdown_dtos?.map((subItem) => {
                return {
                  id: subItem?.id,
                  max_score: subItem?.max_score,
                  name: subItem?.name,
                  sub_breakdown_order: subItem?.order,
                };
              }) || [],
          };
        }),
      };
    });

    const params = {
      term_id: term.term_id,
      class_level_id: classLevel.id,
      arm_id: arm.id,
      subject_id: selectedSubject.id,
      assessment_list,
    };

    const request = new Blob([JSON.stringify(params)], { type: 'application/json' });
    const formData = new FormData();
    formData.append('file', scoreSheetFile);
    formData.append('request', request);

    uploadScores({
      payload: formData,
      callback: handleCallbacks,
    });
  };

  const handleFile = (e) => {
    e.stopPropagation();

    const file = e.target.files[0];
    const isLt2M = file.size / 1024 / 1024 < 2.5;

    if (!isLt2M) {
      Notify('File must be smaller than 2.5MB!', { status: 'error' });
      return;
    }

    const workbook = new ExcelJS.Workbook();
    const reader = new FileReader();

    reader.onload = async (e) => {
      const buffer = e?.target?.result;

      if (buffer instanceof ArrayBuffer) {
        await workbook.xlsx.load(buffer);

        const worksheet = workbook.getWorksheet(1);

        const headers: ExcelJS.CellValue[] = [];
        const firstRecord: ExcelJS.CellValue[] = [];

        const headerRow = worksheet?.getRow(6);

        headerRow?.eachCell({ includeEmpty: true }, (cell, colNumber) => {
          if (cell.isMerged && cell.address !== cell.master.address) {
            return;
          }

          headers.push(cell?.value);
        });

        const dataRow = worksheet?.getRow(8);
        dataRow?.eachCell({ includeEmpty: true }, (cell, colNumber) => {
          if (cell.isMerged && cell.address !== cell.master.address) {
            return;
          }

          firstRecord.push(cell.value);
        });

        const extractText = (val) => {
          if (!val) return null;
          if (val.richText) return val.richText.map((t) => t.text).join('');
          return val;
        };

        const rawAssessmentHeaders = headers.slice(2);

        const validDataCount = firstRecord.slice(2).length;
        const finalHeaders = rawAssessmentHeaders.slice(0, validDataCount);

        const newAssessmentHeaders = finalHeaders.map((item) => ({
          columnName: extractText(item),
          targetField: undefined,
          hasScore: null,
        }));

        setAssessmentHeaders(newAssessmentHeaders);
      } else {
        Notify('Failed to load file', { status: 'error' });
      }
    };

    reader.readAsArrayBuffer(file);

    setScoreSheetFile(file);
  };

  const handleTargetFiledChange = (value: SelectOptionType, itemIndex: number) => {
    const updatedAssessmentHeaders = [...assessmentHeaders];
    const hasScore = !!assessmentBreakdown[value?.value?.id]?.find(
      (item) => parseInt(item?.student_score) > 0,
    );
    updatedAssessmentHeaders[itemIndex] = {
      ...updatedAssessmentHeaders[itemIndex],
      targetField: value?.value,
      hasScore,
    };

    setAssessmentHeaders(() => updatedAssessmentHeaders?.filter((item) => item));
  };

  return (
    <Modal onClose={close} center={false} open={open}>
      <ModalBody width="60vw" style={{ background: Theme.PrimaryWhite }}>
        <Box pad="30px">
          <Grid
            default="1fr"
            md="1fr"
            lr="1fr"
            sm="1fr"
            style={{ gridGap: 0, marginBottom: '10px' }}
          >
            <Text size="16px" style={{ fontWeight: 600 }}>
              Import subject assessment score
            </Text>
            <Text size="14px" style={{ fontWeight: 400 }}>
              Map your assessment to those on our system
            </Text>
          </Grid>

          {!scoreSheetFile ? (
            <>
              <Box pad="30px 0 0 0">
                <InforBubble
                  icon="demo-icon saf-info-circle"
                  color="#1018280A"
                  header={
                    <Text size="14px" style={{ fontWeight: 600 }}>
                      Upload excel file used to fill out assessment{' '}
                    </Text>
                  }
                  info={
                    <Text size="12px" style={{ fontWeight: 400 }}>
                      This excel file is the empty score sheet you downloaded eariler
                    </Text>
                  }
                />
              </Box>
              <Box pad="25px 0">
                <CsvFile onChange={handleFile} />
              </Box>
            </>
          ) : (
            <Grid default="1fr" md="1fr" lr="1fr" sm="1fr" style={{ gridGap: 0 }}>
              <Box style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Grid default="max-content max-content max-content">
                  <StatusIndicator color={Theme.PrimaryGrey} label={'-Standby'} />
                  <StatusIndicator color={Theme.PrimaryGreen} label={'-Good to go'} />
                  <StatusIndicator color={Theme.PrimaryRed} label={'-Already has data'} />
                </Grid>
              </Box>
              <Table cellPad="5px 10px">
                <table>
                  <thead>
                    <tr>
                      <th>Your spreadsheet</th>
                      <th>Target Field</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {assessmentHeaders.map((item, index) => {
                      return (
                        <tr key={index}>
                          <td>
                            <Grid
                              default="1fr max-content"
                              md="1fr max-content"
                              lr="1fr max-content"
                              sm="1fr max-content"
                            >
                              <Text>{item?.columnName}</Text>
                              <i className="demo-icon saf-arrow-right-1"></i>
                            </Grid>
                          </td>
                          <td>
                            <TargetFiled
                              itemIndex={index}
                              breakdownConfig={filteredBreakdownConfig}
                              setTargetFiled={handleTargetFiledChange}
                            />
                          </td>
                          <td width="5%">
                            <StatusIndicator
                              color={statusColorMap[String(item?.hasScore) as keyof statusMap]}
                              label=""
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </Table>
            </Grid>
          )}
        </Box>
        <ConfirmModal
          isOpen={confirmModal}
          onClose={handleConfirmModal}
          title="Warning!!!"
          assessment={assessmentWithScores.join(', ')}
          isLoading={loading}
          onSubmit={() => onSumbmit()}
        />
        <ModalFooter style={{ background: Theme.PrimaryWhite }}>
          <Box pad="20px" align="right">
            <Button
              pale
              color="rgba(0,0,0,0)"
              onClick={() => {
                close();
                setScoreSheetFile(null);
              }}
              fontColor={Theme.PrimaryGrey}
            >
              Cancel
            </Button>
            <Button
              color={Theme.PrimaryColor}
              progress={loading}
              disabled={!scoreSheetFile || loading}
              onClick={() => handleUpload()}
            >
              Import Assessment
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default AssessmentImport;
