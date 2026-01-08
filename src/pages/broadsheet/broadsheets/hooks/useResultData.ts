import {
  AssessmentAnalysis,
  AssessmentDefinition,
  StudentCumulativeReportResponse,
  StudentReportResponse,
  StudentSkillAssessmentDto,
  StudentTraitAssessmentDto,
} from 'generated';
import moment from 'moment';
import { useMemo } from 'react';
import { getOrdinalSuffix, nameOrder } from 'utils/utils';

const generateGradeRangeString = (gradeRanges) => {
  let resultString = '';

  // Reverse the gradeRanges array
  gradeRanges?.reverse();

  gradeRanges?.forEach((gradeRange, index) => {
    const { letter_grade, start_range, end_range } = gradeRange;
    let rangeString = '';

    if (index === 0) {
      rangeString = `${letter_grade} (${end_range}% and below)`;
    } else {
      rangeString = `${letter_grade} (${start_range}-${end_range}%), `;
    }

    resultString = rangeString + resultString;
  });

  return resultString;
};

const handleGradeDetails = (grades) => {
  const gradesArr = grades?.map((grade) => {
    return `${grade?.letter_grade} = ${grade?.start_range}-${grade?.end_range},`;
  });

  return gradesArr?.join(' ');
};

const handleGroupingTraits = (traits: StudentTraitAssessmentDto[] | undefined) => {
  const traitsGroupNames = traits?.map((item) => item?.trait_definition?.trait?.trait_name);

  const uniqueGroupNames = [...new Set(traitsGroupNames)];
  const groupedTraits: Array<StudentTraitAssessmentDto[]> = [];
  uniqueGroupNames.forEach((groupName) => {
    const filteredTraits = traits?.filter(
      (item) => item?.trait_definition?.trait?.trait_name === groupName,
    );

    groupedTraits.push(filteredTraits!);
  });

  return groupedTraits?.map((arr) => {
    return {
      trait: arr[0]?.trait_definition?.trait?.trait_name,

      subtraits: arr?.map((trait) => {
        return {
          name: trait?.trait_definition?.definition,
          score: trait?.trait_rating_definition?.rating
            ? trait?.trait_rating_definition?.rating
            : 'Score not set',
        };
      }),
    };
  });
};

const handleGroupingSkills = (skills: StudentSkillAssessmentDto[] | any | undefined) => {
  const getGroupName = (item: any) => {
    if (item.skill?.skill_group?.group_name) {
      return item.skill.skill_group.group_name; // New payload structure
    }
    if (item.skill_projection?.skill_group_projection?.group_name) {
      return item.skill_projection.skill_group_projection.group_name; // Old payload structure
    }
    return null;
  };

  const getSkillAndRating = (item: any) => ({
    skill: item.skill?.skill_name || item.skill_projection?.skill_name || 'Skill name not set',
    rating:
      item.skill_rating_definition?.rating ||
      item.skill_rating_definition_projection?.skill_rating_definition_rating ||
      'Rating not set',
  });

  const skillsGroupNames = skills?.map(getGroupName)?.filter(Boolean) as string[];

  const uniqueGroupNames = [...new Set(skillsGroupNames)];

  const groupedSkills: Array<StudentSkillAssessmentDto[]> = [];

  uniqueGroupNames?.forEach((groupName) => {
    const filteredSkills = skills?.filter((item) => getGroupName(item) === groupName);
    groupedSkills?.push(filteredSkills!);
  });

  return uniqueGroupNames?.map((groupName) => {
    const filteredSkills = skills?.filter((item) => getGroupName(item) === groupName);

    return {
      headers: [{ name: groupName }, { name: 'Rating' }],
      tableData: filteredSkills?.map(getSkillAndRating),
    };
  });
};

const handleWeightedScore = (value) => {
  if (value === Math.floor(value)) {
    return Math.floor(value);
  } else {
    return value.toFixed(1);
  }
};

const useResultData = ({
  studentPayload,
  isCumulative,
}: {
  studentPayload: StudentCumulativeReportResponse | StudentReportResponse | any;
  isCumulative: boolean;
}) => {
  const term_result = useMemo(() => {
    return !isCumulative ? (studentPayload as StudentReportResponse)?.term_result : undefined;
  }, [isCumulative, studentPayload]);

  const class_level_trait_configuration_response = useMemo(() => {
    return !isCumulative
      ? (studentPayload as StudentReportResponse)?.class_level_trait_configuration_response
      : undefined;
  }, [isCumulative, studentPayload]);

  const result = useMemo(() => {
    return isCumulative ? (studentPayload as StudentCumulativeReportResponse)?.result : undefined;
  }, [isCumulative, studentPayload]);

  const {
    school_information,
    skill_assessments,
    term_comments,
    attendance,
    student: stud,
    class_information,
    student_trait_assessments,
    grades: gradeDetails,
    skill_rating_definitions,
    class_size,

    class_member_projection,
    grade_entity_projections,
  } = studentPayload;

  const term = class_information?.term;

  const student = stud || class_member_projection?.student_projection;
  const profilePic =
    student?.profile_pic || class_member_projection?.student_projection?.profile_picture || '';
  const termName =
    class_information?.term?.school_term_definition?.name ||
    class_member_projection?.term_projection?.school_term_definition_projection?.name ||
    '-';
  const session =
    class_information?.term?.session?.id ||
    class_member_projection?.term_projection?.session_projection?.session_id ||
    '-';
  const formTeacher =
    class_information?.main_form_teacher?.full_name ||
    class_member_projection?.class_level_projection?.main_form_teacher_full_name ||
    '-';
  const classLevel =
    class_information?.class_level?.short_name ||
    class_member_projection?.class_level_projection?.name ||
    '-';
  const classArm =
    class_information?.arm?.name || class_member_projection?.arm_projection?.name || '-';

  const grades = gradeDetails || grade_entity_projections;

  const trait_rating =
    class_level_trait_configuration_response?.trait_rating_and_definitions
      ?.trait_rating_definitions || [];

  const classTeacherComment = term_comments?.length
    ? term_comments.filter((item) => item.staff_comment_type === 'FORM_TEACHER_COMMENT')
    : [];

  const principalComment = term_comments?.length
    ? term_comments.filter((item) => item.staff_comment_type === 'PRINCIPAL_COMMENT')
    : [];

  const studentName = nameOrder({ data: student });
  const studentData = {
    ...school_information,
    principal_name: school_information?.owner || '-',
    principal_signature: school_information?.principal_signature || '-',
    form_teacher_signature: class_information?.main_form_teacher?.signature_url || '-',
    full_class_name: `${classLevel} ${classArm}`,
    class_level_name: classLevel,
    arm_name: classArm,
    term: termName,
    session: session,
    student_name: studentName,
    student_id: student?.student_id || '-',
    gender: student?.gender || '',
    profile_picture: profilePic,
    dob: moment(student?.dob).format('YYYY-MM-DD') || '-',
    height: student?.height || '-',
    weight: student?.weight || '-',
    current_year: '2022',
    end_date: moment(term?.end_date).format('YYYY-MM-DD') || '-',
    start_date: moment(term?.start_date).format('YYYY-MM-DD') || '-',
    next_term_start_date: moment(term?.next_term_start_date).format('YYYY-MM-DD') || '-',
    form_teacher_comment: classTeacherComment?.length ? classTeacherComment[0].comments : '-',
    principal_comment: principalComment?.length ? principalComment[0].comments : '-',
    grade: isCumulative
      ? result?.cumulative_result?.result?.grade || '-'
      : term_result?.term_result?.result?.grade || '-',
    age: moment(term?.end_date).diff(moment(student?.dob).format('YYYY-MM-DD'), 'years') || '-',
    average_score: isCumulative
      ? result?.cumulative_result?.result?.average_score || 0
      : term_result?.term_result?.result?.average_score || 0,
    highest_score: isCumulative
      ? result?.cumulative_result?.result?.highest_score || 0
      : term_result?.term_result?.result?.highest_score || 0,
    lowest_score: isCumulative
      ? result?.cumulative_result?.result?.lowest_score || 0
      : term_result?.term_result?.result?.lowest_score || 0,
    final_average: isCumulative
      ? result?.cumulative_result?.result?.final_average || 0
      : term_result?.term_result?.result?.final_average || 0,
    out_of: class_size || 0,
    position: isCumulative
      ? getOrdinalSuffix(result?.cumulative_result?.result?.position) || '0'
      : getOrdinalSuffix(term_result?.term_result?.result?.position) || '0',
    main_form_teacher: formTeacher,
    assistant_form_teacher: class_information?.assistant_form_teacher?.full_name || '-',
    days_school_opened: attendance?.days_school_opened || 0,
    total_days_absent: attendance?.total_days_absent || 0,
    total_days_late: attendance?.total_days_late || 0,
    total_days_present: attendance?.total_days_present || 0,
    total_days_not_recorded: attendance?.total_days_not_recorded || 0,
    total_score: isCumulative
      ? result?.cumulative_result?.result?.score || 0
      : term_result?.term_result?.result?.score || 0,
    no_of_subjects: isCumulative
      ? result?.cumulative_result?.subject_results?.length || '-'
      : term_result?.term_result?.subject_results?.length || '-',
    grade_details: handleGradeDetails(grades),
    grade_details_2: generateGradeRangeString(grades),
    month:
      term_result?.group_assessment_definition?.assessment_definitions?.[0]?.assessment_name?.toUpperCase() ||
      '-',
  };

  const gradeColors = useMemo(() => {
    const dic = {};
    grades?.forEach((item) => {
      if (item?.letter_grade) {
        dic[item?.letter_grade] = item.color;
      }
    });
    return dic;
  }, [grades]);

  const traitTableData = handleGroupingTraits(student_trait_assessments);

  const termResult = term_result
    ? term_result
    : { group_assessment_definition: { assessment_definitions: [] } };

  const assessmentDefinationBreakdonw =
    termResult?.group_assessment_definition?.assessment_definitions?.reduce<AssessmentDefinition[]>(
      (acc: AssessmentDefinition[], item) => {
        item?.assessment_breakdown_definitions?.forEach((breakdonw) => {
          acc.push(breakdonw);
        });
        return acc;
      },
      [],
    );

  const cumulativeResult = result ? result : { term_results: [] };
  const definitions = cumulativeResult?.group_assessment_definition?.assessment_definitions || [];

  const groupedSkills = handleGroupingSkills(skill_assessments);

  const generateReportTable = {
    result: () => {
      const headers = [
        ...(termResult?.group_assessment_definition?.assessment_definitions?.map((item, index) => {
          return {
            assessment_id: item?.id,
            assessment_name: item?.assessment_name,
            name: `${item?.assessment_name} (${item?.percentage})`,
            key: `assessment${index + 1}`,
          };
        }) || []),
      ];
      return {
        headers: headers,
        tableData: term_result?.term_result?.subject_results?.map((item) => {
          const assessmentsObj = {};

          item?.assessment_results?.forEach((assessment) => {
            const assessment_index = headers?.findIndex(
              (item) => item?.assessment_id === assessment?.result?.assessment_id,
            );
            if (assessment_index > -1) {
              assessmentsObj[`assessment${assessment_index + 1}`] = assessment?.result?.score;
            }
          });

          const percentage =
            item?.assessment_results
              ?.map((assessment) => assessment?.result?.percentage)
              .reduce((previousValue, currentValue) => {
                return (previousValue || 0) + (currentValue || 0);
              }, 0) ?? 1;
          const finalAverage = item?.result?.final_average ?? 0;
          const result = Math.trunc((finalAverage / percentage) * 100);
          return {
            subject_name: item?.subject_name || '-',
            ...assessmentsObj,
            final_average: finalAverage,
            percentage: `${result}%`,
            grade: item?.result?.grade || '-',
            pos: getOrdinalSuffix(item?.result?.position),
            out_of: item?.result?.out_of || '-',
            lowest_score: item?.result?.lowest_score || 0,
            highest_score: item?.result?.highest_score || 0,
            average_score: item?.result?.average_score || 0,
            subject_comment: item?.subject_comment || '-',
            remark: item?.result?.comments || '-',
          };
        }),
      };
    },
    result_assessment_breakdown: () => ({
      headers: [
        ...(termResult?.group_assessment_definition?.assessment_definitions?.map((item, index) => {
          return {
            name: `${item?.assessment_name}(${item?.percentage})`,
            key: `assessment${index + 1}`,
          };
        }) || []),
      ],
      secondHeaders: [
        ...(assessmentDefinationBreakdonw?.map((item, index) => {
          return {
            name: `${item?.assessment_name}`,
            key: `assessment${index + 1}`,
          };
        }) || []),
      ],
      tableData: term_result?.term_result?.subject_results?.map((item) => {
        const assessmentsObj = {};
        const listOfAssessments = item?.assessment_results?.reduce<AssessmentAnalysis[]>(
          (acc, assessment) => {
            const breakdown = assessment?.assessment_breakdowns;
            breakdown?.forEach((br) => {
              acc.push(br);
            });
            return acc;
          },
          [],
        );

        const newListOfAssessments = assessmentDefinationBreakdonw?.map((item) => {
          const assessment = listOfAssessments?.find((ass) => ass?.assessment_id === item?.id);
          if (assessment) {
            return assessment?.score;
          }
          return '-';
        });

        newListOfAssessments?.forEach((assessment, index) => {
          assessmentsObj[`assessment${index + 1}`] = assessment;
        });
        const percentage =
          item?.assessment_results
            ?.map((assessment) => assessment?.result?.percentage)
            .reduce((previousValue, currentValue) => {
              return (previousValue || 0) + (currentValue || 0);
            }, 0) ?? 1;
        const finalAverage = item?.result?.final_average ?? 0;
        const result = Math.trunc((finalAverage / percentage) * 100);
        return {
          subject_name: item?.subject_name || '-',
          ...assessmentsObj,
          final_average: finalAverage,
          percentage: `${result}%`,
          grade: item?.result?.grade || '-',
          pos: getOrdinalSuffix(item?.result?.position),
          out_of: item?.result?.out_of || '-',
          lowest_score: item?.result?.lowest_score || 0,
          highest_score: item?.result?.highest_score || 0,
          average_score: item?.result?.average_score || 0,
          subject_comment: item?.subject_comment || '-',
          remark: item?.result?.comments || '-',
        };
      }),
    }),
    single_assessment: () =>
      term_result?.term_result?.subject_results?.map((item) => {
        const assessmentBreakdowns = item?.assessment_results?.[0]?.assessment_breakdowns?.[0];
        const assessmentScore = assessmentBreakdowns?.score ?? 0;
        const assessmentPercentage = assessmentBreakdowns?.percentage ?? 0;
        const assessment_name = assessmentBreakdowns?.assessment_name ?? '-';
        const assessment = `${assessmentScore} / ${assessmentPercentage}`;
        const grade = assessmentBreakdowns?.grade?.toLowerCase() ?? '-';
        const scoreValue =
          (assessmentScore / (assessmentPercentage > 0 ? assessmentPercentage : 1)) * 10;
        const weighted_score = handleWeightedScore(scoreValue);
        return {
          headers: [
            {
              name: item?.subject_name?.toUpperCase() || '-',
            },
            {
              name: 'TOTAL',
            },
            {
              name: 'GRADE',
            },
            {
              name: 'WEIGHTED SCORE',
            },
          ],
          tableData: [
            {
              assessment_name,
              assessment,
              grade,
              weighted_score,
            },
          ],
        };
      }) ?? [],

    single_assessment_no_weighted: () =>
      term_result?.term_result?.subject_results?.map((item) => {
        const assessmentBreakdowns = item?.assessment_results?.[0]?.assessment_breakdowns?.[0];
        const assessmentScore = assessmentBreakdowns?.score ?? 0;
        const assessmentPercentage = assessmentBreakdowns?.percentage ?? 0;
        const assessment_name = assessmentBreakdowns?.assessment_name ?? '-';
        const assessment = `${assessmentScore} ${assessmentPercentage}`;
        const grade = assessmentBreakdowns?.grade?.toLowerCase() ?? '-';
        return {
          headers: [
            {
              name: item?.subject_name?.toUpperCase() || '-',
            },
            {
              name: 'OVERALL TOTAL',
            },
            {
              name: 'GRADE',
            },
          ],
          tableData: [
            {
              assessment_name,
              assessment,
              grade,
            },
          ],
        };
      }) ?? [],

    cumulative_report_sheet: () => ({
      headers: [
        ...(cumulativeResult?.term_results?.map((item, index) => {
          return {
            name: `${getOrdinalSuffix(index + 1)} Term`,
            key: `assessment${index + 1}`,
          };
        }) || []),
      ],
      tableData: cumulativeResult?.cumulative_result?.subject_results?.map((item) => {
        const termObj = {};
        const subjectTerms: any[] = [];

        cumulativeResult?.term_results?.forEach((elem, index) => {
          const filteredSubjects =
            elem?.term_result?.subject_results?.map((subject) =>
              subject.subject_id === item.subject_id ? subject : null,
            ) ?? [];

          if (filteredSubjects?.every((item) => item === null)) {
            subjectTerms.push({ result: { final_average: '-' } });
          } else {
            const selectedSubject = filteredSubjects.filter((elem) => elem?.subject_id);

            subjectTerms.push(...selectedSubject);
          }
        });

        subjectTerms?.forEach((item, index) => {
          termObj[`assessment${index + 1}`] = item.result?.final_average;
        });

        const parcent = cumulativeResult?.term_results
          ?.map((term) => term?.term_result?.result?.percentage)
          .reduce((previousValue, currentValue) => {
            return (previousValue ?? 0) + (currentValue ?? 0);
          }, 0);

        return {
          subject_name: item?.subject_name || '-',
          ...termObj,
          final_average: item?.result?.final_average,
          grade: item?.result?.grade || '-',
          pos: getOrdinalSuffix(item?.result?.position),
          out_of: item?.result?.out_of || '-',
          lowest_score: item?.result?.lowest_score || 0,
          highest_score: item?.result?.highest_score || 0,
          average_score: item?.result?.average_score || 0,
          comment: item?.result?.comments || '-',
          subject_comment: item?.result?.comments || '-',
          remark: item?.result?.comments || '-',
        };
      }),
    }),

    cumulative_report_breakdown: () => ({
      headers: [
        ...(cumulativeResult?.term_results?.map((item, index) => {
          return {
            name: `${getOrdinalSuffix(index + 1)} Term`,
            key: `assessment${index + 1}`,
          };
        }) || []),
      ],
      secondHeaders: [
        ...(cumulativeResult?.group_assessment_definition?.assessment_definitions?.map(
          (item, index) => {
            return {
              name: `${item?.assessment_name}(${item?.percentage})`,
              key: `assessment${index + 3}`,
            };
          },
        ) || []),
        {
          name: 'Total',
          key: `assessment${
            (cumulativeResult?.group_assessment_definition?.assessment_definitions?.length || 0) + 3
          }`,
        },
      ],
      tableData: cumulativeResult?.cumulative_result?.subject_results?.map((item) => {
        const termObj = {};
        const subjectTerms: any[] = [];

        cumulativeResult?.term_results?.forEach((elem, index) => {
          const filteredSubjects =
            elem?.term_result?.subject_results?.map((subject) =>
              subject.subject_id === item.subject_id ? subject : null,
            ) ?? [];

          if (filteredSubjects?.every((item) => item === null)) {
            subjectTerms.push({ result: { final_average: '-' } });
          } else {
            const selectedSubject = filteredSubjects.filter((elem) => elem?.subject_id);

            subjectTerms.push(...selectedSubject);
          }
        });

        subjectTerms?.forEach((item, index) => {
          if (index + 1 === 3) {
            // Sort assessment_results by display_order
            const sortedAssessments = [...(item?.assessment_results || [])].sort((a, b) => {
              const defA = definitions.find((def) => def?.id === a.result?.assessment_id);
              const defB = definitions.find((def) => def?.id === b.result?.assessment_id);

              return (defA?.display_order || 0) - (defB?.display_order || 0);
            });

            // Loop through sorted assessments
            sortedAssessments.forEach((assessment, i) => {
              const num = index + 1 + i;
              termObj[`assessment${num}`] = assessment.result?.final_average;
            });

            // Subject-level result after assessments
            termObj[`assessment${(sortedAssessments.length || 0) + (index + 1)}`] =
              item.result?.final_average;
          } else {
            termObj[`assessment${index + 1}`] = item.result?.final_average;
          }
        });

        const parcent = cumulativeResult?.term_results
          ?.map((term) => term?.term_result?.result?.percentage)
          .reduce((previousValue, currentValue) => {
            return (previousValue ?? 0) + (currentValue ?? 0);
          }, 0);

        return {
          subject_name: item?.subject_name || '-',
          ...termObj,
          final_average: item?.result?.final_average,
          grade: item?.result?.grade || '-',
          pos: getOrdinalSuffix(item?.result?.position),
          out_of: item?.result?.out_of || '-',
          lowest_score: item?.result?.lowest_score || 0,
          highest_score: item?.result?.highest_score || 0,
          average_score: item?.result?.average_score || 0,
          comment: item?.result?.comments || '-',
          subject_comment: item?.result?.comments || '-',
          remark: item?.result?.comments || '-',
        };
      }),
    }),

    early_year_results: () => ({
      headers: [
        {
          name: 'Subjects',
        },
        {
          name: 'Score',
        },
      ],
      tableData: traitTableData,
    }),

    skills: () => groupedSkills,

    scale: () => ({
      headers: [
        {
          name: 'SCALE',
        },
      ],
      tableData: skill_rating_definitions?.map((item) => {
        return {
          scale: `${item?.rating} - ${item?.remark}`,
        };
      }),
    }),

    early_years_keys: () => ({
      headers: [
        {
          name: 'KEYS',
        },
      ],
      tableData: trait_rating?.map((item) => {
        return {
          scale: `${item?.rating} - ${item?.comment}`,
        };
      }),
    }),

    attendance: () => ({
      headers: [
        { name: 'Present' },
        { name: 'Absent' },
        { name: 'Late' },
        { name: 'Recorded' },
        { name: 'Not Recorded' },
      ],
      tableData: [
        {
          days_present: attendance?.total_days_present,
          days_absent: attendance?.total_days_absent,
          days_late: attendance?.total_days_late,
          days_recorded: attendance?.total_days_recorded,
          days_not_recorded: attendance?.total_days_not_recorded,
        },
      ],
    }),
  };

  return {
    studentData,
    termResult,
    generateReportTable,
    gradeColors,
  };
};

export default useResultData;
