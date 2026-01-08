export interface ISubTraitItem {
  pid: string;
  definition: string;
  td_order: number;
}

export interface ITraitRating {
  id: string;
  rating_name: string;
}

export interface IRatingData {
  trait_rating: ITraitRating;
  trait_rating_definitions: {
    id: string;
    trait_rating: ITraitRating;
    rating: string;
    comment: string;
    rating_order: number;
  }[];
  class_levels: any | null;
}

export interface ITraitData {
  id: string;
  group_name: string;
}

export interface ITrait {
  id: string;
  trait_name: string;
  trait_group: ITraitData;
}

export interface ITraitGroup {
  trait_group: ITraitData;
  traits_and_definitions: {
    trait: ITrait;
    trait_definitions: { id: string; definition: string; td_order: number; trait: ITrait }[];
  }[];
  class_levels: null;
}
