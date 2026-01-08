//function to filter results in broadsheet basedd on all subjects
export const sortSubjectArray = (arr1: any[], arr2: any[]) => {
  //where arr1 is all subjects and arr2 is subjects with result
  const subjectsWithoutResult = arr1
    ?.filter(({ id }) => !arr2?.some((subject) => subject.subject_id === id))
    .map((subject) => ({
      result: {
        average_score: '-',
        final_average: '_',
        position: '-',
        grade: '-',
        score: '-',
      },
      subject_id: subject.id,
      abbreviation: subject.abbreviation,
    }));

  const finalArray = subjectsWithoutResult.concat(arr2).sort((a, b) => {
    return a.abbreviation.localeCompare(b.abbreviation);
  });

  return finalArray;
};
