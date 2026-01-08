import {
  Avatar,
  Box,
  Button,
  Grid,
  Loader,
  Modal,
  ModalBody,
  Select,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import EmptyStateImg from 'assets/classEmptyState.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import { GradeBookLayout } from 'pages/safsims-configuration/classArmProfile/styles';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useReactToPrint } from 'react-to-print';
import { getSubjectResultStart } from 'redux/subjects/actions';
import { selectResultLoading, selectSubjectResult } from 'redux/subjects/selectors';
import styled from 'styled-components';
import { nameOrder, postion } from 'utils/utils';
import PrintHeader from './../../../broadsheet/broadsheets/printHeader';

const PrintSubjectResult = styled.div`
  display: none;

  @media print {
    display: block;
    width: 90%;
    & table {
      font-size: 8px;

      & thead {
        & tr {
          & th {
            padding-top: 3px;
            padding-bottom: 3px;
          }
        }
      }

      & tbody {
        & tr {
          & td {
            padding-top: 3px;
            padding-bottom: 3px;
          }
        }
      }
    }

    margin: 10px auto;
    & .school-info {
      display: grid;
      grid-template-columns: auto max-content;
      align-items: flex-end;
      padding: 20px;
      & .school-info-left img {
        max-height: 80px;
        display: block;
        margin-bottom: 10px;
      }
      & .school-info-right {
        text-align: right;
      }
    }
  }
`;

const SubjectResult = ({
  open,
  close,
  armId,
  armName,
  termId,
  subjectsList,
  classLevelId,
  classLevelCode,
  subResult,
}) => {
  const subjectOptions = useMemo(
    () =>
      subjectsList.map((data) => {
        return {
          label: data.subject_name,
          value: data.subject_code,
          short_name: data.short_name,
        };
      }),
    [subjectsList],
  );
  const [selectedSubject, setSelectedSubject] = useState('');
  const [subjectCode, setSubjectCode] = useState('');
  const dispatch = useDispatch();
  const loading = useSelector(selectResultLoading);
  const subjectResultData = useSelector(selectSubjectResult);

  useEffect(() => {
    dispatch(getSubjectResultStart(termId, classLevelId, armId, subjectCode));
  }, [subjectCode, selectedSubject, termId, dispatch, classLevelId, armId]);

  useEffect(() => {
    if (!subResult) {
      setSelectedSubject('');
    } else if (subjectOptions?.length > 0 && subResult) {
      setSelectedSubject(subjectOptions?.[0].short_name);
      setSubjectCode(subjectOptions?.[0].value);
    }
  }, [subResult, subjectOptions]);

  const onChangeSubject = (e) => {
    setSelectedSubject(e.short_name);
    setSubjectCode(e.value);
  };

  const { group_assessment_definition, subject_results } = subjectResultData;

  const assessmentTableHeader = group_assessment_definition?.assessment_definitions?.sort(
    (a, b) => {
      return a.display_order - b.display_order;
    },
  );

  const componentRef = useRef();
  const handlePrint = useReactToPrint({
    content: () => componentRef.current || null,
  });

  return (
    <Modal open={open} onClose={close} center={false}>
      <ModalBody>
        <GradeBookLayout>
          <div className="gb_header" style={{ backgroundColor: `${Theme.PrimaryFontColor}` }}>
            <Text size="18px" block>
              <i className="saf-book-saved" /> SUBJECT RESULT{' '}
            </Text>
            <div className="gb_icon" onClick={close}>
              &times;
            </div>
          </div>
          <Box pad="20px" className="gb_current">
            <Box pad="10px 0">
              <Grid default="auto max-content" md="auto max-content" lr="auto max-content" sm="1fr">
                <Box pad="10px 20px" vAlign>
                  <Text
                    size="14px"
                    color={Theme.PrimaryColor}
                    bold
                  >{`${classLevelCode} ${armName}:`}</Text>
                  &nbsp;
                  <Text size="14px" bold>
                    {' '}
                    {selectedSubject}{' '}
                  </Text>
                </Box>
                <Grid default="" style={{ alignItems: 'center' }}>
                  <Box display="flex" style={{ alignItems: 'center' }}>
                    <Text bold style={{ margin: '0 10px 0 0' }}>
                      Subject{' '}
                    </Text>
                    <Select
                      spaceleft
                      options={subjectOptions}
                      onChange={(e) => onChangeSubject(e)}
                    />
                  </Box>
                </Grid>
              </Grid>
            </Box>
            <Box className="gb_ass_box">
              <Grid default="auto max-content" md="auto max-content" lr="auto max-content" sm="1fr">
                <Box />
                <Box pad="10px 20px" align="right">
                  <Button
                    onClick={handlePrint}
                    disabled={!subject_results?.length || loading}
                    pale
                    iconLeft={<i className="saf-import" style={{ fontSize: '16px' }} />}
                  >
                    Print Report
                  </Button>
                </Box>
              </Grid>

              <PrintSubjectResult ref={componentRef}>
                <PrintHeader />
                <Box align="center">
                  <Box margin="5px 0">
                    <Text bold size="15px">
                      Subject Result
                    </Text>
                  </Box>
                  <Box display="flex" margin="5px 0">
                    <Box align="center" margin="0 50px 0 0">
                      <Text bold>Class: </Text>
                      <Text>{`${classLevelCode || ''} ${armName === '.' ? '' : armName}`}</Text>
                    </Box>
                    <Box align="center" margin="0 50px 0 0">
                      <Text bold>Subject: </Text>
                      <Text>{selectedSubject}</Text>
                    </Box>
                  </Box>
                </Box>

                <Table striped cellPad="12px 15px">
                  <table>
                    <thead>
                      <tr>
                        <th>S/NO</th>
                        <th>Admission No.</th>
                        <th>Students</th>
                        {assessmentTableHeader?.map((elem, index) => (
                          <th key={index}> {elem.assessment_name} </th>
                        ))}
                        <th>Total</th>
                        <th>Grade</th>
                        <th>Position</th>
                        <th>Comments</th>
                      </tr>
                    </thead>
                    <tbody>
                      {subject_results &&
                        subject_results.map((elem, index) => {
                          const assessment = elem.subject_result?.assessment_results;
                          const result = elem.subject_result.result;
                          return (
                            <tr key={index}>
                              <td>{index + 1}</td>
                              <td>{elem.student?.student_id}</td>
                              <td>{nameOrder({ data: elem.student })}</td>
                              {assessmentTableHeader?.map((assHeader, assIndex) => {
                                const studentScore =
                                  assessment?.find(
                                    (item) => item?.result?.assessment_id === assHeader?.id,
                                  )?.result?.score ?? '';
                                return (
                                  <td key={`${index}-${assIndex}`}>
                                    <Text>{studentScore}</Text>
                                  </td>
                                );
                              })}
                              <td>{result.final_average}</td>
                              <td>{result.grade}</td>
                              <td>{postion(result.position)}</td>
                              <td>
                                {elem.subject_result?.subject_comment?.length
                                  ? elem.subject_result.subject_comment
                                  : '---'}
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </Table>
              </PrintSubjectResult>

              <div className="gb_ass_scroll">
                {loading ? (
                  <Loader color={Theme.PrimaryColor} section />
                ) : !subject_results?.length ? (
                  <Box>
                    <CustomEmptyState
                      image={EmptyStateImg}
                      title={
                        selectedSubject?.length
                          ? `No results available for ${selectedSubject}`
                          : 'Select a subject'
                      }
                    />
                  </Box>
                ) : (
                  <table className="gb_ass_table">
                    <thead>
                      <tr>
                        <th style={{ textAlign: 'left', padding: '15px' }}>Students</th>
                        {assessmentTableHeader?.map((elem) => (
                          <>
                            <th> {elem.assessment_name} </th>
                          </>
                        ))}
                        <th>TOTAL</th>
                        <th>Grade</th>
                        <th>Position</th>
                        <th>Comments</th>
                      </tr>
                    </thead>
                    <tbody>
                      {subject_results &&
                        subject_results.map((elem, index) => {
                          const assessment = elem.subject_result?.assessment_results;
                          const result = elem.subject_result.result;
                          return (
                            <tr key={index}>
                              <td style={{ padding: '10px' }}>
                                <Box display="inline-flex" style={{ alignItems: 'center' }}>
                                  <Avatar
                                    src=""
                                    name={nameOrder({ data: elem.student })}
                                    size="30px"
                                    round
                                  />
                                  <Box style={{ marginLeft: '10px' }}>
                                    <Text block>{nameOrder({ data: elem.student })}</Text>
                                    <Text size="10px" color={Theme.PrimaryGrey}>
                                      {' '}
                                      {elem.student?.student_id}{' '}
                                    </Text>
                                  </Box>
                                </Box>
                              </td>

                              {assessmentTableHeader?.map((assHeader, assIndex) => {
                                const studentScore =
                                  assessment?.find(
                                    (item) => item?.result?.assessment_id === assHeader?.id,
                                  )?.result?.score ?? '';
                                return (
                                  <td key={`${index}-${assIndex}`} style={{ textAlign: 'center' }}>
                                    <Text>{studentScore}</Text>
                                  </td>
                                );
                              })}

                              <td style={{ textAlign: 'center' }}>
                                <Text bold size="14px">
                                  {result.final_average}
                                </Text>
                              </td>
                              <td style={{ textAlign: 'center' }}>
                                <Text>{result.grade}</Text>
                              </td>
                              <td style={{ textAlign: 'center' }}>
                                <Text>{postion(result.position)}</Text>
                              </td>
                              <td style={{ padding: '10px' }}>
                                <Text>
                                  {elem.subject_result?.subject_comment?.length
                                    ? elem.subject_result.subject_comment
                                    : '---'}
                                </Text>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                )}
              </div>
            </Box>
          </Box>
        </GradeBookLayout>
      </ModalBody>
    </Modal>
  );
};

export default SubjectResult;
