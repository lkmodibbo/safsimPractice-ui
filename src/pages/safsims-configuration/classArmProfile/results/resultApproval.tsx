import {
  Box,
  EmptyState,
  Grid,
  Loader,
  Modal,
  ModalBody,
  Select,
  Text,
} from '@flexisaf/flexibull2';
import ApprovalEmpty from 'assets/approval.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import { ClassInformationDto } from 'generated';
import { GradeBookLayout } from 'pages/safsims-configuration/classArmProfile/styles';
import { darken, lighten } from 'polished';
import { Fragment, useEffect, useState } from 'react';
import { ISubject } from '../interface';
import ApprovalList from './approvalList';
import { Selector } from './component';

interface IProps {
  open: boolean;
  close: () => void;
  levelSubjects: ISubject[];
  getApproveResults: (data: any) => void;
  approveResultLoading: boolean;
  approveResults: any;
  classInfo: ClassInformationDto;
  buttonLoading: boolean;
  submitApprovals: (data: any) => void;
}

const ResultApprovel = ({
  open,
  close,
  levelSubjects,
  getApproveResults,
  approveResultLoading,
  approveResults,
  classInfo,
  buttonLoading,
  submitApprovals,
}: IProps) => {
  const [assessment, setAssessment] = useState<any>(null);

  const [currentSubject, setCurrentSubject] = useState({
    label: levelSubjects[0]?.subject_name,
    value: levelSubjects[0]?.id,
  });

  const { arm, class_level: classLevel, term } = classInfo;

  useEffect(() => {
    getApproveResults({
      termId: term?.term_id,
      classLevelId: classLevel?.id,
      armId: arm?.id,
      subjectId: levelSubjects[0]?.id,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAssessmentSelect = (index, data) => {
    setAssessment({ index: index, assessment: data });
  };

  const assessmentList = approveResults.map((result) => {
    const numbersOfApproved = result.approvals.filter(
      (approval) => approval.approval_status === 'APPROVED',
    ).length;
    return {
      id: result.assessment.id,
      name: result.assessment.assessment_name,
      percent: (100 / result.approvals.length) * numbersOfApproved,
      ...result,
    };
  });

  const handleGetApproveResult = (data) => {
    setCurrentSubject(data);

    getApproveResults({
      termId: term?.term_id,
      classLevelId: classLevel?.id,
      armId: arm?.id,
      subjectId: data.value,
      callback: () => setAssessment(null),
    });
  };

  return (
    <Modal open={open} onClose={close}>
      <ModalBody width="70vw" center={false}>
        <GradeBookLayout>
          <div
            className="gb_header"
            style={{ backgroundColor: `${darken(0.1, Theme.PrimaryGreen)}` }}
          >
            <Text size="18px" block>
              <i className="saf-book-saved" style={{ fontSize: '18px' }} /> Result Approval
            </Text>
            <div className="gb_icon" onClick={close} style={{ fontSize: '22px' }}>
              &times;
            </div>
          </div>
          <Box background="#fff">
            <Box pad="30px 28px">
              <Grid default="auto max-content max-content" alignItems="center">
                <Box>
                  <Text size="20px" color={Theme.PrimaryColor}>
                    {classLevel?.short_name} {arm?.name}:
                  </Text>
                  <Text size="20px" style={{ marginLeft: '10px' }}>
                    {currentSubject.label}
                  </Text>
                </Box>
                {
                  // TODO: when we conclude on this.
                  // <Select label={<Text size="10px">Select class</Text>} spaceTop/>
                }

                <Select
                  label={<Text size="10px">Select subject</Text>}
                  options={levelSubjects.map((subject) => {
                    return {
                      label: subject.subject_name,
                      value: subject.id,
                    };
                  })}
                  value={currentSubject}
                  onChange={(values) => handleGetApproveResult(values)}
                  spaceTop
                />
              </Grid>
            </Box>
            {approveResultLoading ? (
              <Box pad="150px 0">
                <Loader color={Theme.PrimaryColor} section />
              </Box>
            ) : (
              <Fragment>
                {assessmentList.length ? (
                  <Fragment>
                    <Box
                      background={lighten(0.3, Theme.PrimaryGrey)}
                      display="flex"
                      pad="10px 18px"
                      style={{
                        borderTop: `1px solid #D8D8E3`,
                        borderBottom: `1px solid #D8D8E3`,
                      }}
                    >
                      {assessmentList.map((elem, index) => {
                        return (
                          <Selector
                            name={elem.name}
                            percent={elem.percent}
                            onClick={() => handleAssessmentSelect(index, elem)}
                            active={assessment && assessment?.assessment.id === elem.id}
                          />
                        );
                      })}
                    </Box>
                    <Box pad="50px 28px 20px">
                      {assessment ? (
                        <ApprovalList
                          assessment={assessment.assessment}
                          currentSubject={currentSubject}
                          term={term}
                          buttonLoading={buttonLoading}
                          submitApprovals={submitApprovals}
                        />
                      ) : (
                        <CustomEmptyState
                          image={ApprovalEmpty}
                          title="Select an Assessment"
                          info="Select an assessment from the list above to view and approve records"
                        />
                      )}
                    </Box>
                  </Fragment>
                ) : (
                  <EmptyState type="users" title="There are currently no records." />
                )}
              </Fragment>
            )}
          </Box>
        </GradeBookLayout>
      </ModalBody>
    </Modal>
  );
};

export default ResultApprovel;
