import { Box, Button, Grid, Notify, Select, Text } from '@flexisaf/flexibull2';
import Skeletonloader from 'components/SkeletonLoader';
import { Theme } from 'config/theme';
import moment from 'moment';
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useReactToPrint } from 'react-to-print';
import { SelectLevelsAssessments } from 'redux/assessment/selectors';
import { SelectOptionType } from 'utils/types';
import useAIComment from '../../results/hooks/useAIComment';
import {
  ColCel,
  ColHead,
  CollapseButton,
  CommentCol,
  StudentBox,
  ValueCelWrapper,
} from '../../styles';
import { useAssessmentsScorePost } from '../hooks/useAssessmentScores';
import useGetScoreEntryTimeframeConfig from '../hooks/useGetScoreEntryTimeframeConfig';

const sortByOrder = (a, b) => {
  if (a.order > b.order) {
    return 1;
  }
  if (a.order < b.order) {
    return -1;
  }
  return 0;
};

interface ScoreAssessmentMobileProps {
  selectedSubject: any;
  classInfo: any;
  forceAssessmentDisable?: any;
  breakdownObj: any;
  students: any;
  setStudents: any;
  loadingStudents: any;
  loadingFormat: any;
  callback: any;
  schoolData?: any;
  teachers?: any;
}

export interface ScoreSheetRefMobile {
  print: () => void;
}

const StudentRow = ({
  studElem,
  subjectId,
  updateStudentScore,
  selectedAssessment,
  selectedSubBreakdown,
  forceAssessmentDisable,
  generateSingleAIComment,
  loadingComment,
  AIComment,
  resetComment,
  updateComment,
  isDisabled,
  scoreEntryEnabled,
}) => {
  const subJ = useMemo(
    () => studElem?.subjects?.find(({ id }) => id === subjectId),
    [studElem?.subjects, subjectId],
  );
  const subjectComment = subJ?.subject_comment;
  const subBreakdownId = selectedSubBreakdown?.value;

  const assessmentObj = subJ?.assessments?.find(
    (a) => a?.id === selectedAssessment?.extra?.assessment_id,
  );
  const breakdownAssessment = assessmentObj?.breakdown?.find(
    (b) => b.id === selectedAssessment?.extra?.id,
  );
  const subBreakDownAssessment = breakdownAssessment?.sub_breakdown_scores?.find(
    (s_b) => s_b?.id === selectedSubBreakdown?.value,
  );

  const currentScore = subBreakdownId
    ? subBreakDownAssessment?.student_score
    : breakdownAssessment?.student_score;

  const [input, setInput] = useState(currentScore);

  useEffect(() => {
    setInput(currentScore);
  }, [currentScore]);

  const maxScore = selectedSubBreakdown?.value
    ? selectedSubBreakdown?.extra?.max_score
    : selectedAssessment?.extra?.percentage;

  const minScore = 0;

  const [comment, setComment] = useState(subjectComment);

  // HANDLE ASSESSMENT UPDATE
  const handleScoreUpdate = (score) => {
    const student_score = parseFloat(score) ? score : 0;
    const newBreakdownObj = { ...breakdownAssessment };

    if (subBreakdownId) {
      let total = 0;
      let totalMax = 0;

      const subBreakdownIndex = newBreakdownObj?.sub_breakdown_scores?.findIndex(
        (c) => c.id === selectedSubBreakdown?.value,
      );

      if (subBreakdownIndex > -1) {
        newBreakdownObj.sub_breakdown_scores[subBreakdownIndex].student_score = student_score;
      } else {
        newBreakdownObj.student_score = Number(newBreakdownObj.student_score || 0) + student_score;
        newBreakdownObj?.sub_breakdown_scores?.push({
          ...selectedSubBreakdown?.extra,
          score: selectedSubBreakdown?.extra?.max_score,
          student_score,
        });
      }
      newBreakdownObj.sub_breakdown_scores.forEach((s) => {
        total = total + s.student_score;
        totalMax = totalMax + s.max_score;
      });

      const newValue = (total / totalMax) * newBreakdownObj.score || 0;
      newBreakdownObj['student_score'] = Number(newValue.toFixed(2));
    }

    const breakdown = subBreakdownId
      ? { ...newBreakdownObj }
      : { ...newBreakdownObj, student_score };

    const newAssessment = { ...assessmentObj };
    newAssessment['breakdown'] = newAssessment?.breakdown?.map((item) => {
      if (item?.id !== breakdown?.id) {
        return item;
      } else {
        return breakdown;
      }
    });
    updateStudentScore(newAssessment, studElem?.id);
  };

  const calculate = (e) => {
    e?.stopPropagation();
    const value = e?.target?.value;

    if (isNaN(parseFloat(value))) {
      handleScoreUpdate('');
      setInput('');
    } else {
      if (value.match(/^([0-9]{1,})?(\.)?([0-9]{1,})?$/)) {
        handleChange(value);
        setInput(value);
      }
    }
  };
  const handleChange = (num) => {
    let val = parseFloat(num);
    if (typeof val === 'number' && !Number.isNaN(val)) {
      // val = val > max ? max : val < 0 ? 0 : val;
      if (val > maxScore) {
        try {
          Notify('You can not enter values above maximum score.', {
            position: 'top-right',
            status: 'warning',
          });
        } catch (err) {
          console.log({ err });
        }
        // val = max;
        // @ts-ignore
        val = '';
        handleScoreUpdate('');
      }
      if (val < minScore) {
        try {
          Notify('You can not enter values below minimum score.', {
            position: 'top-right',
            status: 'warning',
          });
        } catch (err) {
          console.log({ err });
        }
        // @ts-ignore
        val = '';
        // setInput(`${min}`);
      }
      handleScoreUpdate(val);
    } else {
      handleScoreUpdate('');
    }
  };

  return (
    <tr>
      <td className="stick" style={{ border: `0.5px solid ${Theme.PrimaryBorderColor}` }}>
        <StudentBox
          hasConflict={false}
          handleConflict={() => {}}
          name={studElem.name}
          code={studElem.code}
          photo={studElem.photo}
          pale
          noHover
        />
      </td>

      <td
        style={{ border: `0.5px solid ${Theme.PrimaryBorderColor}`, padding: '10px' }}
        align="center"
      >
        {/* <ValueCel
          type="text"
          value={currentScore ?? ''}
          onChange={(score) => handleScoreUpdate(score)}
          maxValue={selectedAssessment?.extra?.percentage}
          disabled={forceAssessmentDisable}
          min={0}
          max={selectedAssessment?.extra?.percentage}
          style={{ width: '100px', fontSize: '16px', textAlign: 'center' }}
        /> */}

        <ValueCelWrapper
          maxValue={maxScore}
          disabled={scoreEntryEnabled === true ? isDisabled || forceAssessmentDisable : false}
        >
          <input
            type="text"
            style={{ width: '100px', fontSize: '16px', textAlign: 'center' }}
            value={input}
            min={0}
            max={maxScore}
            onChange={(e) => calculate(e)}
            disabled={scoreEntryEnabled === true ? isDisabled || forceAssessmentDisable : false}
          />
        </ValueCelWrapper>
      </td>

      {/* <CommentCol close={false}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <input
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            onBlur={() => {
              if (typeof comment === 'string') {
                updateComment(comment, subjectId, studElem?.id);
              }
            }}
            type="text"
          />
          <Tooltip style={{ width: '100%' }}>
            <Button
              icon={<i className="saf-refresh" />}
              color={Theme.PrimaryBackground}
              fontColor={Theme.PrimaryFontColor}
              onClick={() => {
                generateSingleAIComment(studElem.id);
                setAImodal(true);
              }}
            />
            <Tooltiptext top>
              <Text size={Theme.Small}>Generate comment</Text>
            </Tooltiptext>
          </Tooltip>
        </div>
      </CommentCol> */}
    </tr>
  );
};

export const ScoreSheetMobile = forwardRef<ScoreSheetRefMobile, ScoreAssessmentMobileProps>(
  (
    {
      selectedSubject,
      classInfo,
      forceAssessmentDisable,
      breakdownObj,
      students,
      setStudents,
      loadingStudents,
      loadingFormat,
      callback,
      schoolData,
      teachers,
    },
    ref,
  ) => {
    const [collapse, setCollapse] = useState({});
    const [collapseComment, setCollapseComment] = useState(true);
    const [selectedAssessment, setSelectedAssessment] = useState<SelectOptionType | null>(null);
    const [selectedSubBreakdown, setSelectedSubBreakdown] = useState<SelectOptionType | null>(null);

    const { arm, class_level: classLevel, term } = classInfo;

    const { scoreEntryEnabled } = useGetScoreEntryTimeframeConfig({ termId: term?.term_id });

    const levelAssessments = useSelector(SelectLevelsAssessments);

    const scoreEntryTimeframe =
      classInfo?.class_level &&
      levelAssessments
        .find(({ id }) => id === classInfo?.class_level.id)
        ?.score_entry_timeframes?.find(
          (x) => x.assessment.id === selectedAssessment?.extra?.assessment_id,
        );

    const defaultVal = { start_date: undefined, end_date: undefined };
    const { start_date, end_date } = scoreEntryTimeframe ? scoreEntryTimeframe : defaultVal;
    const startDate = moment(start_date);
    const endDate = moment(end_date);
    const today = moment();

    const isDisabled =
      start_date && end_date ? !today.isBetween(startDate, endDate, 'days', '[]') : true;

    // HANDLE THE HEADER CREATION
    const TableHeader = () => {
      return (
        <thead>
          <tr>
            <th
              className="gb_tal gb_pd stick border"
              style={{ border: `0.5px solid ${Theme.PrimaryBorderColor}`, padding: '10px' }}
            >
              <Text size="18" bold>
                Students
              </Text>
            </th>

            <th
              className="gb_total"
              style={{ border: `0.5px solid ${Theme.PrimaryBorderColor}`, padding: '10px' }}
            >
              Score
              <span className="gb_total_score">
                /
                {selectedSubBreakdown?.value
                  ? selectedSubBreakdown?.extra?.max_score
                  : selectedAssessment?.extra?.percentage}
              </span>
            </th>
          </tr>
        </thead>
      );
    };

    const PrintTableHeader = () => {
      const [collapseComment, setCollapseComment] = useState(true);
      const toggleCollapse = (value, assessmentId) => {
        const newObj = { ...collapse };
        newObj[assessmentId] = value;
        setCollapse(newObj);
      };

      const sortedAssessmentBreakDown = breakdownObj?.assessments_and_breakdowns?.sort((a, b) => {
        if ((a?.assessment?.assessment_order || 0) > (b?.assessment?.assessment_order || 0)) {
          return 1;
        }
        if ((a?.assessment?.assessment_order || 0) < (b?.assessment?.assessment_order || 0)) {
          return -1;
        }
        return 0;
      });

      return (
        <thead style={{ position: 'sticky', top: '0', zIndex: '500' }}>
          <tr>
            <th
              rowSpan={3}
              className="gb_tal gb_pd stick"
              style={{ border: '1px solid #000', padding: '5px' }}
            >
              <Text size="18" bold>
                Students
              </Text>
            </th>
            {sortedAssessmentBreakDown?.map((item, index) => {
              const assessmentId = item?.assessment?.id;
              const isCollapse = assessmentId ? collapse[assessmentId] : false;

              let colWidth = 1;
              item?.breakdowns?.forEach((elem) => {
                colWidth = colWidth + (elem?.sub_assessment_breakdown_dtos?.length || 0) + 1;
              });

              return (
                <th
                  colSpan={colWidth}
                  key={index}
                  style={{ border: '1px solid #000', padding: '5px' }}
                >
                  <ColHead close={isCollapse}>
                    <span>{item?.assessment?.assessment_name}</span>
                    <CollapseButton
                      collapsed={isCollapse}
                      onClick={() => toggleCollapse(!isCollapse, assessmentId)}
                    />
                  </ColHead>
                </th>
              );
            })}

            <th
              className="gb_total"
              rowSpan={3}
              style={{ border: '1px solid #000', padding: '5px' }}
            >
              TOTAL
              <span className="gb_total_score">/100</span>
            </th>
            <CommentCol as="th" rowSpan={5} close={collapseComment}>
              Comment
            </CommentCol>
          </tr>
          <tr style={{ border: '1px solid #000', padding: '5px' }}>
            {sortedAssessmentBreakDown?.map((elem, index) => {
              const assessmentId = elem?.assessment?.id;
              const isCollapse = assessmentId ? collapse[assessmentId] : false;

              const row: any = [];
              elem?.breakdowns
                ?.sort((a, b) => (b?.assessment_order || 0) - (a?.assessment_order || 0))
                .map((subElem, subElemIndex) => {
                  const colWidth = (subElem?.sub_assessment_breakdown_dtos?.length || 0) + 1;
                  row.push(
                    <ColCel
                      colSpan={colWidth}
                      rowSpan={colWidth > 1 ? 1 : 2}
                      key={`${index}-${subElemIndex}`}
                      close={isCollapse}
                      style={{ border: '1px solid #000', padding: '5px' }}
                    >
                      <span>{subElem?.assessment_breakdown_name}</span>
                    </ColCel>,
                  );
                });

              row.push(
                <th
                  className="gb_total"
                  rowSpan={2}
                  style={{ border: '1px solid #000', padding: '5px' }}
                >
                  <span>TOTAL</span>
                  <span className="gb_total_score">/{elem?.assessment?.percentage || 0}</span>
                </th>,
              );
              return row;
            })}
            <th></th>
            <CommentCol as="th" close={collapseComment}></CommentCol>
          </tr>
          <tr style={{ border: '1px solid #000', padding: '5px' }}>
            {sortedAssessmentBreakDown?.map((elem, index) => {
              const assessmentId = elem?.assessment?.id;
              const isCollapse = assessmentId ? collapse[assessmentId] : false;

              const row: any = [];
              elem?.breakdowns
                ?.sort((a, b) => (b?.assessment_order || 0) - (a?.assessment_order || 0))
                .map((subElem, subElemIndex) => {
                  subElem?.sub_assessment_breakdown_dtos
                    ?.sort(sortByOrder)
                    ?.map((subSubElem, subSubElemIndex) => {
                      row.push(
                        <ColCel
                          key={`${index}-${subElemIndex}-${subSubElemIndex}`}
                          close={isCollapse}
                          style={{ border: '1px solid #000', padding: '5px' }}
                        >
                          <span>{subSubElem?.name}</span>
                        </ColCel>,
                      );
                    });

                  if ((subElem?.sub_assessment_breakdown_dtos?.length || 0) > 0) {
                    row.push(
                      <th
                        className="gb_total"
                        key={`${index}-${subElemIndex}`}
                        style={{ border: '1px solid #000', padding: '5px' }}
                      >
                        <span>TOTAL</span>
                        <span className="gb_total_score">/{subElem?.percentage || 0}</span>
                      </th>,
                    );
                  }
                });

              return row;
            })}
            <th></th>
            <CommentCol as="th" close={collapseComment}></CommentCol>
          </tr>
        </thead>
      );
    };

    // HANDLE COMMENT AI GENERATION
    const {
      generateSubjectTeacherComment,
      generateBulkSubjectTeacherComment,
      loadingComment,
      comment: AIComment,
      bulkComments,
      resetComment,
    } = useAIComment();
    const [AImodal, setAImodal] = useState(false);

    const generateSingleAIComment = (studentId) => {
      const data = {
        termId: term.term_id,
        studentId: studentId,
        classLevelId: classLevel.id,
        subjectId: selectedSubject.id,
      };
      generateSubjectTeacherComment(data);
    };

    const generateBulkAIComment = () => {
      const data = {
        termId: term.term_id,
        armId: arm.id,
        classLevelId: classLevel.id,
        subjectId: selectedSubject.id,
        callback: () => setAImodal(false),
      };
      generateBulkSubjectTeacherComment(data);
    };

    useEffect(() => {
      if (bulkComments) {
        const updateStudentsComment = () => {
          const updatedStudents = [...students];

          bulkComments?.forEach((comment) => {
            const { student_id, subject_id, comment: newComment } = comment;

            const studentIndex = updatedStudents.findIndex((student) => student.id === student_id);

            if (studentIndex > -1) {
              const subjectIndex = updatedStudents[studentIndex].subjects.findIndex(
                (subject) => subject.id === subject_id,
              );

              if (subjectIndex > -1) {
                updatedStudents[studentIndex].subjects[subjectIndex].subject_comment = newComment;
              }
            }
          });
          setStudents(updatedStudents);
          resetComment();
        };
        updateStudentsComment();
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [bulkComments]);

    // HANDLE SAVING ASSESSMENT
    const { loadingSave, saveAsessments } = useAssessmentsScorePost();
    const submitData = async () => {
      const payload = {
        term_id: term?.term_id,
        class_level_id: classLevel?.id,
        arm_id: arm?.id,
        students_assessments_scores: students?.map((x) => {
          return {
            student: { id: x?.id },
            subjects: x?.subjects
              ?.filter(({ id }) => id === selectedSubject.id)
              ?.map((y) => ({
                id: y.id,
                subject_comment: y.subject_comment,
                assessments: y.assessments.map((a) => ({
                  id: a.id,
                  breakdowns: a.breakdown.map((b) => {
                    const sub_breakdown_scores: any[] = [];
                    let student_score =
                      b.student_score || b.student_score === 0 ? parseFloat(b.student_score) : -1;

                    if (b?.sub_breakdown_scores?.length > 0) {
                      let total = 0;
                      let max = 0;
                      b?.sub_breakdown_scores?.map((c) => {
                        const subAssessmentFormat = breakdownObj?.assessments_and_breakdowns
                          ?.find((ab) => ab.assessment?.id === a?.id)
                          ?.breakdowns?.find((bd) => bd?.id === b?.id)
                          ?.sub_assessment_breakdown_dtos?.find((sb) => sb?.id === c?.id);

                        if (subAssessmentFormat) {
                          const maxScore = subAssessmentFormat?.max_score
                            ? subAssessmentFormat?.max_score
                            : c.max_score || 0;

                          total = total + (c.student_score || 0);
                          max = max + (maxScore || 0);

                          const subPayload = {
                            id: c.id,
                            student_score: c.student_score,
                            name: c.name,
                            max_score: maxScore,
                            order: c.order,
                          };

                          sub_breakdown_scores.push(subPayload);
                        }
                      });
                      student_score = (total / (max || 1)) * b?.score;
                    }

                    return {
                      id: b.id,
                      student_score:
                        student_score || student_score === 0
                          ? parseFloat(Number(student_score).toFixed(2))
                          : -1,
                      sub_breakdown_scores: sub_breakdown_scores,
                    };
                  }),
                })),
              })),
          };
        }),
      };

      const { success } = await saveAsessments(payload);
      if (success) {
        Notify('Your changes have been saved.');
        callback();
      }
    };

    // HANDLE SUBJECT COMMENT UPDATE
    const handleStudentComment = (comment, subjectId, studentId) => {
      const newList = [...students];
      const newStudentIndex = newList?.findIndex((item) => item?.id === studentId);
      if (newStudentIndex > -1) {
        const newSubjectIndex = newList[newStudentIndex]?.subjects?.findIndex(
          ({ id }) => id === subjectId,
        );
        if (newSubjectIndex > -1) {
          newList[newStudentIndex].subjects[newSubjectIndex].subject_comment = comment;
          setStudents(newList);
        }
      }
    };

    // HADNLE SUBJECT SCORE UPDATE
    const updateStudentScore = (assessment, studentId) => {
      const newStudentList = [...students];
      const studentIndex = newStudentList?.findIndex((s) => s?.id === studentId);

      if (studentIndex > -1) {
        const subjectIndex = newStudentList[studentIndex]?.subjects?.findIndex(
          (subj) => subj?.id === selectedSubject?.id,
        );
        if (subjectIndex > -1) {
          const assessmentIndex = newStudentList[studentIndex]?.subjects[
            subjectIndex
          ]?.assessments?.findIndex((ass) => ass?.id === assessment?.id);
          if (assessmentIndex > -1) {
            newStudentList[studentIndex].subjects[subjectIndex].assessments[assessmentIndex] =
              assessment;

            setStudents(newStudentList);
          }
        }
      }
    };

    // HANDLE ASSESSMENT OPTION GENERATION
    const asssessmentOptions = useMemo(() => {
      const list: SelectOptionType[] = [];

      breakdownObj?.assessments_and_breakdowns?.map((assessment) => {
        assessment?.breakdowns?.map((breakdown) => {
          const subBreakdowns = breakdown?.sub_assessment_breakdown_dtos;
          const data = {
            label:
              `${breakdown?.assessment_breakdown_name} (${assessment?.assessment?.assessment_name})` as string,
            value: breakdown?.id as string,
            extra: breakdown,
          };
          list.push(data);
        });
      });
      if (list?.length > 0) setSelectedAssessment(list[0]);
      return list;
    }, [breakdownObj?.assessments_and_breakdowns]);

    const subAssessmentOptions = useMemo(() => {
      const list =
        selectedAssessment?.extra?.sub_assessment_breakdown_dtos?.map((item) => ({
          label: item?.name,
          value: item?.id,
          extra: item,
        })) ?? [];

      if (list?.length > 0) {
        setSelectedSubBreakdown(list[0]);
      } else setSelectedSubBreakdown(null);

      return list;
    }, [selectedAssessment]);

    const componentRef = useRef();

    const handlePrint = useReactToPrint({
      content: () => componentRef.current || null,
      documentTitle: `${classLevel?.short_name} ${arm?.name} ${selectedSubject?.label} Empty Score Sheet`,
    });

    useImperativeHandle(ref, () => ({
      print: handlePrint,
    }));

    const allTeachers = teachers.flatMap((item) => item.teacher);

    const teachersForSubject = allTeachers.filter(
      (t) => t.subject_name?.toLowerCase() === selectedSubject?.subject_name?.toLowerCase(),
    );

    const teacherNames = teachersForSubject.map((t) => t.full_name);

    return (
      <Box>
        <Box pad="10px">
          <Box pad="10px 0" align="right">
            <Button
              onClick={() => submitData()}
              progress={loadingSave || loadingFormat || loadingStudents}
              disabled={loadingSave || loadingFormat || loadingStudents}
            >
              Save Entries
            </Button>
          </Box>
          <Box pad="10px 0">
            <Grid
              default="repeat(2, 1fr)"
              lg="repeat(2, 1fr)"
              md="repeat(2, 1fr)"
              sm="repeat(2, 1fr)"
            >
              <Select
                spaceleft
                label="Assessment"
                options={asssessmentOptions}
                value={selectedAssessment}
                onChange={(e) => setSelectedAssessment(e)}
              />

              {subAssessmentOptions?.length > 0 ? (
                <Select
                  spaceleft
                  label="Sub Assessment"
                  options={subAssessmentOptions}
                  value={selectedSubBreakdown}
                  onChange={(e) => setSelectedSubBreakdown(e)}
                />
              ) : null}
            </Grid>
          </Box>

          {loadingFormat || loadingStudents ? (
            <Skeletonloader />
          ) : (
            <div className="gb_ass_scroll">
              <table className="gb_ass_table">
                <TableHeader />
                <tbody>
                  {[...students]?.sort(sortByOrder)?.map((studElem, studIndex) => {
                    return (
                      <StudentRow
                        studElem={studElem}
                        subjectId={selectedSubject?.id}
                        key={studIndex}
                        updateStudentScore={updateStudentScore}
                        selectedAssessment={selectedAssessment}
                        selectedSubBreakdown={selectedSubBreakdown}
                        forceAssessmentDisable={forceAssessmentDisable}
                        generateSingleAIComment={generateSingleAIComment}
                        loadingComment={loadingComment}
                        AIComment={AIComment}
                        resetComment={resetComment}
                        updateComment={handleStudentComment}
                        isDisabled={isDisabled}
                        scoreEntryEnabled={scoreEntryEnabled}
                      />
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Box>

        <>
          <style>
            {`
              @media screen {
                .print-only {
                  display: none !important;
                }
              }
      
              @media print {
                .print-only {
                  display: block !important;
                }
              }
          `}
          </style>
          <Box
            ref={componentRef}
            className="print-only"
            style={{
              width: '90%',
              margin: '15px auto',
              fontFamily: 'Arial, sans-serif',
              textAlign: 'center',
            }}
          >
            <h2 style={{ fontWeight: 'bold', marginBottom: 0 }}>{schoolData?.school_name}</h2>

            <p style={{ fontStyle: 'italic', margin: '5px 0' }}>
              Motto: <b>{schoolData?.motto}</b>
            </p>

            <p style={{ marginBottom: '15px' }}>{schoolData?.address}</p>

            <h3 style={{ margin: '15px 0', textDecoration: 'underline' }}>SUBJECT REPORT SHEET</h3>

            <div style={{ marginBottom: '10px', fontSize: '14px' }}>
              <p>
                <b>Class Level:</b> {classLevel?.short_name} {arm?.name} &nbsp; | &nbsp;
                <b>Term:</b> {term?.school_term_definition?.name} &nbsp; | &nbsp;
                <b>Session:</b> {term?.session?.name}
              </p>
              <p>
                <b>Subject:</b> {selectedSubject?.label} &nbsp; | &nbsp;
                <b>Subject Teacher(s):</b> {teacherNames?.join(', ')}
              </p>
            </div>

            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '9px',
                border: '1px solid #000',
                padding: '5px',
              }}
            >
              <PrintTableHeader />
              <tbody>
                {[...students].sort(sortByOrder).map((studElem, studIndex) => {
                  const sortedAssessmentBreakDown = breakdownObj?.assessments_and_breakdowns?.sort(
                    (a, b) =>
                      (a?.assessment?.assessment_order || 0) -
                      (b?.assessment?.assessment_order || 0),
                  );

                  return (
                    <tr key={studIndex} style={{ border: '1px solid #000', padding: '5px' }}>
                      <td className="stick" style={{ border: '1px solid #000', padding: '5px' }}>
                        <StudentBox
                          name={studElem.name}
                          code={studElem.code}
                          photo={studElem.photo}
                          pale
                          noHover
                        />
                        <div className="show_on_print">
                          <Text bold block>
                            {studElem.name}
                          </Text>
                          <Text size="0.8em">{studElem.code}</Text>
                        </div>
                      </td>
                      {sortedAssessmentBreakDown?.map((elem, index) => {
                        const assessmentId = elem?.assessment?.id;
                        const isCollapse = assessmentId ? collapse[assessmentId] : false;
                        const row: any = [];
                        elem?.breakdowns
                          ?.sort((a, b) => (b?.assessment_order || 0) - (a?.assessment_order || 0))
                          .map((subElem, subElemIndex) => {
                            const colWidth =
                              (subElem?.sub_assessment_breakdown_dtos?.length || 0) + 1;
                            row.push(
                              <td style={{ border: '1px solid #000', padding: '5px' }}></td>,
                            );
                          });
                        row.push(<td style={{ border: '1px solid #000', padding: '5px' }}></td>);
                        return row;
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div
              style={{
                marginTop: '15px',
                textAlign: 'left',
                fontSize: '14px',
                border: '1px solid #000',
                width: '500px',
              }}
            >
              <p style={{ border: '1px solid #000', padding: '8px' }}>
                <b>SUMMARY</b>
              </p>
              <p style={{ border: '1px solid #000', padding: '8px' }}>
                <b>No. of Students:</b> {students.length}
              </p>
              <p style={{ border: '1px solid #000', padding: '8px' }}>
                <b>Class Average:</b> ___________________
              </p>
            </div>
          </Box>
        </>
      </Box>
    );
  },
);
