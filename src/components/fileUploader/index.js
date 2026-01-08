import { Button } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { lighten } from 'polished';
import PropTypes from 'prop-types';
import styled, { css } from 'styled-components';

const FileWrapper = styled.div`
  padding: 15px;
  width: 100%;
  display: block;
  text-align: center;
  border-radius: ${Theme.SecondaryRadius};
  border: 1px dashed ${Theme.PrimaryGrey};
  ${(props) =>
    props.noBorder &&
    css`
      border: none;
    `}
  margin-bottom: 20px;

  /* &:hover {
        border: 1px solid ${Theme.PrimaryGrey};
        background-color: ${lighten(0.3, Theme.PrimaryGrey)};
    } */

  & .inputfile {
    width: 0.1px;
    height: 0.1px;
    opacity: 0;
    overflow: hidden;
    position: absolute;
    z-index: -1;

    & + label {
      max-width: 80%;
      font-size: 0.8rem;
      /* 20px */
      font-weight: 400;
      text-overflow: ellipsis;
      white-space: nowrap;
      cursor: pointer;
      display: inline-block;
      overflow: hidden;
      padding: 0.625rem 1.25rem;
      outline: transparent;
      /* 10px 20px */

      & figure {
        width: 100px;
        height: 100px;
        border: 1px dashed ${Theme.PrimaryGrey};
        border-radius: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        padding: 20px;
        margin: 0 auto 20px;

        &::after,
        ::before {
          width: 0;
          height: 0;
          content: '';
          position: absolute;
          top: 0;
          right: 0;
        }

        & svg {
          width: 2em;
          height: 2em;
          vertical-align: middle;
          fill: ${Theme.PrimaryGrey};
          margin-top: -0.25em;
          /* 4px */
          margin-right: 0.25em;
          /* 4px */
        }
      }

      & p {
        font-weight: 600;
        font-size: 14px;
      }
    }

    &:focus {
      & + label {
        outline: 1px dotted #000;
        outline: -webkit-focus-ring-color auto 5px;
      }
    }
  }
`;

export const FileUploader = (props) => {
  return (
    <FileWrapper {...props}>
      <input
        type="file"
        onChange={props.onChange}
        accept={props.accept}
        name="file[]"
        id="file"
        className="inputfile"
        data-multiple-caption="files selected"
        multiple={props.multiple ?? false}
      />
      <label for="file">
        <figure>
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="17" viewBox="0 0 20 17">
            <path d="M10 0l-5.2 4.9h3.3v5.1h3.8v-5.1h3.3l-5.2-4.9zm9.3 11.5l-3.2-2.1h-2l3.4 2.6h-3.5c-.1 0-.2.1-.2.1l-.8 2.3h-6l-.8-2.2c-.1-.1-.1-.2-.2-.2h-3.6l3.4-2.6h-2l-3.2 2.1c-.4.3-.7 1-.6 1.5l.6 3.1c.1.5.7.9 1.2.9h16.3c.6 0 1.1-.4 1.3-.9l.6-3.1c.1-.5-.2-1.2-.7-1.5z" />
          </svg>
        </figure>
        <p>Drag and Drop files here</p>
        <span>{props.label}</span>
        <Button block style={{ margin: '20px 0' }}>
          Browse file
        </Button>
        <small>{props.size}</small>
      </label>
    </FileWrapper>
  );
};

export const ImgUploader = (props) => {
  return (
    <FileWrapper {...props}>
      <input
        type="file"
        onChange={props.onChange}
        accept="image/png,image/jpeg"
        name="file[]"
        id="file"
        className="inputfile"
      />
      <label for="file">
        <figure>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="34.91"
            height="33.445"
            viewBox="0 0 34.91 33.445"
          >
            <path
              d="M93.43,69.164a2.351,2.351,0,0,0-2.348-2.348H60.867a2.351,2.351,0,0,0-2.348,2.348V71.5a.661.661,0,0,0,1.323,0V69.164a1.027,1.027,0,0,1,1.026-1.026H91.081a1.027,1.027,0,0,1,1.026,1.026V85.618l-2.771-1.744a.661.661,0,0,0-.7,1.119l3.475,2.188V97.914a1.027,1.027,0,0,1-1.026,1.026H85.986V93.8A4.7,4.7,0,0,0,84.171,90.1l-6.892-5.319,4.443-2.538a2.555,2.555,0,0,1,2.634.056l1.659,1.044a.661.661,0,1,0,.7-1.119l-1.659-1.044a3.875,3.875,0,0,0-3.995-.086l-4.921,2.811L70.24,79.35a3.881,3.881,0,0,0-4.249-.326l-6.149,3.394V74.633a.661.661,0,0,0-1.323,0V97.914a2.351,2.351,0,0,0,2.348,2.348H91.081a2.351,2.351,0,0,0,2.348-2.348ZM84.664,98.94h-23.8a1.027,1.027,0,0,1-1.026-1.026V83.93l6.788-3.747a2.559,2.559,0,0,1,2.8.215L83.363,91.149a3.366,3.366,0,0,1,1.3,2.647Z"
              transform="translate(-58.52 -66.816)"
            />
          </svg>
        </figure>
        {props.dragText ? <p>Drag and Drop files here</p> : null}
        {props.label ? <span>{props.label}</span> : null}
        <Button block style={{ margin: '20px 0' }}>
          Browse file
        </Button>
        {props.size ? <small>{props.size}</small> : null}
      </label>
    </FileWrapper>
  );
};

FileUploader.defaultProps = {
  noBorder: false,
  dragText: false,
};

FileUploader.propTypes = {
  noBorder: PropTypes.bool,
  label: PropTypes.string,
  size: PropTypes.string,
  dragText: PropTypes.bool,
  onChange: PropTypes.func,
  accept: PropTypes.string,
  multiple: PropTypes.string,
};

ImgUploader.defaultProps = {
  noBorder: false,
  dragText: false,
};

ImgUploader.propTypes = {
  noBorder: PropTypes.bool,
  label: PropTypes.string,
  size: PropTypes.string,
  dragText: PropTypes.bool,
};
