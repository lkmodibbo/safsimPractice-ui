import { Box, Button, Switch, Text } from '@flexisaf/flexibull2';
import { PrimaryTextArea } from 'components/Input/PrimaryTextArea';
import { ApprovalTable } from 'components/StyledTable';
import { Theme } from 'config/theme';
import { IAllExistingTerm } from 'pages/safsims-configuration/session-terms/session-initialization';
import { darken } from 'polished';
import { createForm } from 'rc-form';
import { Fragment, useEffect, useState } from 'react';
import { nameOrder } from 'utils/utils';
import { StudentInfoBox } from './component';

interface IProps {
  assessment: any;
  form: any;
  currentSubject: {
    label: string;
    value: string;
  };
  term: IAllExistingTerm;
  submitApprovals: (data: any) => void;
  buttonLoading: boolean;
}

const ApprovalList = (props: IProps) => {
  const { assessment, form, currentSubject, term, submitApprovals, buttonLoading } = props;
  const [assessmentInfo, setAssessmentInfo] = useState(props.assessment);
  const [assessment_breakdown, setAssessment_breakdown] = useState(
    assessmentInfo.approvals[0].score_breakdown,
  );
  const [listOfApprovals, setListOfApprovals] = useState(assessmentInfo.approvals);
  const [hideComment, setHideComment] = useState(false);
  const [reload, setReload] = useState(false);
  const [allSwitch, setAllSwitch] = useState(false);

  const { getFieldProps, getFieldError } = form;

  useEffect(() => {
    setAssessmentInfo(assessment);
    setAssessment_breakdown(assessment.approvals[0].score_breakdown);
    setListOfApprovals(assessment.approvals);
    return () => {
      setAssessmentInfo(null);
    };
  }, [assessment]);

  const handleSingleSwitch = (e, index) => {
    e.stopPropagation();

    const status = e.target.checked ? 'APPROVED' : 'PENDING';

    const approvedStatus = listOfApprovals[index];
    approvedStatus.approval_status = status;
    listOfApprovals.splice(index, 1, approvedStatus);
    setListOfApprovals(listOfApprovals);
    setHideComment(!hideComment);
  };

  const handleSelectAllSwitch = (e) => {
    e.stopPropagation();

    const status = e.target.checked ? 'APPROVED' : 'PENDING';
    const percent = e.target.checked ? 100 : 0;

    listOfApprovals.forEach((approval, index) => {
      const approvedStatus = listOfApprovals[index];
      approvedStatus.approval_status = status;
      listOfApprovals.splice(index, 1, approvedStatus);
      setListOfApprovals(listOfApprovals);
      setHideComment(!hideComment);
    });

    setListOfApprovals(listOfApprovals);
    assessment.percent = percent;
    setAssessmentInfo(assessment);
    setAllSwitch(!allSwitch);
  };

  const handleComment = (e, index) => {
    e.stopPropagation();

    const comment = listOfApprovals[index];
    comment.decline_reason = e.target.value;
    listOfApprovals.splice(index, 1, comment);
    setListOfApprovals(listOfApprovals);
    setHideComment(!hideComment);
  };

  const handleSubmit = () => {
    const data = {
      subject_id: currentSubject.value,
      term_id: term.term_id,
      assessment_id: assessmentInfo.id,
      approvals: listOfApprovals.map((approval) => {
        return {
          student_id: approval.student.id,
          approval_status: approval.approval_status,
          decline_reason: approval.approval_status === 'APPROVED' ? '' : approval.decline_reason,
        };
      }),
    };

    submitApprovals(data);
  };

  let errors;
  return (
    <Fragment>
      <ApprovalTable>
        <thead>
          <tr>
            <th
              // @ts-ignore
              rowSpan="2"
            ></th>
            <th colSpan={assessment_breakdown.length} style={{ textAlign: 'center' }}>
              {' '}
              <Text bold size="14px">
                {' '}
                {assessmentInfo.name}{' '}
              </Text>{' '}
            </th>
            <th>
              {' '}
              <Text>Approve</Text>{' '}
            </th>
            <th>
              <i className="saf-message-2" style={{ fontSize: '16px' }} />{' '}
              <Text style={{ marginLeft: '5px' }}>Comment</Text>{' '}
            </th>
          </tr>
          <tr>
            {assessment_breakdown.map((breakdown) => (
              <th style={{ textAlign: 'center' }}>
                <Text
                  color={Theme.PrimaryGrey}
                  style={{ fontWeight: '100' }}
                >{`${breakdown.name} [${breakdown.score}]`}</Text>
              </th>
            ))}
            <th>
              <Switch
                checked={assessment.percent === 100}
                onChange={(e) => handleSelectAllSwitch(e)}
                elevate="high"
                height={32}
                color={Theme.PrimaryGreen}
              />
            </th>
            <th>
              <Text color={Theme.PrimaryGrey} style={{ fontWeight: '100' }}>
                {' '}
                Reason for not approving{' '}
              </Text>
            </th>
          </tr>
        </thead>
        <tbody>
          {listOfApprovals.map((item, index) => (
            <tr>
              <td>
                <StudentInfoBox
                  photo={item.student.profile_pic}
                  name={nameOrder({ data: item.student })}
                  code={item.student.student_id}
                />
              </td>
              {item.score_breakdown.map((score) => (
                <td style={{ textAlign: 'center' }}>
                  <Text bold>{score.student_score >= 0 ? score.student_score : null}</Text>
                </td>
              ))}

              <td>
                <Switch
                  key={index}
                  checked={item.approval_status === 'APPROVED'}
                  onChange={(e) => handleSingleSwitch(e, index)}
                  elevate="high"
                  height={32}
                  color={Theme.PrimaryGreen}
                />
              </td>
              <td>
                {item.approval_status === 'APPROVED' ? null : (
                  <PrimaryTextArea
                    name={`${assessmentInfo.name}${item.student.profile_pic}textarea`}
                    key={index}
                    width="300px"
                    height="35px"
                    placeholder=""
                    error={
                      (errors = getFieldError(
                        `${assessmentInfo.name}${item.student.profile_pic}textarea`,
                      )
                        ? ''
                        : null)
                    }
                    {...getFieldProps(`${assessmentInfo.name}${item.student.profile_pic}textarea`, {
                      initialValue: item.decline_reason || '',
                      onChange: (e) => handleComment(e, index),
                      rules: [{ required: false }],
                    })}
                  />
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </ApprovalTable>
      <Box align="right" margin="20px 0">
        <Button
          onClick={handleSubmit}
          progress={buttonLoading}
          color={darken(0.1, Theme.PrimaryGreen)}
        >
          Save Approvals
        </Button>
      </Box>
    </Fragment>
  );
};

export default createForm()(ApprovalList);
