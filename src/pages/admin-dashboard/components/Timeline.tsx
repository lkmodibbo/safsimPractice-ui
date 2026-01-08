import {
  Box,
  Button,
  Grid,
  ProgressBar,
  Spacer,
  Tag,
  Text,
  Tooltip,
  Tooltiptext,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { TermDto } from 'generated';
import moment from 'moment';
import useActivityGet from 'pages/safsims-configuration/notification/hooks/useActivityGet';
import { useNavigate } from 'react-router-dom';
import { calculateDatePercentage } from 'utils/utils';
moment.locale('en');
interface IProps {
  term: TermDto | undefined;
}

const format = 'Do MMMM, YYYY';

const Timeline = ({ term }: IProps) => {
  const history = useNavigate();
  const today = moment();
  const start = term?.start_date ? moment(term?.start_date).toDate() : undefined;
  const end = term?.end_date ? moment(term?.end_date).toDate() : undefined;
  const percentage = start && end ? calculateDatePercentage(start, end) : 0;

  const startDate = today.isBefore(moment(start))
    ? today.format('YYYY-MM-DD')
    : moment(start).format('YYYY-MM-DD');
  const endDate = today.isAfter(moment(end))
    ? today.format('YYYY-MM-DD')
    : moment(end).format('YYYY-MM-DD');

  const { activities } = useActivityGet({
    startDate,
    endDate,
  });

  const todayActivities = activities.filter((item) =>
    today.isBetween(moment(item.start_date), moment(item.end_date), 'day', '[]'),
  );

  return (
    <>
      <Box
        background="#fff"
        style={{
          border: `1px solid ${Theme.PrimaryBorderColor}`,
          borderRadius: Theme.SecondaryRadius,
        }}
      >
        <Box
          pad="20px"
          style={{
            borderRadius: `${Theme.SecondaryRadius} ${Theme.SecondaryRadius} 0 0`,
            borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
          }}
        >
          <Grid default="auto max-content" alignItems="center">
            <Box>
              <Text block bold size={Theme.Paragraph}>
                Current Term Progress
              </Text>
              <Spacer space={5} />
              <Text size={Theme.Paragraph} color={Theme.PrimaryGrey}>
                Today: {today.format(format)}
              </Text>
            </Box>
            <Box>
              <Button
                onClick={() => history('/other-configs')}
                pale
                color={Theme.PrimaryFontColor}
                fontColor={Theme.PrimaryFontColor}
              >
                View expanded timeline{' '}
              </Button>
            </Box>
          </Grid>
        </Box>
        <Box pad="20px" background={Theme.PrimaryWhite}>
          <Box margin="0 0 15px">
            <Grid default="max-content max-content" style={{ justifyContent: 'space-between' }}>
              <Box>
                <Text color={Theme.PrimaryFontColor}>
                  {' '}
                  Term start: {term?.start_date
                    ? moment(term?.start_date).format(format)
                    : '--/--'}{' '}
                </Text>
              </Box>
              <Box>
                <Text color={Theme.PrimaryFontColor}>
                  {' '}
                  Term end: {term?.end_date ? moment(term?.end_date).format(format) : '--/--'}{' '}
                </Text>
              </Box>
            </Grid>
          </Box>
          <Tooltip style={{ width: '100%' }}>
            <ProgressBar height="10px" value={percentage} color={Theme.PrimaryColor} />
            <Tooltiptext top>
              <Text size={Theme.Small}>Today: 10 February, 2023</Text>
            </Tooltiptext>
          </Tooltip>
        </Box>
        <Box
          background={Theme.PrimaryWhite}
          pad="20px"
          style={{
            borderRadius: `0 0 ${Theme.SecondaryRadius} ${Theme.SecondaryRadius}`,
            borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
          }}
        >
          <Text block bold size={Theme.Paragraph}>
            Today's Activity{' '}
          </Text>
          <Box display="flex" margin="20px 0 0" style={{ justifyContent: 'start' }}>
            {todayActivities.length ? (
              todayActivities.map((item) => (
                <Tag
                  key={item.id}
                  color={Theme.PrimaryBorderColor}
                  style={{
                    border: 'none',
                    borderRadius: Theme.SecondaryRadius,
                    cursor: 'pointer',
                    margin: '0 10px 0 0',
                  }}
                >
                  <Text color={Theme.PrimaryFontColor}>{item.name}</Text>
                </Tag>
              ))
            ) : (
              <Text color={Theme.PrimaryGrey}>No activity today</Text>
            )}
          </Box>
        </Box>
      </Box>
    </>
  );
};

export default Timeline;
