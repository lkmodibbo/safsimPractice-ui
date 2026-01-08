import { Text } from '@flexisaf/flexibull2';
import { TextArea } from '@flexisaf/flexibull2/build/textarea';
import { lighten, transparentize } from 'polished';
import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';
import styled from 'styled-components';

const SelectorsWrapper = styled.div`
  display: inline-flex;
  margin: ${(props) => props.space};
`;

const SelectorInput = styled.input.attrs((props) => ({
  type: props.type,
  className: 'flexi-radio',
}))`
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
  display: none;

  & + label {
    cursor: pointer;
    display: block;
    padding: 0;
    margin: 0;
    border: 1px solid ${(props) => props.theme.PrimaryBorderColor};
    border-radius: ${(props) => props.theme.PrimaryRadius};
    color: ${(props) => props.theme.PrimaryFontColor};
    overflow: hidden;
    margin-bottom: 25px;

    width: auto;
    height: auto;
    display: grid;
    grid-template-rows: auto auto;
    grid-gap: 0;
    text-align: center;

    & .flexi-selector-checker {
      display: none;
      align-items: center;
      justify-content: center;

      background: ${(props) => props.theme.PrimaryBorderColor};
      padding: 5px;
      & i {
        display: block;
        color: #fff;
        align-items: center;
        justify-content: center;
      }
    }
    & .flexi-selector-label {
      padding: 6px 10px;
      min-width: 50px;
      font-weight: bold;

      display: block;
      & .g_star {
        font-size: 8px;
        line-height: 10px;
        font-style: normal;
        color: #7a8599;
        letter-spacing: -0.1em;
        &.dim {
          opacity: 0.05;
        }
      }
    }
  }

  &:active,
  :focus {
    outline: none;
  }
  &:hover {
    & + label {
      filter: grayscale(0);
      border: 1px solid ${(props) => (props.color ? props.color : props.theme.PrimaryColor)};
    }
  }
  &:disabled {
    & + label {
      border: 1px dashed ${(props) => props.theme.PrimaryBorderColor};
      color: ${(props) => transparentize(0.6, props.theme.PrimaryFontColor)};
    }
    &:hover {
      & + label {
        filter: grayscale(100%);
      }
    }
  }
  &:checked {
    & + label {
      /* filter: grayscale(0); */
      border: 1px solid ${(props) => (props.color ? props.color : props.theme.PrimaryColor)};
      background: #fff;
      margin-bottom: 0;

      & .flexi-selector-label {
        font-weight: bold;
        color: ${(props) => (props.color ? props.color : props.theme.PrimaryColor)};
      }
      & .flexi-selector-checker {
        color: #fff;
        display: flex;
        background: ${(props) => (props.color ? props.color : props.theme.PrimaryColor)};
      }
      ${(props) => props.theme.Elevate.mid};
    }
  }
`;

export const CardSelector = (props) => {
  const { children, space, name, ...other } = props;
  const id = props.id ? props.id : `selector_${props.value}_${props.name}`;

  return (
    <SelectorsWrapper {...props} className="flexi-selector">
      <SelectorInput
        {...other}
        name={`${name}_${props.ratingId}`}
        id={id}
        ratingId={other.ratingId}
      />
      <label htmlFor={id}>
        <div className="flexi-selector-label">{props.label && props.label}</div>
        <div className="flexi-selector-checker">
          <i className="flexibull-ok" />
        </div>
      </label>
    </SelectorsWrapper>
  );
};

CardSelector.defaultProps = {
  type: 'radio',
  view: 'icon',
  space: '5px',
};

CardSelector.propTypes = {
  block: PropTypes.bool,
  disabled: PropTypes.bool,
  checked: PropTypes.bool,
  type: PropTypes.string,
  view: PropTypes.string,
  iconSize: PropTypes.string,
  space: PropTypes.string,
  color: PropTypes.string,
  id: PropTypes.string,
  ratingId: PropTypes.string,
};

const SelectorWrapper = styled.div`
  border: 1px solid ${(props) => props.theme.PrimaryBorderColor};
  border-radius: ${(props) => props.theme.SecondaryRadius};
  margin: 20px;
  max-width: 500px;

  & .selection-region {
    border-bottom: 1px solid ${(props) => props.theme.PrimaryBorderColor};
    padding: 20px;
    & .selection-label {
      padding: 0px 5px 15px 5px;
    }
  }
  & .comment-region {
    & .button-region {
      & .comment-button {
        display: inline-flex;
        border-right: 1px solid ${(props) => props.theme.PrimaryBorderColor};
        padding: 0 20px;
        height: 40px;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        position: relative;
        z-index: 2;

        & i {
          display: inline-block;
          margin-right: 10px;
        }

        &:hover {
          background: ${(props) => lighten(0.1, props.theme.PrimaryBorderColor)};
        }
        &.active {
          background: ${(props) => lighten(0.1, props.theme.PrimaryBorderColor)};
        }
      }
    }
    & .comment-section {
      z-index: 1;
      border-top: 1px solid ${(props) => props.theme.PrimaryBorderColor};
      padding: 20px;
      background: ${(props) => lighten(0.1, props.theme.PrimaryBorderColor)};
      margin-top: -1px;
    }
  }
`;

const Alphabeta = (range) => {
  const list = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
  return list.splice(0, range).map((elem, index) => {
    return { value: index + 1, label: elem };
  });
};
const Numerica = (range) => {
  return Array.from(Array(range), (_, i) => {
    return { value: i + 1, label: i + 1 };
  });
};
const Stara = (range) => {
  let res = [];
  for (let i = 1; i <= range; i++) {
    let y = [];
    for (let w = 1; w <= range; w++) {
      y.push(w <= i ? <i className="g_star">★</i> : <i className="g_star dim">☆</i>);
    }
    res.push({ value: i, label: y });
  }
  return res;
};

export const TraitSelector = (props) => {
  const { title, type, value, ratings, name, disabled } = props;
  const [selected, setSelected] = useState(value ? value.selected : null);
  const [comments, setComment] = useState(value ? value.comments : null);
  const [trait_definition_id, setTrait_definition_id] = useState(value ? value.id : null);
  const [trait_rating_definition_id, setTrait_rating_definition_id] = useState(
    value ? value.trait_rating_definition_id : null,
  );
  const [viewcomment, setViewComment] = useState(false);
  let typeRate;

  useEffect(() => {
    if (value) {
      value.selected && setSelected(value.selected);
      value.comments && setComment(value.comments);
    }
  }, [value]);

  useEffect(() => {
    props.onChange({
      selected,
      comments,
      trait_definition_id,
      trait_rating_definition_id,
    });
  }, [selected, comments]);

  // TODO: this can be use in the future when we start using custom rating
  // switch(type) {
  //     case 'star':
  //          typeRate = Stara(range);
  //         break;
  //   case 'Letter Rating':
  //          typeRate = Alphabeta(range);
  //         break;
  //     default:
  //          typeRate = Numerica(range);
  // }

  const handleSelect = (e) => {
    const selectedValue = e.target.value * 1;
    const ids = e.target.name.split('_');

    if (selectedValue === selected) {
      setSelected(null);
      setTrait_definition_id(ids[0]);
      setTrait_rating_definition_id(null);
    } else {
      setSelected(selectedValue);
      setTrait_definition_id(ids[0]);
      setTrait_rating_definition_id(ids[1]);
    }
  };

  return (
    <SelectorWrapper>
      <div className="selection-region">
        <Text bold block className="selection-label">
          {title}{' '}
        </Text>
        <div onChange={(e) => handleSelect(e)}>
          {ratings
            .sort((a, b) => a.rating_order - b.rating_order)
            .map((elem) => (
              <CardSelector
                disabled={disabled}
                type="checkbox"
                key={`selector_${title}_${elem.rating_order}`}
                label={elem.rating}
                name={name}
                ratingId={elem.id}
                value={elem.rating_order}
                checked={selected === elem.rating_order}
              />
            ))}
        </div>
      </div>
      <div className="comment-region">
        <div className="button-region">
          <div
            className={`comment-button ${(comments || viewcomment) && 'active'}`}
            onClick={() => setViewComment(!viewcomment)}
          >
            <i className="saf-message-2" /> Add Comment
          </div>
        </div>
        {(comments || viewcomment) && (
          <div className="comment-section">
            <TextArea
              placeholder={`Comment on the "${title}" trait`}
              value={comments}
              onChange={(val) => setComment(val.target.value)}
              block
            />
          </div>
        )}
      </div>
    </SelectorWrapper>
  );
};

const Render_Alphabeta = (val) => {
  const list = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
  return list[val - 1];
};
const Render_Stara = (val, range) => {
  let res = [];
  for (let w = range; w >= val; w--) {
    res.push(<i className="g_star">★</i>);
  }
  return res;
};
export const traitRender = (val, type, range) => {
  let typeRate;
  switch (type) {
    case 'star':
      typeRate = Render_Stara(val, range);
      break;
    case 'alphabet':
      typeRate = Render_Alphabeta(val);
      break;
    default:
      typeRate = val;
  }
  return typeRate;
};
