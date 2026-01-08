/* eslint-disable @typescript-eslint/no-unused-expressions */
import {
  Avatar,
  Box,
  Button,
  Grid,
  Modal,
  ModalBody,
  ModalFooter,
  Select,
  Spacer,
  StatusIndicator,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import PermissionChecker from 'components/permissionChecker';
import { Theme } from 'config/theme';
import { transparentize } from 'polished';
import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { select_safsims_results_approval } from 'redux/privileges/selectors';
import { nameOrder, postion } from 'utils/utils';

type Props = {
  open: boolean;
  close(): void;
  handleRecallModal?(): void;
  handleSubjectScoreApproval?(status: boolean, studentId: string | undefined): void;
  results: any | undefined;
  allStudentsResult?: any[];
  cumulative?: boolean;
  termId: string;
  configurations: any[];
  reportTemplate?: any[];
  approvalButtonLoader?: boolean;
  configId: configObj;
  setConfigId: (val: configObj) => void;
  levelId?: string;
  armId?: any;
};

type configObj = {
  label?: string;
  value?: string;
  reportId?: string;
  template_data?: any;
  id?: string;
};

const BreakDown = ({
  open,
  close,
  results,
  termId,
  configurations,
  reportTemplate,
  cumulative,
  approvalButtonLoader,
  handleSubjectScoreApproval,
  handleRecallModal,
  configId,
  setConfigId,
  levelId,
  armId,
}: Props) => {
  const userCanApproveResult = useSelector(select_safsims_results_approval);

  // allStudentsResult is an array containing the results of all students
  // results is an array of the particlar students's result being displayed

  const studentName = nameOrder({ data: results?.student });
  const url = `/student-report?studentId=${results?.student?.id}&termId=${termId}${
    armId ? `&armId=${armId}` : ''
  }&configId=${configId?.value}&reportId=${configId?.reportId}&studentName=${encodeURIComponent(
    studentName,
  )}`;
  const cumulativeParam = cumulative ? '&cumulative=true' : '';
  const finalUrl = url + cumulativeParam;

  // Calculate Group Subject logic
  const resultList = useMemo(() => {
    const subjectResultList: any = [];
    const groupedSubjectId: any = [];

    const subjectResult = results?.subject_results ?? [];

    // loop through the subject Group Array
    results?.subject_group_results?.forEach((sgr) => {
      const requireSubjectWeight = sgr?.subject_group?.requires_subject_weight;
      const existList: any = []; // list of all subject id that exist in subject group and is also in the subject result list.
      const resultList: any[] = []; // // list of all subject result obj that exist in subject group and is also in the subject result list.

      // Locate the group subject list from.
      const groupList =
        results?.subject_groups?.find((item) => item?.id === sgr?.subject_group?.id) ?? {};

      // Loop the subject to locate their respecive result data.
      groupList?.subjects?.forEach((s) => {
        const resultIndex = subjectResult?.findIndex((sr) => sr?.subject_id === s?.id);
        // Check if the grouped subject has result in the student individual subject result list
        if (resultIndex > -1) {
          existList.push(subjectResult[resultIndex]?.subject_id); // Add to subject group display ignore list
          resultList.push(subjectResult[resultIndex]); // Add to subject result list
        }
      });

      // Check if all grouped subjects are offered by the student
      if (groupList?.subjects?.length !== 0 && groupList?.subjects?.length === existList?.length) {
        groupedSubjectId.push(...existList);
        subjectResultList.push({
          type: 'GROUP',
          resultList: resultList,
          ...sgr,
        });
      }
    });

    return {
      groupedSubjectId,
      subjectResultList,
    };
  }, [results]);

  const { groupedSubjectId, subjectResultList } = resultList;

  const assessmentFormat = results?.subject_results?.[0]?.assessment_results; // TODO : Update to fetch assessment format from API and use to create table structure.

  return (
    <Modal open={open} onClose={close} center={false}>
      <ModalBody width="70vw">
        <Box pad="20px 40px">
          <Grid default="max-content auto 1fr" style={{ alignItems: 'center' }}>
            <Box>
              <Avatar src="" name={studentName} margin="0 10px" size="60px" round />
            </Box>
            <Box>
              <Text size="10px" bold block style={{ margin: '5px 0' }} color={Theme.PrimaryColor}>
                {' '}
                {results?.student?.student_id}{' '}
              </Text>
              <Text color={Theme.PrimaryFontColor} bold block size="20px">
                {' '}
                {studentName}{' '}
              </Text>
              <Text color={Theme.PrimaryGrey} size="10px" bold block style={{ margin: '5px 0' }}>
                {' '}
                {`${results?.class_information?.short_name} ${results?.class_information?.arm}`}{' '}
              </Text>
            </Box>

            <Box
              align="right"
              style={{
                alignItems: 'center',
                display: 'flex',
                justifyContent: 'end',
              }}
            >
              {results?.student?.status === 'APPROVED' ? (
                <StatusIndicator label="Approved" color={Theme.PrimaryGreen} />
              ) : (
                <StatusIndicator label="Pending" color={Theme.PrimaryOrange} />
              )}
              <Select
                style={{ textAlign: 'left' }}
                placeholder="Select config"
                value={configId}
                options={configurations?.map((item) => {
                  return {
                    label: item.config_name,
                    value: item.id,
                    reportId: item.report_template_id,
                  };
                })}
                onChange={(e) => {
                  setConfigId(e);
                }}
              />
              <Button
                spaceLeft
                disabled={!configId?.reportId || !configId?.value}
                onClick={() => window.open(finalUrl, '_blank')}
              >
                <Text>View Reportsheet</Text>
              </Button>
            </Box>
          </Grid>
        </Box>
        <Box pad="40px" background={Theme.PrimaryColor}>
          <Grid
            default="max-content max-content max-content max-content max-content max-content max-content"
            alignItems="baseline"
            gap="48px"
          >
            <Box>
              <div>
                {' '}
                <Text color="#fff">
                  {' '}
                  <i>Position</i>{' '}
                </Text>{' '}
              </div>
              <div style={{ marginTop: '10px' }}>
                {' '}
                <Text size="18px" color="#fAfAfA" bold>
                  {' '}
                  {results?.result?.position}{' '}
                </Text>{' '}
                <Text size="16px" color={transparentize(0.5, '#fff')}>
                  {' '}
                  {`/${results?.result?.out_of}`}{' '}
                </Text>{' '}
              </div>
            </Box>
            {!cumulative && (
              <Box>
                <div>
                  {' '}
                  <Text color="#fff">
                    {' '}
                    <i>Final Grade</i>{' '}
                  </Text>{' '}
                </div>

                <div style={{ marginTop: '10px' }}>
                  {' '}
                  <Text size="18px" color="#fff" bold>
                    {' '}
                    {results?.result?.grade}{' '}
                  </Text>{' '}
                </div>
              </Box>
            )}
            <Box>
              <div>
                {' '}
                <Text color="#fff">
                  {' '}
                  <i>Total Score</i>{' '}
                </Text>{' '}
              </div>
              <div style={{ marginTop: '10px' }}>
                {' '}
                <Text size="18px" color="#fff" bold>
                  {' '}
                  {results?.result?.score}{' '}
                </Text>{' '}
              </div>
            </Box>
            <Box>
              <div>
                {' '}
                <Text color="#fff">
                  {' '}
                  <i>Final Average</i>{' '}
                </Text>{' '}
              </div>
              <div style={{ marginTop: '10px' }}>
                {' '}
                <Text size="18px" color="#fff">
                  {' '}
                  {results?.result?.final_average}{' '}
                </Text>{' '}
              </div>
            </Box>
            <Box>
              <div>
                {' '}
                <Text color="#fff">
                  {' '}
                  <i>No. of Subjects</i>{' '}
                </Text>{' '}
              </div>
              <div style={{ marginTop: '10px' }}>
                {' '}
                <Text size="18px" color="#fff">
                  {' '}
                  {results?.subject_results?.length}{' '}
                </Text>{' '}
              </div>
            </Box>
            <Box>
              <div>
                {' '}
                <Text color="#fff">
                  {' '}
                  <i>No. in Class</i>{' '}
                </Text>{' '}
              </div>
              <div style={{ marginTop: '10px' }}>
                {' '}
                <Text size="18px" color="#fff">
                  {' '}
                  {results?.result?.out_of}{' '}
                </Text>{' '}
              </div>
            </Box>
            <Box>
              <div>
                {' '}
                <Text color="#fff">
                  {' '}
                  <i>Class Average</i>{' '}
                </Text>{' '}
              </div>
              <div style={{ marginTop: '10px' }}>
                {' '}
                <Text size="18px" color="#fff">
                  {' '}
                  {results?.result?.average_score}{' '}
                </Text>{' '}
              </div>
            </Box>
            <Box>
              <div>
                {' '}
                <Text color="#fff">
                  {' '}
                  <i>High. Average in Class</i>{' '}
                </Text>{' '}
              </div>
              <div style={{ marginTop: '10px' }}>
                {' '}
                <Text size="18px" color="#fff">
                  {' '}
                  {results?.result?.highest_score}{' '}
                </Text>{' '}
              </div>
            </Box>
            <Box>
              <div>
                {' '}
                <Text color="#fff">
                  {' '}
                  <i>Low. Average in Class</i>{' '}
                </Text>{' '}
              </div>
              <div style={{ marginTop: '10px' }}>
                {' '}
                <Text size="18px" color="#fff">
                  {' '}
                  {results?.result?.lowest_score}{' '}
                </Text>{' '}
              </div>
            </Box>
            {/* TODO: CURRENTLY THE API DOESNT RETURN GPA */}
            {/* <Box>
                            <div> <Text color="#fff"> <i>GPA</i> </Text> </div>
                            <div style={{ marginTop: '10px' }}> <Text size="18px" color="#fff" > N/A </Text> </div>
                        </Box> */}
          </Grid>
        </Box>

        <Box>
          <Box pad="20px 30px" background="#ECECF1">
            <Text uppercase color={Theme.PrimaryGrey}>
              Assessments
            </Text>
          </Box>
          <Box margin="-20px 0">
            <Table firstColBorder cellPad="15px" style={{ borderRadius: '0px' }}>
              <table>
                <thead>
                  <tr>
                    <th colSpan={2}>
                      {' '}
                      <Text color={Theme.PrimaryGrey} size="11px">
                        {' '}
                        Subjects{' '}
                      </Text>{' '}
                    </th>

                    {assessmentFormat?.map((item, index) => {
                      return (
                        <th key={index}>
                          <Text color={Theme.PrimaryGrey} size="11px">
                            {' '}
                            {item?.result?.assessment_name}{' '}
                          </Text>
                        </th>
                      );
                    })}
                    <th>
                      {' '}
                      <Text color={Theme.PrimaryGrey} uppercase size="11px">
                        {' '}
                        Total{' '}
                      </Text>{' '}
                    </th>
                    {!cumulative && (
                      <th>
                        {' '}
                        <Text color={Theme.PrimaryGrey} size="11px">
                          {' '}
                          Grade{' '}
                        </Text>{' '}
                      </th>
                    )}

                    <th>
                      {' '}
                      <Text color={Theme.PrimaryGrey} size="11px">
                        {' '}
                        Position{' '}
                      </Text>{' '}
                    </th>
                    <th>
                      {' '}
                      <Text color={Theme.PrimaryGrey} size="11px">
                        {' '}
                        Out of{' '}
                      </Text>{' '}
                    </th>
                    <th>
                      {' '}
                      <Text color={Theme.PrimaryGrey} size="11px">
                        {' '}
                        Class average{' '}
                      </Text>{' '}
                    </th>
                  </tr>
                </thead>

                {subjectResultList?.map((item) => {
                  const isWeighted = item?.subject_group?.requires_subject_weight;

                  return (
                    <tbody key={item.subject_group?.id}>
                      {item?.resultList?.map((subject, index) => {
                        const weightFactor = (isWeighted ? subject?.subject_weight : 100) / 100;
                        return (
                          <tr key={subject.subject_id}>
                            {index === 0 ? (
                              <td rowSpan={item?.resultList?.length + 1}>
                                <Text
                                  style={{ textOrientation: 'upright', writingMode: 'vertical-lr' }}
                                >
                                  {' '}
                                  {item.subject_group?.name}{' '}
                                </Text>
                              </td>
                            ) : null}

                            <td style={{ borderRight: `1px solid #d0d5d9` }}>
                              <Text>
                                {' '}
                                {subject.subject_name}
                                {isWeighted && (
                                  <Text size="10px" color={Theme.PrimaryGrey}>
                                    {' '}
                                    [{subject?.subject_weight}%]
                                  </Text>
                                )}{' '}
                              </Text>
                            </td>

                            {subject.assessment_results?.map((data, index) => (
                              <td key={index}>
                                <Text>
                                  {' '}
                                  {Number(data.result?.score * weightFactor)?.toFixed(2)}
                                  <Text size="10px" color={Theme.PrimaryGrey}>
                                    /{Number(data.result?.percentage * weightFactor)?.toFixed(0)}
                                  </Text>{' '}
                                </Text>
                              </td>
                            ))}

                            <td>
                              <Text bold>
                                {' '}
                                {Number(subject.result?.final_average * weightFactor)?.toFixed(
                                  2,
                                )}{' '}
                              </Text>
                            </td>
                            {!cumulative && (
                              <td>
                                <Text> {subject.result?.grade} </Text>
                              </td>
                            )}

                            <td>
                              <Text> {postion(subject.result?.position || 0)} </Text>
                            </td>
                            <td>
                              <Text> {subject.result?.out_of} </Text>
                            </td>
                            <td>
                              <Text> {subject.result?.average_score} </Text>
                            </td>
                          </tr>
                        );
                      })}
                      <tr className="group-header" style={{ borderBottom: `1px solid #d0d5d9` }}>
                        <td>
                          <Text size="10px" color={Theme.PrimaryGrey}>
                            {' '}
                            TOTAL{' '}
                          </Text>
                        </td>
                        {item.group_assessment_results?.map((data, index) => (
                          <React.Fragment key={index}>
                            <td>
                              <Text>
                                {' '}
                                {data.result?.score}
                                <Text size="10px" color={Theme.PrimaryGrey}>
                                  /{data.result?.percentage}
                                </Text>{' '}
                              </Text>
                            </td>
                          </React.Fragment>
                        ))}
                        <td>
                          <Text bold> {item.result?.final_average} </Text>
                        </td>
                        {!cumulative && (
                          <td>
                            <Text> {item.result?.grade} </Text>
                          </td>
                        )}

                        <td>
                          <Text> {postion(item.result?.position || 0)} </Text>
                        </td>
                        <td>
                          <Text> {item.result?.out_of} </Text>
                        </td>
                        <td>
                          <Text> {item.result?.average_score} </Text>
                        </td>
                      </tr>
                    </tbody>
                  );
                })}

                <tbody>
                  {results?.subject_results &&
                    results?.subject_results
                      ?.filter((sr) => !groupedSubjectId.includes(sr?.subject_id))
                      ?.map((elem) => {
                        return (
                          <tr key={elem.subject_id}>
                            <td colSpan={2}>
                              <Text> {elem.subject_name} </Text>
                            </td>

                            {assessmentFormat?.map((item, index) => {
                              const subjectAssessment = elem.assessment_results?.find(
                                (ar) => ar?.result?.assessment_id === item?.result?.assessment_id,
                              );

                              return (
                                <td key={`${item?.assessment?.id}-${index}`}>
                                  <Text>
                                    {' '}
                                    {subjectAssessment?.result?.score ?? ''}
                                    <Text size="10px" color={Theme.PrimaryGrey}>
                                      /{item?.result?.percentage}
                                    </Text>{' '}
                                  </Text>
                                </td>
                              );
                            })}

                            <td>
                              <Text bold> {elem.result?.final_average} </Text>
                            </td>
                            {!cumulative && (
                              <td>
                                <Text> {elem.result?.grade} </Text>
                              </td>
                            )}

                            <td>
                              <Text> {postion(elem.result?.position || 0)} </Text>
                            </td>
                            <td>
                              <Text> {elem.result?.out_of} </Text>
                            </td>
                            <td>
                              <Text> {elem.result?.average_score} </Text>
                            </td>
                          </tr>
                        );
                      })}
                </tbody>
              </table>
            </Table>
          </Box>
        </Box>
        <Box pad="20px 30px">
          <Grid default="auto auto">
            <Box>
              <Text className="gb_comment_label" bold size="0.8em">
                Form Teacher's comment
              </Text>
              <Spacer space="5px" />
              <Text size="0.9em" italic block color="#7A8599">
                <i>{results?.end_of_term_comments?.FORM_TEACHER_COMMENT} </i>
              </Text>
            </Box>

            <Box>
              <Text className="gb_comment_label" bold size="0.8em">
                Head Teacher's comment
              </Text>
              <Spacer space="5px" />
              <Text size="0.9em" italic block color="#7A8599">
                <i>{results?.end_of_term_comments?.PRINCIPAL_COMMENT} </i>
              </Text>
            </Box>
          </Grid>
        </Box>

        <ModalFooter>
          <Box pad="20px 40px" align="right">
            <Button pale color={Theme.PrimaryGrey} fontColor={Theme.PrimaryGrey} onClick={close}>
              <Text>Close</Text>
            </Button>
            {!levelId && (
              <PermissionChecker permission={userCanApproveResult}>
                <Button
                  color={results?.student?.status === 'APPROVED' ? '#D81E5B' : '#3FAA9E'}
                  progress={approvalButtonLoader}
                  onClick={() => {
                    if (results?.student?.status === 'APPROVED') {
                      handleRecallModal && handleRecallModal();
                    } else {
                      handleSubjectScoreApproval &&
                        handleSubjectScoreApproval(
                          results?.student?.status === 'APPROVED',
                          results?.student?.id,
                        );
                    }
                  }}
                  spaceLeft
                >
                  {' '}
                  <Text>
                    {results?.student?.status === 'APPROVED'
                      ? 'Recall Student Results'
                      : 'Approve Student Results'}
                  </Text>{' '}
                </Button>
              </PermissionChecker>
            )}
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default BreakDown;
