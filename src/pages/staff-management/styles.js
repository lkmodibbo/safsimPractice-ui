import { Box, Spacer, Text } from '@flexisaf/flexibull2';
import DocxFile from 'assets/docx_file.svg';
import PdfFile from 'assets/pdf_file.svg';
import { Theme } from 'config/theme';
import { lighten, transparentize } from 'polished';
import PropTypes from 'prop-types';
import { useState } from 'react';
import styled, { css } from 'styled-components';

export const ProfileImg = styled.img`
  background-color: ${Theme.PrimaryFade};
  border-radius: ${(props) => (props.square ? Theme.SecondaryRadius : '100%')};
  ${(props) =>
    props.height &&
    css`
      height: ${(props) => (props.height ? props.height : '200px')};
    `}
  ${(props) =>
    props.width &&
    css`
      width: ${(props) => (props.width ? props.width : '200px')};
    `}

    @media screen (max-width: 992px) {
    height: 125px;
    width: 125px;
  }
  @media all (max-width: 1200px) and (min-width: 993px) {
    height: 150px;
    width: 150px;
  }
`;

export const UpdatePhoto = styled.div`
  width: auto;
  /* padding: 22px 30px; */
  border-radius: 10px;
  /* background-color: ${transparentize(0.7, '#FFF')}; */
  top: -10px;
  right: -10px;
  position: absolute;
`;

export const RoleTag = styled.p`
  /* background: linear-gradient(transparent 45%, ${Theme.PrimaryColor} 45%, ${Theme.PrimaryColor} 55%, transparent 55%); */
  /* display: inline-block; */

  & span {
    background: ${Theme.PrimaryBackground};
    color: ${Theme.PrimaryColor};
    border: 2px solid ${Theme.PrimaryColor};
    border-radius: ${Theme.PrimaryRadius};
    padding: 5px 10px;
    font-size: 14px;
    margin-right: 10px;

    /* &:last-of-type {
            float: right;
        } */
  }
`;

export const Img = styled.img`
  border-radius: ${(props) => props.bRadius || '42px'};
  height: ${(props) => props.height || '42px'};
  width: ${(props) => props.width || '42px'};
  background-color: ${Theme.PrimaryGrey};
  display: inline-block;
`;

export const StepList = styled.div`
  padding: 2px 0;

  & .step {
    font-weight: 600;
    display: inline-block;
    font-size: 12px;
    margin-right: 10px;
  }
  & p {
    display: inline-block;
    font-size: 12px;
  }
`;

const DiffLine = styled.div`
  width: 100%;

  & p {
    font-size: 12px;
    display: block;
    line-height: 1px;
  }

  & div {
    ${(props) =>
      props.bgColor &&
      css`
        color: ${(props) => props.bgColor};
        background-color: ${(props) => lighten(0.45, props.bgColor)};
      `}
    padding: 7px 10px;
    width: 100%;
  }
`;

export const DiffLiner = (props) => {
  return (
    <DiffLine {...props}>
      <p>{props.title}</p>
      <div>{props.value}</div>
    </DiffLine>
  );
};

const DiffWrapper = styled.div`
  position: relative;
  overflow: hidden;
  margin: 0 auto;
  width: 100%;
  font-weight: 300;
  font-size: 1.25em;

  & nav {
    /* text-align: center; */

    & a {
      position: relative;
      display: block;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      line-height: 2.5;

      & span {
        vertical-align: middle;
        font-size: 0.75em;
      }
    }

    & ul {
      position: relative;
      display: -ms-flexbox;
      display: -webkit-flex;
      display: -moz-flex;
      display: -ms-flex;
      display: flex;
      margin: 0 auto -2.5px;
      padding: 0;
      max-width: 200px;
      list-style: none;
      -ms-box-orient: horizontal;
      -ms-box-pack: center;
      -webkit-flex-flow: row wrap;
      -moz-flex-flow: row wrap;
      -ms-flex-flow: row wrap;
      flex-flow: row wrap;
      -webkit-justify-content: center;
      -moz-justify-content: center;
      -ms-justify-content: center;
      justify-content: center;

      & li {
        position: relative;
        z-index: 1;
        display: block;
        margin: 0;
        text-align: center;
        -webkit-flex: 1;
        -moz-flex: 1;
        -ms-flex: 1;
        flex: 1;
      }
    }
  }

  &.tabs-style-tzoid {
    & ul {
      list-style: none;
      margin: 0;
      padding: 0;
      padding-left: 20px;
      z-index: 5;
      & li {
        color: grey;
        background: #fff;
        border: 1px solid #d1d1d1;
        border-bottom: 1px solid #fff;
        /* padding: 14px 24px 10px; */
        margin: 0px -6px 0 10px;
        position: relative;
        float: left;
        text-align: center;
        z-index: 1;
        border-radius: 5px 5px 0 0;
        margin-bottom: -1px;
        /* box-shadow: 0 -14px 99px rgba(0, 0, 0, .2); */
      }
    }

    & .content-wrap {
      background: #fff;
      z-index: 6;
      border-top: 1px solid #d1d1d1;
    }
  }
`;

export const DiffViewer = (props) => {
  return (
    <DiffWrapper className="tabs-style-tzoid">
      <nav>
        <ul>
          <li>
            <a>
              <span>{props.title}</span>
            </a>
          </li>
        </ul>
        <div className="content-wrap" style={props.style}>
          {props.children}
        </div>
      </nav>
    </DiffWrapper>
  );
};

export const FileType = styled.span`
  display: inline-flex;
  min-width: 250px;
  padding: 20px;
  align-items: center;
  border: 1px solid ${Theme.PrimaryBorderColor};
  border-radius: ${Theme.SecondaryRadius};
  margin-right: 20px;

  & img {
    margin-right: 10px;
  }
`;
export const EditFileType = styled.span`
  display: inline-flex;
  min-width: 100%;
  padding: 20px;
  justify-content: space-between;
  margin-right: 20px;

  & img {
    margin-right: 10px;
  }
  & .saf-trash {
    font-size: 16px !important;
  }
`;
export const AvatarsOvelap = styled.div`
  display: inline-flex;
  /* flex-direction: row-reverse; */
  margin-left: 40px;

  & .avatar {
    position: relative;
    border: 2px solid #fff;
    border-radius: 50%;
    overflow: hidden;
    margin-left: -60px;
    /* width: 100px; */

    & img {
      width: 30px;
      height: 30px;
      display: block;
    }

    &:first-child {
      margin-left: 0;
    }
  }
`;

const TooltipWrapper = styled.span`
  position: relative;
  font-family: ${Theme.PrimaryFontFamily};
  text-decoration: underline;
  cursor: pointer;
  z-index: 5;

  &:hover {
    text-decoration: none;
  }

  & .tooltip-message {
    content: attr(data-tool-tip);
    position: absolute;
    color: #fff;
    text-transform: capitalize;
    background-color: ${Theme.PrimaryFontColor};
    padding: 10px 15px;
    border-radius: 4px;
    font-size: 12px;
    white-space: nowrap;
    z-index: 10;

    &.on-top {
      top: -44px;
      left: 50%;
      transform: translateX(-50%);

      &::after {
        content: '';
        border-left: 5px solid transparent;
        border-right: 5px solid transparent;
        border-top: 8px solid ${Theme.PrimaryFontColor};
        position: absolute;
        bottom: -12px;
        right: 50%;
        transform: translate(50%, -50%);
      }
    }

    &.on-right {
      top: 50%;
      left: 100%;
      margin-left: 11px;
      transform: translateY(-50%);

      &::after {
        content: '';
        border-top: 5px solid transparent;
        border-right: 8px solid ${Theme.PrimaryFontColor};
        border-bottom: 5px solid transparent;
        position: absolute;
        top: 50%;
        left: -8px;
        transform: translateY(-50%);
      }
    }

    &.on-bottom {
      bottom: -45px;
      left: 50%;
      transform: translateX(-50%);

      &::after {
        content: '';
        border-left: 5px solid transparent;
        border-right: 5px solid transparent;
        border-bottom: 8px solid ${Theme.PrimaryFontColor};
        position: absolute;
        top: -8px;
        right: 50%;
        transform: translate(50%, 0%);
      }
    }

    &.on-left {
      top: 50%;
      right: 100%;
      margin-right: 11px;
      transform: translateY(-50%);

      &::after {
        content: '';
        border-bottom: 5px solid transparent;
        border-top: 5px solid transparent;
        border-left: 8px solid ${Theme.PrimaryFontColor};
        position: absolute;
        top: 50%;
        right: -8px;
        transform: translateY(-50%);
      }
    }
  }
`;

export const Tooltip = ({ tooltipContent, position, children }) => {
  const [show, setShow] = useState(false);

  const toggleTooltip = () => {
    setShow(!show);
  };

  return (
    <TooltipWrapper onMouseOver={toggleTooltip} onMouseLeave={toggleTooltip}>
      {show && tooltipContent && (
        <span
          className={`tooltip-message
 on-${position ? position : 'top'}`}
          dangerouslySetInnerHTML={{ __html: tooltipContent }}
        />
      )}
      {children}
    </TooltipWrapper>
  );
};

const DocWrapper = styled.div`
  width: 100%;
  position: relative;

  & p {
    /* position: absolute;  */
    top: 5px;
    right: 15px;
  }

  & .two-icons {
    /* position: absolute; */
    top: 5px;
    left: -130px;
    & span {
      border: 1px solid black;
      padding: 5px;
      border-radius: ${Theme.PrimaryRadius};
      margin-left: 5px;
      cursor: pointer;
    }
  }

  & img {
    width: 100%;
  }

  & div {
    word-wrap: break-word;
    width: 100%;
    padding: 10px;
  }
`;

export const DocViewer = (props) => {
  const getExtension = (filename) => {
    return filename.split('.').pop();
  };

  return (
    <DocWrapper {...props}>
      {/* <p className="two-icons"><span onClick={props.handleDownload} style={{ color: Theme.PrimaryColor, borderColor: Theme.PrimaryColor, }}><i className="saf-fi-rr-download" /></span>{props.deleteDocument ? <span onClick={props.handleDelete} style={{ color: "#FFF", background: Theme.PrimaryRed, borderColor: Theme.PrimaryRed, }}><i className="saf-trash" /></span> : null}</p> */}
      <Box>
        <Box>
          {getExtension(props.name) == 'pdf' ? (
            <img src={PdfFile} alt="document" height="80px" />
          ) : getExtension(props.name) == 'pdf' ? (
            <img src={DocxFile} alt="document" height="80px" />
          ) : null}
        </Box>

        <Box>
          <Text size="12px">{props.name}</Text>
          <Spacer />
          <p className="two-icons">
            <span
              onClick={props.handleDownload}
              style={{ color: Theme.PrimaryColor, borderColor: Theme.PrimaryColor }}
            >
              <i className="saf-import" />
            </span>
            {props.deleteDocument ? (
              <span
                onClick={props.handleDelete}
                style={{
                  color: '#FFF',
                  background: Theme.PrimaryRed,
                  borderColor: Theme.PrimaryRed,
                }}
              >
                <i className="saf-trash" />
              </span>
            ) : null}
          </p>
        </Box>
      </Box>
    </DocWrapper>
  );
};

DocViewer.defaultProps = {};

DocViewer.prototypes = {
  fileType: PropTypes.element,
};

export const I = styled.i`
  font-size: 42px;
  color: #ea2a8a;
  text-align: center;
  align-self: center;
`;

const ActivityWrapper = styled.div`
  border-bottom: 1px dotted ${Theme.PrimaryGrey};
  padding: 30px 0;
  display: flex;
  align-items: center;

  & .activity-number {
    height: 50px;
    width: 50px;
    border-radius: 100%;
    border: 1px solid #707070;
    font-size: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  & .activity-icon {
    height: 50px;
    width: 50px;
    border-radius: 100%;
    font-size: 24px;
    background-color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  & div {
    width: 60%;
    margin: 0 30px;

    & .activity-title {
      font-size: 15px;
      font-weight: 600;
      margin-right: 15px;
    }

    & .activity-date {
      font-size: 12px;
      color: ${Theme.PrimaryGrey};
    }

    & .activity-body {
      font-size: 14px;
    }
  }
`;

export const Activiy = (props) => {
  return (
    <ActivityWrapper {...props}>
      <span className="activity-number">{props.sn}</span>
      <div>
        <span className="activity-title">{props.title}</span>{' '}
        <span className="activity-date">{props.date}</span>
        <p className="activity-body">{props.body}</p>
      </div>
      <span className="activity-icon">
        <i className={props.icon} />
      </span>
    </ActivityWrapper>
  );
};
export const ParentCard = styled.div`
  width: 100%;
  padding: 40px;
  background: transparent;
  border-radius: 10px;
  border: 1px dashed ${Theme.PrimaryGrey};
  margin-bottom: 20px;
  position: relative;

  ${(props) =>
    props.default &&
    css`
      background: #fff;
      border: 1px solid ${Theme.PrimaryGreen};
      box-shadow: 0 3px 20px rgba(44, 218, 157, 0.3);
    `}
`;
