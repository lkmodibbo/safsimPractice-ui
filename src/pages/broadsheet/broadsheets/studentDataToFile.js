import moment from 'moment';
import { nameOrder } from 'utils/utils';

export const studentsDataToFiles = (studentPayload, reportTemplate, cumulative) => {
  const {
    term_result,
    school_information,
    skill_assessments,
    term,
    term_comments,
    attendance,
    student,
    class_information,
    student_trait_assessments,
    grades,
    skill_rating_definitions,
    class_level_trait_configuration_response,
    class_size,
    result,
  } = studentPayload;

  const trait_rating =
    class_level_trait_configuration_response?.trait_rating_and_definitions
      ?.trait_rating_definitions || [];

  const classTeacherComment = term_comments?.length
    ? term_comments.filter((item) => item.staff_comment_type === 'FORM_TEACHER_COMMENT')
    : [];
  const principalComment = term_comments?.length
    ? term_comments.filter((item) => item.staff_comment_type === 'PRINCIPAL_COMMENT')
    : [];

  const generateGradeRangeString = (gradeRanges) => {
    let resultString = '';

    // Reverse the gradeRanges array
    gradeRanges.reverse();

    gradeRanges.forEach((gradeRange, index) => {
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

  const handleGradeDetails = () => {
    const gradesArr = grades?.map((grade) => {
      return `${grade?.letter_grade} = ${grade?.start_range}-${grade?.end_range},`;
    });

    return gradesArr?.join(' ');
  };

  const gradeColors = {};
  grades?.forEach((item) => {
    gradeColors[item.letter_grade] = item.color;
  });

  const getOrdinalSuffix = (number) => {
    var suffix = '';
    var lastDigit = number % 10;
    var secondLastDigit = Math.floor((number / 10) % 10);

    if (secondLastDigit == 1) {
      suffix = 'th';
    } else if (lastDigit == 1) {
      suffix = 'st';
    } else if (lastDigit == 2) {
      suffix = 'nd';
    } else if (lastDigit == 3) {
      suffix = 'rd';
    } else {
      suffix = 'th';
    }

    return number + suffix;
  };

  const handleGroupingTraits = (traits) => {
    const traitsGroupNames = traits?.map((item) => item?.trait_definition?.trait?.trait_name);

    const uniqueGroupNames = [...new Set(traitsGroupNames)];
    const groupedTraits = [];
    uniqueGroupNames.forEach((groupName) => {
      const filteredTraits = traits?.filter(
        (item) => item?.trait_definition?.trait?.trait_name === groupName,
      );

      groupedTraits.push(filteredTraits);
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

  const traitTableData = handleGroupingTraits(student_trait_assessments);
  const studentName = nameOrder({ data: student });
  const studentData = {
    ...school_information,
    principal_name: school_information?.owner || '-',
    principal_signature: school_information?.principal_signature || '-',
    form_teacher_signature: class_information?.main_form_teacher?.signature_url || '-',
    full_class_name: `${class_information?.class_level?.name || ''} ${
      class_information?.arm?.name || '-'
    }`,
    class_level_name: class_information?.class_level?.short_name || '-',
    arm_name: class_information?.arm?.name || '-',
    term: class_information?.term?.school_term_definition?.name || '-',
    session: class_information?.term?.session?.id || '-',
    student_name: studentName,
    student_id: student?.student_id || '-',
    gender: student?.gender || '',
    profile_picture: student?.profile_pic || '',
    dob: moment(student?.dob).format('YYYY-MM-DD') || '-',
    height: student?.height || '-',
    weight: student?.weight || '-',
    current_year: '2022',
    end_date: moment(term?.end_date).format('YYYY-MM-DD') || '-',
    start_date: moment(term?.start_date).format('YYYY-MM-DD') || '-',
    next_term_start_date: moment(term?.next_term_start_date).format('YYYY-MM-DD') || '-',
    form_teacher_comment: classTeacherComment?.length ? classTeacherComment[0].comments : '-',
    principal_comment: principalComment?.length ? principalComment[0].comments : '-',
    grade: cumulative
      ? result?.cumulative_result?.result?.grade || '-'
      : term_result?.term_result?.result?.grade || '-',
    age: moment().diff(moment(student?.dob).format('YYYY-MM-DD'), 'years') || '-',
    average_score: cumulative
      ? result?.cumulative_result?.result?.average_score || 0
      : term_result?.term_result?.result?.average_score || 0,
    highest_score: cumulative
      ? result?.cumulative_result?.result?.highest_score || 0
      : term_result?.term_result?.result?.highest_score || 0,
    lowest_score: cumulative
      ? result?.cumulative_result?.result?.lowest_score || 0
      : term_result?.term_result?.result?.lowest_score || 0,
    final_average: cumulative
      ? result?.cumulative_result?.result?.final_average || 0
      : term_result?.term_result?.result?.final_average || 0,
    out_of: class_size || 0,
    position: cumulative
      ? getOrdinalSuffix(result?.cumulative_result?.result?.position) || '0'
      : getOrdinalSuffix(term_result?.term_result?.result?.position) || '0',
    main_form_teacher: class_information?.main_form_teacher?.full_name || '-',
    assistant_form_teacher: class_information?.assistant_form_teacher?.full_name || '-',
    days_school_opened: attendance?.days_school_opened || 0,
    total_days_absent: attendance?.total_days_absent || 0,
    total_days_late: attendance?.total_days_late || 0,
    total_days_present: attendance?.total_days_present || 0,
    total_days_not_recorded: attendance?.total_days_not_recorded || 0,
    total_score: cumulative
      ? result?.cumulative_result?.result?.score || 0
      : term_result?.term_result?.result?.score || 0,
    no_of_subjects: cumulative
      ? result?.cumulative_result?.subject_results?.length || '-'
      : term_result?.term_result?.subject_results?.length || '-',
    grade_details: handleGradeDetails(),
    grade_details_2: generateGradeRangeString(grades),
    month:
      term_result?.group_assessment_definition?.assessment_definitions[0]?.assessment_name?.toUpperCase() ||
      '-',
  };

  const handleGroupingSkills = (skills) => {
    const skillsGroupNames = skills?.map((item) => item?.skill?.skill_group?.group_name);

    const uniqueGroupNames = [...new Set(skillsGroupNames)];
    const groupedSkills = [];
    uniqueGroupNames.forEach((groupName) => {
      const filteredSkills = skills?.filter(
        (item) => item?.skill?.skill_group?.group_name === groupName,
      );

      groupedSkills.push(filteredSkills);
    });

    return groupedSkills?.map((arr, index) => {
      return {
        headers: [
          {
            name: arr[0]?.skill?.skill_group?.group_name,
          },
          {
            name: 'Rating',
          },
        ],

        tableData: arr?.map((skill) => {
          return {
            skill: skill?.skill?.skill_name,
            rating: skill?.skill_rating_definition?.rating
              ? skill.skill_rating_definition?.rating
              : 'Rating not set',
          };
        }),
      };
    });
  };

  const termResult = term_result
    ? term_result
    : { group_assessment_definition: { assessment_definitions: [] } };

  const cumulativeResult = result ? result : { term_results: [] };

  const groupedSkills = handleGroupingSkills(skill_assessments);

  const handleWeightedScore = (value) => {
    if (value === Math.floor(value)) {
      return Math.floor(value);
    } else {
      return value.toFixed(1);
    }
  };

  const table = {
    result: {
      headers: [
        {
          name: 'Subjects',
          key: 'subject_name',
        },
        ...termResult?.group_assessment_definition?.assessment_definitions?.map((item, index) => {
          return {
            name: `${item?.assessment_name} (${item?.percentage})`,
            key: `assessment${index + 1}`,
          };
        }),

        {
          name: 'Total',
          key: 'final_average',
        },
        {
          name: 'Percentage',
          key: 'percentage',
          optional: true,
        },
        {
          name: 'Grade',
          key: 'grade',
        },
        {
          name: 'position',
          key: 'pos',
          optional: true,
        },
        {
          name: 'Out Of',
          key: 'out_of',
        },
        {
          name: `Low. In Class`,
          key: 'lowest_score',
        },
        {
          name: `High. In Class`,
          key: 'highest_score',
        },
        {
          name: `Class Average`,
          key: 'average_score',
        },
        {
          name: 'Comment',
          key: 'subject_comment',
          optional: true,
        },
        {
          name: 'Remark',
          key: 'remark',
        },
      ],
      tableData: term_result?.term_result?.subject_results.map((item) => {
        let assessmentsObj = {};
        const listOfAssessments = item?.assessment_results?.map(
          (assessment) => assessment?.result?.score,
        );
        listOfAssessments?.forEach((item, index) => {
          assessmentsObj[`assessment${index + 1}`] = item;
        });
        const parcent = item?.assessment_results
          ?.map((assessment) => assessment?.result?.percentage)
          .reduce((previousValue, currentValue) => {
            return previousValue + currentValue;
          });
        return {
          subject_name: item?.subject_name || '-',
          ...assessmentsObj,
          final_average: item?.result?.final_average,
          percentage: `${Math.trunc((item?.result?.final_average / parcent) * 100)}%`,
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
    },

    single_assessment: term_result?.term_result?.subject_results.map((item) => {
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
            assessment_name:
              item?.assessment_results[0]?.assessment_breakdowns[0]?.assessment_name || '-',
            assessment: `${item?.assessment_results[0]?.assessment_breakdowns[0]?.score || '-'}/${
              item?.assessment_results[0]?.assessment_breakdowns[0]?.percentage || '-'
            }`,
            grade:
              item?.assessment_results[0]?.assessment_breakdowns[0]?.grade?.toLowerCase() || '-',
            weighted_score: handleWeightedScore(
              (item?.assessment_results[0]?.assessment_breakdowns[0]?.score /
                item?.assessment_results[0]?.assessment_breakdowns[0]?.percentage) *
                10,
            ),
          },
        ],
      };
    }),

    single_assessment_no_weighted: term_result?.term_result?.subject_results.map((item) => {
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
            assessment_name:
              item?.assessment_results[0]?.assessment_breakdowns[0]?.assessment_name || '-',
            assessment: `${item?.assessment_results[0]?.assessment_breakdowns[0]?.score || '-'}/${
              item?.assessment_results[0]?.assessment_breakdowns[0]?.percentage || '-'
            }`,
            grade:
              item?.assessment_results[0]?.assessment_breakdowns[0]?.grade?.toUpperCase() || '-',
          },
        ],
      };
    }),

    cumulative_report_sheet: {
      headers: [
        {
          name: 'Subjects',
        },
        ...cumulativeResult?.term_results?.map((item, index) => {
          return {
            name: `${getOrdinalSuffix(index + 1)} Term`,
            key: `assessment${index + 1}`,
          };
        }),

        {
          name: 'AVE (100)',
          key: 'final_average',
        },
        {
          name: 'Grade',
          key: 'grade',
        },
        {
          name: 'POS',
          key: 'pos',
          optional: true,
        },
        {
          name: 'Out Of',
          key: 'out_of',
        },
        {
          name: `Low. In Class`,
          key: 'lowest_score',
        },
        {
          name: `High. In Class`,
          key: 'highest_score',
        },
        {
          name: `Class Average`,
          key: 'average_score',
        },
        {
          name: 'Comment',
          key: 'subject_comment',
          optional: true,
        },
      ],
      tableData: cumulativeResult?.cumulative_result?.subject_results.map((item) => {
        let termObj = {};
        const subjectTerms = [];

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
            return previousValue + currentValue;
          });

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
          subject_comment: item?.result?.comments || '-',
          remark: item?.result?.comments || '-',
        };
      }),
    },

    early_year_results: {
      headers: [
        {
          name: 'Subjects',
        },
        {
          name: 'Score',
        },
      ],
      tableData: traitTableData,
    },

    skills: groupedSkills,

    scale: {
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
    },

    early_years_keys: {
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
    },

    attendance: {
      headers: [
        { name: 'Months' },
        { name: 'Present' },
        { name: 'Absent' },
        { name: 'Late' },
        { name: 'Not Recorded' },
      ],
      tableData: attendance?.monthly_attendance?.map((item) => {
        return {
          month: item?.month,
          days_present: item?.total_present,
          days_absent: item?.total_absent,
          days_late: item?.total_late,
          days_not_recorded: item?.total_not_recorded,
        };
      }),
    },
  };

  let html_template = reportTemplate?.template_data?.template;

  Object.keys(studentData).forEach((elem) => {
    html_template = html_template?.replace(`{{${elem}}}`, studentData[elem]);
  });

  reportTemplate?.template_data?.tags?.image?.forEach((elem) => {
    html_template = html_template?.replace(`{{${elem}}}`, studentData[elem]);
  });

  let resultTable;

  const sortTableData = (tableData, headers) => {
    const returnData = [];
    tableData?.forEach((data) => {
      let mapping = headers.map((header) => {
        return {
          [header.key]: data[header.key],
        };
      });

      let finalObj = {};

      for (let i = 0; i < mapping.length; i++) {
        Object.assign(finalObj, mapping[i]);
      }
      returnData.push(finalObj);
    });

    return returnData;
  };

  const tableWithHeaders = [
    'result',
    'result_assessment_breakdown',
    'cumulative_report_sheet',
    'cumulative_report_breakdown',
  ];

  const headersTable = reportTemplate?.template_data?.tags?.table.find((table) =>
    tableWithHeaders.includes(table),
  );

  let newHeaders = [];
  let tableData = [];

  if (
    reportTemplate?.template_data?.tags?.resultHeaders &&
    reportTemplate?.template_data?.tags?.resultHeaders.length > 0 &&
    reportTemplate?.template_data?.tags?.resultHeaders[0]?.key
  ) {
    reportTemplate?.template_data?.tags?.resultHeaders?.forEach((data) => {
      const headerObj = table[headersTable]?.headers.find((header) => data.key === header.key);

      if (headerObj) {
        newHeaders.push({ ...data, name: headerObj.name });
      } else {
        newHeaders.push(data);
      }
    });

    tableData = sortTableData(table[headersTable]?.tableData, newHeaders);

    const resultTableStyle = reportTemplate?.template_data?.tags?.resultTableStyle;

    resultTable = `
            <thead>
              ${newHeaders
                ?.map((headerCell) => {
                  return `<th style="font-weight: ${
                    headerCell.headerfontWeight ? headerCell.headerfontWeight : 'normal'
                  }; background-color: ${
                    resultTableStyle.totalBackgroudColor && headerCell.key === 'final_average'
                      ? resultTableStyle.totalBackgroudColor
                      : headerCell.backgroundColor
                  }; width: ${headerCell.width}; border-color: ${resultTableStyle.borderColor}">${
                    headerCell.name
                  }</th>`;
                })
                ?.join('')}
            </thead>
                              <tbody style={{borderColor: resultTableStyle.borderColor}>
                                  ${
                                    tableData &&
                                    tableData
                                      ?.map((bodyRow, index) => {
                                        return `
                                      <tr style="border-color: ${
                                        resultTableStyle.borderColor
                                      }; background-color: ${
                                          (index + 1) % 2 === 0 ? resultTableStyle.rowColor : null
                                        }">${Object.keys(bodyRow)
                                          ?.map((key) => {
                                            return `<td style="background-color: ${
                                              resultTableStyle.totalBackgroudColor &&
                                              key === 'final_average'
                                                ? resultTableStyle.totalBackgroudColor
                                                : null
                                            }; border-color: ${
                                              resultTableStyle.borderColor
                                            }; color: ${
                                              key === 'final_average' || key === 'grade'
                                                ? gradeColors[bodyRow['grade']]
                                                : null
                                            }; ">${bodyRow[key]}</td>`;
                                          })
                                          .join('')}</tr>`;
                                      })
                                      .join('')
                                  }
                              </tbody>
        `;
  } else {
    const filteredHeaders = table[headersTable]?.headers?.filter(
      (header) => !header.hasOwnProperty('optional'),
    );

    const tableData = sortTableData(table[headersTable]?.tableData, filteredHeaders);

    resultTable = ` <thead>
              ${filteredHeaders
                ?.map((headerCell) => {
                  return `<th>${headerCell.name}</th>`;
                })
                .join('')}
            </thead>
                              <tbody>
                                  ${
                                    tableData &&
                                    tableData
                                      .map((bodyRow) => {
                                        return `
                                      <tr>${Object.keys(bodyRow)
                                        .map((key, index) => {
                                          return `<td style="color: ${
                                            key === 'final_average' || key === 'grade'
                                              ? gradeColors[bodyRow['grade']]
                                              : null
                                          }" >${bodyRow[key]}</td>`;
                                        })
                                        .join('')}</tr>`;
                                      })
                                      .join('')
                                  }
                              </tbody>
        `;
  }

  html_template = html_template?.replace(`{{result}}`, resultTable);

  const tableStyle = reportTemplate?.template_data?.tags?.tableStyle
    ? reportTemplate?.template_data?.tags?.tableStyle
    : {};

  table?.skills?.forEach((item, index) => {
    const skillTable = `
            <thead>
              ${item?.headers
                ?.map((headerCell) => {
                  return `<th style="color: ${
                    tableStyle['skills1'] && tableStyle['skills1']?.color
                  }; background: ${tableStyle['skills1'] && tableStyle['skills1']?.background};">${
                    headerCell.name
                  }</th>`;
                })
                ?.join('')}
            </thead>
                              <tbody>
                                  ${
                                    item?.tableData &&
                                    item?.tableData
                                      ?.map((bodyRow) => {
                                        return `
                                      <tr>${Object.values(bodyRow)
                                        ?.map((tableCell, index) => {
                                          return `<td>${tableCell}</td>`;
                                        })
                                        .join('')}</tr>`;
                                      })
                                      .join('')
                                  }
                              </tbody>
        `;
    html_template = html_template?.replace(`{{skills${++index}}}`, skillTable);
  });

  const attendanceTable = `
            <thead>
              ${table?.attendance?.headers
                ?.map((headerCell) => {
                  return `<th style="color: ${
                    tableStyle['attendance'] && tableStyle['attendance']?.color
                  }; background: ${
                    tableStyle['attendance'] && tableStyle['attendance']?.background
                  }">${headerCell.name}</th>`;
                })
                .join('')}
            </thead>
                              <tbody>
                                  ${
                                    table?.attendance?.tableData &&
                                    table?.attendance?.tableData
                                      ?.map((bodyRow) => {
                                        return `
                                      <tr>${Object.values(bodyRow)
                                        .map((tableCell, index) => {
                                          return `<td>${tableCell}</td>`;
                                        })
                                        .join('')}</tr>`;
                                      })
                                      .join('')
                                  }
                              </tbody>
        `;
  html_template = html_template?.replace(`{{attendance}}`, attendanceTable);

  const singleAssessment = table?.single_assessment?.map((subject) => {
    return ` <table class="CellTable" style="font-size: 10pt;">
              <thead>
              ${subject?.headers
                ?.map((headerCell) => {
                  return `<th>${headerCell.name}</th>`;
                })
                .join('')}
            </thead>
                              <tbody>
                                  ${
                                    subject?.tableData &&
                                    subject?.tableData
                                      ?.map((bodyRow) => {
                                        return `
                                      <tr style="background: #e6e6e6">${Object.values(bodyRow)
                                        ?.map((tableCell, index) => {
                                          return `<td>${tableCell}</td>`;
                                        })
                                        .join('')}</tr>`;
                                      })
                                      .join('')
                                  }
                              </tbody>
                        </table>
        `;
  });
  html_template = html_template?.replace(`{{single_assessment}}`, singleAssessment);
  html_template = html_template?.replace(`{{individual_assessment}}`, singleAssessment);

  const singleAssessmentNoWeighted = table?.single_assessment_no_weighted?.map((subject) => {
    return ` <table class="CellTable" style="font-size: 10pt;">
              <thead>
              ${subject?.headers
                ?.map((headerCell) => {
                  return `<th>${headerCell.name}</th>`;
                })
                .join('')}
            </thead>
                              <tbody>
                                  ${
                                    subject?.tableData &&
                                    subject?.tableData
                                      ?.map((bodyRow) => {
                                        return `
                                      <tr style="background: #e6e6e6">${Object.values(bodyRow)
                                        .map((tableCell, index) => {
                                          return `<td>${tableCell}</td>`;
                                        })
                                        .join('')}</tr>`;
                                      })
                                      .join('')
                                  }
                              </tbody>
                        </table>
        `;
  });
  html_template = html_template?.replace(
    `{{single_assessment_no_weighted}}`,
    singleAssessmentNoWeighted,
  );

  const cumulativeTable = `
            <thead>
              ${newHeaders
                ?.map((headerCell) => {
                  return `<th style="color: ${
                    tableStyle['cumulative_report_sheet'] &&
                    tableStyle['cumulative_report_sheet']?.color
                  }; background: ${
                    tableStyle['cumulative_report_sheet'] &&
                    tableStyle['cumulative_report_sheet']?.background
                  }">${headerCell.name}</th>`;
                })
                .join('')}
            </thead>
                              <tbody>
                                  ${
                                    tableData &&
                                    tableData
                                      ?.map((bodyRow) => {
                                        return `
                                      <tr>${Object.keys(bodyRow)
                                        ?.map((key, index) => {
                                          return `<td style="color: ${
                                            key === 'final_average' || key === 'grade'
                                              ? gradeColors[bodyRow['grade']]
                                              : null
                                          }" >${bodyRow[key]}</td>`;
                                        })
                                        .join('')}</tr>`;
                                      })
                                      .join('')
                                  }
                              </tbody>
        `;
  html_template = html_template?.replace(`{{cumulative_report_sheet}}`, cumulativeTable);

  const earlyYearsTable = `
            <thead>
              ${table?.early_year_results?.headers
                ?.map((headerCell) => {
                  return `<th style="color: ${
                    tableStyle['early_year_results'] && tableStyle['early_year_results']?.color
                  }; background: ${
                    tableStyle['early_year_results'] && tableStyle['early_year_results']?.background
                  }">${headerCell.name}</th>`;
                })
                .join('')}
            </thead>
                              <tbody>
                                  ${
                                    table?.early_year_results?.tableData &&
                                    table?.early_year_results?.tableData
                                      ?.map((bodyRow) => {
                                        return `
                                             <tr>
                                                <td data-label="status">${' '}</td>
                                                </tr>
                                                        <tr>
                                                         <td data-label="status"><b>${
                                                           bodyRow.trait
                                                         }</b></td>
                                                        </tr>
                                                        ${bodyRow.subtraits
                                                          ?.map(
                                                            (subtrait) =>
                                                              `<tr>
                                                              <td data-label="status">${subtrait.name}</td>
                                                              <td data-label="status">${subtrait.score}</td>
                                                             </tr>`,
                                                          )
                                                          .join('')}
                                      `;
                                      })
                                      .join('')
                                  }
                              </tbody>
        `;
  html_template = html_template?.replace(`{{early_year_results}}`, earlyYearsTable);

  const scaleTable = `
            <thead>
              ${table?.scale?.headers
                ?.map((headerCell) => {
                  return `<th style="color: ${
                    tableStyle['scale'] && tableStyle['scale']?.color
                  }; background: ${tableStyle['scale'] && tableStyle['scale']?.background}">${
                    headerCell.name
                  }</th>`;
                })
                .join('')}
            </thead>
                              <tbody>
                                  ${
                                    table?.scale?.tableData &&
                                    table?.scale?.tableData
                                      ?.map((bodyRow) => {
                                        return `
                                      <tr>${Object.values(bodyRow)
                                        .map((tableCell, index) => {
                                          return `<td>${tableCell}</td>`;
                                        })
                                        .join('')}</tr>`;
                                      })
                                      .join('')
                                  }
                              </tbody>
        `;

  html_template = html_template?.replace(`{{scale}}`, scaleTable);

  const earlyYearsRatingTable = `
            <thead>
              ${table?.early_years_keys?.headers
                ?.map((headerCell) => {
                  return `<th style="color: ${
                    tableStyle['early_years_keys'] && tableStyle['early_years_keys']?.color
                  }; background: ${
                    tableStyle['early_years_keys'] && tableStyle['early_years_keys']?.background
                  }">${headerCell.name}</th>`;
                })
                .join('')}
            </thead>
                              <tbody>
                                  ${
                                    table?.early_years_keys?.tableData &&
                                    table?.early_years_keys?.tableData
                                      ?.map((bodyRow) => {
                                        return `
                                      <tr>${Object.values(bodyRow)
                                        ?.map((tableCell, index) => {
                                          return `<td>${tableCell}</td>`;
                                        })
                                        .join('')}</tr>`;
                                      })
                                      .join('')
                                  }
                              </tbody>
        `;
  html_template = html_template?.replace(`{{early_years_keys}}`, earlyYearsRatingTable);

  reportTemplate?.template_data?.tags?.table.forEach((elem) => {
    html_template = html_template?.replace(`{{${elem}}}`, ' ');
  });

  return {
    content: html_template,
    name: `${studentData?.student_name}.pdf`,
  };
};
