import { Box, Button, Grid, Notify, Switch, Text } from '@flexisaf/flexibull2';
import Skeletonloader from 'components/SkeletonLoader';
import { Theme } from 'config/theme';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import useAIComment from '../results/hooks/useAIComment';
import { ColCel, ColHead, CollapseButton, CommentCol, StudentBox } from '../styles';
import AICommentsAllStudent from './components/AIcomment_allStudent';
import StudentItem from './components/studentItem';
import { useAssessmentsScorePost } from './hooks/useAssessmentScores';
import useGetScoreEntryTimeframeConfig from './hooks/useGetScoreEntryTimeframeConfig';

const sortByOrder = (a, b) => {
  if (a.order > b.order) {
    return 1;
  }
  if (a.order < b.order) {
    return -1;
  }
  return 0;
};

interface ScoreSheetProps {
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

export interface ScoreSheetRef {
  print: () => void;
}

export const ScoreSheet = forwardRef<ScoreSheetRef, ScoreSheetProps>(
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

    const { arm, class_level: classLevel, term } = classInfo;

    const { scoreEntryEnabled } = useGetScoreEntryTimeframeConfig({ termId: term?.term_id });

    // HANDLE THE HEADER CREATION
    const TableHeader = () => {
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
            <th rowSpan={3} className="gb_tal gb_pd stick">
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
                <th colSpan={colWidth} key={index}>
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

            <th className="gb_total" rowSpan={3}>
              TOTAL
              <span className="gb_total_score">/100</span>
            </th>
            <CommentCol as="th" rowSpan={5} close={collapseComment}>
              Comment
            </CommentCol>
          </tr>
          <tr>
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
                    >
                      <span>{subElem?.assessment_breakdown_name}</span>
                    </ColCel>,
                  );
                });

              row.push(
                <th className="gb_total" rowSpan={2}>
                  <span>TOTAL</span>
                  <span className="gb_total_score">/{elem?.assessment?.percentage || 0}</span>
                </th>,
              );
              return row;
            })}
            <th></th>
            <CommentCol as="th" close={collapseComment}></CommentCol>
          </tr>
          <tr>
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
                        >
                          <span>{subSubElem?.name}</span>
                        </ColCel>,
                      );
                    });

                  if ((subElem?.sub_assessment_breakdown_dtos?.length || 0) > 0) {
                    row.push(
                      <th className="gb_total" key={`${index}-${subElemIndex}`}>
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
      <Box className="gb_ass_box">
        <Grid default="auto max-content" md="auto max-content" lr="auto max-content" sm="1fr">
          <Box className="gb_ass_header">
            <Switch
              label="Show Comments"
              checked={!collapseComment}
              onChange={() => setCollapseComment(!collapseComment)}
            />
          </Box>

          <Box pad="10px 20px" align="right" className="gb_ass_right">
            <Button
              spaceRight
              iconLeft={<i className="saf-refresh" />}
              color={Theme.PrimaryFontColor}
              onClick={() => {
                generateBulkAIComment();
                setAImodal(true);
              }}
            >
              {' '}
              Generate comment for all student{' '}
            </Button>
            <Button
              onClick={() => submitData()}
              progress={loadingSave || loadingFormat || loadingStudents}
              disabled={loadingSave || loadingFormat || loadingStudents}
            >
              Save Entries
            </Button>
          </Box>
        </Grid>
        <Box>
          <Grid>
            <Box className="gb_ass_print_header">
              <Text size="18" bold spaceRight>
                Class Level: {classLevel?.short_name} {arm?.name}
              </Text>
            </Box>
            <Box className="gb_ass_print_header">
              <Text size="18" bold>
                Subject: {selectedSubject?.label}
              </Text>
            </Box>
            <Box className="gb_ass_print_header">
              <Text size="18" bold>
                Session: {term?.session?.name}
              </Text>
            </Box>
            <Box className="gb_ass_print_header">
              <Text size="18" bold>
                Session: {term?.school_term_definition?.name}
              </Text>
            </Box>
          </Grid>
          {loadingFormat || loadingStudents ? (
            <Skeletonloader />
          ) : (
            <div className="gb_ass_scroll" style={{ maxHeight: '500px' }}>
              <table className="gb_ass_table">
                <TableHeader />
                <tbody>
                  {[...students]?.sort(sortByOrder)?.map((studElem, studIndex) => {
                    return (
                      <StudentItem
                        studElem={studElem}
                        subjectId={selectedSubject?.id}
                        collapseComment={collapseComment}
                        collapse={collapse}
                        sort={sortByOrder}
                        key={studIndex}
                        updateStudentScore={() => {}}
                        breakdownObj={breakdownObj}
                        conflicts={[]}
                        activeConflict={[]}
                        handleConflict={() => {}}
                        forceAssessmentDisable={forceAssessmentDisable}
                        generateSingleAIComment={generateSingleAIComment}
                        loadingComment={loadingComment}
                        AIComment={AIComment}
                        resetComment={resetComment}
                        updateComment={handleStudentComment}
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

        <AICommentsAllStudent open={AImodal} close={() => setAImodal(false)} />
      </Box>
    );
  },
);
