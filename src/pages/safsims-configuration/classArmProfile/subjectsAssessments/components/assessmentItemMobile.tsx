import { Box, Table, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { lighten } from 'polished';
import { useEffect, useState } from 'react';
import { returnUpdatedList } from 'utils/utils';
import { ColTotal } from '../../styles';
import { addFunction } from '../assessmentSheet';
import BreakdownItemMobile from './breakdownItemMobile';

const AssessmentItemMobile = ({
  assElem,
  assIndex,
  assessments,
  sort,
  editSubject,
  isMobile = false,
}) => {
  const [assessment, setAssessment] = useState(assElem);
  const [total, setTotal] = useState(addFunction(assElem?.breakdown));

  useEffect(() => {
    setAssessment(assElem);
    setTotal(addFunction(assElem.breakdown));
  }, [assElem]);

  const editAssessment = (breakdown) => {
    const newBreakdowns = returnUpdatedList(breakdown, assessment.breakdown, 'id');
    setAssessment({
      ...assessment,
      breakdown: newBreakdowns,
      total: addFunction(newBreakdowns),
    });
    setTotal(addFunction(newBreakdowns));
  };

  useEffect(() => {
    editSubject(assessment);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assessment]);

  return (
    <>
      <Box pad="20px" margin="0 0 -50px 0">
        <Table firstColBorder cellPad="15px" style={{ tableLayout: 'auto', width: '100%' }}>
          <Box
            colSpan="4"
            style={{
              borderBottom: `1px solid ${lighten(0.2, Theme.PrimaryGrey)}`,
              padding: '15px',
              background: `${lighten(0.3, Theme.PrimaryGrey)}`,
              borderRadius: '3px 3px 0 0',
            }}
          >
            <Text bold size="12px" color={Theme.PrimaryGrey}>
              {assessment.name}
            </Text>
          </Box>
          <table>
            {/* <thead>
            <tr>
              {assessment.breakdown.sort(sort).map((subElem, index) => (
                <th style={{
                    borderRight: `1px solid ${Theme.PrimaryBorderColor}`,
                }}>
                  <Text color={Theme.PrimaryGrey}>{subElem.name}</Text>
                </th>
              ))}

              <th
                style={{
                  background: `${lighten(0.3, Theme.PrimaryGrey)}`,
                }}
              >
                <Text color={Theme.PrimaryGrey} bold uppercase>
                  Total
                </Text>
              </th>
            </tr>
          </thead> */}
            <tbody>
              {assessment.breakdown.sort(sort).map((subElem, subIndex) => {
                return (
                  <BreakdownItemMobile
                    key={subIndex}
                    subElem={subElem}
                    assElem={assElem}
                    editAssessment={editAssessment}
                  />
                );
              })}
              <tr>
                <td
                  style={{
                    background: `${lighten(0.3, Theme.PrimaryGrey)}`,
                  }}
                >
                  TOTAL
                </td>
                <ColTotal close={assElem.collapse} className="gb_tar gb_pd">
                  {total}
                </ColTotal>
              </tr>
            </tbody>
          </table>
        </Table>
      </Box>

      {/* {!isMobile ? (
        <ColTotal close={assElem.collapse} className="gb_tar gb_pd">
          {total}
        </ColTotal>
      ) : (
        <td style={{ background: `${lighten(0.3, Theme.PrimaryGrey)}` }}>
          <Text bold size="15px">
            {total}
          </Text>
        </td>
      )} */}
    </>
  );
};

export default AssessmentItemMobile;
