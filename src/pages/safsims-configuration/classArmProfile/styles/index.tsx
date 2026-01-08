import { Notify, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { lighten, transparentize } from 'polished';
import { useEffect, useState } from 'react';
import styled, { css } from 'styled-components';
import { ProfileImg } from '../../../staff-management/styles';

export const GradeBookLayout = styled.div`
  width: 100%;
  box-sizing: border-box;

  @page {
    size: landscape;
  }

  & .gb_header {
    background: ${(props) => props.theme.PrimaryColor};
    padding: 20px;
    color: #fff;
    display: grid;
    grid-template-columns: auto 30px;

    & .gb_icon {
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 16px;
      cursor: pointer;
    }

    @media print {
      display: none;
    }
  }
  & .school-info {
    display: none;
  }
  & .gb_current {
    background: ${(props) => props.theme.PrimaryFade};

    @media print {
      & .school-info {
        display: grid;
        grid-template-columns: auto max-content;
        align-items: flex-end;
        padding: 20px;
        & .school-info-left img {
          max-height: 80px;
          display: block;
          margin-bottom: 10px;
        }
        & .school-info-right {
          text-align: right;
        }
      }
    }
  }
  & .gb_second_header {
    @media print {
      display: none;
    }
  }
  & .gb_ass_box {
    border: 1px solid ${(props) => props.theme.PrimaryBorderColor};
    border-radius: 10px;
    overflow: hidden;

    & .gb_ass_header {
      padding: 10px;
      @media print {
        display: none;
      }
    }
    & .gb_ass_print_header {
      display: none;
      @media print {
        padding: 10px;
        display: block;
      }
    }
    & .gb_ass_right {
      @media print {
        display: none;
      }
    }
    & .gb_ass_scroll {
      position: relative;
      /* overflow-y: hidden; */
      overflow-x: auto;
    }
    & .gb_ass_table {
      border-collapse: collapse;
      background: #fff;
      border-top: 1px solid ${(props) => props.theme.PrimaryBorderColor};
      width: 100%;
      height: 100%;
      overflow: scroll;
      position: relative;
      table-layout: auto;
      white-space: nowrap;
      transition: all 0.3s ease-in-out;

      @media print {
        font-size: 8px;

        & tbody {
          & tr {
            & td {
              padding-top: 3px;
              padding-bottom: 3px;
            }
          }
        }
      }

      & thead {
        background: ${(props) => props.theme.PrimaryFade};
        transition: all 0.3s ease-in-out;
        th {
          padding: 10px 5px;
          font-weight: 400;
          border-right: 1px solid ${(props) => props.theme.PrimaryBorderColor};
          border-bottom: 1px solid ${(props) => props.theme.PrimaryBorderColor};
          transition: all 0.3s ease-out;
          position: relative;
          z-index: 0;
          /* max-width: 90px; */
          &:last-child {
            border-right: none;
          }
        }
      }
      & .gb_total {
        width: 60px;
        position: relative;
        padding-right: 18px;

        & .gb_total_score {
          position: absolute;
          right: 2px;
          bottom: 2px;
          opacity: 0.5;
        }
      }
      & tbody {
        transition: all 0.3s ease-in-out;
        & tr {
          transition: all 0.3s ease-in-out;

          & td {
            border-bottom: 1px solid ${(props) => props.theme.PrimaryBorderColor};
            border-right: 1px solid ${(props) => props.theme.PrimaryBorderColor};
            padding: 0;
            width: 70px;
            transition: all 0.3s ease-out;
            position: relative;
            z-index: 0;
            /* max-width: 90px; */

            &:last-child {
              border-right: none;
            }
            &:first-child {
              min-width: 200px;
              width: auto;
            }
            & input {
              min-height: 35px;
              height: 100% !important;
              width: 100%;
              min-width: 60px;
              max-width: 90px;
              display: block;
              padding: 8px;
              border: 1px solid transparent;
              background: rgba(255, 255, 255, 1);
              @media print {
                display: none;
              }
              &:focus {
                outline: none;
                box-shadow: 0 0 8px ${(props) => transparentize(0.6, props.theme.PrimaryColor)};
                border: 1px solid ${(props) => props.theme.PrimaryColor};
              }
            }

            @media print {
              padding: 0px;

              & img {
                display: none;
              }
            }
          }

          &:hover {
            /* border-bottom: 1px solid ${(props) =>
              transparentize(0.6, props.theme.PrimaryColor)}; */
            & td {
              background: ${(props) => transparentize(0.95, props.theme.PrimaryColor)};
              &.stick {
                background: ${(props) => lighten(0.45, props.theme.PrimaryColor)};
              }
            }
          }
          &:nth-child(even) {
            background: ${(props) => transparentize(0.5, props.theme.PrimaryFade)};
          }
        }
      }
      & .gb_tar {
        text-align: right;
      }
      & .gb_print_total {
        @media print {
          visibility: hidden;
        }
      }
      & .gb_tac {
        text-align: center;
      }
      & .gb_tal {
        text-align: left;
      }
      & .gb_pd {
        padding: 0 10px;
      }
      /* & .gb_cell_head{
                display: grid;
                width: 100%;
                grid-template-columns: minmax(60px, auto) max-content;
                align-items: center;
                padding: 0 10px;
                & span{
                    display: block;
                    text-align: center;
                    white-space: nowrap;
                    text-overflow: ellipsis;
                    overflow: hidden;
                }

                justify-content: center;
            } */
      & .stick {
        position: sticky;
        z-index: 1;
        left: 0;
        background: #fff;
        border-right: 1px solid ${(props) => props.theme.PrimaryBorderColor} !important;
        & .show_on_print {
          display: none;

          @media print {
            display: block;
            padding: 5px 15px;
          }
        }
      }
    }
  }
  & .gb_area {
    border-top: 1px solid ${(props) => props.theme.PrimaryBorderColor};
    min-height: calc(100vh - 4vh - 150px);
    position: relative;
    display: grid;
    grid-template-columns: minmax(280px, 280px) auto;
    box-sizing: border-box;

    .gb_leftpane {
      border-right: 1px solid ${(props) => props.theme.PrimaryBorderColor};
      background: ${(props) => props.theme.PrimaryFade};
    }

    .gb_title {
      height: 50px;
      display: flex;
      align-items: center;
      border-bottom: 1px solid ${(props) => props.theme.PrimaryBorderColor};
      padding: 0 15px;
    }
    .gb_search {
      height: 70px;
      display: flex;
      align-items: center;
      border-bottom: 1px solid ${(props) => props.theme.PrimaryBorderColor};
      padding: 0 15px;
    }
    & .gb_scroll {
      max-height: calc(100vh - 4vh - 280px);
      overflow-y: scroll;
    }
    & .gb_assess {
      min-height: calc(100vh - 4vh - 150px);
      display: grid;
      grid-template-rows: 80px auto max-content;
      & .gb_student {
        border-bottom: 1px solid ${(props) => props.theme.PrimaryBorderColor};
        display: grid;
        padding: 20px;
        grid-template-columns: 40px auto max-content;
        grid-gap: 20px;
        align-items: center;
      }
      & .gb_grade_grid {
        display: grid;
        /* grid-template-columns: minmax(400px, 500px) minmax(400px, 500px) minmax(400px, 500px); */
        grid-template-columns: auto auto auto;
        align-items: flex-start;
        grid-gap: 0px;

        @media (max-width: 1400px) {
          grid-template-columns: minmax(400px, 500px) minmax(400px, 500px);
        }
        @media (max-width: 1200px) {
          grid-template-columns: 100%;
        }
      }
      & .gb_comment {
        border-top: 1px solid ${(props) => props.theme.PrimaryBorderColor};
        padding: 20px 30px;
        & .gb_comment_label {
          margin-bottom: 10px;
          display: block;
        }
      }
    }
  }
`;

export const StudentBoxWrapper = styled.div`
  @media print {
    display: none;
  }

  display: grid;
  padding: 15px;
  height: 60px;
  grid-template-columns: max-content auto 20px;
  grid-gap: 10px;
  /* border-bottom: 1px solid ${(props) => props.theme.PrimaryBorderColor}; */
  position: relative;
  align-items: center;
  /* transition: all 0.3s ease-out; */
  ${(props) =>
    !props.noHover &&
    css`
      cursor: pointer;
    `}

  & .tick {
    color: ${(props) => props.theme.PrimaryColor};
    display: flex;
    align-items: center;
    justify-content: center;
    height: 20px;
    width: 20px;
  }
  & .bland {
    height: 14px;
    width: 14px;
    border: 1px solid rgba(0, 0, 0, 0.1);
    border-radius: 50%;
  }
  &:nth-child(even) {
    background: rgba(0, 0, 0, 0.02);
  }
  &:hover {
    ${(props) =>
      !props.noHover &&
      css`
        box-shadow: 0 2px 10px ${(props) => transparentize(0.8, props.theme.PrimaryColor)};
        background: ${(props) => transparentize(0.9, props.theme.PrimaryColor)};
      `}
  }
  ${(props) =>
    props.active &&
    css`
      background: ${(props) => props.theme.PrimaryColor};
      color: #ffffff;
      &:nth-child(even) {
        background: ${(props) => props.theme.PrimaryColor};
      }
      &:hover {
        background: ${(props) => transparentize(0.05, props.theme.PrimaryColor)};
      }
    `}
`;
const RadialWrapper = styled.svg`
  transform: rotateZ(-90deg);
  & circle.chart-line {
    fill: none;
    stroke-linecap: round;
    stroke: ${(props) => (props.color ? props.color : props.theme.PrimaryColor)};
    stroke-width: ${(props) => props.thickness};
    stroke-dasharray: ${(props) => (((2 * 22 * props.size) / 14) * props.percent) / 100}
      ${(props) => (2 * 22 * props.size) / 14};
  }
  & circle.chart-bk {
    fill: ${(props) => (props.innerShade ? props.innerShade : 'none')};
    stroke: ${(props) => (props.outline ? props.outline : 'rgba(0,0,0,0.1)')};
    stroke-width: ${(props) => props.thickness};
  }
`;
export const RadialProgress = (props) => {
  const { size, thickness, color } = props;
  return (
    <RadialWrapper
      {...props}
      height={`${size + thickness * 2}px`}
      width={`${size + thickness * 2}px`}
      viewBox={`0 0 ${size + thickness * 2} ${size + thickness * 2}`}
    >
      <circle
        className="chart-bk"
        r={size / 2}
        cx={size / 2 + thickness}
        cy={size / 2 + thickness}
      />
      <circle
        className="chart-line"
        r={size / 2}
        cx={size / 2 + thickness}
        cy={size / 2 + thickness}
      />
    </RadialWrapper>
  );
};

export const StudentBox = (props) => {
  return (
    <StudentBoxWrapper {...props}>
      {props.photo && (
        <ProfileImg
          src={props.photo}
          height="30px"
          width="30px"
          style={{ background: '#ececec', transition: 'all 0.3s ease-out' }}
        />
      )}
      <div style={{ cursor: 'pointer' }}>
        <Text bold={props.active || props.done} block>
          {props.name}
        </Text>
        <Text size="0.8em">{props.code}</Text>
      </div>
      <div>
        {props.hasConflict && (
          <RadialProgress
            style={{ cursor: 'pointer' }}
            color={Theme.PrimaryRed}
            onClick={() => {
              if (props.hasConflict) props.handleConflict();
            }}
            size={12}
            thickness={2}
            percent={100}
          />
        )}
        {
          // TODO: We don't have provision for this progress
          !props.active && (
            <>
              {props.ongoing ? (
                <RadialProgress size={12} thickness={1} percent={props.ongoing} />
              ) : props.done ? (
                <div className="tick">
                  <i className="saf-fi-rr-check" />
                </div>
              ) : (
                <div />
              )}
            </>
          )
        }
      </div>
    </StudentBoxWrapper>
  );
};

const CollapseWrapper = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  height: 30px;
  width: 34px;
  border-radius: ${(props) => props.theme.Primaryradius};
  cursor: pointer;

  @media print {
    display: none;
  }

  & i {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: 0.3s ease-out;
  }

  ${(props) =>
    props.collapsed &&
    css`
      & i {
        transform: rotateY(180deg);
      }
    `}
  &:hover {
    background: rgba(0, 0, 0, 0.1);
  }
`;

export const CollapseButton = (props) => {
  return (
    <CollapseWrapper {...props}>
      <i className="flexibull-angle-right" />
      <i className="flexibull-angle-left" />
    </CollapseWrapper>
  );
};

export const ColHead = styled.div`
  display: grid;
  grid-template-columns: auto max-content;
  width: 100%;
  padding: 0 10px;
  align-items: center;
  /* display: block; */
  & span {
    white-space: nowrap;
    text-align: center;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  ${(props) =>
    props.close &&
    css`
      grid-template-columns: 40px max-content;
    `}
`;

export const ColCel = styled.th`
  & span {
    transition: all 0.3s ease-in-out;
  }
  ${(props) =>
    props.close &&
    css`
      background: #fff;
      width: 0;
      min-width: 0;
      border-bottom-color: ${(props) => props.theme.PrimaryFade} !important;
      max-width: 0;
      background: ${(props) => props.theme.PrimaryFade};
      padding: 0;
      & span {
        opacity: 0;
      }
      & input {
        display: none !important;
      }
      /* display: none; */
      overflow: hidden;
    `}
`;

export const ColCelMobile = styled.td`
  border-right: 1px solid ${(props) => props.theme.PrimaryBorderColor};
  & span {
    transition: all 0.3s ease-in-out;
  }
  ${(props) =>
    props.close &&
    css`
      background: #fff;
      width: 0;
      min-width: 0;
      border-bottom-color: ${(props) => props.theme.PrimaryFade} !important;
      max-width: 0;
      background: ${(props) => props.theme.PrimaryFade};
      padding: 0;
      & span {
        opacity: 0;
      }
      & input {
        display: none !important;
      }
      /* display: none; */
      overflow: hidden;
    `}
`;

export const ColTotal = styled.td`
  background: ${(props) => props.theme.PrimaryFade};
  ${(props) =>
    props.close &&
    css`
      background: ${(props) => props.theme.PrimaryFade};
    `};
`;

export const ValueCelWrapper = styled.div`
  display: block;
  height: 100%;
  padding: 0;
  margin: 0;
  position: relative;

  @media print {
    display: none;
  }

  & input {
    padding-right: 20px !important;
    background: none;
    text-align: right;
    &:disabled {
      background: ${(props) => props.theme.PrimaryFade} !important;
    }

    @media (max-width: 480px) {
      text-align: left;
      padding: 10px 10px 10px 0 !important;
    }
  }

  &:focus-within {
    &:after {
      content: '/${(props) => props.maxValue}';
      position: absolute;
      bottom: 0;
      font-style: italic;
      right: 0;
      padding: 5px;
      height: 100%;
      display: flex;
      align-items: flex-end;
      justify-content: end;
      opacity: 0.4;

      @media (max-width: 480px) {
        font-size: 16px;
      }
    }
  }
`;

export const ValueCel = (props) => {
  const { onChange, max, min, value, ...others } = props;
  const [input, setInput] = useState(value);
  const [valuex, setValue] = useState<any>('');

  const calculate = (e) => {
    e?.stopPropagation();
    const value = e?.target?.value;

    if (isNaN(parseFloat(value))) {
      setInput('');
      handleChange('');
    } else {
      if (value.match(/^([0-9]{1,})?(\.)?([0-9]{1,})?$/)) {
        setInput(value);
        handleChange(value);
      }
    }
  };

  useEffect(() => {
    if (onChange) onChange(valuex);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valuex]);

  useEffect(() => {
    if (value) {
      setInput(value);
      handleChange(value);
    } else {
      onChange(value);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const handleChange = (num) => {
    let val = parseFloat(num);

    if (typeof val === 'number' && !Number.isNaN(val)) {
      // val = val > max ? max : val < 0 ? 0 : val;
      if (val > max) {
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
        setInput('');
      }
      if (val < min) {
        try {
          Notify('You can not enter values below minimum score.', {
            position: 'top-right',
            status: 'warning',
          });
        } catch (err) {
          console.log({ err });
        }
        val = min;
        setInput(`${min}`);
      }
      setValue(val);
    } else {
      setValue('');
      setInput('');
    }
  };

  return (
    <ValueCelWrapper {...props}>
      <input
        style={{ fontSize: '16px' }}
        {...others}
        value={input}
        onChange={(e) => calculate(e)}
      />
    </ValueCelWrapper>
  );
};

export const CommentCol = styled.td`
  /* display: flex;
  align-items: center; */
  background-color: ${Theme.PrimaryWhite};
  & input {
    height: 100% !important;
    min-width: 260px !important;
  }
  ${(props) =>
    props.close &&
    css`
      background: #fff;
      width: 0;
      min-width: 0;
      border-bottom-color: ${(props) => props.theme.PrimaryFade} !important;
      max-width: 0;
      background: ${(props) => props.theme.PrimaryFade};
      padding: 0;
      display: none;
      & span {
        opacity: 0;
      }
      & input {
        display: none !important;
      }
      overflow: hidden;
    `}
`;
